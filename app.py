"""FastAPI backend for 'TruthGate — No Proof, No Status' (Blue Dart)."""

import base64
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

import config
from store import state
from validation import (
    compute_bytes_sha256,
    evaluate_truthgate,
    generate_qr_token,
    verify_qr_token,
)

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(title="Blue Dart — TruthGate (No Proof, No Status)", version="2.0.0")
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


# ==============================================================================
# REQUEST MODELS
# ==============================================================================
class TrustFlags(BaseModel):
    rooted: bool = False
    bootloader_unlocked: bool = False
    mock_location: bool = False


class ArrivedRequest(BaseModel):
    shipment_id: str
    lat: float
    lng: float
    accuracy: Optional[float] = None
    flags: TrustFlags = Field(default_factory=TrustFlags)
    has_barometer: bool = True
    pressure_drop_pa: Optional[float] = 48.0
    is_slightly_late: bool = False
    selfie_verified: bool = True
    selfie_data_url: Optional[str] = None


class PresenceRequest(BaseModel):
    shipment_id: str
    customer_present: bool


class DeliverRequest(BaseModel):
    shipment_id: str
    qr_token: str


class SimulateDeliverRequest(BaseModel):
    shipment_id: str
    mode: str = "valid"  # valid | expired | tampered


class PhotoEvidenceItem(BaseModel):
    slot: str
    data_url: str
    timestamp: float
    lat: float
    lng: float
    accuracy: Optional[float] = None


class UndeliveredRequest(BaseModel):
    shipment_id: str
    lat: float
    lng: float
    accuracy: Optional[float] = None
    flags: TrustFlags = Field(default_factory=TrustFlags)
    has_barometer: bool = True
    pressure_drop_pa: Optional[float] = 48.0
    is_slightly_late: bool = False
    photo_clarity_ok: bool = True
    selfie_verified: bool = True
    photos: List[PhotoEvidenceItem]


class AiCallRespondRequest(BaseModel):
    shipment_id: str
    outcome: str  # "yes_at_location" | "no_unavailable" | "no_answer"


class GateCallRequest(BaseModel):
    shipment_id: str


class RiderRatingRequest(BaseModel):
    rating: float


class CarryoverRequest(BaseModel):
    shipment_id: str


class SeedPrevScanRequest(BaseModel):
    distance_km: float = 25.0
    seconds_ago: float = 30.0


class SupervisorResolveRequest(BaseModel):
    event_id: str
    shipment_id: str
    resolution: str  # "ai_error_pay" | "approve_override" | "confirm_fraud"
    note: Optional[str] = None


class TrafficCheckRequest(BaseModel):
    shipment_id: Optional[str] = None
    condition: str = "moderate"  # "light" | "moderate" | "heavy"


class WaitFastForwardRequest(BaseModel):
    shipment_id: str
    seconds: int = 60


# ==============================================================================
# PAGE ROUTES
# ==============================================================================
@app.get("/", response_class=HTMLResponse)
def page_index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/rider", response_class=HTMLResponse)
def page_rider() -> FileResponse:
    return FileResponse(STATIC_DIR / "rider.html")


@app.get("/customer", response_class=HTMLResponse)
def page_customer() -> FileResponse:
    return FileResponse(STATIC_DIR / "customer.html")


@app.get("/dashboard", response_class=HTMLResponse)
def page_dashboard() -> FileResponse:
    return FileResponse(STATIC_DIR / "dashboard.html")


# ==============================================================================
# CONFIG & DEMO ENDPOINTS
# ==============================================================================
@app.get("/api/config")
def get_config() -> Dict[str, Any]:
    return {
        "geofence_radius_m": config.GEOFENCE_RADIUS_METERS,
        "geofence_soft_drift_m": config.GEOFENCE_SOFT_DRIFT_METERS,
        "truth_score_benchmark": config.TRUTH_SCORE_BENCHMARK,
        "qr_ttl_seconds": config.QR_TTL_SECONDS,
        "waiting_rate_rs_per_min": config.WAITING_RATE_RS_PER_MIN,
        "waiting_max_minutes": config.WAITING_MAX_MINUTES,
        "ai_call_rings": config.AI_CALL_RING_COUNT,
        "ai_call_ring_seconds": config.AI_CALL_RING_SECONDS,
        "required_photo_slots": config.REQUIRED_PHOTO_SLOTS,
        "test_consignee": {
            "lat": config.TEST_CONSIGNEE_LAT,
            "lng": config.TEST_CONSIGNEE_LNG,
        },
    }


@app.post("/api/demo/reset")
def reset_demo() -> Dict[str, Any]:
    state.reset()
    return {"ok": True, "message": "TruthGate demo reset to initial state."}


@app.post("/api/demo/clear-prev-scan")
def clear_prev_scan() -> Dict[str, Any]:
    state.previous_scan = None
    return {"ok": True}


@app.post("/api/demo/seed-previous-scan")
def seed_previous_scan(req: SeedPrevScanRequest) -> Dict[str, Any]:
    offset_lat = req.distance_km / 111.0
    state.previous_scan = {
        "shipment_id": "BD-8849203",
        "lat": round(config.TEST_CONSIGNEE_LAT + offset_lat, 6),
        "lng": config.TEST_CONSIGNEE_LNG,
        "timestamp": time.time() - req.seconds_ago,
    }
    return {"ok": True, "previous_scan": state.previous_scan}


@app.post("/api/rider/rating")
def set_rider_rating(req: RiderRatingRequest) -> Dict[str, Any]:
    state.rider_rating = round(max(1.0, min(5.0, req.rating)), 1)
    return {"ok": True, "rider_rating": state.rider_rating}


@app.post("/api/rider/carryover")
def carryover_order(req: CarryoverRequest) -> Dict[str, Any]:
    shipment = state.shipments.get(req.shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    if shipment["status"] != "OUT_FOR_DELIVERY":
        raise HTTPException(status_code=400, detail="Only pending shipments can be carried over.")
    if len(state.carryover_orders) >= 2:
        raise HTTPException(
            status_code=400,
            detail="Traffic relief allows shedding up to 2 overflow orders per shift.",
        )

    shipment["status"] = "CARRIED_OVER"
    state.carryover_orders.append(req.shipment_id)
    state.active_qr_by_shipment.pop(req.shipment_id, None)

    evt = state.audit.append(
        event_type="NO_FAULT_CARRYOVER",
        shipment_id=req.shipment_id,
        decision="PASS",
        truth_score=100,
        reason="Traffic/overflow relief used (1-2 order no-fault carryover, zero bonus penalty)",
        evidence={"carryover_count": len(state.carryover_orders), "rider_rating": state.rider_rating},
        flagged=False,
    )
    return {"ok": True, "shipment_id": req.shipment_id, "event_id": evt["event_id"]}


# ==============================================================================
# STEP 1 & 2: ARRIVED -> PRESENCE CHECK (QR GENERATED ONLY IF PRESENT)
# ==============================================================================
@app.get("/api/shipments")
def list_shipments() -> Dict[str, Any]:
    return {
        "shipments": list(state.shipments.values()),
        "previous_scan": state.previous_scan,
        "rider_rating": state.rider_rating,
        "rider_credits": state.rider_credits,
        "waiting_wallet_rs": round(state.waiting_wallet_rs, 2),
        "carryover_count": len(state.carryover_orders),
        "traffic_level": state.traffic_level,
        "daily_pay_protected": state.daily_pay_protected,
        "ai_error_clearances": state.ai_error_clearances,
        "rider_phone_masked": state.rider_phone_masked,
    }


@app.post("/api/arrived")
def rider_arrived(req: ArrivedRequest) -> Dict[str, Any]:
    shipment = state.shipments.get(req.shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    now_ts = time.time()
    result = evaluate_truthgate(
        shipment=shipment,
        rider_lat=req.lat,
        rider_lng=req.lng,
        accuracy_m=req.accuracy,
        flags=req.flags.model_dump(),
        previous_scan=state.previous_scan,
        rider_rating=state.rider_rating,
        has_barometer=req.has_barometer,
        pressure_drop_pa=req.pressure_drop_pa,
        is_slightly_late=req.is_slightly_late,
        selfie_verified=req.selfie_verified,
        now_ts=now_ts,
    )

    state.previous_scan = {
        "shipment_id": req.shipment_id,
        "lat": req.lat,
        "lng": req.lng,
        "timestamp": now_ts,
    }
    state.arrived_location_by_shipment[req.shipment_id] = {
        "lat": req.lat,
        "lng": req.lng,
        "accuracy": req.accuracy,
        "selfie_data_url": req.selfie_data_url,
        "result": result,
    }
    # QR MUST STAY BLANK until rider explicitly confirms "Customer IS present"!
    state.active_qr_by_shipment.pop(req.shipment_id, None)
    state.customer_presence_by_shipment[req.shipment_id] = None
    state.current_customer_shipment_id = req.shipment_id
    shipment["last_decision"] = result["decision"]

    if not result["can_proceed"]:
        audit_event = state.audit.append(
            event_type="ARRIVAL_INSTANT_FLAG",
            shipment_id=req.shipment_id,
            decision="FAIL+FLAG",
            truth_score=result["truth_score"],
            reason=" | ".join(result["triggered_by"]),
            checks=result["checks"],
            evidence={
                "rider_lat": req.lat,
                "rider_lng": req.lng,
                "accuracy_m": req.accuracy,
                "flags": req.flags.model_dump(),
                "selfie_verified": req.selfie_verified,
                "selfie_data_url": req.selfie_data_url,
                "rider_rating": state.rider_rating,
            },
            flagged=True,
            flag_category="INSTANT_INTEGRITY_FLAG",
        )
        return {
            "shipment_id": req.shipment_id,
            "decision": "FAIL+FLAG",
            "truth_score": result["truth_score"],
            "benchmark": result["benchmark"],
            "human_needed": True,
            "can_proceed": False,
            "triggered_by": result["triggered_by"],
            "checks": result["checks"],
            "event_id": audit_event["event_id"],
        }

    audit_event = state.audit.append(
        event_type="ARRIVED",
        shipment_id=req.shipment_id,
        decision=result["decision"],
        truth_score=result["truth_score"],
        reason=" | ".join(result["triggered_by"]),
        checks=result["checks"],
        evidence={
            "rider_lat": req.lat,
            "rider_lng": req.lng,
            "accuracy_m": req.accuracy,
            "selfie_verified": req.selfie_verified,
            "selfie_data_url": req.selfie_data_url,
            "rider_rating": state.rider_rating,
        },
        flagged=result["human_needed"],
        flag_category="LOW_TRUTH_SCORE" if result["human_needed"] else None,
    )

    return {
        "shipment_id": req.shipment_id,
        "decision": result["decision"],
        "truth_score": result["truth_score"],
        "benchmark": result["benchmark"],
        "human_needed": result["human_needed"],
        "can_proceed": True,
        "rating_cushion_applied": result["rating_cushion_applied"],
        "triggered_by": result["triggered_by"],
        "checks": result["checks"],
        "event_id": audit_event["event_id"],
    }


@app.post("/api/presence")
def set_customer_presence(req: PresenceRequest) -> Dict[str, Any]:
    shipment = state.shipments.get(req.shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    arrival = state.arrived_location_by_shipment.get(req.shipment_id)
    if not arrival or not arrival["result"]["can_proceed"]:
        raise HTTPException(status_code=400, detail="Tap ARRIVED and pass integrity checks first.")

    state.customer_presence_by_shipment[req.shipment_id] = req.customer_present
    state.current_customer_shipment_id = req.shipment_id

    if req.customer_present:
        # Customer IS here -> generate QR on customer's phone ONLY!
        state.waiting_timers.pop(req.shipment_id, None)
        state.ai_calls_by_shipment.pop(req.shipment_id, None)
        state.issue_or_refresh_customer_qr(req.shipment_id)
        return {
            "ok": True,
            "customer_present": True,
            "message": "QR generated on customer's phone. Open scanner to complete handover.",
        }

    # Customer is NOT here -> keep QR blank, start Rs 5/min waiting timer + trigger AI Call
    state.active_qr_by_shipment.pop(req.shipment_id, None)
    now_ts = time.time()
    if req.shipment_id not in state.waiting_timers:
        state.waiting_timers[req.shipment_id] = {
            "started_at": now_ts,
            "ended_at": None,
            "credited": False,
        }

    state.ai_calls_by_shipment[req.shipment_id] = {
        "shipment_id": req.shipment_id,
        "status": "RINGING",  # RINGING | BRIDGED_TO_RIDER | CONFIRMED_UNAVAILABLE
        "started_at": now_ts,
        "ring_count": config.AI_CALL_RING_COUNT,
        "ring_seconds": config.AI_CALL_RING_SECONDS,
        "prompt": f"Hello {shipment['consignee_name']}, Blue Dart AI check: Are you currently at the delivery location for {req.shipment_id}?",
        "customer_response": None,
        "gate_call_logged": False,
    }

    state.audit.append(
        event_type="AI_CALL_TRIGGERED",
        shipment_id=req.shipment_id,
        decision="VERIFY",
        truth_score=arrival["result"]["truth_score"],
        reason="Customer marked Not There -> Rs 5/min waiting timer started & AI call ringing (2x15s)",
        evidence={"waiting_rate_rs_per_min": config.WAITING_RATE_RS_PER_MIN},
        flagged=False,
    )

    return {
        "ok": True,
        "customer_present": False,
        "waiting_timer": state.compute_waiting_payout(req.shipment_id),
        "ai_call": state.ai_calls_by_shipment[req.shipment_id],
    }


@app.get("/api/rider/live-status/{shipment_id}")
def get_rider_live_status(shipment_id: str) -> Dict[str, Any]:
    """Lets the rider app see live waiting timer accrual & AI call status (NEVER QR!)."""
    return {
        "shipment_id": shipment_id,
        "waiting_timer": state.compute_waiting_payout(shipment_id),
        "ai_call": state.ai_calls_by_shipment.get(shipment_id),
    }


@app.post("/api/waiting/fast-forward")
def fast_forward_waiting_timer(req: WaitFastForwardRequest) -> Dict[str, Any]:
    """Advance the active waiting timer for demo purposes (up to WAITING_MAX_MINUTES)."""
    timer = state.waiting_timers.get(req.shipment_id)
    if not timer:
        raise HTTPException(status_code=400, detail="No active waiting timer for this shipment.")
    if timer.get("ended_at") is None:
        max_sec = config.WAITING_MAX_MINUTES * 60.0
        now_ts = time.time()
        current_elapsed = max(0.0, now_ts - timer["started_at"])
        next_elapsed = min(max_sec, current_elapsed + max(1, req.seconds))
        timer["started_at"] = now_ts - next_elapsed
    return {"ok": True, "waiting_timer": state.compute_waiting_payout(req.shipment_id)}


@app.post("/api/call/gate-entry")
def log_gate_entry_call(req: GateCallRequest) -> Dict[str, Any]:
    ai_call = state.ai_calls_by_shipment.get(req.shipment_id)
    if ai_call:
        ai_call["gate_call_logged"] = True
    evt = state.audit.append(
        event_type="GATE_ENTRY_CALL",
        shipment_id=req.shipment_id,
        decision="PASS",
        reason="Rider called customer directly due to apartment gate entry restriction",
        flagged=False,
    )
    return {"ok": True, "event_id": evt["event_id"]}


# ==============================================================================
# PATH A: QR DELIVERY VERIFICATION
# ==============================================================================
def _process_qr_delivery(shipment_id: str, qr_token: str) -> Dict[str, Any]:
    shipment = state.shipments.get(shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    arrival = state.arrived_location_by_shipment.get(shipment_id)
    if not arrival or not arrival["result"]["can_proceed"]:
        raise HTTPException(status_code=400, detail="Arrival integrity checks must pass first.")

    ok, reason, payload = verify_qr_token(qr_token, shipment_id, state.used_nonces)
    if not ok:
        audit_event = state.audit.append(
            event_type="QR_REJECTED",
            shipment_id=shipment_id,
            decision="FAIL+FLAG",
            truth_score=0,
            reason=reason,
            checks=arrival["result"]["checks"],
            evidence={"qr_verification": "REJECTED"},
            flagged=True,
            flag_category="QR_VERIFICATION_FAILED",
        )
        raise HTTPException(
            status_code=400,
            detail={"message": reason, "event_id": audit_event["event_id"], "decision": "FAIL+FLAG"},
        )

    state.used_nonces.add(payload["nonce"])
    state.active_qr_by_shipment.pop(shipment_id, None)
    shipment["status"] = "DELIVERED"
    state.rider_credits += 1

    truth_score = arrival["result"]["truth_score"]
    final_decision = "VERIFY" if arrival["result"]["human_needed"] else "PASS"
    shipment["last_decision"] = final_decision

    audit_event = state.audit.append(
        event_type="DELIVERED",
        shipment_id=shipment_id,
        decision=final_decision,
        truth_score=truth_score,
        reason=f"On-spot customer QR scanned & verified (Truth Score {truth_score}/100)",
        checks=arrival["result"]["checks"],
        evidence={
            "qr_verification": "VALID",
            "nonce_prefix": payload["nonce"][:8] + "...",
            "rider_credit_awarded": "+1 (Verified Delivered)",
        },
        flagged=arrival["result"]["human_needed"],
        flag_category="LOW_TRUTH_SCORE" if arrival["result"]["human_needed"] else None,
    )

    return {
        "ok": True,
        "shipment_id": shipment_id,
        "status": "DELIVERED",
        "decision": final_decision,
        "truth_score": truth_score,
        "reason": reason,
        "event_id": audit_event["event_id"],
    }


@app.post("/api/deliver")
def deliver_shipment(req: DeliverRequest) -> Dict[str, Any]:
    return _process_qr_delivery(req.shipment_id, req.qr_token)


@app.post("/api/deliver/simulate")
def simulate_deliver(req: SimulateDeliverRequest) -> Dict[str, Any]:
    if req.mode == "expired":
        expired_data = generate_qr_token(req.shipment_id, ttl_seconds=-15)
        return _process_qr_delivery(req.shipment_id, expired_data["token"])
    if req.mode == "tampered":
        valid = state.active_qr_by_shipment.get(req.shipment_id)
        base_token = valid["token"] if valid else generate_qr_token(req.shipment_id)["token"]
        tampered = base_token[:-4] + ("0000" if not base_token.endswith("0000") else "1111")
        return _process_qr_delivery(req.shipment_id, tampered)

    active = state.active_qr_by_shipment.get(req.shipment_id)
    if not active:
        raise HTTPException(
            status_code=400,
            detail="Customer QR is blank. Tap ARRIVED and choose 'Yes — Customer Present' first.",
        )
    active = state.issue_or_refresh_customer_qr(req.shipment_id)
    return _process_qr_delivery(req.shipment_id, active["token"])


# ==============================================================================
# PATH B: 4 PHOTOS + SILENT TRUTH SCORE + AI CALL + WAITING COMPENSATION
# ==============================================================================
def _decode_data_url_bytes(data_url: str) -> bytes:
    if "," in data_url:
        _, b64_part = data_url.split(",", 1)
    else:
        b64_part = data_url
    return base64.b64decode(b64_part)


@app.post("/api/undelivered")
def mark_undelivered(req: UndeliveredRequest) -> Dict[str, Any]:
    shipment = state.shipments.get(req.shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    if len(req.photos) != len(config.REQUIRED_PHOTO_SLOTS):
        raise HTTPException(
            status_code=400,
            detail=f"All 4 photos required: {', '.join(config.REQUIRED_PHOTO_SLOTS)}",
        )
    if {p.slot for p in req.photos} != set(config.REQUIRED_PHOTO_SLOTS):
        raise HTTPException(
            status_code=400,
            detail=f"Required slots: {', '.join(config.REQUIRED_PHOTO_SLOTS)}",
        )

    # 1. Check duplicate / recycled photo SHA-256 hashes
    batch_hashes: set = set()
    processed_photos: List[Dict[str, Any]] = []
    for photo in req.photos:
        try:
            raw_bytes = _decode_data_url_bytes(photo.data_url)
            if len(raw_bytes) < 16:
                raise ValueError("Empty image")
        except Exception:
            raise HTTPException(status_code=400, detail=f"Invalid photo for '{photo.slot}'")

        img_hash = compute_bytes_sha256(raw_bytes)
        if img_hash in batch_hashes or img_hash in state.seen_photo_hashes:
            prior = state.seen_photo_hashes.get(img_hash, req.shipment_id)
            reason = f"Instant Flag: Duplicate/recycled photo on '{photo.slot}' (hash {img_hash[:12]}... from {prior})"
            evt = state.audit.append(
                event_type="UNDELIVERED_FLAGGED",
                shipment_id=req.shipment_id,
                decision="FAIL+FLAG",
                truth_score=15,
                reason=reason,
                evidence={"duplicate_slot": photo.slot, "duplicate_hash": img_hash},
                flagged=True,
                flag_category="DUPLICATE_PHOTO_HASH",
            )
            raise HTTPException(
                status_code=400,
                detail={"message": reason, "event_id": evt["event_id"], "decision": "FAIL+FLAG"},
            )
        batch_hashes.add(img_hash)
        processed_photos.append(
            {
                "slot": photo.slot,
                "data_url": photo.data_url,
                "timestamp": photo.timestamp,
                "lat": photo.lat,
                "lng": photo.lng,
                "accuracy": photo.accuracy,
                "sha256": img_hash,
            }
        )

    # 2. Run Two-Stage TruthGate Automated Check during photo submission
    tg = evaluate_truthgate(
        shipment=shipment,
        rider_lat=req.lat,
        rider_lng=req.lng,
        accuracy_m=req.accuracy,
        flags=req.flags.model_dump(),
        previous_scan=state.previous_scan,
        rider_rating=state.rider_rating,
        has_barometer=req.has_barometer,
        pressure_drop_pa=req.pressure_drop_pa,
        is_slightly_late=req.is_slightly_late,
        photo_clarity_ok=req.photo_clarity_ok,
        selfie_verified=req.selfie_verified,
    )

    if not tg["can_proceed"]:
        reason = " | ".join(tg["instant_flags"])
        evt = state.audit.append(
            event_type="UNDELIVERED_FLAGGED",
            shipment_id=req.shipment_id,
            decision="FAIL+FLAG",
            truth_score=tg["truth_score"],
            reason=f"Instant Flag -> Supervisor Involved: {reason}",
            checks=tg["checks"],
            evidence={"photos": processed_photos, "waiting_timer": state.compute_waiting_payout(req.shipment_id)},
            flagged=True,
            flag_category="INSTANT_INTEGRITY_FLAG",
        )
        raise HTTPException(
            status_code=400,
            detail={
                "message": f"Blocked & Escalated to Supervisor: {reason}",
                "event_id": evt["event_id"],
                "truth_score": tg["truth_score"],
                "decision": "FAIL+FLAG",
            },
        )

    # Commit photo hashes
    for p in processed_photos:
        state.seen_photo_hashes[p["sha256"]] = req.shipment_id

    # Finalize waiting timer & payout (credited if AI call confirmed unavailable / unanswered)
    ai_call = state.ai_calls_by_shipment.get(req.shipment_id)
    timer = state.waiting_timers.get(req.shipment_id)
    credited = False
    if timer:
        timer["ended_at"] = time.time()
        if not ai_call or ai_call["status"] in ("CONFIRMED_UNAVAILABLE", "RINGING"):
            timer["credited"] = True
            credited = True
    payout = state.compute_waiting_payout(req.shipment_id)
    if credited:
        state.waiting_wallet_rs += payout["amount_rs"]

    # Verified Undelivered = Verified Delivered (+1 credit if verified claim)
    if not tg["human_needed"]:
        state.rider_credits += 1

    state.active_qr_by_shipment.pop(req.shipment_id, None)
    shipment["status"] = "UNDELIVERED"
    shipment["last_decision"] = tg["decision"]

    if tg["human_needed"]:
        summary_reason = (
            f"Truth Score {tg['truth_score']}/100 (< {tg['benchmark']}) — "
            "Flagged for Real Supervisor Review"
        )
    else:
        summary_reason = (
            f"Verified Undelivered (Truth Score {tg['truth_score']}/100 >= {tg['benchmark']}, "
            "no human needed; equal credit awarded)"
        )

    evt = state.audit.append(
        event_type="UNDELIVERED",
        shipment_id=req.shipment_id,
        decision=tg["decision"],
        truth_score=tg["truth_score"],
        reason=summary_reason,
        checks=tg["checks"],
        evidence={
            "photos": processed_photos,
            "ai_call": ai_call,
            "waiting_payout": payout,
            "rider_credit_awarded": "+1 (Verified Undelivered = Delivered)" if not tg["human_needed"] else "Pending Supervisor",
        },
        flagged=tg["human_needed"],
        flag_category="LOW_TRUTH_SCORE" if tg["human_needed"] else None,
    )

    return {
        "ok": True,
        "shipment_id": req.shipment_id,
        "status": "UNDELIVERED",
        "decision": tg["decision"],
        "truth_score": tg["truth_score"],
        "human_needed": tg["human_needed"],
        "waiting_payout": payout,
        "ai_call": ai_call,
        "event_id": evt["event_id"],
    }


# ==============================================================================
# CUSTOMER VIEW ENDPOINTS (NO WHATSAPP — QR WHEN PRESENT + AI VOICE CALL)
# ==============================================================================
@app.get("/api/customer/state")
def get_customer_state(shipment_id: Optional[str] = Query(default=None)) -> Dict[str, Any]:
    target_id = shipment_id or state.current_customer_shipment_id or "BD-8849201"
    shipment = state.shipments.get(target_id)
    if not shipment:
        target_id = "BD-8849201"
        shipment = state.shipments[target_id]

    # QR is ONLY populated if rider tapped ARRIVED AND confirmed Customer IS Present!
    active_qr_payload = None
    if (
        shipment["status"] == "OUT_FOR_DELIVERY"
        and state.customer_presence_by_shipment.get(target_id) is True
        and target_id in state.active_qr_by_shipment
    ):
        qr_data = state.issue_or_refresh_customer_qr(target_id)
        now = int(time.time())
        active_qr_payload = {
            "token": qr_data["token"],
            "qr_svg_uri": qr_data["qr_svg_uri"],
            "expires_at": qr_data["expires_at"],
            "seconds_remaining": max(0, qr_data["expires_at"] - now),
            "ttl_seconds": qr_data["ttl_seconds"],
            "nonce_short": qr_data["payload"]["nonce"][:8],
        }

    return {
        "shipment": shipment,
        "all_shipments": [
            {"id": s["id"], "consignee_name": s["consignee_name"], "status": s["status"]}
            for s in state.shipments.values()
        ],
        "customer_present": state.customer_presence_by_shipment.get(target_id),
        "active_qr": active_qr_payload,
        "ai_call": state.ai_calls_by_shipment.get(target_id),
        "waiting_timer": state.compute_waiting_payout(target_id),
        "rider_phone_masked": state.rider_phone_masked,
    }


@app.post("/api/customer/ai-call/respond")
def customer_ai_call_respond(req: AiCallRespondRequest) -> Dict[str, Any]:
    shipment = state.shipments.get(req.shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    ai_call = state.ai_calls_by_shipment.get(req.shipment_id)
    if not ai_call:
        raise HTTPException(status_code=400, detail="No active AI call for this shipment.")

    if req.outcome == "yes_at_location":
        ai_call["status"] = "BRIDGED_TO_RIDER"
        ai_call["customer_response"] = "YES — I am at the delivery location (connecting live to rider)"
        # Location misunderstanding resolved: stop waiting fee (customer IS there)
        timer = state.waiting_timers.get(req.shipment_id)
        if timer:
            timer["ended_at"] = time.time()
            timer["credited"] = False
        evt = state.audit.append(
            event_type="AI_CALL_BRIDGED",
            shipment_id=req.shipment_id,
            decision="PASS",
            truth_score=95,
            reason="Customer answered YES (at location) -> AI bridged live call to rider for clarification",
            evidence={"ai_call_outcome": req.outcome},
            flagged=False,
        )
    else:
        ai_call["status"] = "CONFIRMED_UNAVAILABLE"
        ai_call["customer_response"] = (
            "NO — Not at location" if req.outcome == "no_unavailable" else "No answer after 2x15s rings"
        )
        timer = state.waiting_timers.get(req.shipment_id)
        if timer:
            timer["credited"] = True
        evt = state.audit.append(
            event_type="AI_CALL_CONFIRMED_AWAY",
            shipment_id=req.shipment_id,
            decision="PASS",
            truth_score=92,
            reason=f"AI call confirmed unavailability ({ai_call['customer_response']}) — no rider flag; Rs 5/min wait credited",
            evidence={"ai_call_outcome": req.outcome},
            flagged=False,
        )

    return {"ok": True, "ai_call": ai_call, "event_id": evt["event_id"]}


@app.post("/api/traffic/check")
def check_traffic(req: TrafficCheckRequest) -> Dict[str, Any]:
    cond = req.condition if req.condition in ("light", "moderate", "heavy") else "moderate"
    state.traffic_level = cond
    profiles = {
        "light": {"eta_multiplier": 1.0, "congestion_pct": 18, "recommended_shed": 0, "summary": "Clear corridors — normal daily route load"},
        "moderate": {"eta_multiplier": 1.35, "congestion_pct": 48, "recommended_shed": 0, "summary": "Moderate arterial slowdown — standard SLA"},
        "heavy": {"eta_multiplier": 1.85, "congestion_pct": 84, "recommended_shed": 2, "summary": "Heavy corridor congestion — 1-2 order no-fault relief eligible"},
    }
    return {"ok": True, "condition": cond, **profiles[cond]}


@app.post("/api/supervisor/resolve")
def resolve_supervisor_flag(req: SupervisorResolveRequest) -> Dict[str, Any]:
    shipment = state.shipments.get(req.shipment_id)
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    if req.resolution not in ("ai_error_pay", "approve_override", "confirm_fraud"):
        raise HTTPException(status_code=400, detail="Invalid resolution action")

    arrival = state.arrived_location_by_shipment.get(req.shipment_id)

    if req.resolution == "ai_error_pay":
        state.daily_pay_protected = True
        state.ai_error_clearances += 1
        if arrival:
            arrival["result"]["can_proceed"] = True
            arrival["result"]["human_needed"] = False
            arrival["result"]["decision"] = "PASS"
        shipment["last_decision"] = "PASS"
        evt = state.audit.append(
            event_type="SUPERVISOR_AI_ERROR_CLEARED",
            shipment_id=req.shipment_id,
            decision="PASS",
            truth_score=100,
            reason=req.note or "Supervisor confirmed AI/sensor error — full daily pay protected, zero penalty",
            evidence={"resolved_event_id": req.event_id, "daily_pay_protected": True},
            flagged=False,
        )
    elif req.resolution == "approve_override":
        if arrival:
            arrival["result"]["can_proceed"] = True
            arrival["result"]["human_needed"] = False
            arrival["result"]["decision"] = "PASS"
        shipment["last_decision"] = "PASS"
        evt = state.audit.append(
            event_type="SUPERVISOR_APPROVED",
            shipment_id=req.shipment_id,
            decision="PASS",
            truth_score=85,
            reason=req.note or "Supervisor manually verified rider evidence and cleared handover",
            evidence={"resolved_event_id": req.event_id},
            flagged=False,
        )
    else:
        if arrival:
            arrival["result"]["can_proceed"] = False
        shipment["last_decision"] = "FAIL+FLAG"
        evt = state.audit.append(
            event_type="SUPERVISOR_FRAUD_CONFIRMED",
            shipment_id=req.shipment_id,
            decision="FAIL+FLAG",
            truth_score=0,
            reason=req.note or "Supervisor confirmed integrity violation — bonus hold applied",
            evidence={"resolved_event_id": req.event_id},
            flagged=False,
        )

    res_record = {
        "event_id": req.event_id,
        "shipment_id": req.shipment_id,
        "resolution": req.resolution,
        "resolved_by_event_id": evt["event_id"],
        "timestamp": time.time(),
    }
    state.supervisor_resolutions[req.event_id] = res_record
    return {"ok": True, "resolution": res_record, "summary": state.summary_counts()}


# ==============================================================================
# SUPERVISOR DASHBOARD ENDPOINT
# ==============================================================================
@app.get("/api/dashboard")
def get_dashboard() -> Dict[str, Any]:
    events_newest_first = list(reversed(state.audit.events))
    flagged_exceptions = [e for e in events_newest_first if e.get("flagged")]
    return {
        "summary": state.summary_counts(),
        "rider_rating": state.rider_rating,
        "carryover_orders": state.carryover_orders,
        "supervisor_resolutions": state.supervisor_resolutions,
        "traffic_level": state.traffic_level,
        "chain_status": state.audit.verify_chain(),
        "events": events_newest_first,
        "flagged_exceptions": flagged_exceptions,
        "shipments": list(state.shipments.values()),
        "server_time": time.time(),
    }

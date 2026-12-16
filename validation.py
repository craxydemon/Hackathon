"""TruthGate scoring engine, cryptographic QR token, and hash-chained audit log."""

import base64
import hashlib
import hmac
import json
import math
import secrets
import time
from typing import Any, Dict, List, Optional, Tuple

import config

try:
    import segno
except ImportError:
    segno = None

GENESIS_HASH = "0" * 64


def haversine_meters(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate great-circle distance in meters between two WGS84 coordinates."""
    r = 6371000.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lng2 - lng1)
    a = (
        math.sin(d_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return r * c


def evaluate_truthgate(
    *,
    shipment: Dict[str, Any],
    rider_lat: float,
    rider_lng: float,
    accuracy_m: Optional[float],
    flags: Dict[str, bool],
    previous_scan: Optional[Dict[str, Any]],
    rider_rating: float = 4.8,
    has_barometer: bool = True,
    pressure_drop_pa: Optional[float] = 48.0,
    expected_floor: int = 4,
    is_slightly_late: bool = False,
    photo_clarity_ok: bool = True,
    selfie_verified: bool = True,
    now_ts: Optional[float] = None,
) -> Dict[str, Any]:
    """
    Two-stage TruthGate check:
      Stage 1: Instant hard-fail integrity checks (rooted, mock GPS,
               unverified partner selfie, accuracy=0, impossible travel).
               Any hard fail -> instant flag, real supervisor involved.
      Stage 2: Weighted Truth Score (0-100):
               - Geofencing (35 pts: full inside 100m, mild deduction up to 400m, 0 beyond)
               - Average Travel Speed & Delivery Timing (30 pts)
               - Barometer / Altitude (20 pts; skipped fairly if phone lacks barometer)
               - Device, Selfie & Photo Integrity (15 pts)
               4-5 star riders get no flag/penalty for minor lateness.
    """
    now_ts = now_ts if now_ts is not None else time.time()

    rooted = bool(flags.get("rooted", False))
    bootloader_unlocked = bool(flags.get("bootloader_unlocked", False))
    mock_location = bool(flags.get("mock_location", False))

    # --- Travel speed vs previous scan ---
    implied_speed_kmh = 0.0
    travel_dist_km = 0.0
    elapsed_s = 0.0
    if previous_scan is not None:
        travel_dist_m = haversine_meters(
            previous_scan["lat"], previous_scan["lng"], rider_lat, rider_lng
        )
        travel_dist_km = travel_dist_m / 1000.0
        elapsed_s = max(0.0, now_ts - float(previous_scan["timestamp"]))
        if elapsed_s < 1.0 and travel_dist_m > 50.0:
            implied_speed_kmh = 9999.0
        elif elapsed_s > 0.0:
            implied_speed_kmh = travel_dist_km / (elapsed_s / 3600.0)

    # --- Stage 1: Hardcore instant flags ---
    instant_flags: List[str] = []
    if rooted:
        instant_flags.append("Rooted Android / cloned app detected")
    if bootloader_unlocked:
        instant_flags.append("Bootloader unlocked / device integrity compromised")
    if mock_location:
        instant_flags.append("Mock / spoofed GPS provider detected")
    if not selfie_verified:
        instant_flags.append("Verification selfie failed — partner identity unconfirmed")
    if accuracy_m is not None and accuracy_m == 0:
        instant_flags.append("Spoof heuristic: GPS accuracy reported as exactly 0.0m")
    if implied_speed_kmh > config.IMPOSSIBLE_TRAVEL_SPEED_KMH:
        instant_flags.append(
            f"Impossible average travel speed: {implied_speed_kmh:.1f} km/h (> {config.IMPOSSIBLE_TRAVEL_SPEED_KMH:.0f} km/h)"
        )
    if previous_scan is not None:
        same_coords = rider_lat == previous_scan["lat"] and rider_lng == previous_scan["lng"]
        if same_coords and previous_scan["shipment_id"] != shipment["id"]:
            instant_flags.append(
                f"Spoof heuristic: Identical coordinates to {previous_scan['shipment_id']}"
            )

    # --- Stage 2: Weighted Truth Score (0-100) ---
    # 1) Geofencing (35 pts)
    distance_m = haversine_meters(rider_lat, rider_lng, shipment["lat"], shipment["lng"])
    if distance_m <= config.GEOFENCE_RADIUS_METERS:
        geo_pts = 35
        geo_status = "PASS"
        geo_reason = f"Inside geofence ({distance_m:.1f}m <= {config.GEOFENCE_RADIUS_METERS:.0f}m) — full 35/35"
    elif distance_m <= config.GEOFENCE_SOFT_DRIFT_METERS:
        # Mild deduction for Indian map-pin drift (101m..400m -> 24..15 pts)
        ratio = (distance_m - config.GEOFENCE_RADIUS_METERS) / (
            config.GEOFENCE_SOFT_DRIFT_METERS - config.GEOFENCE_RADIUS_METERS
        )
        geo_pts = max(14, round(26 - ratio * 12))
        geo_status = "WARN"
        geo_reason = f"Soft boundary drift ({distance_m:.1f}m; partial {geo_pts}/35)"
    else:
        geo_pts = 0
        geo_status = "FAIL"
        geo_reason = f"Far outside geofence ({distance_m:.1f}m > {config.GEOFENCE_SOFT_DRIFT_METERS:.0f}m) — 0/35"
        instant_flags.append(f"Outside max geofence zone ({distance_m:.1f}m)")

    # 2) Average Travel Speed & Delivery Timing (30 pts)
    rating_cushion_applied = False
    if implied_speed_kmh > config.IMPOSSIBLE_TRAVEL_SPEED_KMH:
        speed_pts = 0
        speed_status = "FAIL"
        speed_reason = f"Unrealistic speed {implied_speed_kmh:.1f} km/h — 0/30"
    elif is_slightly_late and rider_rating >= config.RIDER_GOOD_RATING_MIN:
        speed_pts = 30
        speed_status = "PASS"
        rating_cushion_applied = True
        speed_reason = f"Slightly late, protected by {rider_rating:.1f}★ cushion (no penalty) — 30/30"
    elif is_slightly_late and rider_rating < config.RIDER_GOOD_RATING_MIN:
        speed_pts = 15
        speed_status = "WARN"
        speed_reason = f"Late delivery with low rating ({rider_rating:.1f}★ < 4.0★) — 15/30"
    else:
        speed_pts = 30
        speed_status = "PASS"
        speed_reason = (
            f"Normal pace ({implied_speed_kmh:.1f} km/h, {rider_rating:.1f}★ rider) — 30/30"
        )

    # 3) Barometer / Altitude (20 pts — skipped fairly if no barometer)
    if not has_barometer:
        baro_pts = 20
        baro_status = "PASS"
        baro_reason = "No barometer sensor on phone — fairly skipped (20/20)"
    elif expected_floor >= 3 and pressure_drop_pa is not None and pressure_drop_pa < 8.0:
        baro_pts = 4
        baro_status = "WARN"
        baro_reason = (
            f"Possible lobby dump: {pressure_drop_pa:.0f} Pa drop for floor {expected_floor} — 4/20"
        )
    else:
        baro_pts = 20
        baro_status = "PASS"
        baro_reason = f"Altitude verified ({pressure_drop_pa or 0:.0f} Pa pressure delta) — 20/20"

    # 4) Photo Clarity & GPS Accuracy / Device Integrity (15 pts)
    integrity_pts = 15
    integrity_notes: List[str] = []
    if accuracy_m is not None and accuracy_m > config.GPS_ACCURACY_WARN_METERS:
        integrity_pts -= 5
        integrity_notes.append(f"weak GPS accuracy ({accuracy_m:.0f}m)")
    if not photo_clarity_ok:
        integrity_pts -= 10
        integrity_notes.append("blurry/unclear photo")
    if instant_flags:
        integrity_pts = 0
        integrity_status = "FAIL"
        integrity_reason = "; ".join(instant_flags)
    elif integrity_notes:
        integrity_status = "WARN"
        integrity_reason = f"Minor deductions ({', '.join(integrity_notes)}) — {integrity_pts}/15"
    else:
        integrity_status = "PASS"
        integrity_reason = "Device & capture integrity clean — 15/15"

    truth_score = max(0, min(100, geo_pts + speed_pts + baro_pts + integrity_pts))
    if instant_flags:
        truth_score = min(truth_score, 35)

    # Combine decision
    if instant_flags:
        decision = "FAIL+FLAG"
        human_needed = True
        triggered_by = instant_flags
    elif truth_score < config.TRUTH_SCORE_BENCHMARK:
        decision = "VERIFY"
        human_needed = True
        triggered_by = [
            f"Truth Score {truth_score}/100 below {config.TRUTH_SCORE_BENCHMARK} benchmark — Real supervisor review"
        ]
    else:
        decision = "PASS"
        human_needed = False
        triggered_by = [
            f"Truth Score {truth_score}/100 (>= {config.TRUTH_SCORE_BENCHMARK}) — Verified Claim (no human needed)"
        ]

    checks = {
        "geofence": {
            "name": "Geofencing",
            "status": geo_status,
            "score": geo_pts,
            "max_score": 35,
            "distance_m": round(distance_m, 1),
            "accuracy_m": round(accuracy_m, 1) if accuracy_m is not None else None,
            "reason": geo_reason,
        },
        "speed_timing": {
            "name": "Avg Travel Speed & Timing",
            "status": speed_status,
            "score": speed_pts,
            "max_score": 30,
            "implied_speed_kmh": round(implied_speed_kmh, 1),
            "rating_cushion_applied": rating_cushion_applied,
            "reason": speed_reason,
        },
        "barometer": {
            "name": "Barometer / Altitude",
            "status": baro_status,
            "score": baro_pts,
            "max_score": 20,
            "has_barometer": has_barometer,
            "pressure_drop_pa": pressure_drop_pa,
            "reason": baro_reason,
        },
        "device_trust": {
            "name": "Device Trust & Instant Flags",
            "status": integrity_status,
            "score": integrity_pts,
            "max_score": 15,
            "instant_flags": instant_flags,
            "selfie_verified": selfie_verified,
            "reason": integrity_reason,
        },
    }

    return {
        "decision": decision,
        "truth_score": truth_score,
        "benchmark": config.TRUTH_SCORE_BENCHMARK,
        "human_needed": human_needed,
        "can_proceed": len(instant_flags) == 0,
        "instant_flags": instant_flags,
        "rating_cushion_applied": rating_cushion_applied,
        "triggered_by": triggered_by,
        "checks": checks,
    }


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def _b64url_decode(text: str) -> bytes:
    padding = "=" * ((4 - len(text) % 4) % 4)
    return base64.urlsafe_b64decode((text + padding).encode("ascii"))


def _sign_payload(payload_b64: str) -> str:
    return hmac.new(
        config.HMAC_SECRET.encode("utf-8"),
        payload_b64.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


def generate_qr_token(shipment_id: str, ttl_seconds: int = config.QR_TTL_SECONDS) -> Dict[str, Any]:
    """Generate an on-spot HMAC-signed QR token for the customer screen."""
    now = int(time.time())
    exp = now + int(ttl_seconds)
    nonce = secrets.token_hex(12)
    payload = {
        "shipment_id": shipment_id,
        "nonce": nonce,
        "iat": now,
        "exp": exp,
    }
    payload_bytes = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8")
    payload_b64 = _b64url_encode(payload_bytes)
    sig = _sign_payload(payload_b64)
    token = f"BDQR1.{payload_b64}.{sig}"

    qr_svg_uri = None
    if segno is not None:
        qr_svg_uri = segno.make(token, error="m").svg_data_uri(scale=6, border=2)

    return {
        "token": token,
        "payload": payload,
        "sig": sig,
        "qr_svg_uri": qr_svg_uri,
        "expires_at": exp,
        "ttl_seconds": ttl_seconds,
    }


def verify_qr_token(
    token: str, expected_shipment_id: str, used_nonces: set
) -> Tuple[bool, str, Optional[Dict[str, Any]]]:
    """Verify HMAC signature, shipment match, expiry, and single-use nonce."""
    if not token or not isinstance(token, str):
        return False, "Missing or empty QR token", None

    parts = token.strip().split(".")
    if len(parts) != 3 or parts[0] != "BDQR1":
        return False, "Malformed QR token format", None

    _, payload_b64, provided_sig = parts
    expected_sig = _sign_payload(payload_b64)
    if not hmac.compare_digest(provided_sig, expected_sig):
        return False, "Invalid HMAC signature (possible forged or tampered QR)", None

    try:
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    except Exception:
        return False, "Corrupted QR token payload", None

    if payload.get("shipment_id") != expected_shipment_id:
        return (
            False,
            f"QR shipment mismatch (token for {payload.get('shipment_id')}, expected {expected_shipment_id})",
            payload,
        )

    now = int(time.time())
    exp = int(payload.get("exp", 0))
    if now > exp:
        return False, f"QR token expired ({now - exp}s past expiry)", payload

    nonce = payload.get("nonce")
    if not nonce or nonce in used_nonces:
        return False, "QR token nonce already used (replay attempt blocked)", payload

    return True, "QR token verified (valid HMAC, active TTL, unused nonce, shipment matched)", payload


def compute_bytes_sha256(raw_bytes: bytes) -> str:
    return hashlib.sha256(raw_bytes).hexdigest()


class AuditChain:
    """Tamper-evident hash-chained in-memory audit log."""

    def __init__(self) -> None:
        self.events: List[Dict[str, Any]] = []

    @staticmethod
    def _compute_hash(prev_hash: str, event_body: Dict[str, Any]) -> str:
        canonical = json.dumps(event_body, sort_keys=True, separators=(",", ":"))
        return hashlib.sha256((prev_hash + canonical).encode("utf-8")).hexdigest()

    def append(
        self,
        *,
        event_type: str,
        shipment_id: str,
        decision: str,
        reason: str,
        truth_score: Optional[int] = None,
        checks: Optional[Dict[str, Any]] = None,
        evidence: Optional[Dict[str, Any]] = None,
        flagged: bool = False,
        flag_category: Optional[str] = None,
    ) -> Dict[str, Any]:
        prev_hash = self.events[-1]["event_hash"] if self.events else GENESIS_HASH
        seq = len(self.events) + 1
        event_body = {
            "seq": seq,
            "event_id": f"EVT-{seq:04d}",
            "timestamp": time.time(),
            "event_type": event_type,
            "shipment_id": shipment_id,
            "decision": decision,
            "truth_score": truth_score,
            "reason": reason,
            "checks": checks or {},
            "evidence": evidence or {},
            "flagged": flagged,
            "flag_category": flag_category,
            "prev_hash": prev_hash,
        }
        event_hash = self._compute_hash(prev_hash, event_body)
        record = {**event_body, "event_hash": event_hash}
        self.events.append(record)
        return record

    def verify_chain(self) -> Dict[str, Any]:
        expected_prev = GENESIS_HASH
        for idx, record in enumerate(self.events):
            if record.get("prev_hash") != expected_prev:
                return {"valid": False, "length": len(self.events), "broken_at_index": idx}
            body = {k: v for k, v in record.items() if k != "event_hash"}
            recomputed = self._compute_hash(expected_prev, body)
            if record.get("event_hash") != recomputed:
                return {"valid": False, "length": len(self.events), "broken_at_index": idx}
            expected_prev = record["event_hash"]
        return {"valid": True, "length": len(self.events), "broken_at_index": None}

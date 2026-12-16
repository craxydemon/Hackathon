"""In-memory application state for TruthGate — No Proof, No Status."""

import time
from typing import Any, Dict, List, Optional

import config
from seed import get_seed_shipments
from validation import AuditChain, generate_qr_token


class AppState:
    """Holds all runtime prototype state in memory with a clean reset()."""

    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self.shipments: Dict[str, Dict[str, Any]] = {
            s["id"]: s for s in get_seed_shipments()
        }
        self.audit = AuditChain()

        # Rider incentive state
        self.rider_rating: float = 4.8
        self.rider_credits: int = 0  # Verified Delivered + Verified Undelivered equal credits
        self.waiting_wallet_rs: float = 0.0
        self.carryover_orders: List[str] = []
        self.daily_pay_protected: bool = False
        self.ai_error_clearances: int = 0
        self.traffic_level: str = "moderate"
        self.rider_phone_masked: str = "+91 98201 44***"
        self.supervisor_resolutions: Dict[str, Dict[str, Any]] = {}

        # Active QR tokens keyed by shipment_id.
        # Generated ONLY when rider taps ARRIVED and confirms Customer IS Present.
        self.active_qr_by_shipment: Dict[str, Dict[str, Any]] = {}
        self.used_nonces: set = set()
        self.current_customer_shipment_id: Optional[str] = None

        # Arrival & Path B state
        self.previous_scan: Optional[Dict[str, Any]] = None
        self.arrived_location_by_shipment: Dict[str, Dict[str, Any]] = {}
        self.customer_presence_by_shipment: Dict[str, Optional[bool]] = {}
        self.seen_photo_hashes: Dict[str, str] = {}

        # Waiting timer (Rs 5/min, max 10 min) & Automated AI Call (2 x 15s rings)
        self.waiting_timers: Dict[str, Dict[str, Any]] = {}
        self.ai_calls_by_shipment: Dict[str, Dict[str, Any]] = {}

        self.dispute_count: int = 0

    def issue_or_refresh_customer_qr(self, shipment_id: str) -> Dict[str, Any]:
        """Generate or auto-refresh the customer's active QR token (only if customer is present)."""
        existing = self.active_qr_by_shipment.get(shipment_id)
        now = int(time.time())
        if existing is None or now >= existing["expires_at"]:
            qr_data = generate_qr_token(shipment_id, ttl_seconds=config.QR_TTL_SECONDS)
            self.active_qr_by_shipment[shipment_id] = qr_data
            return qr_data
        return existing

    def compute_waiting_payout(self, shipment_id: str) -> Dict[str, Any]:
        timer = self.waiting_timers.get(shipment_id)
        if not timer:
            return {"elapsed_s": 0.0, "minutes_billed": 0.0, "amount_rs": 0.0, "credited": False}
        end_ts = timer.get("ended_at") or time.time()
        elapsed_s = max(0.0, end_ts - timer["started_at"])
        capped_minutes = min(float(config.WAITING_MAX_MINUTES), elapsed_s / 60.0)
        # Ensure visible demo progress (minimum 1 min billable if >= 5s waited in demo)
        amount_rs = round(capped_minutes * config.WAITING_RATE_RS_PER_MIN, 2)
        return {
            "started_at": timer["started_at"],
            "elapsed_s": round(elapsed_s, 1),
            "minutes_billed": round(capped_minutes, 2),
            "amount_rs": amount_rs,
            "rate_per_min": config.WAITING_RATE_RS_PER_MIN,
            "max_minutes": config.WAITING_MAX_MINUTES,
            "credited": timer.get("credited", False),
        }

    def summary_counts(self) -> Dict[str, Any]:
        events = self.audit.events
        blocked = sum(1 for e in events if e["decision"] == "FAIL+FLAG")
        verified = sum(1 for e in events if e["decision"] in ("PASS", "VERIFY"))
        return {
            "total_updates": len(events),
            "blocked": blocked,
            "verified": verified,
            "disputes": self.dispute_count,
            "rider_credits": self.rider_credits,
            "waiting_wallet_rs": round(self.waiting_wallet_rs, 2),
            "ai_error_clearances": self.ai_error_clearances,
            "daily_pay_protected": self.daily_pay_protected,
            "pending_reviews": sum(
                1
                for e in events
                if e.get("flagged") and e.get("event_id") not in self.supervisor_resolutions
            ),
        }


state = AppState()

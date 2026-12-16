"""
Configuration for "TruthGate — No Proof, No Status" (Blue Dart Delivery Validation).
Edit TEST_CONSIGNEE_LAT / TEST_CONSIGNEE_LNG below to place Shipment #1 near your location.
"""

# ==============================================================================
# CONFIGURABLE TEST CONSIGNEE LOCATION (Shipment #1: BD-8849201)
# ==============================================================================
TEST_CONSIGNEE_LAT = 19.065280
TEST_CONSIGNEE_LNG = 72.864420
TEST_CONSIGNEE_NAME = "Aarav Mehta"
TEST_CONSIGNEE_ADDRESS = "Flat 1402, Trade Centre, Bandra Kurla Complex, Mumbai 400051"

# ==============================================================================
# TRUTHGATE SCORING & VALIDATION THRESHOLDS
# ==============================================================================
GEOFENCE_RADIUS_METERS = 100.0
GEOFENCE_SOFT_DRIFT_METERS = 400.0  # Indian address pin drift tolerance (partial score)
GPS_ACCURACY_WARN_METERS = 50.0
IMPOSSIBLE_TRAVEL_SPEED_KMH = 80.0
TRUTH_SCORE_BENCHMARK = 70  # >= 70 = Verified Claim (no human); < 70 = Supervisor Review

# QR Token settings (generated ONLY after ARRIVED + Customer Present)
QR_TTL_SECONDS = 60
HMAC_SECRET = "bluedart-truthgate-hackathon-secret-2026"

# ==============================================================================
# WAITING TIMER & AUTOMATED AI VOICE CALL (Path B - Customer Not There)
# ==============================================================================
WAITING_RATE_RS_PER_MIN = 5.0
WAITING_MAX_MINUTES = 10

# AI call rings twice, 15s each in production (configurable for fast demo)
AI_CALL_RING_COUNT = 2
AI_CALL_RING_SECONDS = 15

# Required 4 surrounding photos when customer is NOT there
REQUIRED_PHOTO_SLOTS = [
    "Flat / Door",
    "The Parcel",
    "Nearest Road",
    "Building / Complex",
]

# Rider rating threshold (4-5 stars = no flag/consequence for minor lateness)
RIDER_GOOD_RATING_MIN = 4.0

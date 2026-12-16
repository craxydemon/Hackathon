"""Seed shipments for No Proof, No Status prototype."""

from copy import deepcopy
import config


def get_seed_shipments():
    """Return a fresh list of 5 seeded shipments."""
    return deepcopy(
        [
            {
                "id": "BD-8849201",
                "consignee_name": config.TEST_CONSIGNEE_NAME,
                "address": config.TEST_CONSIGNEE_ADDRESS,
                "phone_masked": "+91 98*** **410",
                "lat": config.TEST_CONSIGNEE_LAT,
                "lng": config.TEST_CONSIGNEE_LNG,
                "cod_amount": "Prepaid",
                "status": "OUT_FOR_DELIVERY",
                "last_decision": None,
                "is_test_shipment": True,
            },
            {
                "id": "BD-8849202",
                "consignee_name": "Priya Nair",
                "address": "14B, Seaface Residency, Worli, Mumbai 400018",
                "phone_masked": "+91 97*** **823",
                "lat": 19.009640,
                "lng": 72.815720,
                "cod_amount": "Rs. 1,450 COD",
                "status": "OUT_FOR_DELIVERY",
                "last_decision": None,
                "is_test_shipment": False,
            },
            {
                "id": "BD-8849203",
                "consignee_name": "Rohan Kulkarni",
                "address": "Plot 22, Sector 17, Vashi, Navi Mumbai 400703",
                "phone_masked": "+91 99*** **119",
                "lat": 19.075980,
                "lng": 72.998540,
                "cod_amount": "Prepaid",
                "status": "OUT_FOR_DELIVERY",
                "last_decision": None,
                "is_test_shipment": False,
            },
            {
                "id": "BD-8849204",
                "consignee_name": "Sneha Deshmukh",
                "address": "701, Hiranandani Gardens, Powai, Mumbai 400076",
                "phone_masked": "+91 96*** **552",
                "lat": 19.119680,
                "lng": 72.905120,
                "cod_amount": "Rs. 890 COD",
                "status": "OUT_FOR_DELIVERY",
                "last_decision": None,
                "is_test_shipment": False,
            },
            {
                "id": "BD-8849205",
                "consignee_name": "Vikramaditya Joshi",
                "address": "Suite 12, Nariman Point Business Hub, Mumbai 400021",
                "phone_masked": "+91 91*** **004",
                "lat": 18.925570,
                "lng": 72.824230,
                "cod_amount": "Prepaid",
                "status": "OUT_FOR_DELIVERY",
                "last_decision": None,
                "is_test_shipment": False,
            },
        ]
    )

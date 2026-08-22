from ai.analyzer import analyze_report


report = {
    "id": 201,
    "description": "50 people need food in Area A",
    "need_type": "food",
    "latitude": 12.2958,
    "longitude": 76.6394,
    "people_affected": 50,
    "urgency": "high",
    "waiting_minutes": 70,
    "resource_available": False,
    "quantity_required": 50,
    "quantity_available": 30
}


existing_reports = [
    {
        "id": 101,
        "description": "Food is required for 45 people in Area A",
        "need_type": "food",
        "latitude": 12.2965,
        "longitude": 12.6400,
        "people_affected": 45
    }
]


all_requests = [
    {
        "area": "Area A",
        "resource": "food",
        "quantity": 40
    },
    {
        "area": "Area B",
        "resource": "food",
        "quantity": 30
    }
]


available_resources = {
    "food": 50
}


teams = [
    {
        "name": "Team Alpha",
        "available": True,
        "resources": ["food", "water"],
        "distance_km": 2.4
    },
    {
        "name": "Team Beta",
        "available": True,
        "resources": ["food"],
        "distance_km": 5.8
    }
]


result = analyze_report(
    report=report,
    existing_reports=existing_reports,
    all_requests=all_requests,
    available_resources=available_resources,
    teams=teams
)


print("\n========== RELIEFMESH AI RESULT ==========\n")

print(result)
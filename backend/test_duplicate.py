from ai.duplicate import analyze_duplicate

new_report = {
    "description": "50 people need food in Area A",
    "need_type": "food",
    "latitude": 12.2958,
    "longitude": 76.6394,
    "people_affected": 50
}

existing_report = {
    "description": "Food is required for 45 people in Area A",
    "need_type": "food",
    "latitude": 12.2965,
    "longitude": 76.6400,
    "people_affected": 45
}

result = analyze_duplicate(new_report, existing_report)

print("\n========== DUPLICATE ANALYSIS ==========\n")

for key, value in result.items():
    print(f"{key}: {value}")
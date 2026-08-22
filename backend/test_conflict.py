from ai.conflict import detect_resource_conflict


requests = [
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


conflicts = detect_resource_conflict(
    requests,
    available_resources
)


print("\n========== RESOURCE CONFLICT ==========\n")

for conflict in conflicts:
    print("Resource:", conflict["resource"])
    print("Required:", conflict["total_required"])
    print("Available:", conflict["available"])
    print("Shortage:", conflict["shortage"])
    print("Conflict:", conflict["conflict"])
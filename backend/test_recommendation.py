from ai.recommendation import recommend_team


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
    },
    {
        "name": "Team Gamma",
        "available": False,
        "resources": ["food", "water"],
        "distance_km": 1.2
    }
]


result = recommend_team(
    teams=teams,
    required_resource="food",
    priority="CRITICAL"
)


print("\n========== TEAM RECOMMENDATION ==========\n")

print("Recommended Team:", result["recommended_team"])
print("Distance:", result["distance_km"], "km")
print("Priority:", result["priority"])
print("Message:", result["message"])
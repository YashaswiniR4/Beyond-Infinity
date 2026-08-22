def recommend_team(
    teams: list,
    required_resource: str,
    priority: str
) -> dict:
    """
    Recommend the most suitable available team.

    Selection is based on:
    1. Team availability
    2. Required resource
    3. Distance
    4. Priority
    """

    suitable_teams = []

    for team in teams:

        if not team.get("available", False):
            continue

        resources = [
            resource.lower()
            for resource in team.get("resources", [])
        ]

        if required_resource.lower() not in resources:
            continue

        suitable_teams.append(team)

    if not suitable_teams:
        return {
            "recommended_team": None,
            "distance_km": None,
            "priority": priority,
            "message": "No suitable team is currently available."
        }

    # Nearest suitable team
    suitable_teams.sort(
        key=lambda team: team.get("distance_km", float("inf"))
    )

    selected_team = suitable_teams[0]

    return {
        "recommended_team": selected_team ["name"],
        "distance_km": selected_team["distance_km"],
        "priority": priority,
        "message": (
            f"Assign {selected_team['name']} "
            f"to the affected location."
        )
    }
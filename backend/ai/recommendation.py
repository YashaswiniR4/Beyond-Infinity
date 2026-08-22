from math import radians, sin, cos, sqrt, atan2


def calculate_distance(lat1, lon1, lat2, lon2):
    """
    Calculate approximate distance between two locations in kilometers.
    Uses the Haversine formula.
    """

    R = 6371.0

    lat1 = radians(lat1)
    lon1 = radians(lon1)
    lat2 = radians(lat2)
    lon2 = radians(lon2)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        sin(dlat / 2) ** 2
        + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    )

    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return round(R * c, 2)


def recommend_team(
    teams: list,
    required_resource: str,
    priority: str,
    report_lat: float = None,
    report_lng: float = None
) -> dict:
    """
    Recommend the nearest available response team.

    Selection is based on:
    1. Team availability
    2. Distance from affected location
    3. Priority

    Note:
    The current volunteers_teams database does not contain
    team resource/capability information, so resource matching
    is not performed here.
    """

    suitable_teams = []

    for team in teams:

        # Only consider available teams
        status = str(team.get("status", "")).lower()

        available = team.get(
            "available",
            status == "available"
        )

        if not available:
            continue

        # Get team location
        team_lat = team.get("lat")
        team_lng = team.get("lng")

        distance = float("inf")

        if (
            report_lat is not None
            and report_lng is not None
            and team_lat is not None
            and team_lng is not None
        ):
            distance = calculate_distance(
                report_lat,
                report_lng,
                float(team_lat),
                float(team_lng)
            )

        team_copy = team.copy()
        team_copy["distance_km"] = distance

        suitable_teams.append(team_copy)

    # No available teams
    if not suitable_teams:

        return {
            "recommended_team": None,
            "distance_km": None,
            "priority": priority,
            "message": "No suitable team is currently available."
        }

    # Select nearest available team
    suitable_teams.sort(
        key=lambda team: team.get(
            "distance_km",
            float("inf")
        )
    )

    selected_team = suitable_teams[0]

    return {
        "recommended_team": selected_team.get("name"),
        "distance_km": selected_team.get("distance_km"),
        "priority": priority,
        "message": (
            f"Assign {selected_team.get('name')} "
            f"to the affected location."
        )
    }
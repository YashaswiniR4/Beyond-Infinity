def calculate_priority(
    people_affected: int,
    urgency: str,
    waiting_minutes: int,
    resource_available: bool
) -> dict:

    score = 0

    # 1. People affected
    if people_affected >= 100:
        score += 40
    elif people_affected >= 50:
        score += 30
    elif people_affected >= 20:
        score += 20
    else:
        score += 10

    # 2. Urgency
    urgency_scores = {
        "critical": 40,
        "high": 30,
        "medium": 20,
        "low": 10
    }

    score += urgency_scores.get(
        urgency.lower(),
        10
    )

    # 3. Waiting time
    if waiting_minutes >= 120:
        score += 20
    elif waiting_minutes >= 60:
        score += 15
    elif waiting_minutes >= 30:
        score += 10

    # 4. Resource availability
    if not resource_available:
        score += 20

    # Maximum score
    score = min(score, 100)

    # Priority level
    if score >= 80:
        priority = "CRITICAL"
    elif score >= 60:
        priority = "HIGH"
    elif score >= 30:
        priority = "MEDIUM"
    else:
        priority = "LOW"

    return {
        "score": score,
        "priority": priority
    }
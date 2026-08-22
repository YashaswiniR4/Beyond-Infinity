from ai.duplicate import analyze_duplicate
from ai.priority import calculate_priority
from ai.resources import calculate_resource_gap
from ai.conflict import detect_resource_conflict
from ai.recommendation import recommend_team


def analyze_report(
    report: dict,
    existing_reports: list,
    all_requests: list,
    available_resources: dict,
    teams: list
) -> dict:

    # -----------------------------
    # 1. DUPLICATE DETECTION
    # -----------------------------

    duplicate_results = []

    for existing_report in existing_reports:

        result = analyze_duplicate(
            report,
            existing_report
        )

        if result["duplicate"]:
            duplicate_results.append({
                "report_id": existing_report["id"],
                "score": result["duplicate_score"]
            })

    # -----------------------------
    # 2. PRIORITY ANALYSIS
    # -----------------------------

    priority_result = calculate_priority(
        people_affected=report["people_affected"],
        urgency=report["urgency"],
        waiting_minutes=report["waiting_minutes"],
        resource_available=report["resource_available"]
    )

    # -----------------------------
    # 3. RESOURCE GAP
    # -----------------------------

    resource_result = calculate_resource_gap(
        required=report["quantity_required"],
        available=report["quantity_available"]
    )

    # -----------------------------
    # 4. RESOURCE CONFLICT
    # -----------------------------

    conflict_results = detect_resource_conflict(
        requests=all_requests,
        available_resources=available_resources
    )

    # -----------------------------
    # 5. TEAM RECOMMENDATION
    # -----------------------------

    recommendation = recommend_team(
        teams=teams,
        required_resource=report["need_type"],
        priority=priority_result["priority"]
    )

    # -----------------------------
    # 6. FINAL AI RESULT
    # -----------------------------

    return {
        "duplicate_analysis": {
            "is_duplicate": len(duplicate_results) > 0,
            "matches": duplicate_results
        },

        "priority_analysis": priority_result,

        "resource_analysis": resource_result,

        "conflicts": conflict_results,

        "recommendation": recommendation
    }
def calculate_resource_gap(
    required: int,
    available: int
) -> dict:

    shortage = max(required - available, 0)

    if shortage > 0:
        status = "SHORTAGE"
    else:
        status = "SUFFICIENT"

    return {
        "required": required,
        "available": available,
        "shortage": shortage,
        "resource_gap": shortage > 0,
        "status": status
    }
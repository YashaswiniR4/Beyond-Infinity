def detect_resource_conflict(
    requests: list,
    available_resources: dict
) -> list:

    conflicts = []

    resource_demand = {}

    # Calculate total demand for each resource
    for request in requests:

        resource = request["resource"].lower()
        quantity = request["quantity"]

        if resource not in resource_demand:
            resource_demand[resource] = 0

        resource_demand[resource] += quantity

    # Compare demand with availability
    for resource, total_required in resource_demand.items():

        available = available_resources.get(
            resource,
            0
        )

        if total_required > available:

            conflicts.append({
                "resource": resource,
                "total_required": total_required,
                "available": available,
                "shortage": total_required - available,
                "conflict": True
            })

    return conflicts

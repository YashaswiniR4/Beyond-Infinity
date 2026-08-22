from ai.resources import calculate_resource_gap


result = calculate_resource_gap(
    required=50,
    available=30
)


print("\n========== RESOURCE ANALYSIS ==========\n")

print("Required:", result["required"])
print("Available:", result["available"])
print("Shortage:", result["shortage"])
print("Resource Gap:", result["resource_gap"])
print("Status:", result["status"])
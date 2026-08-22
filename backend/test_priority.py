from ai.priority import calculate_priority


result = calculate_priority(
    people_affected=100,
    urgency="critical",
    waiting_minutes=120,
    resource_available=False
)


print("\n========== PRIORITY ANALYSIS ==========\n")

print("Score:", result["score"])
print("Priority:", result["priority"])
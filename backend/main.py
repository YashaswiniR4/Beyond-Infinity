from fastapi import FastAPI
from ai.analyzer import analyze_report


app = FastAPI(
    title="ReliefMesh AI",
    description="AI intelligence engine for disaster coordination",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "message": "ReliefMesh AI is running"
    }


@app.post("/ai/analyze")
def analyze(data: dict):

    report = data["report"]
    existing_reports = data.get("existing_reports", [])
    all_requests = data.get("all_requests", [])
    available_resources = data.get("available_resources", {})
    teams = data.get("teams", [])

    result = analyze_report(
        report=report,
        existing_reports=existing_reports,
        all_requests=all_requests,
        available_resources=available_resources,
        teams=teams
    )

    return result
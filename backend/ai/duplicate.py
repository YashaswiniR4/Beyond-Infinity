from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from math import radians, sin, cos, sqrt, atan2


def text_similarity(text1: str, text2: str) -> float:
    """Calculate similarity between two disaster reports."""

    if not text1 or not text2:
        return 0.0

    vectorizer = TfidfVectorizer(stop_words="english")

    vectors = vectorizer.fit_transform([
        text1,
        text2
    ])

    similarity = cosine_similarity(
        vectors[0],
        vectors[1]
    )[0][0]

    return float(similarity)


def calculate_distance(
    lat1: float,
    lon1: float,
    lat2: float,
    lon2: float
) -> float:
    """Calculate distance between two locations in kilometers."""

    earth_radius = 6371.0

    lat1 = radians(lat1)
    lon1 = radians(lon1)

    lat2 = radians(lat2)
    lon2 = radians(lon2)

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        sin(dlat / 2) ** 2
        + cos(lat1)
        * cos(lat2)
        * sin(dlon / 2) ** 2
    )

    c = 2 * atan2(
        sqrt(a),
        sqrt(1 - a)
    )

    return earth_radius * c


def analyze_duplicate(
    new_report: dict,
    existing_report: dict
) -> dict:

    # Text similarity
    text_score = text_similarity(
        new_report["description"],
        existing_report["description"]
    )

    # Need type match
    need_match = (
        new_report["need_type"].lower()
        == existing_report["need_type"].lower()
    )

    # Location distance
    distance = calculate_distance(
        new_report["latitude"],
        new_report["longitude"],
        existing_report["latitude"],
        existing_report["longitude"]
    )

    # People similarity
    people1 = new_report["people_affected"]
    people2 = existing_report["people_affected"]

    if max(people1, people2) == 0:
        people_score = 1.0
    else:
        people_score = 1 - (
            abs(people1 - people2)
            / max(people1, people2)
        )

    people_score = max(0.0, people_score)

    # Location score
    location_score = max(
        0.0,
        1 - (distance / 2)
    )

    # Combined score
    combined_score = (
        text_score * 0.40
        + (1.0 if need_match else 0.0) * 0.25
        + location_score * 0.25
        + people_score * 0.10
    )

    combined_score = round(
        combined_score,
        2
    )

    # Final decision
    duplicate = (
        combined_score >= 0.65
        and need_match
        and distance <= 2
    )

    return {
        "duplicate": duplicate,
        "duplicate_score": combined_score,
        "text_similarity": round(text_score, 2),
        "location_distance_km": round(distance, 2),
        "need_type_match": need_match,
        "people_similarity": round(people_score, 2)
    }
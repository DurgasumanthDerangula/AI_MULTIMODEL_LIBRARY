from fastapi import APIRouter, HTTPException, Depends
from typing import List

from ai.recommender import recommend_books
from models.book import RecommendationRequest, BookRecommendation
from routes.auth import get_current_user
from db.mongodb import get_db

router = APIRouter(tags=["Recommendations"])


@router.post("", response_model=List[BookRecommendation])
async def get_recommendations(
    request: RecommendationRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    user_id = str(current_user["_id"])

    # Get genres from user's reading history for personalization
    history_genres = []
    cursor = db.reading_history.find({"user_id": user_id}).sort("read_date", -1).limit(20)
    async for doc in cursor:
        if doc.get("genre"):
            history_genres.append(doc["genre"].lower())

    books = recommend_books(
        emotion=request.emotion or "neutral",
        topics=request.topics or [],
        keywords=request.keywords or [],
        reading_history_genres=history_genres,
        top_n=5
    )

    results = []
    for book in books:
        results.append(BookRecommendation(
            title=book["title"],
            author=book["author"],
            genre=book["genre"],
            description=book["description"],
            tags=book.get("tags", []),
            similarity_score=book.get("similarity_score", 0.0),
            emotion_match=book.get("emotion_match", [])
        ))
    return results


@router.get("/quick")
async def quick_recommendations(current_user: dict = Depends(get_current_user)):
    """Get recommendations based on latest emotion and review (no body needed)."""
    db = get_db()
    user_id = str(current_user["_id"])

    # Get latest face or voice emotion
    latest_face = await db.emotions.find_one({"user_id": user_id}, sort=[("timestamp", -1)])
    latest_voice = await db.voice_analysis.find_one({"user_id": user_id}, sort=[("timestamp", -1)])
    
    emotion = "neutral"
    if latest_face and latest_voice:
        if latest_face["timestamp"] > latest_voice["timestamp"]:
            emotion = latest_face["emotion"]
        else:
            emotion = latest_voice["emotion"]
    elif latest_face:
        emotion = latest_face["emotion"]
    elif latest_voice:
        emotion = latest_voice["emotion"]

    # Get latest review topics
    latest_review = await db.reviews.find_one(
        {"user_id": user_id},
        sort=[("timestamp", -1)]
    )
    topics = latest_review.get("topics", []) if latest_review else []
    keywords = latest_review.get("keywords", [])[:5] if latest_review else []

    # History genres
    history_genres = []
    cursor = db.reading_history.find({"user_id": user_id}).limit(10)
    async for doc in cursor:
        if doc.get("genre"):
            history_genres.append(doc["genre"].lower())

    books = recommend_books(emotion, topics, keywords, history_genres, top_n=5)
    return {"emotion_used": emotion, "topics_used": topics, "recommendations": books}

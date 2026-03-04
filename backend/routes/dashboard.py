from fastapi import APIRouter, Depends
from collections import Counter
from datetime import datetime, timedelta

from routes.auth import get_current_user
from db.mongodb import get_db

router = APIRouter(tags=["Dashboard"])


@router.get("/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])

    # --- Emotion distribution ---
    emotion_counts = Counter()
    cursor = db.emotions.find({"user_id": user_id})
    async for doc in cursor:
        emotion_counts[doc["emotion"]] += 1

    emotion_distribution = [
        {"emotion": k, "count": v} for k, v in emotion_counts.most_common()
    ]

    # --- Sentiment distribution ---
    sentiment_counts = Counter()
    cursor = db.reviews.find({"user_id": user_id})
    review_keywords_all = []
    async for doc in cursor:
        sentiment_counts[doc["sentiment"]] += 1
        review_keywords_all.extend(doc.get("keywords", []))

    sentiment_distribution = [
        {"sentiment": k, "count": v} for k, v in sentiment_counts.most_common()
    ]

    # --- Word cloud keywords ---
    keyword_counts = Counter(review_keywords_all)
    word_cloud_data = [
        {"text": word, "value": count}
        for word, count in keyword_counts.most_common(30)
    ]

    # --- Genre preference from reading history ---
    genre_counts = Counter()
    cursor = db.reading_history.find({"user_id": user_id})
    async for doc in cursor:
        if doc.get("genre"):
            genre_counts[doc["genre"]] += 1

    genre_distribution = [
        {"genre": k, "count": v} for k, v in genre_counts.most_common(8)
    ]

    # --- Reading frequency over last 30 days ---
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    cursor = db.reading_history.find({
        "user_id": user_id,
        "read_date": {"$gte": thirty_days_ago}
    }).sort("read_date", 1)

    daily_counts = Counter()
    async for doc in cursor:
        day_str = doc["read_date"].strftime("%Y-%m-%d")
        daily_counts[day_str] += 1

    reading_frequency = [
        {"date": date, "count": count}
        for date, count in sorted(daily_counts.items())
    ]

    # --- Summary stats ---
    total_books = await db.reading_history.count_documents({"user_id": user_id})
    total_reviews = await db.reviews.count_documents({"user_id": user_id})
    total_emotions = await db.emotions.count_documents({"user_id": user_id})

    return {
        "summary": {
            "total_books_read": total_books,
            "total_reviews": total_reviews,
            "total_emotion_scans": total_emotions,
            "top_genre": genre_counts.most_common(1)[0][0] if genre_counts else "N/A",
            "top_emotion": emotion_counts.most_common(1)[0][0] if emotion_counts else "N/A"
        },
        "emotion_distribution": emotion_distribution,
        "sentiment_distribution": sentiment_distribution,
        "genre_distribution": genre_distribution,
        "reading_frequency": reading_frequency,
        "word_cloud": word_cloud_data
    }

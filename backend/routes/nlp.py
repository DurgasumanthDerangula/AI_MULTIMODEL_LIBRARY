from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime

from ai.nlp_processor import analyze_review
from models.review import ReviewCreate, ReviewResponse
from routes.auth import get_current_user
from db.mongodb import get_db

router = APIRouter(tags=["NLP Analysis"])


@router.post("/analyze", response_model=ReviewResponse)
async def analyze_review_text(
    review: ReviewCreate,
    current_user: dict = Depends(get_current_user)
):
    if len(review.text.strip()) < 10:
        raise HTTPException(status_code=400, detail="Review text too short (min 10 chars)")

    result = analyze_review(review.text)

    # Store in MongoDB
    db = get_db()
    user_id = str(current_user["_id"])
    review_doc = {
        "user_id": user_id,
        "text": review.text,
        "sentiment": result["sentiment"],
        "sentiment_score": result["sentiment_score"],
        "topics": result["topics"],
        "keywords": result["keywords"],
        "timestamp": datetime.utcnow()
    }
    await db.reviews.insert_one(review_doc)

    return ReviewResponse(**result)


@router.get("/history")
async def get_review_history(current_user: dict = Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    cursor = db.reviews.find({"user_id": user_id}).sort("timestamp", -1).limit(30)
    history = []
    async for doc in cursor:
        history.append({
            "id": str(doc["_id"]),
            "text": doc["text"][:200] + "..." if len(doc["text"]) > 200 else doc["text"],
            "sentiment": doc["sentiment"],
            "sentiment_score": doc["sentiment_score"],
            "topics": doc.get("topics", []),
            "keywords": doc.get("keywords", []),
            "timestamp": doc["timestamp"].isoformat()
        })
    return {"history": history}

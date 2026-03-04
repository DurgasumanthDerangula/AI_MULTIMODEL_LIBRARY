from fastapi import APIRouter, HTTPException, UploadFile, File, Depends
from datetime import datetime
from bson import ObjectId
import os
import aiofiles

from ai.emotion_model import get_emotion_from_image, get_emotion_display_name
from models.emotion import EmotionResponse
from routes.auth import get_current_user
from db.mongodb import get_db
from config import UPLOAD_FOLDER

router = APIRouter(tags=["Emotion Analysis"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


@router.post("/analyze", response_model=EmotionResponse)
async def analyze_emotion(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPEG/PNG/WebP images allowed")

    image_bytes = await file.read()
    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    # Run emotion analysis
    result = get_emotion_from_image(image_bytes)

    if not result.get("success"):
        raise HTTPException(status_code=500, detail="Emotion analysis failed")

    # Save image
    user_id = str(current_user["_id"])
    image_path = None
    try:
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        filename = f"{user_id}_{datetime.utcnow().timestamp()}.jpg"
        image_path = os.path.join(UPLOAD_FOLDER, filename)
        async with aiofiles.open(image_path, "wb") as f:
            await f.write(image_bytes)
    except Exception:
        pass  # Image saving is non-critical

    # Store in MongoDB
    db = get_db()
    emotion_doc = {
        "user_id": user_id,
        "emotion": result["emotion"],
        "confidence": result["confidence"],
        "all_emotions": result["all_emotions"],
        "reason": result.get("reason", "Analysis of facial patterns."),
        "image_path": image_path,
        "timestamp": datetime.utcnow()
    }
    await db.emotions.insert_one(emotion_doc)

    return EmotionResponse(
        emotion=result["emotion"],
        confidence=result["confidence"],
        all_emotions=result["all_emotions"],
        reason=result.get("reason", "Analysis based on facial features."),
        message=f"Detected mood: {get_emotion_display_name(result['emotion'])} with {result['confidence']*100:.1f}% confidence"
    )


@router.get("/history")
async def get_emotion_history(current_user: dict = Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    cursor = db.emotions.find({"user_id": user_id}).sort("timestamp", -1).limit(50)
    history = []
    async for doc in cursor:
        history.append({
            "id": str(doc["_id"]),
            "emotion": doc["emotion"],
            "confidence": doc["confidence"],
            "all_emotions": doc.get("all_emotions", {}),
            "timestamp": doc["timestamp"].isoformat()
        })
    return {"history": history}

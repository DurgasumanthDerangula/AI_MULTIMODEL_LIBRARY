from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime

from models.history import ReadingHistoryCreate, ReadingHistoryItem
from routes.auth import get_current_user
from db.mongodb import get_db
from bson import ObjectId

router = APIRouter(tags=["Reading History"])


@router.post("", response_model=ReadingHistoryItem)
async def add_reading_history(
    item: ReadingHistoryCreate,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    user_id = str(current_user["_id"])

    doc = {
        "user_id": user_id,
        "title": item.title,
        "author": item.author,
        "genre": item.genre,
        "rating": item.rating,
        "notes": item.notes,
        "read_date": datetime.utcnow()
    }
    result = await db.reading_history.insert_one(doc)

    return ReadingHistoryItem(
        id=str(result.inserted_id),
        **doc
    )


@router.get("")
async def get_reading_history(current_user: dict = Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    cursor = db.reading_history.find({"user_id": user_id}).sort("read_date", -1).limit(50)
    history = []
    async for doc in cursor:
        history.append({
            "id": str(doc["_id"]),
            "user_id": doc["user_id"],
            "title": doc["title"],
            "author": doc["author"],
            "genre": doc["genre"],
            "rating": doc.get("rating"),
            "notes": doc.get("notes"),
            "read_date": doc["read_date"].isoformat()
        })
    return {"history": history, "total": len(history)}


@router.delete("/{item_id}")
async def delete_history_item(
    item_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_db()
    user_id = str(current_user["_id"])
    result = await db.reading_history.delete_one({
        "_id": ObjectId(item_id),
        "user_id": user_id
    })
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Deleted successfully"}

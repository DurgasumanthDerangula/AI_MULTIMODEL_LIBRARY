import asyncio
import json
import os
import sys
from datetime import datetime, timedelta
import random

# Add parent dir to path to import db
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from db.mongodb import connect_to_mongodb, get_db

async def seed():
    await connect_to_mongodb()
    db = get_db()
    
    # Check if we have a user to associate data with
    user = await db.users.find_one()
    if not user:
        print("No user found. Please register a user first through the UI.")
        return

    user_id = str(user["_id"])
    print(f"Seeding data for user: {user.get('username')} ({user_id})")

    # 1. Seed Emotions
    emotions_list = ["happy", "sad", "angry", "neutral", "surprise", "fear", "disgust"]
    emotions_data = []
    for i in range(20):
        emo = random.choice(emotions_list)
        emotions_data.append({
            "user_id": user_id,
            "emotion": emo,
            "confidence": round(random.uniform(0.6, 0.98), 2),
            "all_emotions": {e: 0.1 for e in emotions_list},  # dummy distrib
            "timestamp": datetime.utcnow() - timedelta(days=random.randint(0, 30))
        })
    await db.emotions.insert_many(emotions_data)
    print(f"Inserted {len(emotions_data)} emotion records")

    # 2. Seed Reviews
    reviews_data = [
        {"text": "Absolutely loved the plot twists in this thriller!", "sentiment": "Positive", "topics": ["Mystery & Thriller"], "keywords": ["plot", "twists", "thriller"]},
        {"text": "A very educational read about ancient civilizations.", "sentiment": "Positive", "topics": ["History"], "keywords": ["educational", "ancient", "history"]},
        {"text": "The characters felt flat and the ending was disappointing.", "sentiment": "Negative", "topics": ["Fiction"], "keywords": ["flat", "disappointing", "characters"]},
        {"text": "Inspirational journey of a self-made entrepreneur.", "sentiment": "Positive", "topics": ["Biography", "Business"], "keywords": ["inspirational", "entrepreneur"]},
        {"text": "Too much technical jargon, hard to follow.", "sentiment": "Negative", "topics": ["Technology"], "keywords": ["technical", "hard", "jargon"]}
    ]
    for r in reviews_data:
        r["user_id"] = user_id
        r["sentiment_score"] = 0.8 if r["sentiment"] == "Positive" else -0.5
        r["timestamp"] = datetime.utcnow() - timedelta(days=random.randint(0, 30))
    await db.reviews.insert_many(reviews_data)
    print(f"Inserted {len(reviews_data)} review records")

    # 3. Seed Reading History
    genres = ["Sci-Fi", "Mystery", "History", "Fantasy", "Biography", "Business", "Self-Help"]
    history_data = []
    for i in range(15):
        history_data.append({
            "user_id": user_id,
            "title": f"Sample Book {i+1}",
            "author": f"Author {random.choice(['A', 'B', 'C', 'D'])}",
            "genre": random.choice(genres),
            "rating": random.randint(3, 5),
            "read_date": datetime.utcnow() - timedelta(days=random.randint(0, 60))
        })
    await db.reading_history.insert_many(history_data)
    print(f"Inserted {len(history_data)} reading history records")

    print("Seeding completed successfully!")

if __name__ == "__main__":
    asyncio.run(seed())

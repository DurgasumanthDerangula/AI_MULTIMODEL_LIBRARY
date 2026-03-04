from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ReviewCreate(BaseModel):
    text: str = Field(..., min_length=10)


class ReviewResult(BaseModel):
    user_id: str
    text: str
    sentiment: str
    sentiment_score: float
    topics: List[str]
    keywords: List[str]
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class ReviewResponse(BaseModel):
    sentiment: str
    sentiment_score: float
    sentiment_label: str
    topics: List[str]
    keywords: List[str]

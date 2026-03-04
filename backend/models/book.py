from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class Book(BaseModel):
    title: str
    author: str
    genre: str
    description: str
    tags: List[str]
    emotion_match: List[str]
    rating: Optional[float] = None


class BookRecommendation(BaseModel):
    title: str
    author: str
    genre: str
    description: str
    tags: List[str]
    similarity_score: float
    emotion_match: List[str]


class RecommendationRequest(BaseModel):
    emotion: Optional[str] = "neutral"
    topics: Optional[List[str]] = []
    keywords: Optional[List[str]] = []

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ReadingHistoryCreate(BaseModel):
    title: str
    author: str
    genre: str
    rating: Optional[float] = Field(None, ge=1, le=5)
    notes: Optional[str] = None


class ReadingHistoryItem(BaseModel):
    id: str
    user_id: str
    title: str
    author: str
    genre: str
    rating: Optional[float] = None
    notes: Optional[str] = None
    read_date: datetime

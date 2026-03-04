from pydantic import BaseModel, Field
from typing import Optional, Dict
from datetime import datetime


class EmotionResult(BaseModel):
    user_id: str
    emotion: str
    confidence: float
    all_emotions: Dict[str, float]
    reason: Optional[str] = "Analysis based on facial features."
    image_path: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class EmotionResponse(BaseModel):
    emotion: str
    confidence: float
    all_emotions: Dict[str, float]
    reason: str
    message: str

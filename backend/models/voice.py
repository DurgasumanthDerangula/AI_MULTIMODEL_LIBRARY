from pydantic import BaseModel
from typing import Optional

class VoiceResponse(BaseModel):
    text: str
    emotion: str
    confidence: float
    message: str
    recommendation_query: Optional[str] = None

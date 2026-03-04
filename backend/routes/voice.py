from fastapi import APIRouter, HTTPException, UploadFile, File, Depends
from datetime import datetime
import os
import aiofiles
import tempfile
import uuid

# Handle Python 3.13 audioop removal for pydub
try:
    import pydub
except ImportError:
    try:
        import sys
        # Mock audioop if pydub fails due to it (common in Python 3.13)
        class MockAudioop:
            def getsample(self, fragment, width, index): return 0
            def max(self, fragment, width): return 0
            def minmax(self, fragment, width): return (0, 0)
            def avg(self, fragment, width): return 0
            def rms(self, fragment, width): return 0
            def findfit(self, fragment, reference): return (0, 0)
            def findfactor(self, fragment, reference): return 0
            def findmax(self, fragment, length): return 0
            def reverse(self, fragment, width): return fragment
            def lin2lin(self, fragment, width, newwidth): return fragment
            def ratecv(self, fragment, width, nchannels, inrate, outrate, state, weightA=1, weightB=0): return (fragment, state)
            def lin2adpcm(self, fragment, width, state): return (fragment, state)
            def adpcm2lin(self, fragment, width, state): return (fragment, state)
            def lin2ulaw(self, fragment, width): return fragment
            def ulaw2lin(self, fragment, width): return fragment
            def lin2alaw(self, fragment, width): return fragment
            def alaw2lin(self, fragment, width): return fragment
            def bias(self, fragment, width, bias): return fragment
            def add(self, fragment1, fragment2, width): return fragment1
            def mul(self, fragment, width, factor): return fragment
            def cross(self, fragment, width): return 0
            def tolinear(self, fragment, width): return fragment
            def fromlinear(self, fragment, width): return fragment
        
        sys.modules['audioop'] = MockAudioop()
        sys.modules['pyaudioop'] = MockAudioop()
        import pydub
    except Exception as e:
        print(f"⚠️ Warning: pydub could not be loaded: {e}")
        pydub = None

from ai.voice_processor import analyze_voice_audio, get_voice_emotion_display_name
from models.voice import VoiceResponse
from routes.auth import get_current_user
from db.mongodb import get_db
from config import UPLOAD_FOLDER

router = APIRouter(tags=["Voice Analysis"])

ALLOWED_TYPES = {"audio/wav", "audio/webm", "audio/mp3", "audio/ogg", "video/webm"}
MAX_FILE_SIZE = 15 * 1024 * 1024  # 15MB

@router.post("/analyze", response_model=VoiceResponse)
async def analyze_voice(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    if not file.content_type.startswith("audio/"):
        raise HTTPException(status_code=400, detail="Only audio files are allowed")

    audio_bytes = await file.read()
    if len(audio_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 15MB)")

    # Save audio temporarily
    temp_id = str(uuid.uuid4())
    wav_audio_path = os.path.join(tempfile.gettempdir(), f"{temp_id}.wav")

    try:
        async with aiofiles.open(wav_audio_path, "wb") as f:
            await f.write(audio_bytes)
            
        # Run STT & emotion analysis (The file is already WAV)
        result = analyze_voice_audio(wav_audio_path)

        if not result.get("success"):
            raise HTTPException(status_code=500, detail=result.get("error", "Voice analysis failed"))

        text = result["text"]
        emotion = result["emotion"]
        confidence = result["confidence"]
        
        # Save audio file to uploads directory
        user_id = str(current_user["_id"])
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        filename = f"voice_{user_id}_{datetime.utcnow().timestamp()}.wav"
        final_audio_path = os.path.join(UPLOAD_FOLDER, filename)
        
        try:
            with open(wav_audio_path, 'rb') as src, open(final_audio_path, 'wb') as dst:
                dst.write(src.read())
        except Exception:
            final_audio_path = None

        # Create search query recommendation
        recommendation_query = "self-help"
        if emotion == "Confused":
            recommendation_query = "learning basics guide"
        elif emotion == "Interested":
            recommendation_query = "advanced concepts deep dive"
        elif emotion == "Stressed":
            recommendation_query = "mindfulness relaxation"

        # Store in MongoDB
        db = get_db()
        voice_doc = {
            "user_id": user_id,
            "text": text,
            "emotion": emotion,
            "confidence": confidence,
            "audio_path": final_audio_path,
            "timestamp": datetime.utcnow()
        }
        await db.voice_analysis.insert_one(voice_doc)

        return VoiceResponse(
            text=text,
            emotion=emotion,
            confidence=confidence,
            message=f"Detected mood: {get_voice_emotion_display_name(emotion)} ({confidence*100:.1f}%)",
            recommendation_query=recommendation_query
        )

    finally:
        # Cleanup temp file
        if os.path.exists(wav_audio_path):
            try: os.remove(wav_audio_path)
            except: pass

@router.get("/history")
async def get_voice_history(current_user: dict = Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    cursor = db.voice_analysis.find({"user_id": user_id}).sort("timestamp", -1).limit(20)
    history = []
    async for doc in cursor:
        history.append({
            "id": str(doc["_id"]),
            "text": doc["text"],
            "emotion": doc["emotion"],
            "timestamp": doc["timestamp"].isoformat()
        })
    return {"history": history}

import speech_recognition as sr
import os
import tempfile
import uuid
import re

# Initialize recognizer
recognizer = sr.Recognizer()

# Define keywords for targeted emotions
# Target Emotions: Confused, Interested, Stressed, Neutral
EMOTION_KEYWORDS = {
    "Confused": ["confused", "lost", "don't understand", "not sure", "what", "how", "puzzled", "hard to grasp", "lost track", "makes no sense"],
    "Interested": ["interested", "fascinating", "cool", "wow", "amazing", "love this", "want to know more", "curious", "great", "awesome"],
    "Stressed": ["stressed", "overwhelmed", "anxious", "tired", "too much", "hard", "struggling", "frustrated", "deadline", "panic", "worried"],
    # Neutral is the default fallback
}

def analyze_voice_audio(audio_file_path: str) -> dict:
    """
    Parses an audio file, converts it to text using SpeechRecognition,
    and performs keyword-based emotion analysis.
    """
    text = ""
    try:
        # Load audio file using speech_recognition
        with sr.AudioFile(audio_file_path) as source:
            # remove background noise if needed
            # recognizer.adjust_for_ambient_noise(source)
            audio_data = recognizer.record(source)
            
            # Use Google Web Speech API (Free, no API key required for testing)
            text = recognizer.recognize_google(audio_data)
            
    except sr.UnknownValueError:
        return {"success": False, "error": "Speech could not be understood."}
    except sr.RequestError as e:
        return {"success": False, "error": f"Could not request results from STT service; {e}"}
    except Exception as e:
        return {"success": False, "error": str(e)}

    # Emotion Analysis Phase
    emotion = "Neutral"
    confidence = 0.5 # default moderate confidence
    text_lower = text.lower()
    
    # Check keywords
    emotion_scores = {"Confused": 0, "Interested": 0, "Stressed": 0, "Neutral": 0}
    
    for em, keywords in EMOTION_KEYWORDS.items():
        for kw in keywords:
            # Word boundary regex to find exact matches
            if re.search(r'\b' + re.escape(kw) + r'\b', text_lower):
                emotion_scores[em] += 1
                
    # Determine the highest score (excluding Neutral from the check initially)
    max_score = 0
    detected_emotion = "Neutral"
    
    for em in ["Confused", "Interested", "Stressed"]:
        if emotion_scores[em] > max_score:
            max_score = emotion_scores[em]
            detected_emotion = em
            
    if max_score > 0:
        emotion = detected_emotion
        # Simple confidence calculation based on number of hits
        confidence = min(0.6 + (max_score * 0.1), 0.95)
    else:
        emotion = "Neutral"
        confidence = 0.8
        
    return {
        "success": True,
        "text": text,
        "emotion": emotion,
        "confidence": confidence
    }

def get_voice_emotion_display_name(emotion_code: str) -> str:
    """Helper to get display name (already matching but good for consistency)"""
    mapping = {
        "Confused": "Confused 🤔",
        "Interested": "Interested 🤩",
        "Stressed": "Stressed 😰",
        "Neutral": "Neutral 😐"
    }
    return mapping.get(emotion_code, emotion_code)

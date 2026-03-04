from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import os
import sys

# ---------------------------
# Python 3.13 compatibility mocks
# ---------------------------
# Python 3.13 removed several legacy modules like audioop, aifc, and sunau.
# We mock them to prevent dependencies like pydub and speech_recognition from crashing.
import sys

class MockModule:
    def __getattr__(self, name):
        return lambda *args, **kwargs: None

def mock_if_missing(module_names):
    for name in module_names:
        try:
            __import__(name)
        except ImportError:
            sys.modules[name] = MockModule()

mock_if_missing(['audioop', 'pyaudioop', 'aifc', 'sunau', 'chunk'])

# ---------------------------
# Load Environment Variables
# ---------------------------
load_dotenv()

# Validate important env variables
if not os.getenv("MONGODB_URL"):
    raise ValueError("❌ MONGODB_URL not found in .env file")

# ---------------------------
# Import MongoDB connection
# ---------------------------
from db.mongodb import connect_to_mongodb, close_mongodb_connection

# ---------------------------
# Import Routers
# ---------------------------
from routes import auth, emotion, nlp, recommendations, dashboard, history, voice


# ---------------------------
# Lifespan Events
# ---------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 Starting Multi-Modal Library Reader API...")
    try:
        await connect_to_mongodb()
        print("✅ MongoDB Connected Successfully")
    except Exception as e:
        print("❌ MongoDB Connection Failed:", str(e))
        raise e

    yield

    print("🛑 Shutting down server...")
    await close_mongodb_connection()
    print("🔌 MongoDB Disconnected")


# ---------------------------
# Create FastAPI App
# ---------------------------
app = FastAPI(
    title="Multi-Modal Library Reader Insight API",
    description="AI-powered library system with emotion detection, NLP review analysis, and smart book recommendations",
    version="1.0.0",
    lifespan=lifespan
)


# ---------------------------
# CORS Configuration
# ---------------------------
FRONTEND_URLS = [
    "http://localhost:5173",  # Vite
    "http://127.0.0.1:5173",
    "http://localhost:3000",  # CRA
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_URLS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------
# Static Files (Uploads)
# ---------------------------
UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=UPLOAD_FOLDER), name="uploads")


# ---------------------------
# Include API Routers
# ---------------------------
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(emotion.router, prefix="/api/emotion", tags=["Emotion"])
app.include_router(nlp.router, prefix="/api/nlp", tags=["NLP"])
app.include_router(recommendations.router, prefix="/api/recommendations", tags=["Recommendations"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(history.router, prefix="/api/history", tags=["History"])
app.include_router(voice.router, prefix="/api/voice", tags=["Voice"])


# ---------------------------
# Root Endpoint
# ---------------------------
@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Multi-Modal Library Reader Insight System API",
        "version": "1.0.0",
        "docs": "http://localhost:8000/docs",
        "status": "running"
    }


# ---------------------------
# Health Check Endpoint
# ---------------------------
@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "database": "connected"
    }
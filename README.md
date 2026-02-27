# Multi-Modal Library Reader Interest Insight System

A full-stack AI-powered dashboard that analyzes reader emotions, review sentiments, and history to provide intelligent book recommendations.

## 🚀 Key Features

- **Facial Emotion Recognition**: Detect Happy, Sad, Angry, Neutral, Surprise, Fear using DeepFace.
- **NLP Review Analysis**: Extract sentiment score, top 3 topics (LDA), and key themes (TF-IDF) from reader reviews.
- **AI Recommendation Engine**: Content-based filtering using cosine similarity between reader signals and a 100-book dataset.
- **Interactive Dashboard**: Real-time visualization of reading habits, emotion distribution, and interest trends using Recharts.
- **Personalized Reader Profile**: Track reading history and manage your AI-driven preferences.

## 🛠️ Technical Stack

- **Backend**: FastAPI (Python), Motor (Async MongoDB), DeepFace, Scikit-learn, NLTK.
- **Frontend**: React (Vite), Tailwind CSS, Recharts, Lucide-React, Axios.
- **Database**: MongoDB.

## 📦 Installation & Setup

### 1. Prerequisites
- Python 3.9+
- Node.js 18+
- MongoDB running locally (port 27017)

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # venv\Scripts\activate on Windows
pip install -r requirements.txt
python main.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Database Seeding (Optional)
To populate the database with sample data for the dashboard:
```bash
cd backend/data
python seed_data.py
```

## 🗂️ Folder Structure

```
MULTIMODEL/
├── backend/            # FastAPI Source Code
│   ├── ai/             # AI Models (Emotion, NLP, Recommendation)
│   ├── routes/         # API Endpoints
│   ├── models/         # Pydantic Schemas
│   └── data/           # Dataset & Seeder
├── frontend/           # React Source Code
│   ├── src/pages/      # Feature Pages
│   └── src/components/ # UI Components
└── uploads/            # Face image storage
```
"# Library_management" 

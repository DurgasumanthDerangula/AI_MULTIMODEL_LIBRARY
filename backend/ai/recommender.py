import json
import os
import numpy as np
from typing import List, Optional
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Load books dataset
BOOKS_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "books_dataset.json")

_books_cache = None
_vectorizer = None
_book_vectors = None


def _load_books():
    global _books_cache, _vectorizer, _book_vectors
    if _books_cache is not None:
        return _books_cache

    with open(BOOKS_PATH, "r", encoding="utf-8") as f:
        _books_cache = json.load(f)

    # Build TF-IDF matrix from book descriptions + genres + tags
    corpus = []
    for book in _books_cache:
        doc = f"{book['genre']} {book['description']} {' '.join(book.get('tags', []))}"
        corpus.append(doc.lower())

    _vectorizer = TfidfVectorizer(max_features=300, stop_words="english")
    _book_vectors = _vectorizer.fit_transform(corpus)

    return _books_cache


def recommend_books(
    emotion: str,
    topics: List[str],
    keywords: List[str],
    reading_history_genres: Optional[List[str]] = None,
    top_n: int = 5
) -> List[dict]:
    """
    Recommend books using cosine similarity.
    Query = emotion mood tags + NLP topics + keywords + history genres.
    """
    books = _load_books()

    # Build query string from all signals
    emotion_mood_words = _emotion_to_genres(emotion)
    history_genres = reading_history_genres or []

    query_parts = (
        emotion_mood_words +
        topics +
        keywords +
        history_genres
    )
    query = " ".join(query_parts).lower()

    if not query.strip():
        query = "fiction adventure story"

    try:
        query_vec = _vectorizer.transform([query])
        similarities = cosine_similarity(query_vec, _book_vectors).flatten()

        # Get top_n indices
        top_indices = similarities.argsort()[::-1][:top_n]

        results = []
        for idx in top_indices:
            book = books[idx].copy()
            book["similarity_score"] = round(float(similarities[idx]), 4)
            results.append(book)

        return results

    except Exception as e:
        print(f"Recommender error: {e}")
        # Return first top_n books as fallback
        fallback = books[:top_n]
        for b in fallback:
            b["similarity_score"] = 0.5
        return fallback


def _emotion_to_genres(emotion: str) -> List[str]:
    """Translate detected emotion to genre preference words."""
    mood_map = {
        "happy": ["adventure comedy romance fantasy feel-good uplifting"],
        "sad": ["self-help inspirational poetry memoir philosophy healing"],
        "angry": ["mystery thriller action crime political justice"],
        "neutral": ["science history biography technology business knowledge"],
        "surprise": ["mystery science-fiction thriller fantasy adventure suspense"],
        "fear": ["self-help philosophy spirituality psychology memoir courage"],
        "disgust": ["philosophy social history politics ethics reform"],
        "confused": ["mystery science philosophy puzzle detective complex"],
        "stressed": ["nature meditation travel poetry fiction relaxation"],
        "calm": ["classics poetry essays nature art mindfulness"],
        "interested": ["science technology non-fiction biography innovation future"]
    }
    genres = mood_map.get(emotion.lower(), ["fiction story"])
    return " ".join(genres).split()

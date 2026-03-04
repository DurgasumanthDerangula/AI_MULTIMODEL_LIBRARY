import re
import string
from typing import List, Tuple

import nltk
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import LatentDirichletAllocation

# Download required NLTK data (runs once)
def _ensure_nltk_data():
    packages = ["vader_lexicon", "stopwords", "punkt", "punkt_tab", "wordnet"]
    for pkg in packages:
        try:
            # Check if package exists locally
            path_suffix = f"tokenizers/{pkg}" if "punkt" in pkg else f"corpora/{pkg}" if pkg not in ["vader_lexicon"] else f"sentiment/{pkg}"
            nltk.data.find(path_suffix)
        except LookupError:
            try:
                # Only attempt download if not found, and handle network failure gracefully
                print(f"📦 Local NLTK package '{pkg}' not found. Attempting download...")
                nltk.download(pkg, quiet=True)
            except Exception as e:
                print(f"⚠️ Warning: Could not download NLTK package '{pkg}': {e}")
                print("   The system will continue, but some features may be disabled.")

_ensure_nltk_data()

from nltk.sentiment.vader import SentimentIntensityAnalyzer
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

STOP_WORDS = set(stopwords.words("english"))
sia = SentimentIntensityAnalyzer()

# Genre/topic seed words for LDA interpretation
TOPIC_LABELS = {
    0: "Mystery & Thriller",
    1: "Romance & Relationships",
    2: "Science & Technology",
    3: "History & Biography",
    4: "Fantasy & Adventure",
    5: "Self-Help & Psychology",
    6: "Philosophy & Ethics",
    7: "Science Fiction",
    8: "Children & Young Adult",
    9: "Crime & Justice"
}


def clean_text(text: str) -> str:
    """Remove special characters, lowercase, strip extra spaces."""
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", "", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def tokenize_and_filter(text: str) -> List[str]:
    """Tokenize, remove stopwords and short tokens."""
    tokens = word_tokenize(text)
    filtered = [
        t for t in tokens
        if t not in STOP_WORDS and len(t) > 2 and t.isalpha()
    ]
    return filtered


def get_sentiment(text: str) -> Tuple[str, float]:
    """
    Run VADER sentiment analysis.
    Returns (label, compound_score) where label is Positive/Negative/Neutral.
    """
    scores = sia.polarity_scores(text)
    compound = scores["compound"]

    if compound >= 0.05:
        label = "Positive"
    elif compound <= -0.05:
        label = "Negative"
    else:
        label = "Neutral"

    return label, round(compound, 4)


def extract_keywords_tfidf(text: str, top_n: int = 10) -> List[str]:
    """Extract top TF-IDF keywords from text."""
    # For single document, use character n-grams as proxy
    cleaned = clean_text(text)
    tokens = tokenize_and_filter(cleaned)
    if not tokens:
        return []

    # Use unigrams on word-level via joining for TF-IDF on token set
    doc = " ".join(tokens)
    try:
        vectorizer = TfidfVectorizer(
            max_features=50,
            ngram_range=(1, 2),
            min_df=1
        )
        matrix = vectorizer.fit_transform([doc])
        feature_names = vectorizer.get_feature_names_out()
        scores_arr = matrix.toarray()[0]
        indices = scores_arr.argsort()[::-1][:top_n]
        keywords = [feature_names[i] for i in indices if scores_arr[i] > 0]
        return keywords[:top_n]
    except Exception:
        return tokens[:top_n]


def extract_topics_lda(text: str, n_topics: int = 3) -> List[str]:
    """
    Use LDA topic modeling. For a single document, we simulate multi-document
    by sentence splitting for better results.
    """
    cleaned = clean_text(text)
    sentences = re.split(r"[.!?]", cleaned)
    docs = [s.strip() for s in sentences if len(s.strip()) > 20]

    if len(docs) < 2:
        # Not enough text for LDA — use keyword-based heuristic
        return _keyword_based_topics(text, n_topics)

    try:
        vectorizer = TfidfVectorizer(
            max_features=100,
            stop_words="english",
            min_df=1
        )
        dtm = vectorizer.fit_transform(docs)
        
        n_comp = min(n_topics, len(docs))
        lda = LatentDirichletAllocation(
            n_components=n_comp,
            random_state=42,
            max_iter=20
        )
        lda.fit(dtm)

        feature_names = vectorizer.get_feature_names_out()
        topics = []
        for idx, topic in enumerate(lda.components_):
            top_words = [feature_names[i] for i in topic.argsort()[:-6:-1]]
            topics.append(", ".join(top_words[:3]))

        return topics[:n_topics]
    except Exception:
        return _keyword_based_topics(text, n_topics)


def _keyword_based_topics(text: str, n_topics: int) -> List[str]:
    """Fallback topic extraction based on genre keywords."""
    genre_keywords = {
        "Mystery & Thriller": ["mystery", "detective", "murder", "crime", "suspect", "clue", "thriller", "investigation"],
        "Romance": ["love", "heart", "romance", "relationship", "couple", "passion", "feelings", "emotion"],
        "Science & Technology": ["science", "technology", "research", "data", "experiment", "innovation", "computer"],
        "History": ["history", "war", "ancient", "century", "civilization", "emperor", "historical", "period"],
        "Fantasy & Adventure": ["magic", "dragon", "quest", "hero", "fantasy", "adventure", "kingdom", "wizard"],
        "Self-Help": ["life", "success", "habit", "mindset", "goal", "achieve", "improve", "growth", "motivation"],
        "Philosophy": ["philosophy", "meaning", "existence", "truth", "knowledge", "ethics", "moral", "wisdom"],
        "Science Fiction": ["space", "future", "robot", "alien", "technology", "galaxy", "planet", "dystopia"],
        "Biography": ["life", "story", "journey", "inspiring", "overcome", "struggle", "achieve", "real"],
        "Psychology": ["mind", "behavior", "psychology", "emotion", "mental", "cognitive", "brain", "thought"]
    }

    text_lower = text.lower()
    scores = {}
    for genre, kws in genre_keywords.items():
        score = sum(1 for kw in kws if kw in text_lower)
        if score > 0:
            scores[genre] = score

    if not scores:
        return ["Fiction", "Literature", "General"]

    sorted_topics = sorted(scores, key=scores.get, reverse=True)
    return sorted_topics[:n_topics]


def analyze_review(text: str) -> dict:
    """
    Full NLP pipeline: sentiment + keywords + topics.
    Returns a dict with all extracted insights.
    """
    # Sentiment
    sentiment_label, sentiment_score = get_sentiment(text)

    # Keywords via TF-IDF
    keywords = extract_keywords_tfidf(text, top_n=10)

    # Topics via LDA
    topics = extract_topics_lda(text, n_topics=3)

    return {
        "sentiment": sentiment_label,
        "sentiment_score": sentiment_score,
        "sentiment_label": f"{sentiment_label} ({'+' if sentiment_score > 0 else ''}{sentiment_score})",
        "topics": topics,
        "keywords": keywords
    }

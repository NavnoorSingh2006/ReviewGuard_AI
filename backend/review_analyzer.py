"""
review_analyzer.py — Fake Review Detection Module for ReviewGuard AI
=====================================================================

This module analyzes reviews and detects potentially fake ones using
a heuristic (rule-based) scoring system.

Each review is evaluated against multiple checks, and each failed
check adds suspicion points. The total score determines the
classification:

  0–30  points → Likely Genuine  ✅
  30–60 points → Possibly Fake   ⚠️
  60+   points → Highly Suspicious 🚨

Detection checks include:
  - Very short reviews
  - Repeated words (low diversity)
  - Excessive ALL CAPS
  - Too many exclamation marks
  - Spam keywords
  - Duplicate/copied content
  - Extremely high sentiment
  - Bot-like repetitive patterns
  - Generic praise patterns

This approach is fully explainable — every flag has a clear reason.
No black-box AI is used.
"""

import re
from collections import Counter
import numpy as np
import pandas as pd
from textblob import TextBlob


# ─── Suspicion Point Values ─────────────────────────────────────
# Each check adds this many points if triggered.
# These values were tuned to give reasonable classifications.

POINTS_SHORT_REVIEW = 15       # Review is very short (< 20 chars)
POINTS_REPEATED_WORDS = 10     # Too many repeated words
POINTS_EXCESSIVE_CAPS = 10     # Too much ALL CAPS text
POINTS_EXCLAMATION_SPAM = 8    # Too many exclamation marks (> 3)
POINTS_DUPLICATE_TEXT = 20     # Same text as another review
POINTS_SPAM_KEYWORDS = 15      # Contains known spam phrases
POINTS_HIGH_SENTIMENT = 10     # Unrealistically positive sentiment
POINTS_LOW_DIVERSITY = 10      # Very low word diversity
POINTS_GENERIC_PRAISE = 12     # Generic praise pattern
POINTS_NOT_VERIFIED = 5        # Not a verified purchase
POINTS_NO_HELPFUL = 3          # Zero helpful votes


# ─── Spam Keyword List ──────────────────────────────────────────
# These phrases are commonly found in fake reviews.

SPAM_KEYWORDS = [
    'best ever', 'life changing', 'must buy', 'highly recommended',
    'amazing product', 'perfect product', 'best product',
    'everyone should buy', 'do not think twice', 'just buy it',
    'you will not regret', 'trust me', 'greatest product',
    'buy it now', 'best purchase ever', 'cannot live without',
    'game changer', 'must have'
]


# ─── Main Analysis Function ─────────────────────────────────────

def analyze_reviews(df):
    """
    Analyze all reviews in the DataFrame for fake review indicators.
    
    For each review, runs all detection checks and calculates:
      - suspicion_score: Total points accumulated
      - classification: 'Likely Genuine', 'Possibly Fake', or 'Highly Suspicious'
      - reasons: List of reasons why the review is suspicious
      - sentiment: TextBlob sentiment polarity (-1 to 1)
      - sentiment_label: 'Positive', 'Negative', or 'Neutral'
    
    Args:
        df (pd.DataFrame): Cleaned review data
        
    Returns:
        pd.DataFrame: Data with analysis columns added
    """
    # Make a copy to avoid modifying the original
    analyzed = df.copy()

    # First, calculate sentiment for all reviews using TextBlob
    analyzed['sentiment'] = analyzed['review_text'].apply(get_sentiment)
    analyzed['sentiment_label'] = analyzed['sentiment'].apply(classify_sentiment)

    # Find duplicate review texts (case-insensitive)
    text_counts = analyzed['review_text'].str.lower().str.strip().value_counts()
    duplicate_texts = set(text_counts[text_counts > 1].index)

    # Analyze each review
    scores = []
    classifications = []
    all_reasons = []

    for idx, row in analyzed.iterrows():
        score, reasons = analyze_single_review(row, duplicate_texts)
        scores.append(score)
        all_reasons.append(reasons)

        # Classify based on total suspicion score
        if score >= 60:
            classifications.append('Highly Suspicious')
        elif score >= 30:
            classifications.append('Possibly Fake')
        else:
            classifications.append('Likely Genuine')

    # Add results as new columns
    analyzed['suspicion_score'] = scores
    analyzed['classification'] = classifications
    analyzed['reasons'] = all_reasons

    # Add a fake probability (0-100%) for the frontend
    analyzed['fake_probability'] = analyzed['suspicion_score'].apply(
        lambda x: min(100, round(x * 1.2))  # Scale score to percentage
    )

    return analyzed


def analyze_single_review(row, duplicate_texts):
    """
    Analyze a single review and calculate its suspicion score.
    
    Runs all detection checks and accumulates points.
    Also collects reasons for each triggered check.
    
    Args:
        row (pd.Series): One row from the DataFrame
        duplicate_texts (set): Set of duplicate review texts
        
    Returns:
        tuple: (total_score, list_of_reasons)
    """
    score = 0
    reasons = []
    text = str(row.get('review_text', ''))

    # ── Check 1: Very Short Review ──
    short_score = check_length(text)
    if short_score > 0:
        score += short_score
        reasons.append('Very short review (lacks detail)')

    # ── Check 2: Repeated Words ──
    repeat_score = check_repetition(text)
    if repeat_score > 0:
        score += repeat_score
        reasons.append('Contains excessively repeated words')

    # ── Check 3: Excessive ALL CAPS ──
    caps_score = check_caps(text)
    if caps_score > 0:
        score += caps_score
        reasons.append('Excessive use of ALL CAPS')

    # ── Check 4: Exclamation Mark Spam ──
    excl_score = check_exclamation(text)
    if excl_score > 0:
        score += excl_score
        reasons.append('Too many exclamation marks')

    # ── Check 5: Duplicate Review Text ──
    if text.lower().strip() in duplicate_texts:
        score += POINTS_DUPLICATE_TEXT
        reasons.append('Duplicate/copied review text')

    # ── Check 6: Spam Keywords ──
    spam_score = check_spam_keywords(text)
    if spam_score > 0:
        score += spam_score
        reasons.append('Contains spam keywords/phrases')

    # ── Check 7: Extremely High Sentiment ──
    sentiment = row.get('sentiment', 0)
    sent_score = check_sentiment(sentiment, text)
    if sent_score > 0:
        score += sent_score
        reasons.append('Unrealistically high positive sentiment')

    # ── Check 8: Low Word Diversity ──
    diversity_score = check_word_diversity(text)
    if diversity_score > 0:
        score += diversity_score
        reasons.append('Very low word diversity (repetitive language)')

    # ── Check 9: Generic Praise Pattern ──
    generic_score = check_generic_praise(text)
    if generic_score > 0:
        score += generic_score
        reasons.append('Generic praise pattern detected')

    # ── Check 10: Not Verified Purchase ──
    if not row.get('verified_purchase', False):
        score += POINTS_NOT_VERIFIED
        reasons.append('Not a verified purchase')

    # ── Check 11: No Helpful Votes ──
    if row.get('helpful_count', 0) == 0:
        score += POINTS_NO_HELPFUL
        reasons.append('Zero helpful votes')

    return score, reasons


# ─── Individual Check Functions ──────────────────────────────────

def check_length(text):
    """
    Check if a review is suspiciously short.
    Very short reviews like 'Great!' or 'Amazing!' are suspicious.
    
    Args:
        text (str): Review text
        
    Returns:
        int: Suspicion points (0 if passes, POINTS_SHORT_REVIEW if fails)
    """
    if len(text.strip()) < 20:
        return POINTS_SHORT_REVIEW
    return 0


def check_repetition(text):
    """
    Check if a review has too many repeated words.
    Example: 'great great great great' is suspicious.
    
    Uses Counter to count word frequencies and checks if any
    single word makes up more than 40% of the review.
    
    Args:
        text (str): Review text
        
    Returns:
        int: Suspicion points
    """
    words = text.lower().split()
    if len(words) < 3:
        return 0

    # Count how often each word appears
    word_counts = Counter(words)
    most_common_word, most_common_count = word_counts.most_common(1)[0]

    # If one word is more than 40% of all words, it's suspicious
    if most_common_count / len(words) > 0.4:
        return POINTS_REPEATED_WORDS
    return 0


def check_caps(text):
    """
    Check if a review uses excessive ALL CAPS.
    Example: 'THIS IS THE BEST PRODUCT EVER' is suspicious.
    
    Calculates the ratio of uppercase letters to all letters.
    
    Args:
        text (str): Review text
        
    Returns:
        int: Suspicion points
    """
    if len(text) < 10:
        return 0

    # Count uppercase and total alphabetic characters
    alpha_chars = [c for c in text if c.isalpha()]
    if len(alpha_chars) == 0:
        return 0

    upper_ratio = sum(1 for c in alpha_chars if c.isupper()) / len(alpha_chars)

    # If more than 50% of letters are uppercase, it's suspicious
    if upper_ratio > 0.5:
        return POINTS_EXCESSIVE_CAPS
    return 0


def check_exclamation(text):
    """
    Check if a review has too many exclamation marks.
    Example: 'Amazing!!! Best ever!!!! Buy now!!!!' is suspicious.
    
    Args:
        text (str): Review text
        
    Returns:
        int: Suspicion points
    """
    exclamation_count = text.count('!')
    if exclamation_count > 3:
        return POINTS_EXCLAMATION_SPAM
    return 0


def check_spam_keywords(text):
    """
    Check if a review contains known spam keywords/phrases.
    
    Searches for phrases commonly found in fake/incentivized reviews.
    
    Args:
        text (str): Review text
        
    Returns:
        int: Suspicion points (higher if multiple spam keywords found)
    """
    text_lower = text.lower()
    matches = sum(1 for keyword in SPAM_KEYWORDS if keyword in text_lower)

    # More spam keywords = more suspicious
    if matches >= 3:
        return POINTS_SPAM_KEYWORDS + 5  # Extra points for many matches
    elif matches >= 1:
        return POINTS_SPAM_KEYWORDS
    return 0


def check_sentiment(sentiment, text):
    """
    Check if a review has unrealistically high positive sentiment
    combined with low meaningful content.
    
    A review that is extremely positive but says very little
    is likely fake.
    
    Args:
        sentiment (float): TextBlob polarity score (-1 to 1)
        text (str): Review text
        
    Returns:
        int: Suspicion points
    """
    word_count = len(text.split())

    # High sentiment + short review = suspicious
    if sentiment > 0.8 and word_count < 30:
        return POINTS_HIGH_SENTIMENT
    return 0


def check_word_diversity(text):
    """
    Check if a review has very low word diversity.
    
    Word diversity = number of unique words / total words.
    A review like 'good good good good' has very low diversity.
    
    Args:
        text (str): Review text
        
    Returns:
        int: Suspicion points
    """
    words = text.lower().split()
    if len(words) < 5:
        return 0

    # Calculate unique word ratio
    unique_ratio = len(set(words)) / len(words)

    # If less than 30% of words are unique, it's suspicious
    if unique_ratio < 0.3:
        return POINTS_LOW_DIVERSITY
    return 0


def check_generic_praise(text):
    """
    Check if a review follows a generic praise pattern.
    
    These are reviews that string together superlatives without
    providing any specific details about the product.
    
    Args:
        text (str): Review text
        
    Returns:
        int: Suspicion points
    """
    text_lower = text.lower()

    # Patterns that indicate generic praise
    generic_patterns = [
        r'best .+ ever',
        r'highly recommend(ed)?',
        r'(amazing|perfect|wonderful|excellent) (product|item|purchase)',
        r'everyone should (buy|get)',
        r'(must|need to) (buy|have|get)',
        r'life chang(ing|ed)',
    ]

    match_count = sum(
        1 for pattern in generic_patterns
        if re.search(pattern, text_lower)
    )

    # If multiple generic patterns match, it's suspicious
    if match_count >= 2:
        return POINTS_GENERIC_PRAISE
    return 0


# ─── Sentiment Analysis ─────────────────────────────────────────

def get_sentiment(text):
    """
    Calculate the sentiment polarity of a text using TextBlob.
    
    TextBlob returns a polarity score between -1 (very negative)
    and +1 (very positive). 0 is neutral.
    
    Args:
        text (str): Text to analyze
        
    Returns:
        float: Sentiment polarity (-1 to 1)
    """
    if not text or not isinstance(text, str):
        return 0.0
    try:
        blob = TextBlob(text)
        return round(blob.sentiment.polarity, 3)
    except Exception:
        return 0.0


def classify_sentiment(polarity):
    """
    Convert a numeric sentiment polarity to a human-readable label.
    
    Args:
        polarity (float): Sentiment score (-1 to 1)
        
    Returns:
        str: 'Positive', 'Negative', or 'Neutral'
    """
    if polarity > 0.1:
        return 'Positive'
    elif polarity < -0.1:
        return 'Negative'
    else:
        return 'Neutral'

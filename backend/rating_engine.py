"""
rating_engine.py — Trust Score & Rating Calculator for ReviewGuard AI
======================================================================

This module calculates:
  1. Original Rating — Average of ALL reviews
  2. Filtered Rating — Average of only genuine reviews
  3. Trust Score (0–100) — How trustworthy the reviews are overall
  4. Rating Summary — Complete analysis results

The Trust Score formula considers:
  - Percentage of genuine reviews (30% weight)
  - Average review length (15% weight)
  - Verified purchase ratio (20% weight)
  - Duplicate review ratio (15% weight)
  - Sentiment balance (20% weight)

All formulas are simple and explainable.
"""

import numpy as np
import pandas as pd


# ─── Original Rating ────────────────────────────────────────────

def calculate_original_rating(df):
    """
    Calculate the original average rating from ALL reviews.
    
    This is simply the mean of all star ratings, rounded to 1 decimal.
    
    Args:
        df (pd.DataFrame): Review data with 'rating' column
        
    Returns:
        float: Average rating (1.0 to 5.0)
    """
    if df.empty or 'rating' not in df.columns:
        return 0.0
    return round(float(df['rating'].mean()), 1)


# ─── Filtered Rating ────────────────────────────────────────────

def calculate_filtered_rating(df):
    """
    Calculate the average rating using only genuine reviews.
    
    Filters out reviews classified as 'Highly Suspicious' or 
    'Possibly Fake', then calculates the mean of remaining ratings.
    
    This gives a more accurate picture of what real customers think.
    
    Args:
        df (pd.DataFrame): Analyzed review data with 'classification' column
        
    Returns:
        float: Filtered average rating (1.0 to 5.0)
    """
    if df.empty:
        return 0.0

    # Keep only reviews classified as 'Likely Genuine'
    genuine_reviews = df[df['classification'] == 'Likely Genuine']

    if genuine_reviews.empty:
        # If no reviews pass the filter, use 'Possibly Fake' reviews too
        genuine_reviews = df[df['classification'] != 'Highly Suspicious']

    if genuine_reviews.empty:
        return calculate_original_rating(df)

    return round(float(genuine_reviews['rating'].mean()), 1)


# ─── Trust Score ─────────────────────────────────────────────────

def calculate_trust_score(df):
    """
    Calculate a Trust Score from 0 to 100.
    
    The Trust Score represents how trustworthy the reviews are
    as a whole. A higher score means more reliable reviews.
    
    Formula breakdown:
      - 30% → Genuine review percentage
      - 20% → Verified purchase percentage  
      - 15% → Average review length (normalized)
      - 15% → Low duplicate ratio
      - 20% → Balanced sentiment distribution
    
    Args:
        df (pd.DataFrame): Analyzed review data
        
    Returns:
        int: Trust Score (0 to 100)
    """
    if df.empty:
        return 0

    total_reviews = len(df)

    # ── Factor 1: Percentage of Genuine Reviews (30% weight) ──
    genuine_count = len(df[df['classification'] == 'Likely Genuine'])
    genuine_ratio = genuine_count / total_reviews
    genuine_score = genuine_ratio * 100  # 0 to 100

    # ── Factor 2: Verified Purchase Ratio (20% weight) ──
    if 'verified_purchase' in df.columns:
        verified_count = df['verified_purchase'].sum()
        verified_ratio = verified_count / total_reviews
        verified_score = verified_ratio * 100
    else:
        verified_score = 50  # Neutral if data not available

    # ── Factor 3: Average Review Length (15% weight) ──
    # Longer, detailed reviews tend to be more genuine
    avg_word_count = df['word_count'].mean() if 'word_count' in df.columns else 0
    # Normalize: 100+ words = perfect score, 0 words = zero
    length_score = min(100, (avg_word_count / 100) * 100)

    # ── Factor 4: Duplicate Ratio (15% weight) ──
    # Fewer duplicates = higher score
    unique_texts = df['review_text'].str.lower().str.strip().nunique()
    duplicate_ratio = 1 - (unique_texts / total_reviews)
    duplicate_score = (1 - duplicate_ratio) * 100  # Invert: less dups = higher

    # ── Factor 5: Sentiment Balance (20% weight) ──
    # A healthy product has mixed sentiments, not all 5-stars
    if 'sentiment' in df.columns:
        sentiment_std = df['sentiment'].std()
        # More variation in sentiment = more natural = higher score
        # Normalized: std of 0.3+ is considered natural
        balance_score = min(100, (sentiment_std / 0.3) * 100)
    else:
        balance_score = 50

    # ── Combine all factors with weights ──
    trust_score = (
        genuine_score * 0.30 +
        verified_score * 0.20 +
        length_score * 0.15 +
        duplicate_score * 0.15 +
        balance_score * 0.20
    )

    # Ensure score is between 0 and 100
    return int(np.clip(trust_score, 0, 100))


# ─── Rating Summary ─────────────────────────────────────────────

def get_rating_summary(df):
    """
    Generate a complete rating summary with all key metrics.
    
    Returns a dictionary containing all the important numbers
    that the frontend dashboard needs to display.
    
    Args:
        df (pd.DataFrame): Analyzed review data
        
    Returns:
        dict: Complete rating summary
    """
    total = len(df)
    
    # Count reviews by classification
    genuine = len(df[df['classification'] == 'Likely Genuine'])
    possibly_fake = len(df[df['classification'] == 'Possibly Fake'])
    suspicious = len(df[df['classification'] == 'Highly Suspicious'])

    # Calculate ratings
    original_rating = calculate_original_rating(df)
    filtered_rating = calculate_filtered_rating(df)
    trust_score = calculate_trust_score(df)

    # Calculate additional metrics
    verified_count = int(df['verified_purchase'].sum()) if 'verified_purchase' in df.columns else 0
    avg_sentiment = round(float(df['sentiment'].mean()), 3) if 'sentiment' in df.columns else 0

    # Star distribution (count of each star rating)
    star_distribution = {}
    for star in range(1, 6):
        star_distribution[str(star)] = int(
            len(df[(df['rating'] >= star - 0.5) & (df['rating'] < star + 0.5)])
        )

    # Average word count
    avg_word_count = round(float(df['word_count'].mean()), 1) if 'word_count' in df.columns else 0

    return {
        'total_reviews': total,
        'genuine_count': genuine,
        'possibly_fake_count': possibly_fake,
        'suspicious_count': suspicious,
        'genuine_percentage': round(genuine / total * 100, 1) if total > 0 else 0,
        'fake_percentage': round((possibly_fake + suspicious) / total * 100, 1) if total > 0 else 0,
        'original_rating': original_rating,
        'filtered_rating': filtered_rating,
        'rating_difference': round(original_rating - filtered_rating, 1),
        'trust_score': trust_score,
        'verified_count': verified_count,
        'verified_percentage': round(verified_count / total * 100, 1) if total > 0 else 0,
        'average_sentiment': avg_sentiment,
        'star_distribution': star_distribution,
        'average_word_count': avg_word_count,
    }

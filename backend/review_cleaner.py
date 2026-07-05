"""
review_cleaner.py — Data Cleaning Module for ReviewGuard AI
============================================================

This module cleans raw review data using Pandas operations.
The cleaning pipeline handles:
  - Removing HTML tags
  - Normalizing text (lowercase, trim whitespace)
  - Removing special characters
  - Handling duplicate reviews
  - Filling missing values
  - Converting ratings to numeric format

All transformations are done using Pandas DataFrames.
"""

import re
import pandas as pd
import numpy as np


# ─── Main Cleaning Pipeline ─────────────────────────────────────

def clean_reviews(df):
    """
    Master cleaning pipeline that runs all cleaning steps in order.
    
    Takes a raw DataFrame of reviews and returns a cleaned version
    ready for analysis.
    
    Args:
        df (pd.DataFrame): Raw review data
        
    Returns:
        pd.DataFrame: Cleaned review data
    """
    # Make a copy so we don't modify the original data
    cleaned = df.copy()

    # Step 1: Handle missing values first
    cleaned = handle_missing(cleaned)

    # Step 2: Remove HTML tags from text fields
    cleaned['review_text'] = cleaned['review_text'].apply(remove_html)
    cleaned['review_title'] = cleaned['review_title'].apply(remove_html)

    # Step 3: Normalize text (clean up whitespace and special chars)
    cleaned['review_text'] = cleaned['review_text'].apply(normalize_text)
    cleaned['review_title'] = cleaned['review_title'].apply(normalize_text)

    # Step 4: Convert ratings to proper numeric format
    cleaned = convert_ratings(cleaned)

    # Step 5: Remove exact duplicate reviews
    cleaned = remove_duplicates(cleaned)

    # Step 6: Add useful computed columns
    cleaned = add_computed_columns(cleaned)

    # Reset the index after cleaning
    cleaned = cleaned.reset_index(drop=True)

    return cleaned


# ─── HTML Removal ────────────────────────────────────────────────

def remove_html(text):
    """
    Remove HTML tags from a text string using regex.
    
    For example: '<b>Great</b> product!' → 'Great product!'
    
    Args:
        text (str): Text potentially containing HTML
        
    Returns:
        str: Text with HTML tags removed
    """
    if not isinstance(text, str):
        return ''
    # This regex matches any HTML tag like <div>, </span>, <br/>, etc.
    clean_text = re.sub(r'<[^>]+>', '', text)
    return clean_text.strip()


# ─── Text Normalization ─────────────────────────────────────────

def normalize_text(text):
    """
    Normalize text by cleaning up whitespace and special characters.
    
    Note: We preserve the original case for display purposes.
    The analyzer will handle case-based checks separately.
    
    Args:
        text (str): Text to normalize
        
    Returns:
        str: Normalized text
    """
    if not isinstance(text, str):
        return ''

    # Remove extra whitespace (multiple spaces → single space)
    text = re.sub(r'\s+', ' ', text)

    # Remove non-printable characters
    text = re.sub(r'[^\x20-\x7E]', '', text)

    # Strip leading/trailing whitespace
    text = text.strip()

    return text


# ─── Duplicate Removal ──────────────────────────────────────────

def remove_duplicates(df):
    """
    Remove exact duplicate reviews from the DataFrame.
    
    Two reviews are considered duplicates if they have
    the exact same review text. We keep the first occurrence.
    
    Args:
        df (pd.DataFrame): Review data
        
    Returns:
        pd.DataFrame: Data with duplicates removed
    """
    # Count duplicates before removing for logging
    initial_count = len(df)

    # Create a lowercase version for comparison (case-insensitive dedup)
    df['_text_lower'] = df['review_text'].str.lower().str.strip()
    df = df.drop_duplicates(subset=['_text_lower'], keep='first')
    df = df.drop(columns=['_text_lower'])

    removed_count = initial_count - len(df)
    if removed_count > 0:
        print(f"  Removed {removed_count} duplicate reviews")

    return df


# ─── Missing Value Handling ─────────────────────────────────────

def handle_missing(df):
    """
    Handle missing (NaN/None) values in the DataFrame.
    
    Strategy:
      - Fill missing text fields with empty strings
      - Fill missing ratings with the median rating
      - Fill missing boolean fields with False
      - Fill missing counts with 0
    
    Args:
        df (pd.DataFrame): Review data with potential missing values
        
    Returns:
        pd.DataFrame: Data with missing values handled
    """
    # Fill missing text fields with empty strings
    text_columns = ['reviewer_name', 'review_title', 'review_text', 'date']
    for col in text_columns:
        if col in df.columns:
            df[col] = df[col].fillna('')

    # Fill missing ratings with the median of existing ratings
    if 'rating' in df.columns:
        median_rating = df['rating'].median()
        df['rating'] = df['rating'].fillna(median_rating)

    # Fill missing verified purchase with False
    if 'verified_purchase' in df.columns:
        df['verified_purchase'] = df['verified_purchase'].fillna(False)

    # Fill missing helpful count with 0
    if 'helpful_count' in df.columns:
        df['helpful_count'] = df['helpful_count'].fillna(0)

    return df


# ─── Rating Conversion ──────────────────────────────────────────

def convert_ratings(df):
    """
    Ensure ratings are in proper numeric format (float).
    
    Handles cases where ratings might be strings like '4 out of 5'
    or '★★★★☆'.
    
    Args:
        df (pd.DataFrame): Review data
        
    Returns:
        pd.DataFrame: Data with numeric ratings
    """
    if 'rating' not in df.columns:
        return df

    def parse_rating(rating):
        """Convert various rating formats to a float between 1 and 5."""
        if isinstance(rating, (int, float)):
            return float(rating)

        if isinstance(rating, str):
            # Try to extract a number from the string
            match = re.search(r'(\d+\.?\d*)', rating)
            if match:
                value = float(match.group(1))
                # Ensure rating is between 1 and 5
                return max(1.0, min(5.0, value))

        # Default to 3.0 (neutral) if parsing fails
        return 3.0

    df['rating'] = df['rating'].apply(parse_rating)
    return df


# ─── Computed Columns ────────────────────────────────────────────

def add_computed_columns(df):
    """
    Add useful computed columns to the DataFrame.
    
    These columns help with analysis later:
      - word_count: Number of words in the review
      - char_count: Number of characters in the review
      - has_title: Whether the review has a title
    
    Args:
        df (pd.DataFrame): Cleaned review data
        
    Returns:
        pd.DataFrame: Data with additional computed columns
    """
    # Count words in each review
    df['word_count'] = df['review_text'].apply(
        lambda x: len(x.split()) if isinstance(x, str) else 0
    )

    # Count characters in each review
    df['char_count'] = df['review_text'].apply(
        lambda x: len(x) if isinstance(x, str) else 0
    )

    # Check if review has a meaningful title
    df['has_title'] = df['review_title'].apply(
        lambda x: len(str(x).strip()) > 0
    )

    return df

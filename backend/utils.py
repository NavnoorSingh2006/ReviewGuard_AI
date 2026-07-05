"""
utils.py — Shared Utility Functions for ReviewGuard AI
======================================================

This module provides helper functions used across the backend:
  - URL validation
  - Website detection (Amazon, Yelp)
  - Safe HTTP requests with proper headers

All functions are designed to be simple and easy to explain.
"""

import re
from urllib.parse import urlparse
import requests


# ─── URL Validation ─────────────────────────────────────────────

def validate_url(url):
    """
    Check if a given string is a valid URL.
    
    Uses Python's urlparse to verify the URL has both
    a scheme (http/https) and a network location (domain).
    
    Args:
        url (str): The URL string to validate
        
    Returns:
        bool: True if valid URL, False otherwise
    """
    try:
        result = urlparse(url)
        # A valid URL must have both a scheme (http/https) and a domain
        return all([result.scheme in ('http', 'https'), result.netloc])
    except Exception:
        return False


# ─── Website Detection ──────────────────────────────────────────

def detect_website(url):
    """
    Detect which supported website the URL belongs to.
    
    Checks the URL against known patterns for supported sites.
    This function makes it easy to add support for new websites later.
    
    Args:
        url (str): The URL to check
        
    Returns:
        str: 'amazon', 'yelp', or 'unsupported'
    """
    url_lower = url.lower()

    # Check for Amazon domains (amazon.com, amazon.in, amazon.co.uk, etc.)
    if re.search(r'amazon\.\w+', url_lower):
        return 'amazon'

    # Check for Yelp domains
    elif 'yelp.com' in url_lower or 'yelp.' in url_lower:
        return 'yelp'

    # Website not supported yet
    else:
        return 'unsupported'


# ─── Safe HTTP Requests ─────────────────────────────────────────

def safe_request(url, max_retries=3):
    """
    Make a safe HTTP GET request with browser-like headers.
    
    Websites often block requests that don't look like real browsers.
    This function adds realistic headers and retry logic.
    
    Args:
        url (str): The URL to fetch
        max_retries (int): Number of times to retry on failure
        
    Returns:
        requests.Response: The HTTP response object
        
    Raises:
        Exception: If all retry attempts fail
    """
    # These headers mimic a real Chrome browser to avoid blocking
    headers = {
        'User-Agent': (
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
            'AppleWebKit/537.36 (KHTML, like Gecko) '
            'Chrome/120.0.0.0 Safari/537.36'
        ),
        'Accept': (
            'text/html,application/xhtml+xml,application/xml;'
            'q=0.9,image/webp,*/*;q=0.8'
        ),
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
    }

    # Try fetching the page up to max_retries times
    for attempt in range(max_retries):
        try:
            response = requests.get(url, headers=headers, timeout=15)
            response.raise_for_status()  # Raise error for 4xx/5xx status codes
            return response
        except requests.exceptions.RequestException as e:
            # If this was our last attempt, raise the error
            if attempt == max_retries - 1:
                raise Exception(
                    f"Failed to fetch URL after {max_retries} attempts: {str(e)}"
                )

    return None


# ─── Text Helpers ────────────────────────────────────────────────

def truncate_text(text, max_length=100):
    """
    Truncate text to a maximum length, adding '...' if needed.
    
    Args:
        text (str): The text to truncate
        max_length (int): Maximum number of characters
        
    Returns:
        str: Truncated text
    """
    if not text or len(text) <= max_length:
        return text
    return text[:max_length].rsplit(' ', 1)[0] + '...'


def count_words(text):
    """
    Count the number of words in a text string.
    
    Args:
        text (str): The text to count words in
        
    Returns:
        int: Number of words
    """
    if not text:
        return 0
    return len(text.split())

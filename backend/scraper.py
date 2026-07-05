"""
scraper.py — Web Scraping Module for ReviewGuard AI
====================================================

This module handles scraping product reviews from supported websites.
Currently supports:
  - Amazon (product review pages)
  - Yelp (business review pages)

The scraper uses BeautifulSoup to parse HTML and extracts:
  - Reviewer name
  - Rating (1-5 stars)
  - Review title
  - Review text
  - Date posted
  - Verified purchase status
  - Helpful vote count

Note: Amazon and Yelp may block automated requests.
The app falls back to demo data when scraping fails.
"""

import re
import pandas as pd
from bs4 import BeautifulSoup
from utils import safe_request, detect_website


# ─── Main Scraper Dispatcher ────────────────────────────────────

def scrape_reviews(url):
    """
    Main entry point for scraping reviews.
    
    Detects the website from the URL and calls the appropriate
    scraper function. This design makes it easy to add new websites.
    
    Args:
        url (str): The product/business page URL
        
    Returns:
        tuple: (DataFrame of reviews, product_name string)
        
    Raises:
        Exception: If the website is not supported or scraping fails
    """
    website = detect_website(url)

    if website == 'amazon':
        return scrape_amazon(url)
    elif website == 'yelp':
        return scrape_yelp(url)
    else:
        raise Exception(
            f"Website not supported. Currently supporting: Amazon, Yelp"
        )


# ─── Amazon Scraper ─────────────────────────────────────────────

def scrape_amazon(url):
    """
    Scrape product reviews from an Amazon product page.
    
    Parses the HTML structure of Amazon review pages to extract
    individual review data. Amazon's HTML uses specific CSS classes
    that we target with BeautifulSoup.
    
    Args:
        url (str): Amazon product URL
        
    Returns:
        tuple: (DataFrame of reviews, product_name string)
    """
    # Convert product URL to reviews URL if needed
    reviews_url = convert_to_amazon_reviews_url(url)

    # Fetch the page HTML
    response = safe_request(reviews_url)
    soup = BeautifulSoup(response.text, 'lxml')

    # Try to get the product name from the page
    product_name = "Amazon Product"
    title_tag = soup.find('a', {'data-hook': 'product-link'})
    if title_tag:
        product_name = title_tag.get_text(strip=True)

    # Find all review containers on the page
    review_elements = soup.find_all('div', {'data-hook': 'review'})

    reviews = []
    for review_el in review_elements:
        review_data = extract_amazon_review(review_el)
        if review_data:
            reviews.append(review_data)

    # Convert list of dictionaries to a Pandas DataFrame
    df = pd.DataFrame(reviews)

    # If no reviews found, the page structure may have changed
    if df.empty:
        raise Exception(
            "No reviews found. Amazon may have blocked the request "
            "or changed their page structure."
        )

    return df, product_name


def convert_to_amazon_reviews_url(url):
    """
    Convert an Amazon product URL to its reviews page URL.
    
    Amazon review pages have a specific URL pattern:
    /product-reviews/ASIN/
    
    Args:
        url (str): Original Amazon URL
        
    Returns:
        str: URL pointing to the reviews page
    """
    # Try to extract the ASIN (Amazon Standard Identification Number)
    # ASIN is a 10-character alphanumeric code
    asin_match = re.search(r'/dp/([A-Z0-9]{10})', url)
    if not asin_match:
        asin_match = re.search(r'/product-reviews/([A-Z0-9]{10})', url)
    if not asin_match:
        asin_match = re.search(r'/gp/product/([A-Z0-9]{10})', url)

    if asin_match:
        asin = asin_match.group(1)
        # Build the reviews URL with the ASIN
        base = url.split('/dp/')[0] if '/dp/' in url else 'https://www.amazon.com'
        return f"{base}/product-reviews/{asin}/ref=cm_cr_dp_d_show_all_btm?ie=UTF8&reviewerType=all_reviews&sortBy=recent"

    # If we cannot find the ASIN, return the original URL
    return url


def extract_amazon_review(review_element):
    """
    Extract data from a single Amazon review HTML element.
    
    Uses BeautifulSoup to find specific elements within the review
    container, each identified by Amazon's data-hook attributes.
    
    Args:
        review_element: BeautifulSoup Tag for one review
        
    Returns:
        dict: Extracted review data, or None if extraction fails
    """
    try:
        # Extract reviewer name
        name_tag = review_element.find('span', class_='a-profile-name')
        name = name_tag.get_text(strip=True) if name_tag else 'Anonymous'

        # Extract star rating (Amazon stores it in the class name)
        rating_tag = review_element.find('i', {'data-hook': 'review-star-rating'})
        if not rating_tag:
            rating_tag = review_element.find('i', {'data-hook': 'cmps-review-star-rating'})
        rating = 5.0  # Default rating
        if rating_tag:
            rating_text = rating_tag.get_text(strip=True)
            # Extract number from text like "4.0 out of 5 stars"
            rating_match = re.search(r'(\d+\.?\d*)', rating_text)
            if rating_match:
                rating = float(rating_match.group(1))

        # Extract review title
        title_tag = review_element.find('a', {'data-hook': 'review-title'})
        if not title_tag:
            title_tag = review_element.find('span', {'data-hook': 'review-title'})
        title = title_tag.get_text(strip=True) if title_tag else ''

        # Extract review text
        text_tag = review_element.find('span', {'data-hook': 'review-body'})
        text = text_tag.get_text(strip=True) if text_tag else ''

        # Extract review date
        date_tag = review_element.find('span', {'data-hook': 'review-date'})
        date = date_tag.get_text(strip=True) if date_tag else ''

        # Check if verified purchase
        verified_tag = review_element.find('span', {'data-hook': 'avp-badge'})
        verified = verified_tag is not None

        # Extract helpful vote count
        helpful_tag = review_element.find('span', {'data-hook': 'helpful-vote-statement'})
        helpful_count = 0
        if helpful_tag:
            helpful_match = re.search(r'(\d+)', helpful_tag.get_text())
            if helpful_match:
                helpful_count = int(helpful_match.group(1))

        return {
            'reviewer_name': name,
            'rating': rating,
            'review_title': title,
            'review_text': text,
            'date': date,
            'verified_purchase': verified,
            'helpful_count': helpful_count
        }
    except Exception:
        # If any extraction fails, skip this review
        return None


# ─── Yelp Scraper ───────────────────────────────────────────────

def scrape_yelp(url):
    """
    Scrape business reviews from a Yelp business page.
    
    Parses Yelp's HTML structure to extract review data.
    Yelp uses different CSS classes than Amazon.
    
    Args:
        url (str): Yelp business URL
        
    Returns:
        tuple: (DataFrame of reviews, business_name string)
    """
    response = safe_request(url)
    soup = BeautifulSoup(response.text, 'lxml')

    # Extract business name
    business_name = "Yelp Business"
    title_tag = soup.find('h1')
    if title_tag:
        business_name = title_tag.get_text(strip=True)

    # Find review containers
    # Yelp uses various class patterns; we try multiple selectors
    review_elements = soup.find_all('li', class_=re.compile(r'margin-b'))
    if not review_elements:
        review_elements = soup.find_all('div', class_=re.compile(r'review'))

    reviews = []
    for review_el in review_elements:
        review_data = extract_yelp_review(review_el)
        if review_data:
            reviews.append(review_data)

    df = pd.DataFrame(reviews)

    if df.empty:
        raise Exception(
            "No reviews found. Yelp may have blocked the request "
            "or changed their page structure."
        )

    return df, business_name


def extract_yelp_review(review_element):
    """
    Extract data from a single Yelp review HTML element.
    
    Args:
        review_element: BeautifulSoup Tag for one review
        
    Returns:
        dict: Extracted review data, or None if extraction fails
    """
    try:
        # Extract reviewer name
        name_tag = review_element.find('a', class_=re.compile(r'user-display-name'))
        if not name_tag:
            name_tag = review_element.find('span', class_=re.compile(r'fs-block'))
        name = name_tag.get_text(strip=True) if name_tag else 'Anonymous'

        # Extract star rating from aria-label
        rating = 5.0
        rating_tag = review_element.find('div', {'aria-label': re.compile(r'star rating')})
        if rating_tag:
            rating_match = re.search(r'(\d+\.?\d*)', rating_tag.get('aria-label', ''))
            if rating_match:
                rating = float(rating_match.group(1))

        # Extract review text
        text_tag = review_element.find('span', {'lang': 'en'})
        if not text_tag:
            text_tag = review_element.find('p', class_=re.compile(r'comment'))
        text = text_tag.get_text(strip=True) if text_tag else ''

        # Extract date
        date_tag = review_element.find('span', class_=re.compile(r'css-chan6m'))
        date = date_tag.get_text(strip=True) if date_tag else ''

        # Only return if we have meaningful review text
        if not text or len(text) < 5:
            return None

        return {
            'reviewer_name': name,
            'rating': rating,
            'review_title': '',  # Yelp reviews typically don't have titles
            'review_text': text,
            'date': date,
            'verified_purchase': False,  # Yelp doesn't have verified purchases
            'helpful_count': 0
        }
    except Exception:
        return None

"""
app.py — Main Flask Application for ReviewGuard AI
====================================================

This is the main entry point for the backend server.
It defines the API endpoints that the React frontend calls.

Endpoints:
  POST /api/analyze  — Analyze reviews from a URL
  POST /api/demo     — Analyze demo/sample data
  GET  /api/health   — Health check

The analysis pipeline:
  1. Validate URL → utils.py
  2. Scrape reviews → scraper.py
  3. Clean data → review_cleaner.py
  4. Detect fakes → review_analyzer.py
  5. Calculate ratings → rating_engine.py
  6. Generate charts → visualization.py
  7. Return JSON response
"""

import os
import sys
import json
import traceback

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import nltk

# Import our custom modules
from utils import validate_url, detect_website
from scraper import scrape_reviews
from review_cleaner import clean_reviews
from review_analyzer import analyze_reviews
from rating_engine import get_rating_summary
from visualization import generate_all_charts
from demo_data import get_demo_reviews


# ─── App Setup ───────────────────────────────────────────────────

app = Flask(__name__)

# Enable CORS so the React frontend can make requests
# In production, you would restrict this to your frontend domain
CORS(app)

# Ensure required directories exist
CHARTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'charts')
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'data')
os.makedirs(CHARTS_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)


# ─── Download NLTK Data ─────────────────────────────────────────

def setup_nltk():
    """Download required NLTK data files if not already present."""
    try:
        nltk.data.find('tokenizers/punkt')
    except LookupError:
        nltk.download('punkt', quiet=True)
    try:
        nltk.data.find('tokenizers/punkt_tab')
    except LookupError:
        nltk.download('punkt_tab', quiet=True)
    try:
        nltk.data.find('corpora/movie_reviews')
    except LookupError:
        nltk.download('movie_reviews', quiet=True)

setup_nltk()


# ─── Analysis Pipeline ──────────────────────────────────────────

def run_analysis_pipeline(df, product_name):
    """
    Run the complete analysis pipeline on a DataFrame of reviews.
    
    This function orchestrates the full flow:
      1. Clean the data
      2. Analyze for fake reviews
      3. Calculate ratings and trust score
      4. Generate visualizations
      5. Package results as JSON
    
    Args:
        df (pd.DataFrame): Raw review data
        product_name (str): Name of the product
        
    Returns:
        dict: Complete analysis results
    """
    # Step 1: Clean the data
    print("  Step 1: Cleaning data...")
    cleaned_df = clean_reviews(df)

    # Step 2: Analyze for fake reviews
    print("  Step 2: Analyzing reviews for fakes...")
    analyzed_df = analyze_reviews(cleaned_df)

    # Step 3: Calculate ratings and trust score
    print("  Step 3: Calculating ratings...")
    summary = get_rating_summary(analyzed_df)

    # Step 4: Generate Matplotlib charts
    print("  Step 4: Generating charts...")
    try:
        charts = generate_all_charts(analyzed_df)
    except Exception as e:
        print(f"  Warning: Chart generation failed: {e}")
        charts = {}

    # Step 5: Save cleaned data to CSV for reference
    csv_path = os.path.join(DATA_DIR, 'analyzed_reviews.csv')
    analyzed_df.to_csv(csv_path, index=False)
    print(f"  Data saved to {csv_path}")

    # Step 6: Convert DataFrame rows to list of dicts for JSON
    reviews_list = []
    for _, row in analyzed_df.iterrows():
        reviews_list.append({
            'reviewer_name': str(row.get('reviewer_name', '')),
            'rating': float(row.get('rating', 0)),
            'review_title': str(row.get('review_title', '')),
            'review_text': str(row.get('review_text', '')),
            'date': str(row.get('date', '')),
            'verified_purchase': bool(row.get('verified_purchase', False)),
            'helpful_count': int(row.get('helpful_count', 0)),
            'word_count': int(row.get('word_count', 0)),
            'sentiment': float(row.get('sentiment', 0)),
            'sentiment_label': str(row.get('sentiment_label', 'Neutral')),
            'suspicion_score': int(row.get('suspicion_score', 0)),
            'classification': str(row.get('classification', 'Unknown')),
            'fake_probability': int(row.get('fake_probability', 0)),
            'reasons': list(row.get('reasons', [])),
        })

    # Package everything into the response
    result = {
        'success': True,
        'product_name': product_name,
        'summary': summary,
        'reviews': reviews_list,
    }

    return result


# ─── API Endpoints ───────────────────────────────────────────────

@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Health check endpoint.
    Returns a simple JSON confirming the server is running.
    """
    return jsonify({
        'status': 'healthy',
        'message': 'ReviewGuard AI backend is running'
    })


@app.route('/api/analyze', methods=['POST'])
def analyze():
    """
    Main analysis endpoint.
    
    Accepts a JSON body with a 'url' field.
    Validates the URL, scrapes reviews, and runs the full
    analysis pipeline.
    
    If scraping fails (common with Amazon/Yelp blocking),
    falls back to demo data automatically.
    
    Request Body:
        { "url": "https://www.amazon.com/dp/..." }
    
    Returns:
        JSON with complete analysis results
    """
    try:
        # Get the URL from the request body
        data = request.get_json()
        url = data.get('url', '').strip()

        # Validate the URL
        if not url:
            return jsonify({'success': False, 'error': 'No URL provided'}), 400

        if not validate_url(url):
            return jsonify({'success': False, 'error': 'Invalid URL format'}), 400

        # Detect the website
        website = detect_website(url)
        if website == 'unsupported':
            return jsonify({
                'success': False,
                'error': 'Website not supported. Currently supporting: Amazon, Yelp'
            }), 400

        print(f"\n{'='*50}")
        print(f"Analyzing URL: {url}")
        print(f"Detected website: {website}")
        print(f"{'='*50}")

        # Try to scrape reviews from the URL
        try:
            print("  Scraping reviews...")
            df, product_name = scrape_reviews(url)
            print(f"  Found {len(df)} reviews for: {product_name}")
        except Exception as scrape_error:
            # If scraping fails, fall back to demo data
            print(f"  Scraping failed: {scrape_error}")
            print("  Falling back to demo data...")
            df, product_name = get_demo_reviews()
            product_name = f"{product_name} (Demo Data - scraping was blocked)"

        # Run the analysis pipeline
        result = run_analysis_pipeline(df, product_name)
        result['source'] = website
        result['url'] = url

        return jsonify(result)

    except Exception as e:
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': f'Analysis failed: {str(e)}'
        }), 500


@app.route('/api/demo', methods=['POST'])
def demo_analysis():
    """
    Demo endpoint that uses sample data.
    
    This endpoint doesn't require a URL — it uses pre-built
    sample reviews to demonstrate the analysis capabilities.
    Perfect for presentations and testing.
    
    Returns:
        JSON with complete analysis results using demo data
    """
    try:
        print(f"\n{'='*50}")
        print("Running demo analysis with sample data...")
        print(f"{'='*50}")

        # Get demo reviews
        df, product_name = get_demo_reviews()
        print(f"  Loaded {len(df)} demo reviews for: {product_name}")

        # Run the analysis pipeline
        result = run_analysis_pipeline(df, product_name)
        result['source'] = 'demo'

        return jsonify(result)

    except Exception as e:
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': f'Demo analysis failed: {str(e)}'
        }), 500


@app.route('/charts/<filename>')
def serve_chart(filename):
    """Serve generated chart images from the charts directory."""
    return send_from_directory(CHARTS_DIR, filename)


# ─── Run the Server ─────────────────────────────────────────────

if __name__ == '__main__':
    print("\n" + "="*50)
    print("  ReviewGuard AI Backend")
    print("  Smart Fake Review & Bias Detection System")
    print("="*50)
    print(f"  Server starting on http://localhost:5000")
    print(f"  Press Ctrl+C to stop")
    print("="*50 + "\n")

    # Run in debug mode for development
    app.run(debug=True, host='0.0.0.0', port=5000)

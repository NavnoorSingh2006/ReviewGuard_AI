# ReviewGuard AI 🛡️

### Smart Fake Review & Bias Detection System

> A full-stack web application that detects fake product reviews, removes bias, and reveals the true product rating using Python data analysis and a premium React UI.

**Built as a Python Data Curation Summer Training Project.**

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [How It Works](#how-it-works)
  - [Web Scraping](#1-web-scraping)
  - [Data Cleaning](#2-data-cleaning)
  - [Fake Review Detection](#3-fake-review-detection)
  - [Trust Score Calculation](#4-trust-score-calculation)
  - [Filtered Rating](#5-filtered-rating)
- [API Endpoints](#api-endpoints)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)
- [License](#license)

---

## Overview

Online product reviews heavily influence purchasing decisions, but studies show that **up to 30% of online reviews may be fake**. ReviewGuard AI addresses this by analyzing product reviews and identifying potentially fake or biased ones using explainable heuristic rules.

**Key Principle:** All detection logic is rule-based and fully explainable — no black-box AI, no paid APIs, no deep learning. Every flag has a clear, human-readable reason.

---

## Features

- 🔍 **URL-based Analysis** — Paste an Amazon or Yelp product URL
- 🧹 **Data Cleaning** — Removes HTML, duplicates, normalizes text
- 🚨 **Fake Detection** — 11 heuristic checks with point-based scoring
- 📊 **Trust Score** — 0-100 score measuring review reliability
- ⭐ **Filtered Rating** — Recalculated rating using only genuine reviews
- 📈 **7 Interactive Charts** — Chart.js visualizations
- 🎨 **Premium UI** — Glassmorphism, animations, dark theme
- 📋 **Review Table** — Searchable, sortable, with detail panel
- 🎯 **Demo Mode** — Works without scraping for reliable presentations

---

## Tech Stack

### Backend (Python)
| Library | Purpose |
|---------|---------|
| **Flask** | Web server and API framework |
| **BeautifulSoup** | HTML parsing for web scraping |
| **Requests** | HTTP requests to fetch web pages |
| **Pandas** | Data storage and manipulation |
| **NumPy** | Numerical computations |
| **Matplotlib** | Static chart generation |
| **NLTK** | Natural Language Toolkit |
| **TextBlob** | Sentiment analysis |
| **Scikit-learn** | (Available for future ML models) |
| **Regex** | Pattern matching for text analysis |
| **Collections** | Word frequency counting |

### Frontend (React)
| Library | Purpose |
|---------|---------|
| **React + TypeScript** | UI framework |
| **Vite** | Build tool and dev server |
| **TailwindCSS v4** | Utility-first CSS |
| **Framer Motion** | Component animations |
| **GSAP** | Particle background effects |
| **Chart.js** | Interactive data visualizations |
| **Lucide React** | Icon library |

---

## Project Structure

```
ReviewGuard-AI/
├── backend/
│   ├── app.py               # Flask server, API routes
│   ├── scraper.py            # Web scraping (Amazon, Yelp)
│   ├── review_cleaner.py     # Data cleaning with Pandas
│   ├── review_analyzer.py    # Fake review detection (heuristics)
│   ├── rating_engine.py      # Trust score & filtered rating
│   ├── visualization.py      # Matplotlib chart generation
│   ├── utils.py              # URL validation, HTTP helpers
│   ├── demo_data.py          # Sample data for demonstrations
│   └── requirements.txt      # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Landing/      # Hero, Aurora, Particles, FloatingCards
│   │   │   ├── Input/        # URL input, Loading animation
│   │   │   ├── Dashboard/    # Stats, ReviewTable, ReviewDetail
│   │   │   ├── Charts/       # All 7 Chart.js visualizations
│   │   │   ├── Layout/       # Navbar
│   │   │   └── ui/           # GlassCard, Badge, AnimatedCounter, etc.
│   │   ├── hooks/            # Custom React hooks
│   │   ├── services/         # API client
│   │   ├── types/            # TypeScript interfaces
│   │   ├── App.tsx           # Main application component
│   │   ├── main.tsx          # Entry point
│   │   └── index.css         # Global styles + Tailwind
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── data/                     # Exported CSV data
├── charts/                   # Matplotlib-generated PNG charts
├── README.md
└── LICENSE
```

---

## Installation

### Prerequisites
- **Python 3.8+**
- **Node.js 18+** and npm

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/ReviewGuard-AI.git
cd ReviewGuard-AI
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```
The Flask server starts at `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The React dev server starts at `http://localhost:3000`.

### 4. Open the App
Visit `http://localhost:3000` in your browser.

---

## How It Works

### 1. Web Scraping

The `scraper.py` module uses **BeautifulSoup** to parse HTML from product pages.

**What it extracts:**
- Reviewer name
- Star rating (1-5)
- Review title
- Review text
- Date posted
- Verified purchase status
- Helpful vote count

**How it works:**
```python
# Fetch the webpage
response = requests.get(url, headers=browser_headers)

# Parse HTML with BeautifulSoup
soup = BeautifulSoup(response.text, 'lxml')

# Find review containers using CSS selectors
reviews = soup.find_all('div', {'data-hook': 'review'})

# Extract data from each review
for review in reviews:
    name = review.find('span', class_='a-profile-name').text
    rating = extract_rating(review.find('i', {'data-hook': 'review-star-rating'}))
    text = review.find('span', {'data-hook': 'review-body'}).text
```

> **Note:** Amazon and Yelp may block automated requests. The app automatically falls back to demo data when scraping fails.

---

### 2. Data Cleaning

The `review_cleaner.py` module processes raw data using **Pandas**:

| Step | What it does |
|------|-------------|
| Remove HTML | Strip `<b>`, `<br>`, etc. using regex |
| Normalize text | Clean whitespace, remove non-printable chars |
| Handle missing values | Fill NaN with defaults |
| Convert ratings | Ensure all ratings are float 1.0-5.0 |
| Remove duplicates | Case-insensitive text deduplication |
| Add computed columns | word_count, char_count, has_title |

---

### 3. Fake Review Detection

The `review_analyzer.py` module uses a **heuristic point-based scoring system**. Each review is checked against 11 rules, and each triggered rule adds suspicion points:

| # | Check | Points | Example |
|---|-------|--------|---------|
| 1 | Very short review (< 20 chars) | +15 | "Amazing!" |
| 2 | Repeated words (> 40% same word) | +10 | "good good good good" |
| 3 | Excessive ALL CAPS (> 50%) | +10 | "THIS IS THE BEST EVER" |
| 4 | Too many exclamation marks (> 3) | +8 | "Amazing!!! Best!!!" |
| 5 | Duplicate review text | +20 | Copy-pasted reviews |
| 6 | Spam keywords detected | +15 | "best ever", "life changing" |
| 7 | Extremely high sentiment (> 0.8) | +10 | Unrealistically positive |
| 8 | Low word diversity (< 30% unique) | +10 | Repetitive vocabulary |
| 9 | Generic praise pattern | +12 | "Must buy! Highly recommended!" |
| 10 | Not a verified purchase | +5 | No purchase confirmation |
| 11 | Zero helpful votes | +3 | No community validation |

**Classification:**
| Score | Classification | Meaning |
|-------|---------------|---------|
| 0–30 | ✅ Likely Genuine | Normal, detailed review |
| 30–60 | ⚠️ Possibly Fake | Some red flags detected |
| 60+ | 🚨 Highly Suspicious | Multiple strong indicators |

**Sentiment analysis** uses TextBlob:
```python
from textblob import TextBlob
polarity = TextBlob("This product is amazing!").sentiment.polarity
# Returns 0.6 (positive sentiment on -1 to +1 scale)
```

---

### 4. Trust Score Calculation

The `rating_engine.py` module calculates a **Trust Score (0-100)** using a weighted formula:

```
Trust Score = 
    (Genuine Review %)        × 0.30
  + (Verified Purchase %)     × 0.20
  + (Avg Review Length norm)  × 0.15
  + (Low Duplicate Ratio)    × 0.15
  + (Sentiment Balance)      × 0.20
```

| Factor | Weight | Why |
|--------|--------|-----|
| Genuine % | 30% | Core indicator of review quality |
| Verified Purchases | 20% | Confirms actual buyers |
| Review Length | 15% | Detailed reviews = more genuine |
| Duplicate Ratio | 15% | Fewer copies = more authentic |
| Sentiment Balance | 20% | Natural products get mixed reviews |

---

### 5. Filtered Rating

```
Original Rating  = Average of ALL reviews
Filtered Rating  = Average of only GENUINE reviews (score < 30)
```

**Example:**
| Metric | Value |
|--------|-------|
| Original Rating | 4.8 ★ |
| Filtered Rating | 4.2 ★ |
| Difference | -0.6 |
| Explanation | 13 fake 5★ reviews inflated the original rating |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check |
| `POST` | `/api/analyze` | Analyze reviews from a URL |
| `POST` | `/api/demo` | Analyze using demo sample data |

**Example Request:**
```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.amazon.com/dp/B0EXAMPLE"}'
```

---

## Visualizations

The app generates **7 interactive charts** using Chart.js:

1. **Doughnut Chart** — Real vs Fake review distribution
2. **Bar Chart** — Star rating distribution (1-5 stars)
3. **Histogram** — Review length (word count) distribution
4. **Line Chart** — Sentiment distribution across reviews
5. **Scatter Plot** — Review length vs Rating (reveals fake patterns)
6. **Radar Chart** — Multi-dimensional quality metrics
7. **Stacked Bar** — Review activity timeline by authenticity

Static Matplotlib versions are also saved to the `charts/` directory.

---

## Future Improvements

- 🌐 Support more websites (Flipkart, Google Reviews, TripAdvisor)
- 🤖 Add basic ML model (Naive Bayes classifier) for improved detection
- 📊 Export analysis reports as PDF
- 🔄 Real-time review monitoring
- 👤 User accounts to save past analyses
- 📱 Mobile-responsive improvements
- 🌍 Multi-language review support
- 🔗 Browser extension for instant analysis

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ for educational purposes**

*Python Data Curation Summer Training Project*

</div>

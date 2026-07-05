"""
visualization.py — Chart Generation Module for ReviewGuard AI
==============================================================

This module generates static charts using Matplotlib.
These are saved as PNG images in the charts/ directory.

The frontend uses Chart.js for interactive charts, but these
Matplotlib charts serve as:
  - Static backups
  - Export-ready images
  - Demonstration of Python data visualization skills

Charts generated:
  1. Pie Chart — Real vs Fake review distribution
  2. Bar Chart — Star rating distribution
  3. Histogram — Review length distribution
  4. Scatter Plot — Review length vs Rating
"""

import os
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend (no GUI needed)
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import numpy as np
import pandas as pd


# Directory where charts are saved
CHARTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'charts')


def ensure_charts_dir():
    """Create the charts directory if it doesn't exist."""
    os.makedirs(CHARTS_DIR, exist_ok=True)


# ─── Style Configuration ────────────────────────────────────────
# Match the dark theme of the frontend

COLORS = {
    'background': '#0f172a',
    'card': '#1e293b',
    'text': '#e2e8f0',
    'accent': '#3B82F6',
    'purple': '#8B5CF6',
    'emerald': '#10B981',
    'warning': '#F59E0B',
    'danger': '#EF4444',
    'genuine': '#10B981',
    'suspicious': '#F59E0B',
    'fake': '#EF4444',
}

def apply_dark_style(fig, ax):
    """Apply dark theme styling to a Matplotlib figure."""
    fig.patch.set_facecolor(COLORS['background'])
    ax.set_facecolor(COLORS['card'])
    ax.tick_params(colors=COLORS['text'])
    ax.xaxis.label.set_color(COLORS['text'])
    ax.yaxis.label.set_color(COLORS['text'])
    ax.title.set_color(COLORS['text'])
    for spine in ax.spines.values():
        spine.set_color('#334155')


# ─── Generate All Charts ────────────────────────────────────────

def generate_all_charts(df):
    """
    Generate all charts from the analyzed review data.
    
    Saves charts as PNG files in the charts/ directory.
    
    Args:
        df (pd.DataFrame): Analyzed review data
        
    Returns:
        dict: Paths to generated chart files
    """
    ensure_charts_dir()

    charts = {}

    try:
        charts['pie_chart'] = generate_pie_chart(df)
    except Exception as e:
        print(f"  Warning: Could not generate pie chart: {e}")

    try:
        charts['bar_chart'] = generate_bar_chart(df)
    except Exception as e:
        print(f"  Warning: Could not generate bar chart: {e}")

    try:
        charts['histogram'] = generate_histogram(df)
    except Exception as e:
        print(f"  Warning: Could not generate histogram: {e}")

    try:
        charts['scatter_plot'] = generate_scatter_plot(df)
    except Exception as e:
        print(f"  Warning: Could not generate scatter plot: {e}")

    return charts


# ─── Pie Chart: Real vs Fake ────────────────────────────────────

def generate_pie_chart(df):
    """
    Generate a pie chart showing the distribution of
    Genuine vs Possibly Fake vs Highly Suspicious reviews.
    
    Args:
        df (pd.DataFrame): Analyzed review data
        
    Returns:
        str: Path to saved chart image
    """
    # Count reviews by classification
    counts = df['classification'].value_counts()

    labels = []
    sizes = []
    colors = []
    
    # Map classifications to colors
    color_map = {
        'Likely Genuine': COLORS['genuine'],
        'Possibly Fake': COLORS['suspicious'],
        'Highly Suspicious': COLORS['fake'],
    }

    for classification in ['Likely Genuine', 'Possibly Fake', 'Highly Suspicious']:
        if classification in counts.index:
            labels.append(classification)
            sizes.append(counts[classification])
            colors.append(color_map[classification])

    # Create the pie chart
    fig, ax = plt.subplots(figsize=(8, 6))
    fig.patch.set_facecolor(COLORS['background'])

    wedges, texts, autotexts = ax.pie(
        sizes, labels=labels, colors=colors, autopct='%1.1f%%',
        startangle=90, pctdistance=0.85,
        textprops={'color': COLORS['text'], 'fontsize': 11}
    )

    # Make it a donut chart (hollow center)
    centre_circle = plt.Circle((0, 0), 0.55, fc=COLORS['background'])
    ax.add_artist(centre_circle)

    ax.set_title('Review Authenticity Distribution', 
                 color=COLORS['text'], fontsize=14, fontweight='bold', pad=20)

    # Save the chart
    filepath = os.path.join(CHARTS_DIR, 'pie_chart.png')
    plt.tight_layout()
    plt.savefig(filepath, dpi=150, bbox_inches='tight',
                facecolor=COLORS['background'], edgecolor='none')
    plt.close()

    return filepath


# ─── Bar Chart: Star Distribution ───────────────────────────────

def generate_bar_chart(df):
    """
    Generate a bar chart showing the distribution of star ratings.
    
    Shows how many reviews gave each star rating (1-5).
    
    Args:
        df (pd.DataFrame): Review data with 'rating' column
        
    Returns:
        str: Path to saved chart image
    """
    # Round ratings to nearest integer for grouping
    star_counts = df['rating'].round().astype(int).value_counts().sort_index()

    fig, ax = plt.subplots(figsize=(8, 6))
    apply_dark_style(fig, ax)

    # Create gradient-like bars using different shades
    bar_colors = ['#EF4444', '#F59E0B', '#F59E0B', '#10B981', '#10B981']
    stars = range(1, 6)
    counts = [star_counts.get(s, 0) for s in stars]

    bars = ax.bar(stars, counts, color=bar_colors, width=0.6, 
                  edgecolor='#334155', linewidth=0.5)

    # Add count labels on top of each bar
    for bar, count in zip(bars, counts):
        ax.text(bar.get_x() + bar.get_width()/2., bar.get_height() + 0.3,
                str(count), ha='center', va='bottom', 
                color=COLORS['text'], fontweight='bold')

    ax.set_xlabel('Star Rating', fontsize=12)
    ax.set_ylabel('Number of Reviews', fontsize=12)
    ax.set_title('Star Rating Distribution', 
                 fontsize=14, fontweight='bold', pad=15)
    ax.set_xticks(stars)
    ax.set_xticklabels(['★' * s for s in stars])

    filepath = os.path.join(CHARTS_DIR, 'bar_chart.png')
    plt.tight_layout()
    plt.savefig(filepath, dpi=150, bbox_inches='tight',
                facecolor=COLORS['background'])
    plt.close()

    return filepath


# ─── Histogram: Review Length Distribution ──────────────────────

def generate_histogram(df):
    """
    Generate a histogram showing the distribution of review lengths.
    
    This helps identify clusters of very short reviews
    (which are often fake) vs detailed genuine reviews.
    
    Args:
        df (pd.DataFrame): Review data with 'word_count' column
        
    Returns:
        str: Path to saved chart image
    """
    fig, ax = plt.subplots(figsize=(8, 6))
    apply_dark_style(fig, ax)

    word_counts = df['word_count'] if 'word_count' in df.columns else df['review_text'].str.split().str.len()

    ax.hist(word_counts, bins=15, color=COLORS['accent'], 
            edgecolor=COLORS['card'], alpha=0.8)

    ax.set_xlabel('Word Count', fontsize=12)
    ax.set_ylabel('Number of Reviews', fontsize=12)
    ax.set_title('Review Length Distribution', 
                 fontsize=14, fontweight='bold', pad=15)

    # Add a vertical line for the average
    avg_words = word_counts.mean()
    ax.axvline(avg_words, color=COLORS['warning'], linestyle='--', 
               linewidth=2, label=f'Average: {avg_words:.0f} words')
    ax.legend(facecolor=COLORS['card'], edgecolor='#334155',
              labelcolor=COLORS['text'])

    filepath = os.path.join(CHARTS_DIR, 'histogram.png')
    plt.tight_layout()
    plt.savefig(filepath, dpi=150, bbox_inches='tight',
                facecolor=COLORS['background'])
    plt.close()

    return filepath


# ─── Scatter Plot: Length vs Rating ─────────────────────────────

def generate_scatter_plot(df):
    """
    Generate a scatter plot showing Review Length vs Rating.
    
    This visualization reveals patterns like:
    - Short 5-star reviews (likely fake)
    - Detailed low-rating reviews (likely genuine complaints)
    
    Args:
        df (pd.DataFrame): Analyzed review data
        
    Returns:
        str: Path to saved chart image
    """
    fig, ax = plt.subplots(figsize=(8, 6))
    apply_dark_style(fig, ax)

    word_counts = df['word_count'] if 'word_count' in df.columns else df['review_text'].str.split().str.len()

    # Color points by classification
    color_map = {
        'Likely Genuine': COLORS['genuine'],
        'Possibly Fake': COLORS['suspicious'],
        'Highly Suspicious': COLORS['fake'],
    }

    for classification, color in color_map.items():
        mask = df['classification'] == classification
        if mask.any():
            ax.scatter(
                word_counts[mask], df.loc[mask, 'rating'],
                c=color, label=classification, alpha=0.7,
                s=60, edgecolors='#334155', linewidth=0.5
            )

    ax.set_xlabel('Word Count', fontsize=12)
    ax.set_ylabel('Rating (Stars)', fontsize=12)
    ax.set_title('Review Length vs Rating', 
                 fontsize=14, fontweight='bold', pad=15)
    ax.legend(facecolor=COLORS['card'], edgecolor='#334155',
              labelcolor=COLORS['text'])
    ax.set_yticks([1, 2, 3, 4, 5])

    filepath = os.path.join(CHARTS_DIR, 'scatter_plot.png')
    plt.tight_layout()
    plt.savefig(filepath, dpi=150, bbox_inches='tight',
                facecolor=COLORS['background'])
    plt.close()

    return filepath

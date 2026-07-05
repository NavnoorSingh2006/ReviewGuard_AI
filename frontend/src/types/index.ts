/**
 * types/index.ts — TypeScript Type Definitions for ReviewGuard AI
 * 
 * Defines all the data structures used across the frontend.
 * These types match the JSON response from the Flask backend.
 */

// ─── Single Review ──────────────────────────────────────────────

export interface Review {
  reviewer_name: string;
  rating: number;
  review_title: string;
  review_text: string;
  date: string;
  verified_purchase: boolean;
  helpful_count: number;
  word_count: number;
  sentiment: number;
  sentiment_label: 'Positive' | 'Negative' | 'Neutral';
  suspicion_score: number;
  classification: 'Likely Genuine' | 'Possibly Fake' | 'Highly Suspicious';
  fake_probability: number;
  reasons: string[];
}

// ─── Analysis Summary ───────────────────────────────────────────

export interface AnalysisSummary {
  total_reviews: number;
  genuine_count: number;
  possibly_fake_count: number;
  suspicious_count: number;
  genuine_percentage: number;
  fake_percentage: number;
  original_rating: number;
  filtered_rating: number;
  rating_difference: number;
  trust_score: number;
  verified_count: number;
  verified_percentage: number;
  average_sentiment: number;
  star_distribution: Record<string, number>;
  average_word_count: number;
}

// ─── Full API Response ──────────────────────────────────────────

export interface AnalysisResult {
  success: boolean;
  product_name: string;
  source?: string;
  url?: string;
  summary: AnalysisSummary;
  reviews: Review[];
  error?: string;
}

// ─── App State ──────────────────────────────────────────────────

export type AppView = 'landing' | 'loading' | 'dashboard';

export interface LoadingStage {
  label: string;
  icon: string;
  complete: boolean;
}

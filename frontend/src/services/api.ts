/**
 * services/api.ts — API Client for ReviewGuard AI
 * 
 * Handles all communication with the Flask backend.
 * Uses the native fetch API (no external HTTP library needed).
 */

import type { AnalysisResult } from '../types';

// Backend server URL
// In development, Vite proxy forwards /api to localhost:5000
const API_BASE = '/api';

/**
 * Analyze reviews from a given URL.
 * 
 * Sends the URL to the backend, which scrapes and analyzes reviews.
 * If scraping fails, the backend automatically falls back to demo data.
 */
export async function analyzeUrl(url: string): Promise<AnalysisResult> {
  const response = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Server error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Run analysis using demo/sample data.
 * 
 * Doesn't require a URL — uses pre-built sample reviews.
 * Perfect for demonstrations and testing.
 */
export async function analyzeDemo(): Promise<AnalysisResult> {
  const response = await fetch(`${API_BASE}/demo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Server error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Check if the backend server is running.
 */
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

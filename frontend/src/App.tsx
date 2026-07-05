/**
 * App.tsx — Main Application Component for ReviewGuard AI
 * 
 * Manages the app state machine:
 * - 'landing'  → Hero section with CTA
 * - 'input'    → URL input form
 * - 'loading'  → Analysis progress animation
 * - 'dashboard' → Results dashboard
 * 
 * Orchestrates the flow between views and handles API calls.
 */

import { useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Layout/Navbar';
import AuroraBackground from './components/Landing/AuroraBackground';
import ParticleBackground from './components/Landing/ParticleBackground';
import FloatingCards from './components/Landing/FloatingCards';
import HeroSection from './components/Landing/HeroSection';
import UrlInput from './components/Input/UrlInput';
import LoadingAnimation from './components/Input/LoadingAnimation';
import DashboardPage from './components/Dashboard/DashboardPage';
import { analyzeUrl, analyzeDemo } from './services/api';
import type { AnalysisResult } from './types';

// Application view states
type View = 'landing' | 'input' | 'loading' | 'dashboard';

function App() {
  const [view, setView] = useState<View>('landing');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string>('');

  // Navigate to URL input view
  const handleGetStarted = useCallback(() => {
    setView('input');
    setError('');
  }, []);

  // Analyze a URL
  const handleAnalyze = useCallback(async (url: string) => {
    setView('loading');
    setError('');
    try {
      const data = await analyzeUrl(url);
      if (data.success) {
        setResult(data);
        setView('dashboard');
      } else {
        setError(data.error || 'Analysis failed');
        setView('input');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect to server');
      setView('input');
    }
  }, []);

  // Run demo analysis
  const handleDemo = useCallback(async () => {
    setView('loading');
    setError('');
    try {
      const data = await analyzeDemo();
      if (data.success) {
        setResult(data);
        setView('dashboard');
      } else {
        setError(data.error || 'Demo analysis failed');
        setView('input');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect to server. Is the backend running?');
      setView('input');
    }
  }, []);

  // Reset to landing page
  const handleReset = useCallback(() => {
    setView('landing');
    setResult(null);
    setError('');
  }, []);

  return (
    <div className="min-h-screen bg-[#050816] text-white font-[Inter] overflow-x-hidden">
      {/* Always-visible background effects */}
      <AuroraBackground />
      {view === 'landing' && <ParticleBackground />}

      {/* Navigation bar */}
      <Navbar
        showBack={view === 'dashboard'}
        onBack={handleReset}
      />

      {/* Main content with animated transitions */}
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <div key="landing" className="relative">
            <FloatingCards />
            <HeroSection
              onGetStarted={handleGetStarted}
              onTryDemo={handleDemo}
            />
          </div>
        )}

        {view === 'input' && (
          <UrlInput
            key="input"
            onAnalyze={handleAnalyze}
            onDemo={handleDemo}
            onBack={() => setView('landing')}
            isLoading={false}
          />
        )}

        {view === 'loading' && (
          <LoadingAnimation key="loading" />
        )}

        {view === 'dashboard' && result && (
          <DashboardPage
            key="dashboard"
            result={result}
            onReset={handleReset}
          />
        )}
      </AnimatePresence>

      {/* Global error toast */}
      <AnimatePresence>
        {error && view === 'input' && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50
            px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20
            text-red-400 text-sm backdrop-blur-xl max-w-md text-center">
            {error}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

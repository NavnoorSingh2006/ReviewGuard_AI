/**
 * components/Input/UrlInput.tsx — URL Input Component
 * 
 * Features:
 * - Large drag-and-drop zone
 * - URL paste input
 * - Auto-detection of supported websites (Amazon, Yelp)
 * - Animated validation feedback
 * - Error display
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, Search, CheckCircle, AlertCircle, Globe, ArrowLeft } from 'lucide-react';

interface UrlInputProps {
  onAnalyze: (url: string) => void;
  onDemo: () => void;
  onBack: () => void;
  isLoading: boolean;
}

// Detect which website a URL belongs to
function detectSite(url: string): 'amazon' | 'yelp' | 'unknown' | null {
  if (!url) return null;
  const lower = url.toLowerCase();
  if (lower.includes('amazon.')) return 'amazon';
  if (lower.includes('yelp.')) return 'yelp';
  return 'unknown';
}

export default function UrlInput({ onAnalyze, onDemo, onBack, isLoading }: UrlInputProps) {
  const [url, setUrl] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState('');

  const site = detectSite(url);

  const handleSubmit = () => {
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }
    try {
      new URL(url);
    } catch {
      setError('Please enter a valid URL');
      return;
    }
    if (site === 'unknown') {
      setError('Only Amazon and Yelp URLs are supported');
      return;
    }
    setError('');
    onAnalyze(url);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const text = e.dataTransfer.getData('text/plain') || e.dataTransfer.getData('text/uri-list');
    if (text) {
      setUrl(text.trim());
      setError('');
    }
  }, []);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text/plain');
    if (text && (text.includes('http://') || text.includes('https://'))) {
      e.preventDefault();
      setUrl(text.trim());
      setError('');
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4"
    >
      <div className="w-full max-w-2xl">
        {/* Back button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">Back</span>
        </motion.button>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            Analyze Product Reviews
          </h2>
          <p className="text-slate-400">
            Drop a product link below and we'll detect fake reviews for you
          </p>
        </motion.div>

        {/* Drag & Drop Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          className={`
            relative rounded-2xl border-2 border-dashed p-8 mb-6 text-center
            transition-all duration-300 cursor-pointer
            ${isDragOver
              ? 'border-blue-400 bg-blue-500/[0.08] scale-[1.01]'
              : 'border-white/[0.1] bg-white/[0.02] hover:border-white/[0.2] hover:bg-white/[0.04]'
            }
          `}
          onClick={() => document.getElementById('url-input')?.focus()}
        >
          <div className="flex flex-col items-center gap-4">
            <div className={`
              w-14 h-14 rounded-xl flex items-center justify-center transition-colors
              ${isDragOver ? 'bg-blue-500/20' : 'bg-white/[0.06]'}
            `}>
              <Link size={24} className={isDragOver ? 'text-blue-400' : 'text-slate-400'} />
            </div>

            <div>
              <p className="text-white font-medium mb-1">
                {isDragOver ? 'Drop your link here!' : 'Drag & Drop a product URL'}
              </p>
              <p className="text-sm text-slate-500">
                or paste it in the field below
              </p>
            </div>
          </div>
        </motion.div>

        {/* URL Input Field */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative mb-4"
        >
          <div className="relative flex items-center">
            <div className="absolute left-4 text-slate-500">
              <Globe size={18} />
            </div>
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError(''); }}
              onPaste={handlePaste}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="https://www.amazon.com/dp/..."
              disabled={isLoading}
              className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/[0.05] border border-white/[0.1]
                text-white placeholder-slate-500 text-base
                focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/25
                transition-all duration-200 disabled:opacity-50"
            />
            {/* Site detection badge */}
            <AnimatePresence>
              {site && site !== 'unknown' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute right-4"
                >
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 text-xs font-medium">
                    <CheckCircle size={12} />
                    {site === 'amazon' ? 'Amazon' : 'Yelp'} Detected
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-2 text-red-400 text-sm mb-4 px-1"
            >
              <AlertCircle size={14} />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <button
            onClick={handleSubmit}
            disabled={isLoading || !url.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl
              bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold
              shadow-[0_0_25px_-5px_rgba(59,130,246,0.4)]
              hover:shadow-[0_0_35px_-5px_rgba(59,130,246,0.6)]
              hover:scale-[1.02] active:scale-[0.98]
              transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <Search size={18} />
            Analyze Reviews
          </button>
          <button
            onClick={onDemo}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl
              border border-white/[0.1] bg-white/[0.03] text-slate-300 font-medium
              hover:bg-white/[0.06] hover:border-white/[0.15]
              hover:scale-[1.02] active:scale-[0.98]
              transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Try Demo Data
          </button>
        </motion.div>

        {/* Supported sites note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-xs text-slate-600 mt-6"
        >
          Currently supports Amazon & Yelp product pages
        </motion.p>
      </div>
    </motion.div>
  );
}

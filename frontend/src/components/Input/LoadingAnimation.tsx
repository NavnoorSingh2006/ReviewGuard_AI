/**
 * components/Input/LoadingAnimation.tsx — Multi-Stage Loading Animation
 * 
 * Shows a beautiful animated loading screen with stages:
 * 1. Validating URL
 * 2. Scraping Reviews
 * 3. Cleaning Data
 * 4. Analyzing Reviews
 * 5. Generating Report
 */

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Globe, Database, Sparkles, BarChart3, CheckCircle, Loader2 } from 'lucide-react';

const stages = [
  { label: 'Validating URL', icon: Globe, duration: 800 },
  { label: 'Scraping Reviews', icon: Database, duration: 1500 },
  { label: 'Cleaning Data', icon: Sparkles, duration: 1200 },
  { label: 'Analyzing Reviews', icon: BarChart3, duration: 1800 },
  { label: 'Generating Report', icon: CheckCircle, duration: 1000 },
];

export default function LoadingAnimation() {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    // Cycle through stages automatically
    if (currentStage < stages.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStage((prev) => prev + 1);
      }, stages[currentStage].duration);
      return () => clearTimeout(timer);
    }
  }, [currentStage]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4"
    >
      <div className="w-full max-w-md text-center">
        {/* Spinning orb */}
        <motion.div
          className="mx-auto mb-10 relative w-24 h-24"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-500 via-purple-500 to-emerald-500 opacity-40 blur-xl" />
          <div className="absolute inset-2 rounded-full bg-[#0a0f1e] flex items-center justify-center">
            <Loader2 size={28} className="text-blue-400 animate-spin" />
          </div>
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
        </motion.div>

        {/* Current stage text */}
        <motion.h3
          key={currentStage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl font-semibold text-white mb-8"
        >
          {stages[currentStage].label}...
        </motion.h3>

        {/* Stage progress */}
        <div className="space-y-3">
          {stages.map((stage, i) => {
            const Icon = stage.icon;
            const isComplete = i < currentStage;
            const isCurrent = i === currentStage;

            return (
              <motion.div
                key={stage.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
                  ${isCurrent
                    ? 'bg-blue-500/[0.1] border border-blue-500/20'
                    : isComplete
                      ? 'bg-emerald-500/[0.06] border border-emerald-500/10'
                      : 'bg-white/[0.02] border border-white/[0.04]'
                  }
                `}
              >
                <div className={`
                  w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                  ${isCurrent
                    ? 'bg-blue-500/20 text-blue-400'
                    : isComplete
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-white/[0.04] text-slate-600'
                  }
                `}>
                  {isComplete ? (
                    <CheckCircle size={16} />
                  ) : isCurrent ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    >
                      <Loader2 size={16} />
                    </motion.div>
                  ) : (
                    <Icon size={16} />
                  )}
                </div>
                <span className={`text-sm font-medium ${
                  isCurrent
                    ? 'text-blue-300'
                    : isComplete
                      ? 'text-emerald-400'
                      : 'text-slate-600'
                }`}>
                  {stage.label}
                </span>
                {isComplete && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="ml-auto text-[11px] text-emerald-500 font-medium"
                  >
                    Done
                  </motion.span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

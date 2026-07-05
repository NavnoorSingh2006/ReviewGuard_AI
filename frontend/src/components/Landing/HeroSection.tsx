/**
 * components/Landing/HeroSection.tsx — Main Hero Section
 * 
 * The landing page hero with:
 * - Animated title "ReviewGuard AI"
 * - Subtitle
 * - Feature badges
 * - CTA buttons
 */

import { motion } from 'framer-motion';
import { Shield, Sparkles, Zap, Eye } from 'lucide-react';

interface HeroSectionProps {
  onGetStarted: () => void;
  onTryDemo: () => void;
}

export default function HeroSection({ onGetStarted, onTryDemo }: HeroSectionProps) {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center">
      {/* Top badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-500/20 bg-blue-500/[0.08] text-blue-400 text-sm font-medium">
          <Sparkles size={14} />
          AI-Powered Review Intelligence
        </span>
      </motion.div>

      {/* Main title */}
      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7 }}
        className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6"
      >
        <span className="text-white">Review</span>
        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
          Guard
        </span>
        <span className="text-white"> AI</span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-lg sm:text-xl text-slate-400 max-w-2xl mb-8 leading-relaxed"
      >
        Know which reviews you can trust. Our intelligent analysis detects fake reviews,
        removes bias, and reveals the{' '}
        <span className="text-white font-medium">true product rating</span>.
      </motion.p>

      {/* Feature badges */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="flex flex-wrap justify-center gap-3 mb-10"
      >
        {[
          { icon: Shield, label: 'Fake Detection' },
          { icon: Eye, label: 'Bias Analysis' },
          { icon: Zap, label: 'Trust Scoring' },
        ].map(({ icon: Icon, label }) => (
          <span
            key={label}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-sm text-slate-300"
          >
            <Icon size={14} className="text-blue-400" />
            {label}
          </span>
        ))}
      </motion.div>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        {/* Primary CTA */}
        <button
          onClick={onGetStarted}
          className="group relative px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold text-base
            shadow-[0_0_30px_-5px_rgba(59,130,246,0.5)]
            hover:shadow-[0_0_40px_-5px_rgba(59,130,246,0.7)]
            hover:scale-[1.03] active:scale-[0.98]
            transition-all duration-200"
        >
          <span className="relative z-10 flex items-center gap-2">
            <Shield size={18} />
            Analyze Reviews
          </span>
        </button>

        {/* Secondary CTA */}
        <button
          onClick={onTryDemo}
          className="px-8 py-3.5 rounded-xl border border-white/[0.12] bg-white/[0.04] text-slate-200 font-semibold text-base
            hover:bg-white/[0.08] hover:border-white/[0.2]
            hover:scale-[1.03] active:scale-[0.98]
            transition-all duration-200 backdrop-blur-sm"
        >
          <span className="flex items-center gap-2">
            <Sparkles size={18} />
            Try Demo
          </span>
        </button>
      </motion.div>

      {/* Supported sites indicator */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0 }}
        className="mt-12 text-sm text-slate-500"
      >
        Supports{' '}
        <span className="text-slate-400 font-medium">Amazon</span>
        {' '}&{' '}
        <span className="text-slate-400 font-medium">Yelp</span>
        {' '}· More coming soon
      </motion.p>
    </div>
  );
}

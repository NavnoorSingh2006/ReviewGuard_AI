/**
 * components/ui/GlassCard.tsx — Glassmorphism Card Component
 * 
 * A reusable card with glass-like frosted backdrop blur effect.
 * Used throughout the app for stats, charts, and content sections.
 */

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: string;
  delay?: number;
}

export default function GlassCard({ 
  children, 
  className = '', 
  hover = true, 
  glow,
  delay = 0 
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      whileHover={hover ? { y: -4, scale: 1.01 } : undefined}
      className={`
        relative rounded-2xl border border-white/[0.08]
        bg-white/[0.03] backdrop-blur-xl
        shadow-[0_8px_32px_rgba(0,0,0,0.3)]
        transition-shadow duration-300
        ${hover ? 'hover:shadow-[0_12px_48px_rgba(59,130,246,0.12)] hover:border-white/[0.12]' : ''}
        ${className}
      `}
      style={glow ? {
        boxShadow: `0 0 40px -12px ${glow}`,
      } : undefined}
    >
      {children}
    </motion.div>
  );
}

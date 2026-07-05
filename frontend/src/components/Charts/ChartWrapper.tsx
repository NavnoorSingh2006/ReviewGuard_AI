/**
 * components/Charts/ChartWrapper.tsx — Chart Container Component
 * 
 * Wraps Chart.js charts in a styled glass card with
 * consistent heading and animation behavior.
 */

import { motion } from 'framer-motion';

interface ChartWrapperProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export default function ChartWrapper({ title, subtitle, children, delay = 0, className = '' }: ChartWrapperProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={`rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl p-6 ${className}`}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="relative">
        {children}
      </div>
    </motion.div>
  );
}

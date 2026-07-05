/**
 * components/Dashboard/StatsGrid.tsx — Animated Statistics Cards
 * 
 * Displays the key metrics as animated glass cards:
 * - Trust Score (with ring)
 * - Original Rating
 * - Filtered Rating
 * - Fake Review %
 * - Genuine Review %
 * - Average Sentiment
 * - Verified Purchases
 * - Total Reviews
 */

import { motion } from 'framer-motion';
import {
  Shield, Star, StarOff, AlertTriangle, CheckCircle,
  Activity, BadgeCheck, Users,
} from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import AnimatedCounter from '../ui/AnimatedCounter';
import ProgressRing from '../ui/ProgressRing';
import type { AnalysisSummary } from '../../types';

interface StatsGridProps {
  summary: AnalysisSummary;
}

export default function StatsGrid({ summary }: StatsGridProps) {
  // Pick color based on trust score
  const trustColor = summary.trust_score >= 70
    ? '#10B981'
    : summary.trust_score >= 40
      ? '#F59E0B'
      : '#EF4444';

  return (
    <div className="space-y-6">
      {/* Top row: Trust Score (large) + Ratings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Trust Score Card — Prominent */}
        <GlassCard className="p-6 flex flex-col items-center justify-center lg:row-span-1" glow={trustColor} delay={0.1}>
          <p className="text-sm font-medium text-slate-400 mb-4">Trust Score</p>
          <ProgressRing value={summary.trust_score} size={140} color={trustColor} strokeWidth={10}>
            <AnimatedCounter
              value={summary.trust_score}
              className="text-4xl font-bold text-white font-[Manrope]"
            />
            <span className="text-xs text-slate-500 mt-1">/ 100</span>
          </ProgressRing>
          <p className="text-xs text-slate-500 mt-4">
            {summary.trust_score >= 70
              ? 'Reviews are mostly trustworthy'
              : summary.trust_score >= 40
                ? 'Some reviews may be unreliable'
                : 'High proportion of suspicious reviews'
            }
          </p>
        </GlassCard>

        {/* Original Rating */}
        <GlassCard className="p-6" delay={0.15}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Star size={20} className="text-amber-400" />
            </div>
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Original</span>
          </div>
          <AnimatedCounter
            value={summary.original_rating}
            decimals={1}
            className="text-3xl font-bold text-white font-[Manrope] block"
          />
          <p className="text-sm text-slate-500 mt-1">out of 5.0 stars</p>
          <div className="flex gap-0.5 mt-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={14}
                className={s <= Math.round(summary.original_rating)
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-slate-700'
                }
              />
            ))}
          </div>
        </GlassCard>

        {/* Filtered Rating */}
        <GlassCard className="p-6" glow="#10B981" delay={0.2}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Shield size={20} className="text-emerald-400" />
            </div>
            <span className="text-[11px] font-medium text-emerald-500 uppercase tracking-wider">Filtered</span>
          </div>
          <AnimatedCounter
            value={summary.filtered_rating}
            decimals={1}
            className="text-3xl font-bold text-emerald-400 font-[Manrope] block"
          />
          <p className="text-sm text-slate-500 mt-1">genuine reviews only</p>
          <div className="flex items-center gap-2 mt-3">
            <span className={`text-xs font-medium px-2 py-0.5 rounded ${
              summary.rating_difference > 0
                ? 'bg-amber-500/10 text-amber-400'
                : 'bg-emerald-500/10 text-emerald-400'
            }`}>
              {summary.rating_difference > 0 ? '↓' : '↑'} {Math.abs(summary.rating_difference).toFixed(1)} difference
            </span>
          </div>
        </GlassCard>
      </div>

      {/* Bottom row: Smaller stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          icon={AlertTriangle}
          iconColor="text-red-400"
          iconBg="bg-red-500/10"
          label="Fake Reviews"
          value={summary.fake_percentage}
          suffix="%"
          delay={0.25}
        />
        <StatCard
          icon={CheckCircle}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/10"
          label="Genuine"
          value={summary.genuine_percentage}
          suffix="%"
          delay={0.3}
        />
        <StatCard
          icon={Activity}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/10"
          label="Avg. Sentiment"
          value={summary.average_sentiment * 100}
          suffix="%"
          delay={0.35}
        />
        <StatCard
          icon={BadgeCheck}
          iconColor="text-purple-400"
          iconBg="bg-purple-500/10"
          label="Verified"
          value={summary.verified_percentage}
          suffix="%"
          delay={0.4}
        />
        <StatCard
          icon={Users}
          iconColor="text-slate-300"
          iconBg="bg-white/[0.06]"
          label="Total Reviews"
          value={summary.total_reviews}
          delay={0.45}
        />
      </div>
    </div>
  );
}

// ─── Small Stat Card ────────────────────────────────────────────

interface StatCardProps {
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  label: string;
  value: number;
  suffix?: string;
  delay?: number;
}

function StatCard({ icon: Icon, iconColor, iconBg, label, value, suffix = '', delay = 0 }: StatCardProps) {
  return (
    <GlassCard className="p-4" delay={delay}>
      <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center mb-3`}>
        <Icon size={16} className={iconColor} />
      </div>
      <AnimatedCounter
        value={value}
        decimals={value % 1 !== 0 ? 1 : 0}
        suffix={suffix}
        className="text-xl font-bold text-white font-[Manrope] block"
      />
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </GlassCard>
  );
}

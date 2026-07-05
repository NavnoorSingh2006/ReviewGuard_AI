/**
 * components/Dashboard/ReviewDetail.tsx — Review Detail Side Panel
 * 
 * A slide-out panel showing detailed analysis of a single review.
 * Displays:
 * - Original review text
 * - Sentiment analysis
 * - Suspicion reasons
 * - Fake probability score
 * - Word count & spam keywords
 */

import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Shield, AlertTriangle, MessageSquare, Hash, ThumbsUp } from 'lucide-react';
import Badge from '../ui/Badge';
import type { Review } from '../../types';

interface ReviewDetailProps {
  review: Review | null;
  onClose: () => void;
}

export default function ReviewDetail({ review, onClose }: ReviewDetailProps) {
  return (
    <AnimatePresence>
      {review && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-lg z-50
              bg-[#0f172a]/95 backdrop-blur-xl border-l border-white/[0.08]
              overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-white">{review.reviewer_name}</h3>
                  <p className="text-sm text-slate-500">{review.date}</p>
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center
                    text-slate-400 hover:text-white hover:bg-white/[0.1] transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Rating & Classification */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={16}
                      className={s <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}
                    />
                  ))}
                </div>
                <Badge
                  variant={
                    review.classification === 'Likely Genuine' ? 'genuine' :
                    review.classification === 'Possibly Fake' ? 'warning' : 'danger'
                  }
                >
                  {review.classification}
                </Badge>
              </div>

              {/* Review Title */}
              {review.review_title && (
                <h4 className="text-base font-medium text-slate-200 mb-3">
                  "{review.review_title}"
                </h4>
              )}

              {/* Review Text */}
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 mb-6">
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {review.review_text}
                </p>
              </div>

              {/* Fake Probability Meter */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-400">Suspicion Score</span>
                  <span className={`text-sm font-bold ${
                    review.fake_probability > 60 ? 'text-red-400' :
                    review.fake_probability > 30 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {review.fake_probability}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${review.fake_probability}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${
                      review.fake_probability > 60
                        ? 'bg-gradient-to-r from-red-500 to-red-400'
                        : review.fake_probability > 30
                          ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                          : 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                    }`}
                  />
                </div>
              </div>

              {/* Suspicion Reasons */}
              {review.reasons.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                    <AlertTriangle size={14} className="text-amber-400" />
                    Suspicion Reasons
                  </h4>
                  <div className="space-y-2">
                    {review.reasons.map((reason, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-500/[0.06] border border-amber-500/10"
                      >
                        <span className="text-amber-500 mt-0.5">•</span>
                        <span className="text-sm text-amber-200/80">{reason}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-3">
                <MetricCard
                  icon={MessageSquare}
                  label="Word Count"
                  value={String(review.word_count)}
                />
                <MetricCard
                  icon={Shield}
                  label="Sentiment"
                  value={`${review.sentiment > 0 ? '+' : ''}${(review.sentiment * 100).toFixed(0)}%`}
                />
                <MetricCard
                  icon={ThumbsUp}
                  label="Helpful Votes"
                  value={String(review.helpful_count)}
                />
                <MetricCard
                  icon={Hash}
                  label="Verified"
                  value={review.verified_purchase ? 'Yes' : 'No'}
                />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function MetricCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
      <div className="flex items-center gap-2 mb-1">
        <Icon size={12} className="text-slate-500" />
        <span className="text-[11px] text-slate-500">{label}</span>
      </div>
      <span className="text-sm font-semibold text-white">{value}</span>
    </div>
  );
}

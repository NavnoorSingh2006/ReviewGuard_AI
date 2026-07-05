/**
 * components/Dashboard/ReviewTable.tsx — Searchable Review Table
 * 
 * A beautiful, searchable table displaying all analyzed reviews.
 * Features:
 * - Search/filter
 * - Classification filter tabs
 * - Color-coded badges
 * - Expandable review text
 * - Click to open detail panel
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, ChevronUp, Star, Filter } from 'lucide-react';
import Badge from '../ui/Badge';
import type { Review } from '../../types';

interface ReviewTableProps {
  reviews: Review[];
  onSelectReview: (review: Review) => void;
}

type FilterType = 'all' | 'genuine' | 'possibly_fake' | 'suspicious';

export default function ReviewTable({ reviews, onSelectReview }: ReviewTableProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'suspicion_score' | 'rating' | 'sentiment'>('suspicion_score');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Filter and sort reviews
  const filtered = useMemo(() => {
    let result = [...reviews];

    // Text search
    if (search) {
      const lower = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.review_text.toLowerCase().includes(lower) ||
          r.reviewer_name.toLowerCase().includes(lower) ||
          r.review_title.toLowerCase().includes(lower)
      );
    }

    // Classification filter
    if (filter === 'genuine') result = result.filter((r) => r.classification === 'Likely Genuine');
    if (filter === 'possibly_fake') result = result.filter((r) => r.classification === 'Possibly Fake');
    if (filter === 'suspicious') result = result.filter((r) => r.classification === 'Highly Suspicious');

    // Sort
    result.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      return sortDir === 'desc' ? Number(bVal) - Number(aVal) : Number(aVal) - Number(bVal);
    });

    return result;
  }, [reviews, search, filter, sortBy, sortDir]);

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  const classificationBadge = (classification: string) => {
    switch (classification) {
      case 'Likely Genuine':
        return <Badge variant="genuine">✅ Genuine</Badge>;
      case 'Possibly Fake':
        return <Badge variant="warning">⚠️ Possibly Fake</Badge>;
      case 'Highly Suspicious':
        return <Badge variant="danger">🚨 Suspicious</Badge>;
      default:
        return <Badge variant="neutral">{classification}</Badge>;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-xl overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-white/[0.06]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-white">Review Analysis</h3>

          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reviews..."
              className="pl-9 pr-4 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm
                placeholder-slate-500 focus:outline-none focus:border-blue-500/30 w-64 transition-colors"
            />
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mt-4 flex-wrap">
          {[
            { key: 'all' as FilterType, label: 'All', count: reviews.length },
            { key: 'genuine' as FilterType, label: 'Genuine', count: reviews.filter((r) => r.classification === 'Likely Genuine').length },
            { key: 'possibly_fake' as FilterType, label: 'Possibly Fake', count: reviews.filter((r) => r.classification === 'Possibly Fake').length },
            { key: 'suspicious' as FilterType, label: 'Suspicious', count: reviews.filter((r) => r.classification === 'Highly Suspicious').length },
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                ${filter === key
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                  : 'bg-white/[0.03] text-slate-400 border border-white/[0.06] hover:bg-white/[0.06]'
                }
              `}
            >
              {label} ({count})
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="text-left text-xs text-slate-500 font-medium px-6 py-3 uppercase tracking-wider">Review</th>
              <th
                className="text-center text-xs text-slate-500 font-medium px-4 py-3 uppercase tracking-wider cursor-pointer hover:text-slate-300"
                onClick={() => toggleSort('rating')}
              >
                Rating {sortBy === 'rating' && (sortDir === 'desc' ? '↓' : '↑')}
              </th>
              <th
                className="text-center text-xs text-slate-500 font-medium px-4 py-3 uppercase tracking-wider cursor-pointer hover:text-slate-300"
                onClick={() => toggleSort('sentiment')}
              >
                Sentiment {sortBy === 'sentiment' && (sortDir === 'desc' ? '↓' : '↑')}
              </th>
              <th
                className="text-center text-xs text-slate-500 font-medium px-4 py-3 uppercase tracking-wider cursor-pointer hover:text-slate-300"
                onClick={() => toggleSort('suspicion_score')}
              >
                Fake Score {sortBy === 'suspicion_score' && (sortDir === 'desc' ? '↓' : '↑')}
              </th>
              <th className="text-center text-xs text-slate-500 font-medium px-4 py-3 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((review, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => onSelectReview(review)}
                className="border-b border-white/[0.04] hover:bg-white/[0.03] cursor-pointer transition-colors group"
              >
                {/* Review text */}
                <td className="px-6 py-4 max-w-md">
                  <p className="font-medium text-slate-200 text-sm group-hover:text-white transition-colors">
                    {review.reviewer_name}
                  </p>
                  <p className="text-slate-500 text-xs mt-1 line-clamp-2">
                    {review.review_text}
                  </p>
                </td>
                {/* Rating */}
                <td className="px-4 py-4 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Star size={12} className="fill-amber-400 text-amber-400" />
                    <span className="text-slate-300">{review.rating}</span>
                  </div>
                </td>
                {/* Sentiment */}
                <td className="px-4 py-4 text-center">
                  <Badge variant={
                    review.sentiment_label === 'Positive' ? 'genuine' :
                    review.sentiment_label === 'Negative' ? 'danger' : 'neutral'
                  } size="sm">
                    {review.sentiment > 0 ? '+' : ''}{(review.sentiment * 100).toFixed(0)}%
                  </Badge>
                </td>
                {/* Fake Score */}
                <td className="px-4 py-4 text-center">
                  <div className="flex items-center justify-center">
                    <div className="w-16 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(review.fake_probability, 100)}%` }}
                        transition={{ delay: 0.5 + i * 0.03, duration: 0.6 }}
                        className={`h-full rounded-full ${
                          review.fake_probability > 60 ? 'bg-red-500' :
                          review.fake_probability > 30 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                      />
                    </div>
                    <span className="ml-2 text-xs text-slate-400 w-8 text-right">{review.fake_probability}%</span>
                  </div>
                </td>
                {/* Status */}
                <td className="px-4 py-4 text-center">
                  {classificationBadge(review.classification)}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="p-12 text-center">
          <Filter size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-400">No reviews match your filters</p>
        </div>
      )}
    </motion.div>
  );
}

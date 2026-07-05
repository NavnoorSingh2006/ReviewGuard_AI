/**
 * components/Dashboard/DashboardPage.tsx — Main Dashboard View
 * 
 * The full analysis dashboard containing:
 * - Product name header
 * - Stats grid
 * - Charts section (all 7 charts)
 * - Review table
 * - Review detail panel
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Download } from 'lucide-react';
import StatsGrid from './StatsGrid';
import ReviewTable from './ReviewTable';
import ReviewDetail from './ReviewDetail';
import {
  PieChart, StarBarChart, HistogramChart,
  SentimentChart, LengthRatingScatter,
  QualityRadar, ActivityHeatmap,
} from '../Charts/AllCharts';
import type { AnalysisResult, Review } from '../../types';

interface DashboardPageProps {
  result: AnalysisResult;
  onReset: () => void;
}

export default function DashboardPage({ result, onReset }: DashboardPageProps) {
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  return (
    <div className="relative z-10 min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Analysis Results
            </h1>
            <p className="text-slate-400 mt-1 text-sm">
              {result.product_name}
              {result.source === 'demo' && (
                <span className="ml-2 text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md">
                  Demo Data
                </span>
              )}
            </p>
          </div>
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl
              border border-white/[0.1] bg-white/[0.03] text-slate-300
              hover:bg-white/[0.06] hover:text-white transition-all text-sm font-medium"
          >
            <RotateCcw size={14} />
            Analyze Another
          </button>
        </motion.div>

        {/* Stats Grid */}
        <section className="mb-8">
          <StatsGrid summary={result.summary} />
        </section>

        {/* Charts Grid */}
        <section className="mb-8">
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-lg font-semibold text-white mb-4"
          >
            Visual Analytics
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <PieChart summary={result.summary} />
            <StarBarChart summary={result.summary} />
            <HistogramChart reviews={result.reviews} />
            <SentimentChart reviews={result.reviews} />
            <LengthRatingScatter reviews={result.reviews} />
            <QualityRadar summary={result.summary} reviews={result.reviews} />
            <div className="md:col-span-2">
              <ActivityHeatmap reviews={result.reviews} />
            </div>
          </div>
        </section>

        {/* Review Table */}
        <section className="mb-8">
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg font-semibold text-white mb-4"
          >
            Individual Reviews
          </motion.h2>
          <ReviewTable
            reviews={result.reviews}
            onSelectReview={setSelectedReview}
          />
        </section>
      </div>

      {/* Review Detail Side Panel */}
      <ReviewDetail
        review={selectedReview}
        onClose={() => setSelectedReview(null)}
      />
    </div>
  );
}

/**
 * components/Charts/AllCharts.tsx — All Chart.js Visualizations
 * 
 * Contains all 7 chart types:
 * 1. PieChart — Real vs Fake distribution (Doughnut)
 * 2. BarChart — Star rating distribution
 * 3. HistogramChart — Review length distribution
 * 4. SentimentChart — Sentiment distribution (Line)
 * 5. ScatterChart — Review Length vs Rating
 * 6. RadarChart — Review quality metrics
 * 7. HeatmapChart — Review activity by day (Bar-based)
 *
 * All charts use Chart.js via react-chartjs-2.
 */

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Bar, Line, Scatter, Radar } from 'react-chartjs-2';
import ChartWrapper from './ChartWrapper';
import type { AnalysisSummary, Review } from '../../types';

// Register Chart.js components
ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, RadialLinearScale, Filler,
  Title, Tooltip, Legend
);

// ─── Shared Chart Options ───────────────────────────────────────

const chartColors = {
  blue: '#3B82F6',
  purple: '#8B5CF6',
  emerald: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  cyan: '#06B6D4',
  pink: '#EC4899',
};

const defaultOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      labels: { color: '#94a3b8', font: { size: 11 } },
    },
  },
};


// ─── 1. Pie Chart: Real vs Fake ─────────────────────────────────

export function PieChart({ summary }: { summary: AnalysisSummary }) {
  const data = {
    labels: ['Genuine', 'Possibly Fake', 'Highly Suspicious'],
    datasets: [{
      data: [
        summary.genuine_count,
        summary.possibly_fake_count,
        summary.suspicious_count,
      ],
      backgroundColor: [
        'rgba(16,185,129,0.8)',
        'rgba(245,158,11,0.8)',
        'rgba(239,68,68,0.8)',
      ],
      borderColor: [
        'rgba(16,185,129,1)',
        'rgba(245,158,11,1)',
        'rgba(239,68,68,1)',
      ],
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  return (
    <ChartWrapper title="Review Authenticity" subtitle="Distribution of real vs fake reviews" delay={0.5}>
      <div className="h-64 flex items-center justify-center">
        <Doughnut
          data={data}
          options={{
            ...defaultOptions,
            cutout: '60%',
            plugins: {
              ...defaultOptions.plugins,
              legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16, font: { size: 11 } } },
            },
          }}
        />
      </div>
    </ChartWrapper>
  );
}


// ─── 2. Bar Chart: Star Distribution ────────────────────────────

export function StarBarChart({ summary }: { summary: AnalysisSummary }) {
  const stars = ['1 ★', '2 ★', '3 ★', '4 ★', '5 ★'];
  const counts = [1, 2, 3, 4, 5].map((s) => summary.star_distribution[String(s)] || 0);

  const data = {
    labels: stars,
    datasets: [{
      label: 'Reviews',
      data: counts,
      backgroundColor: [
        'rgba(239,68,68,0.7)',
        'rgba(245,158,11,0.7)',
        'rgba(245,158,11,0.7)',
        'rgba(16,185,129,0.7)',
        'rgba(16,185,129,0.7)',
      ],
      borderColor: [
        'rgba(239,68,68,1)',
        'rgba(245,158,11,1)',
        'rgba(245,158,11,1)',
        'rgba(16,185,129,1)',
        'rgba(16,185,129,1)',
      ],
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  return (
    <ChartWrapper title="Star Rating Distribution" subtitle="Number of reviews per star rating" delay={0.55}>
      <div className="h-64">
        <Bar
          data={data}
          options={{
            ...defaultOptions,
            scales: {
              x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.03)' } },
              y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.03)' }, beginAtZero: true },
            },
            plugins: { ...defaultOptions.plugins, legend: { display: false } },
          }}
        />
      </div>
    </ChartWrapper>
  );
}


// ─── 3. Histogram: Review Length ────────────────────────────────

export function HistogramChart({ reviews }: { reviews: Review[] }) {
  // Create bins for word counts
  const maxWords = Math.max(...reviews.map((r) => r.word_count), 10);
  const binSize = Math.max(Math.ceil(maxWords / 8), 5);
  const bins: { label: string; count: number }[] = [];

  for (let i = 0; i < maxWords + binSize; i += binSize) {
    const count = reviews.filter((r) => r.word_count >= i && r.word_count < i + binSize).length;
    if (count > 0 || bins.length > 0) {
      bins.push({ label: `${i}-${i + binSize}`, count });
    }
  }

  const data = {
    labels: bins.map((b) => b.label),
    datasets: [{
      label: 'Reviews',
      data: bins.map((b) => b.count),
      backgroundColor: 'rgba(59,130,246,0.6)',
      borderColor: 'rgba(59,130,246,1)',
      borderWidth: 1,
      borderRadius: 4,
    }],
  };

  return (
    <ChartWrapper title="Review Length Distribution" subtitle="Word count frequency across reviews" delay={0.6}>
      <div className="h-64">
        <Bar
          data={data}
          options={{
            ...defaultOptions,
            scales: {
              x: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.03)' } },
              y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.03)' }, beginAtZero: true },
            },
            plugins: { ...defaultOptions.plugins, legend: { display: false } },
          }}
        />
      </div>
    </ChartWrapper>
  );
}


// ─── 4. Sentiment Distribution (Line) ──────────────────────────

export function SentimentChart({ reviews }: { reviews: Review[] }) {
  // Sort reviews by sentiment and create a distribution
  const sorted = [...reviews].sort((a, b) => a.sentiment - b.sentiment);

  const data = {
    labels: sorted.map((_, i) => `R${i + 1}`),
    datasets: [{
      label: 'Sentiment',
      data: sorted.map((r) => r.sentiment),
      borderColor: chartColors.purple,
      backgroundColor: 'rgba(139,92,246,0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: sorted.map((r) =>
        r.sentiment > 0.5 ? chartColors.emerald :
        r.sentiment > 0 ? chartColors.blue :
        r.sentiment > -0.5 ? chartColors.amber : chartColors.red
      ),
      pointBorderWidth: 0,
    }],
  };

  return (
    <ChartWrapper title="Sentiment Distribution" subtitle="Emotional tone of each review (-1 to +1)" delay={0.65}>
      <div className="h-64">
        <Line
          data={data}
          options={{
            ...defaultOptions,
            scales: {
              x: { display: false },
              y: {
                ticks: { color: '#64748b' },
                grid: { color: 'rgba(255,255,255,0.03)' },
                min: -1, max: 1,
              },
            },
            plugins: { ...defaultOptions.plugins, legend: { display: false } },
          }}
        />
      </div>
    </ChartWrapper>
  );
}


// ─── 5. Scatter: Length vs Rating ───────────────────────────────

export function LengthRatingScatter({ reviews }: { reviews: Review[] }) {
  const genuine = reviews.filter((r) => r.classification === 'Likely Genuine');
  const suspicious = reviews.filter((r) => r.classification !== 'Likely Genuine');

  const data = {
    datasets: [
      {
        label: 'Genuine',
        data: genuine.map((r) => ({ x: r.word_count, y: r.rating })),
        backgroundColor: 'rgba(16,185,129,0.7)',
        borderColor: 'rgba(16,185,129,1)',
        pointRadius: 6,
        pointHoverRadius: 8,
      },
      {
        label: 'Suspicious',
        data: suspicious.map((r) => ({ x: r.word_count, y: r.rating })),
        backgroundColor: 'rgba(239,68,68,0.7)',
        borderColor: 'rgba(239,68,68,1)',
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };

  return (
    <ChartWrapper title="Review Length vs Rating" subtitle="Short 5★ reviews often indicate fakes" delay={0.7}>
      <div className="h-64">
        <Scatter
          data={data}
          options={{
            ...defaultOptions,
            scales: {
              x: {
                title: { display: true, text: 'Word Count', color: '#64748b' },
                ticks: { color: '#64748b' },
                grid: { color: 'rgba(255,255,255,0.03)' },
              },
              y: {
                title: { display: true, text: 'Rating', color: '#64748b' },
                ticks: { color: '#64748b' },
                grid: { color: 'rgba(255,255,255,0.03)' },
                min: 0, max: 5.5,
              },
            },
            plugins: {
              ...defaultOptions.plugins,
              legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16, font: { size: 11 } } },
            },
          }}
        />
      </div>
    </ChartWrapper>
  );
}


// ─── 6. Radar: Review Quality Metrics ───────────────────────────

export function QualityRadar({ summary, reviews }: { summary: AnalysisSummary; reviews: Review[] }) {
  // Normalize metrics to 0-100 for radar chart
  const avgWordCount = Math.min(100, (summary.average_word_count / 100) * 100);
  const genuineRatio = summary.genuine_percentage;
  const verifiedRatio = summary.verified_percentage;
  const sentimentBalance = Math.min(100, Math.abs(summary.average_sentiment) * 200);
  const detailLevel = Math.min(100, reviews.filter((r) => r.word_count > 50).length / reviews.length * 100);
  const diversityScore = summary.trust_score;

  const data = {
    labels: ['Genuineness', 'Verified', 'Detail Level', 'Sentiment', 'Length', 'Trust'],
    datasets: [{
      label: 'Quality Score',
      data: [genuineRatio, verifiedRatio, detailLevel, sentimentBalance, avgWordCount, diversityScore],
      backgroundColor: 'rgba(59,130,246,0.15)',
      borderColor: 'rgba(59,130,246,0.8)',
      borderWidth: 2,
      pointBackgroundColor: 'rgba(59,130,246,1)',
      pointRadius: 4,
    }],
  };

  return (
    <ChartWrapper title="Review Quality Metrics" subtitle="Multi-dimensional quality assessment" delay={0.75}>
      <div className="h-64 flex items-center justify-center">
        <Radar
          data={data}
          options={{
            ...defaultOptions,
            scales: {
              r: {
                angleLines: { color: 'rgba(255,255,255,0.06)' },
                grid: { color: 'rgba(255,255,255,0.06)' },
                pointLabels: { color: '#94a3b8', font: { size: 10 } },
                ticks: { display: false },
                min: 0, max: 100,
              },
            },
            plugins: { ...defaultOptions.plugins, legend: { display: false } },
          }}
        />
      </div>
    </ChartWrapper>
  );
}


// ─── 7. Heatmap: Review Activity ────────────────────────────────

export function ActivityHeatmap({ reviews }: { reviews: Review[] }) {
  // Group reviews by month (simulated from dates)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const monthlyCounts = months.map((m, i) => {
    const count = reviews.filter((r) => {
      const date = r.date || '';
      const monthNum = new Date(date).getMonth();
      return monthNum === i;
    }).length;
    return count;
  });

  // Also show genuine vs fake per month
  const genuineCounts = months.map((m, i) => {
    return reviews.filter((r) => {
      const monthNum = new Date(r.date || '').getMonth();
      return monthNum === i && r.classification === 'Likely Genuine';
    }).length;
  });

  const fakeCounts = months.map((m, i) => monthlyCounts[i] - genuineCounts[i]);

  const data = {
    labels: months,
    datasets: [
      {
        label: 'Genuine',
        data: genuineCounts,
        backgroundColor: 'rgba(16,185,129,0.7)',
        borderColor: 'rgba(16,185,129,1)',
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        label: 'Suspicious',
        data: fakeCounts,
        backgroundColor: 'rgba(239,68,68,0.6)',
        borderColor: 'rgba(239,68,68,1)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  return (
    <ChartWrapper title="Review Activity Timeline" subtitle="Monthly review distribution by authenticity" delay={0.8}>
      <div className="h-64">
        <Bar
          data={data}
          options={{
            ...defaultOptions,
            scales: {
              x: {
                stacked: true,
                ticks: { color: '#64748b' },
                grid: { color: 'rgba(255,255,255,0.03)' },
              },
              y: {
                stacked: true,
                ticks: { color: '#64748b' },
                grid: { color: 'rgba(255,255,255,0.03)' },
                beginAtZero: true,
              },
            },
            plugins: {
              ...defaultOptions.plugins,
              legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16, font: { size: 11 } } },
            },
          }}
        />
      </div>
    </ChartWrapper>
  );
}

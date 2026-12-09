'use client';

import React, { useState } from 'react';
import { TrendingUp, Activity, Calendar } from 'lucide-react';

interface ChartPoint {
  date: string;
  label: string;
  amount: number;
}

interface EarningsChartProps {
  data: ChartPoint[];
  title?: string;
  subtitle?: string;
}

export default function EarningsChart({ data, title = 'Simulated Daily Activity', subtitle = 'Projected & simulated performance over time' }: EarningsChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const points = data && data.length > 0 ? data : [
    { date: '2026-11-20', label: 'Day 1', amount: 0 },
    { date: '2026-11-21', label: 'Day 2', amount: 14 },
    { date: '2026-11-22', label: 'Day 3', amount: 45 },
    { date: '2026-11-23', label: 'Day 4', amount: 78 },
    { date: '2026-11-24', label: 'Day 5', amount: 99.5 },
    { date: '2026-11-25', label: 'Day 6', amount: 99.5 },
    { date: '2026-11-26', label: 'Day 7', amount: 99.5 },
  ];

  const maxVal = Math.max(...points.map((p) => p.amount), 50);
  const minVal = 0;
  const range = maxVal - minVal || 1;

  // Chart coordinates: SVG viewbox width 600, height 200
  const width = 600;
  const height = 180;
  const paddingX = 40;
  const paddingY = 25;

  const chartPoints = points.map((p, idx) => {
    const x = paddingX + (idx / (points.length - 1 || 1)) * (width - paddingX * 2);
    const y = height - paddingY - ((p.amount - minVal) / range) * (height - paddingY * 2);
    return { ...p, x, y };
  });

  // Construct SVG path
  const linePath = chartPoints.reduce((acc, curr, idx) => {
    return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
  }, '');

  const areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x} ${height - paddingY} L ${chartPoints[0].x} ${height - paddingY} Z`;

  const totalPeriod = points.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="glass-card rounded-2xl p-5 border border-navy-800 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-navy-800/80 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{title}</h3>
              <p className="text-xs text-slate-400">{subtitle}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Period Total</span>
            <span className="text-sm font-extrabold text-emerald-400">
              +{totalPeriod.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB
            </span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Chart */}
      <div className="relative mt-4 w-full aspect-[3/1] min-h-[180px]">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="50%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#1e293b" strokeDasharray="4 4" strokeWidth="1" />
          <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="#1e293b" strokeDasharray="4 4" strokeWidth="1" />
          <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#334155" strokeWidth="1" />

          {/* Area fill */}
          <path d={areaPath} fill="url(#emeraldGradient)" />

          {/* Line stroke */}
          <path d={linePath} fill="none" stroke="url(#lineGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data Points */}
          {chartPoints.map((pt, idx) => (
            <g key={idx} className="cursor-pointer" onMouseEnter={() => setHoveredIndex(idx)} onMouseLeave={() => setHoveredIndex(null)}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={hoveredIndex === idx ? '6' : '3.5'}
                className="transition-all duration-200"
                fill="#10b981"
                stroke="#070b14"
                strokeWidth="2"
              />
            </g>
          ))}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoveredIndex !== null && chartPoints[hoveredIndex] && (
          <div
            className="absolute pointer-events-none -translate-x-1/2 -translate-y-full mb-2 bg-navy-900 border border-emerald-500/30 text-white rounded-xl px-3 py-1.5 shadow-xl text-center text-xs animate-fade-in z-20"
            style={{
              left: `${(chartPoints[hoveredIndex].x / width) * 100}%`,
              top: `${(chartPoints[hoveredIndex].y / height) * 100}%`,
            }}
          >
            <div className="text-[10px] text-slate-400 font-medium">{chartPoints[hoveredIndex].label}</div>
            <div className="font-extrabold text-emerald-400">+{chartPoints[hoveredIndex].amount.toFixed(2)} ETB</div>
          </div>
        )}
      </div>

      {/* X-axis Labels */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 px-3 border-t border-navy-800/60">
        {points.map((p, idx) => (
          <span key={idx} className="truncate max-w-[65px] text-center">
            {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}

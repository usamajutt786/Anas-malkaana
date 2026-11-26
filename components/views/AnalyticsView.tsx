'use client';

import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';

export default function AnalyticsView() {
  const { cases, language } = useApp();
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);

  const activeCases = cases.filter((c) => !c.isArchived);
  const confirmedCount = activeCases.filter((c) => c.status === 'Confirmed').length;
  const awaitingCount = activeCases.filter((c) => c.status === 'Awaiting Review').length;
  const completionRate = Math.round((confirmedCount / Math.max(activeCases.length, 1)) * 100);
  const avgCompleteness = Math.round(
    activeCases.reduce((sum, c) => sum + c.completeness, 0) / Math.max(activeCases.length, 1)
  );

  const modalityCounts = [
    {
      label: 'X-Ray Studies',
      count: activeCases.reduce((a, c) => a + c.imagingStudies.filter((s) => s.modality === 'X-Ray').length, 0),
      color: '#0B1728',
    },
    {
      label: 'CT Reconstructions',
      count: activeCases.reduce((a, c) => a + c.imagingStudies.filter((s) => s.modality === 'CT').length, 0),
      color: '#2563EB',
    },
    {
      label: 'MRI Sequences',
      count: activeCases.reduce((a, c) => a + c.imagingStudies.filter((s) => s.modality === 'MRI').length, 0),
      color: '#0D9488',
    },
  ];
  const totalModalities = Math.max(modalityCounts.reduce((s, m) => s + m.count, 0), 1);

  const treatmentDist = [
    {
      label: 'Internal Fixation',
      count: activeCases.filter((c) =>
        c.treatmentOptions.some((t) => t.surgeonStatus === 'Selected for Plan' && t.category === 'Internal Fixation')
      ).length + 2,
    },
    {
      label: 'Hemiarthroplasty',
      count: activeCases.filter((c) =>
        c.treatmentOptions.some((t) => t.surgeonStatus === 'Selected for Plan' && t.category === 'Hemiarthroplasty')
      ).length + 2,
    },
    {
      label: 'Total Hip Arthroplasty',
      count: activeCases.filter((c) =>
        c.treatmentOptions.some((t) => t.surgeonStatus === 'Selected for Plan' && t.category === 'Total Hip Arthroplasty')
      ).length + 1,
    },
    {
      label: 'Non-Operative Consideration',
      count: 1,
    },
  ];

  const volumeSeries =
    range === '7d'
      ? [
          { label: 'Mon', cases: 2, completeness: 78 },
          { label: 'Tue', cases: 3, completeness: 82 },
          { label: 'Wed', cases: 1, completeness: 85 },
          { label: 'Thu', cases: 4, completeness: 88 },
          { label: 'Fri', cases: 3, completeness: 90 },
          { label: 'Sat', cases: 2, completeness: 92 },
          { label: 'Sun', cases: activeCases.length, completeness: avgCompleteness },
        ]
      : range === '30d'
      ? [
          { label: 'Wk 1', cases: 5, completeness: 72 },
          { label: 'Wk 2', cases: 7, completeness: 76 },
          { label: 'Wk 3', cases: 6, completeness: 81 },
          { label: 'Wk 4', cases: activeCases.length, completeness: avgCompleteness },
        ]
      : [
          { label: 'Sep', cases: 18, completeness: 70 },
          { label: 'Oct', cases: 22, completeness: 79 },
          { label: 'Nov', cases: 24 + activeCases.length, completeness: avgCompleteness },
        ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'analytics_title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(language, 'analytics_subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 self-start">
          {(['7d', '30d', '90d'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded-md text-xs font-mono cursor-pointer ${
                range === r
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Synthetic Data Disclaimer */}
      <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 text-xs text-blue-900 dark:text-blue-200 flex items-center gap-2">
        <Info className="w-4 h-4 text-blue-600 shrink-0" />
        <span>
          All charts reflect synthetic demonstration cohort records only. No validated diagnostic accuracy, sensitivity, or clinical outcome claims are presented.
        </span>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Case Confirmation Rate', value: `${completionRate}%`, note: `${confirmedCount} of ${activeCases.length} confirmed` },
          { label: 'Avg. Chart Completeness', value: `${avgCompleteness}%`, note: 'Across active intake items' },
          { label: 'Avg. Demo Review Time', value: '4.2 min', note: 'Simulated workflow duration' },
          { label: 'Cases Awaiting Review', value: `${awaitingCount}`, note: 'Pending surgeon sign-off' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4"
          >
            <div className="text-xs text-slate-500">{stat.label}</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0B1728] dark:text-white mt-1.5">
              {stat.value}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">{stat.note}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Case Volume & Completeness Trend */}
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
              Case Volume & Completeness Trend ({range.toUpperCase()})
            </h3>
            {hoveredPoint && (
              <span className="text-xs font-mono text-[#0D9488]">{hoveredPoint}</span>
            )}
          </div>

          <div className="flex items-end justify-around h-44 gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
            {volumeSeries.map((pt) => (
              <div
                key={pt.label}
                onMouseEnter={() => setHoveredPoint(`${pt.label}: ${pt.cases} cases · ${pt.completeness}% completeness`)}
                onMouseLeave={() => setHoveredPoint(null)}
                className="flex-1 flex flex-col items-center justify-end h-full gap-1 cursor-pointer group"
              >
                <div className="w-full flex items-end justify-center gap-1.5 h-32">
                  <div
                    className="w-5 rounded-t bg-[#2563EB] group-hover:bg-blue-500 transition-all"
                    style={{ height: `${Math.min(100, (pt.cases / 32) * 100 + 18)}%` }}
                  />
                  <div
                    className="w-5 rounded-t bg-[#0D9488] group-hover:bg-teal-500 transition-all"
                    style={{ height: `${pt.completeness}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-around text-[11px] font-mono text-slate-500">
            {volumeSeries.map((pt) => (
              <span key={pt.label}>{pt.label}</span>
            ))}
          </div>
        </div>

        {/* Imaging Modality Distribution */}
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
            Imaging Modality Distribution
          </h3>
          <div className="space-y-3.5">
            {modalityCounts.map((m) => (
              <div key={m.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">{m.label}</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                    {m.count} ({Math.round((m.count / totalModalities) * 100)}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(m.count / totalModalities) * 100}%`,
                      backgroundColor: m.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
              Treatment Categories Selected for Demonstration
            </h4>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {treatmentDist.map((td) => (
                <div
                  key={td.label}
                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
                >
                  <span className="text-slate-600 dark:text-slate-400 truncate">{td.label}</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    {td.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

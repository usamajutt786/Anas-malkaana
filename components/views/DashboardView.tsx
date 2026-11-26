'use client';

import React from 'react';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FilePlus2,
  Info,
  MessageSquareHeart,
  ScanLine,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';
import { AssessmentStatus } from '@/lib/types';

function StatusLabel({ status }: { status: AssessmentStatus }) {
  const colorMap: Record<AssessmentStatus, string> = {
    Confirmed: 'text-emerald-700 dark:text-emerald-400',
    'Awaiting Review': 'text-amber-700 dark:text-amber-400',
    'In Assessment': 'text-blue-700 dark:text-blue-400',
    'Needs Information': 'text-red-700 dark:text-red-400',
    Archived: 'text-slate-500 dark:text-slate-400',
  };
  const Icon =
    status === 'Confirmed'
      ? CheckCircle2
      : status === 'Needs Information'
      ? AlertTriangle
      : Clock;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorMap[status]}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

export default function DashboardView() {
  const { cases, language, setActiveModule, openCaseWorkspace, surgeonProfile } = useApp();

  const activeCases = cases.filter((c) => !c.isArchived);
  const inAssessmentCount = activeCases.filter((c) => c.status === 'In Assessment').length;
  const awaitingCount = activeCases.filter((c) => c.status === 'Awaiting Review').length;
  const confirmedCount = activeCases.filter((c) => c.status === 'Confirmed').length;
  const needsInfoCount = activeCases.filter(
    (c) => c.status === 'Needs Information' || c.missingInfoChecklist.some((m) => !m.resolved)
  ).length;
  const totalStudies = activeCases.reduce((acc, c) => acc + c.imagingStudies.length, 0);

  // Garden classification distribution across active cohort
  const gardenCounts = [
    { label: 'Garden I (Valgus Impacted)', count: activeCases.filter((c) => c.aiSuggestedGarden === 'Garden I').length, color: '#0D9488' },
    { label: 'Garden II (Non-Displaced)', count: activeCases.filter((c) => c.aiSuggestedGarden === 'Garden II').length, color: '#2563EB' },
    { label: 'Garden III (Varus Displaced)', count: activeCases.filter((c) => c.aiSuggestedGarden === 'Garden III').length, color: '#D97706' },
    { label: 'Garden IV (Complete Dissociation)', count: activeCases.filter((c) => c.aiSuggestedGarden === 'Garden IV').length, color: '#DC2626' },
    { label: 'Extra-Capsular / Differential', count: activeCases.filter((c) => c.aiSuggestedGarden === 'N/A (Extra-capsular)').length, color: '#64748B' },
  ];
  const maxGarden = Math.max(...gardenCounts.map((g) => g.count), 1);

  // Synthetic 6-week case volume trend
  const weeklyTrend = [
    { week: 'W43', total: 5, femoralNeck: 3 },
    { week: 'W44', total: 7, femoralNeck: 5 },
    { week: 'W45', total: 6, femoralNeck: 4 },
    { week: 'W46', total: 9, femoralNeck: 6 },
    { week: 'W47', total: 8, femoralNeck: 6 },
    { week: 'W48', total: activeCases.length, femoralNeck: activeCases.filter((c) => c.aiSuggestedGarden !== 'N/A (Extra-capsular)').length },
  ];

  const recentStudies = activeCases
    .flatMap((c) =>
      c.imagingStudies.map((s) => ({
        caseId: c.id,
        patientCode: c.patientCode,
        modality: s.modality,
        viewName: language === 'de' ? s.viewNameDe : s.viewName,
        acquiredAt: s.acquiredAt,
      }))
    )
    .slice(0, 5);

  const recentActivities = activeCases
    .flatMap((c) =>
      c.timeline.map((tl) => ({
        ...tl,
        caseId: c.id,
        patientCode: c.patientCode,
      }))
    )
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Surgeon Welcome + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0D9488] dark:text-teal-400">
            {surgeonProfile.department} · {surgeonProfile.hospital}
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-[#0B1728] dark:text-white mt-0.5">
            {language === 'en' ? `Welcome, ${surgeonProfile.name}` : `Willkommen, ${surgeonProfile.name}`}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            {t(language, 'dash_subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveModule('new-case')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B1728] hover:bg-[#132642] dark:bg-[#2563EB] dark:hover:bg-blue-600 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>{t(language, 'dash_quick_new')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('imaging')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <ScanLine className="w-4 h-4 text-[#0D9488]" />
            <span>{t(language, 'dash_quick_imaging')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('assistant')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquareHeart className="w-4 h-4" />
            <span>{t(language, 'dash_quick_ai')}</span>
          </button>
        </div>
      </div>

      {/* 6 Clinical Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          { label: t(language, 'dash_total_cases'), value: activeCases.length, sub: 'Synthetic cohort' },
          { label: t(language, 'dash_active'), value: inAssessmentCount, sub: 'AI intake active' },
          { label: t(language, 'dash_awaiting'), value: awaitingCount, sub: 'Surgeon sign-off' },
          { label: t(language, 'dash_completed'), value: confirmedCount, sub: 'Clinician confirmed' },
          { label: t(language, 'dash_missing_info'), value: needsInfoCount, sub: 'Checklist pending', highlight: needsInfoCount > 0 },
          { label: t(language, 'dash_recent_studies'), value: totalStudies, sub: 'X-Ray · CT · MRI' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span
                className={`text-2xl font-semibold font-mono tabular-nums ${
                  kpi.highlight ? 'text-amber-600 dark:text-amber-400' : 'text-[#0B1728] dark:text-white'
                }`}
              >
                {kpi.value}
              </span>
              <span className="text-[11px] text-slate-400 truncate">{kpi.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row: Fracture Classification + Case Volume Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Fracture Classification Distribution */}
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
                {language === 'en' ? 'Fracture Classification Distribution' : 'Verteilung der Frakturklassifikationen'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'en' ? 'Simulated cohort breakdown (Garden I–IV & Differentials)' : 'Synthetische Kohortenverteilung (Garden I–IV & Differenzialdiagnosen)'}
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-400">n={activeCases.length}</span>
          </div>

          <div className="space-y-3">
            {gardenCounts.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">{item.label}</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white font-medium">
                    {item.count}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max((item.count / maxGarden) * 100, item.count > 0 ? 10 : 0)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Clinical Case Volume Trends */}
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
                {language === 'en' ? 'Clinical Case Volume Trends (6 Weeks)' : 'Fallvolumen-Verlauf (6 Wochen)'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'en' ? 'Total orthopedic trauma intake vs. femoral neck focus' : 'Gesamtaufnahmen vs. Schenkelhalsfrakturen (Demodaten)'}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#2563EB]" /> Total
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0D9488]" /> Femoral Neck
              </span>
            </div>
          </div>

          <div className="pt-2">
            <div className="grid grid-cols-6 gap-3 items-end h-36 border-b border-slate-200 dark:border-slate-800 pb-2">
              {weeklyTrend.map((w) => (
                <div key={w.week} className="flex flex-col items-center justify-end h-full gap-1">
                  <div className="w-full flex items-end justify-center gap-1 h-28">
                    <div
                      className="w-3.5 rounded-t bg-[#2563EB]/85 transition-all"
                      style={{ height: `${(w.total / 10) * 100}%` }}
                      title={`${w.week}: ${w.total} total`}
                    />
                    <div
                      className="w-3.5 rounded-t bg-[#0D9488] transition-all"
                      style={{ height: `${(w.femoralNeck / 10) * 100}%` }}
                      title={`${w.week}: ${w.femoralNeck} femoral neck`}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-6 gap-3 pt-1.5 text-center text-[11px] font-mono text-slate-500 tabular-nums">
              {weeklyTrend.map((w) => (
                <div key={w.week}>
                  <div>{w.week}</div>
                  <div className="text-[10px] text-slate-400">{w.total}/{w.femoralNeck}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Patient Cases Table */}
      <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
              {t(language, 'dash_recent_table')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'en' ? 'Click any patient case row to open the 3-panel AI consultation workspace.' : 'Klicken Sie auf einen Fall, um den 3-Spalten-Arbeitsbereich zu öffnen.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('cases')}
            className="text-xs font-medium text-[#2563EB] dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            {language === 'en' ? 'View All Cases' : 'Alle Fälle anzeigen'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/50">
                <th className="py-2.5 px-4">{t(language, 'col_patient_id')}</th>
                <th className="py-2.5 px-4">{t(language, 'col_age_sex')}</th>
                <th className="py-2.5 px-4">{t(language, 'col_condition')}</th>
                <th className="py-2.5 px-4">{t(language, 'col_modality')}</th>
                <th className="py-2.5 px-4">Completeness</th>
                <th className="py-2.5 px-4">{t(language, 'col_status')}</th>
                <th className="py-2.5 px-4">{t(language, 'col_updated')}</th>
                <th className="py-2.5 px-4 text-right">{t(language, 'col_actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {activeCases.map((c) => {
                const modalities = Array.from(new Set(c.imagingStudies.map((s) => s.modality))).join(' · ');
                return (
                  <tr
                    key={c.id}
                    onClick={() => openCaseWorkspace(c.id, 'assistant')}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-mono font-semibold text-[#0B1728] dark:text-white whitespace-nowrap">
                      {c.patientCode}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {c.age}y · {c.sex === 'Female' ? 'F' : 'M'}
                    </td>
                    <td className="py-3 px-4 text-slate-800 dark:text-slate-200 max-w-xs truncate">
                      {language === 'de' ? c.suspectedConditionDe : c.suspectedCondition}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {modalities || 'Pending'}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {c.completeness}%
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel status={c.status} />
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {c.lastUpdated}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openCaseWorkspace(c.id, 'assistant');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0D9488] hover:text-teal-700 dark:text-teal-400 cursor-pointer"
                      >
                        <span>{t(language, 'openWorkspace')}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Row: Recent Imaging Studies + Recent Patient Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
              {language === 'en' ? 'Recent Schematic Imaging Studies' : 'Aktuelle schematische Bildstudien'}
            </h3>
            <button
              type="button"
              onClick={() => setActiveModule('imaging')}
              className="text-xs text-[#2563EB] hover:underline cursor-pointer"
            >
              {language === 'en' ? 'Imaging Workstation' : 'Workstation öffnen'}
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentStudies.map((s, idx) => (
              <button
                key={`${s.caseId}-${idx}`}
                type="button"
                onClick={() => openCaseWorkspace(s.caseId, 'imaging')}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-900 dark:text-white truncate">{s.viewName}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {s.patientCode} · {s.modality}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">{s.acquiredAt}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
              {language === 'en' ? 'Recent Clinical & AI Activity' : 'Aktuelle Klinik- & KI-Aktivität'}
            </h3>
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
              <Info className="w-3.5 h-3.5" />
              Simulated audit feed
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentActivities.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => openCaseWorkspace(act.caseId, 'assistant')}
                className="w-full py-2.5 flex items-start justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Activity className="w-3.5 h-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs text-slate-800 dark:text-slate-200">{act.summary}</div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {act.patientCode} · {act.actor}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">{act.timestamp}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

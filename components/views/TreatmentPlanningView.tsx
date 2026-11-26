'use client';

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  MessageSquarePlus,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';

export default function TreatmentPlanningView() {
  const { cases, activeCase, setActiveCaseId, updateCase, language, setActiveModule } = useApp();

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    [activeCase.treatmentOptions[0]?.id || '']: true,
  });
  const [compareSideBySide, setCompareSideBySide] = useState(false);
  const [planNote, setPlanNote] = useState(activeCase.surgeonNotes);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleTreatmentAction = (
    txId: string,
    status: 'Selected for Plan' | 'Approved Consideration' | 'Rejected'
  ) => {
    updateCase(activeCase.id, (prev) => ({
      ...prev,
      selectedTreatmentId: status === 'Selected for Plan' ? txId : prev.selectedTreatmentId,
      status: status === 'Selected for Plan' ? 'Confirmed' : prev.status,
      surgeonNotes: planNote,
      treatmentOptions: prev.treatmentOptions.map((tx) => {
        if (tx.id === txId) return { ...tx, surgeonStatus: status };
        if (status === 'Selected for Plan' && tx.surgeonStatus === 'Selected for Plan') {
          return { ...tx, surgeonStatus: 'Pending' };
        }
        return tx;
      }),
      timeline: [
        ...prev.timeline,
        {
          id: `tl-${Date.now()}`,
          timestamp: '2026-11-26 10:40',
          actor: 'Dr. Lukas Müller',
          summary: `Treatment option marked "${status}" (${txId}).`,
          type: 'surgeon',
        },
      ],
    }));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'treatment_title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(language, 'treatment_subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={activeCase.id}
            onChange={(e) => {
              const next = cases.find((c) => c.id === e.target.value);
              setActiveCaseId(e.target.value);
              if (next) setPlanNote(next.surgeonNotes);
            }}
            className="text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            {cases
              .filter((c) => !c.isArchived)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.patientCode} · {c.age}y {c.sex[0]} · {c.aiSuggestedGarden}
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={() => setCompareSideBySide(!compareSideBySide)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              compareSideBySide
                ? 'border-[#2563EB] bg-blue-500/10 text-[#2563EB]'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>Side-by-Side Comparison</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('reports')}
            className="px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-medium cursor-pointer"
          >
            Generate Case Report
          </button>
        </div>
      </div>

      {/* Patient Context Summary Strip */}
      <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <div className="font-mono font-semibold text-[#0B1728] dark:text-white">
            {activeCase.patientCode} · {activeCase.age}y {activeCase.sex} · Classification:{' '}
            {activeCase.surgeonConfirmedGarden || `${activeCase.aiSuggestedGarden} (Simulated)`}
          </div>
          <div className="text-slate-600 dark:text-slate-400">
            <strong>Mobility:</strong> {activeCase.baselineMobility} ·{' '}
            <strong>Anticoagulants:</strong> {activeCase.anticoagulantStatus} ·{' '}
            <strong>Cognition:</strong> {activeCase.cognitiveStatus}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-amber-700 dark:text-amber-300 shrink-0">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Surgeon holds sole authority over final treatment selection.</span>
        </div>
      </div>

      {/* Side-by-Side Comparison Table */}
      {compareSideBySide && (
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                <th className="py-3 px-4 font-semibold">Factor</th>
                {activeCase.treatmentOptions.map((tx) => (
                  <th key={tx.id} className="py-3 px-4 font-semibold min-w-[200px]">
                    <div>{tx.category}</div>
                    <div className="text-[11px] font-normal text-[#0D9488]">{tx.aiAlignment}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="py-3 px-4 font-medium text-slate-500">Clinical Rationale</td>
                {activeCase.treatmentOptions.map((tx) => (
                  <td key={tx.id} className="py-3 px-4 align-top text-slate-700 dark:text-slate-300">
                    {tx.clinicalConsiderations}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-500">Key Advantages</td>
                {activeCase.treatmentOptions.map((tx) => (
                  <td key={tx.id} className="py-3 px-4 align-top">
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-400">
                      {tx.advantages.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-500">Limitations / Risks</td>
                {activeCase.treatmentOptions.map((tx) => (
                  <td key={tx.id} className="py-3 px-4 align-top">
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-400">
                      {tx.limitations.map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-slate-500">Surgeon Status</td>
                {activeCase.treatmentOptions.map((tx) => (
                  <td key={tx.id} className="py-3 px-4 font-semibold text-[#0D9488]">
                    {tx.surgeonStatus}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Expandable Treatment Option Cards */}
      <div className="space-y-3">
        {activeCase.treatmentOptions.map((tx) => {
          const expanded = Boolean(expandedIds[tx.id]);
          const isSelected = tx.surgeonStatus === 'Selected for Plan';
          return (
            <div
              key={tx.id}
              className={`bg-white dark:bg-[#0B1728] border rounded-xl overflow-hidden transition-colors ${
                isSelected
                  ? 'border-[#0D9488] ring-1 ring-[#0D9488]/30'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                    <span>{tx.category}</span>
                    <span>·</span>
                    <span className="text-[#2563EB] dark:text-blue-400">{tx.aiAlignment} (Simulated)</span>
                    <span>·</span>
                    <span className={isSelected ? 'text-emerald-600 font-semibold' : ''}>
                      {tx.surgeonStatus}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-[#0B1728] dark:text-white">
                    {language === 'de' ? tx.titleDe : tx.title}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleTreatmentAction(tx.id, 'Selected for Plan')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                      isSelected
                        ? 'bg-[#0D9488] text-white'
                        : 'bg-[#0B1728] hover:bg-[#132642] dark:bg-[#2563EB] text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isSelected ? 'Selected Plan' : 'Select for Plan'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTreatmentAction(tx.id, 'Approved Consideration')}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTreatmentAction(tx.id, 'Rejected')}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 text-red-600" />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleExpand(tx.id)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
                    aria-label="Expand details"
                  >
                    {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {expanded && (
                <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Clinical Considerations
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {tx.clinicalConsiderations}
                    </p>
                    <div className="pt-1 font-mono text-[11px] text-[#0D9488]">
                      Refs: {tx.guidelineReferences.join(' · ')}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Relevant Patient Factors
                    </div>
                    <ul className="list-disc pl-4 text-slate-600 dark:text-slate-400 space-y-1">
                      {tx.patientFactors.map((pf) => (
                        <li key={pf}>{pf}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Potential Advantages
                    </div>
                    <ul className="list-disc pl-4 text-slate-600 dark:text-slate-400 space-y-1">
                      {tx.advantages.map((adv) => (
                        <li key={adv}>{adv}</li>
                      ))}
                    </ul>
                    <div className="font-semibold text-amber-700 dark:text-amber-400 pt-2">
                      Potential Limitations
                    </div>
                    <ul className="list-disc pl-4 text-slate-600 dark:text-slate-400 space-y-1">
                      {tx.limitations.map((lim) => (
                        <li key={lim}>{lim}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      Questions Requiring Assessment
                    </div>
                    {tx.openQuestions.length > 0 ? (
                      <ul className="list-disc pl-4 text-slate-600 dark:text-slate-400 space-y-1">
                        {tx.openQuestions.map((oq) => (
                          <li key={oq}>{oq}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-500">No open clinical queries flagged.</p>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveModule('assistant')}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] hover:underline cursor-pointer pt-1"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>Request Info via AI Assistant</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Surgeon Plan Notes */}
      <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
            Surgeon Operative & Perioperative Plan Notes
          </h3>
          <button
            type="button"
            onClick={() =>
              updateCase(activeCase.id, (prev) => ({
                ...prev,
                surgeonNotes: planNote,
              }))
            }
            className="px-3 py-1.5 rounded-lg bg-[#0B1728] dark:bg-[#2563EB] text-white text-xs font-medium cursor-pointer"
          >
            Save Clinical Notes
          </button>
        </div>
        <textarea
          rows={3}
          value={planNote}
          onChange={(e) => setPlanNote(e.target.value)}
          placeholder="Document anesthesia clearance, implant fixation preference (cemented vs uncemented), DVT prophylaxis, and post-op weight-bearing instructions..."
          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
        />
      </div>
    </div>
  );
}

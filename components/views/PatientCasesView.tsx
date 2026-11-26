'use client';

import React, { useState } from 'react';
import {
  Archive,
  ArrowUpRight,
  Copy,
  Edit3,
  FilePlus2,
  History,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';
import { AssessmentStatus, PatientCase } from '@/lib/types';

export default function PatientCasesView() {
  const { cases, language, setActiveModule, openCaseWorkspace, updateCase, duplicateCase, archiveCase } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [modalityFilter, setModalityFilter] = useState<string>('ALL');
  const [conditionFilter, setConditionFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');
  const [editingCase, setEditingCase] = useState<PatientCase | null>(null);
  const [timelineCase, setTimelineCase] = useState<PatientCase | null>(null);

  const filtered = cases.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.patientCode.toLowerCase().includes(q) ||
      c.suspectedCondition.toLowerCase().includes(q) ||
      c.presentingComplaint.toLowerCase().includes(q) ||
      c.comorbidities.some((cm) => cm.toLowerCase().includes(q));

    const matchesStatus =
      statusFilter === 'ALL'
        ? !c.isArchived
        : statusFilter === 'Archived'
        ? Boolean(c.isArchived)
        : c.status === statusFilter && !c.isArchived;

    const matchesModality =
      modalityFilter === 'ALL' || c.imagingStudies.some((s) => s.modality === modalityFilter);

    const matchesCondition =
      conditionFilter === 'ALL' ||
      (conditionFilter === 'Femoral Neck' && c.aiSuggestedGarden !== 'N/A (Extra-capsular)') ||
      (conditionFilter === 'Extra-Capsular / Differential' && c.aiSuggestedGarden === 'N/A (Extra-capsular)');

    return matchesSearch && matchesStatus && matchesModality && matchesCondition;
  });

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCase) return;
    updateCase(editingCase.id, (prev) => ({
      ...prev,
      age: editingCase.age,
      suspectedCondition: editingCase.suspectedCondition,
      mechanismOfInjury: editingCase.mechanismOfInjury,
      baselineMobility: editingCase.baselineMobility,
      anticoagulantStatus: editingCase.anticoagulantStatus,
      surgeonNotes: editingCase.surgeonNotes,
      status: editingCase.status,
      timeline: [
        ...prev.timeline,
        {
          id: `tl-${Date.now()}`,
          timestamp: '2026-11-26 10:15',
          actor: 'Dr. Lukas Müller',
          summary: 'Updated patient case details in Case Management.',
          type: 'surgeon',
        },
      ],
    }));
    setEditingCase(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'cases_title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t(language, 'cases_subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>{t(language, 'cases_list_view')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('card')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                viewMode === 'card'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t(language, 'cases_card_view')}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('new-case')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1728] hover:bg-[#132642] dark:bg-[#2563EB] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>{t(language, 'dash_quick_new')}</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by ID, complaint, comorbidity..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none"
        >
          <option value="ALL">{t(language, 'allStatuses')}</option>
          <option value="In Assessment">In Assessment</option>
          <option value="Awaiting Review">Awaiting Review</option>
          <option value="Needs Information">Needs Information</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Archived">Archived</option>
        </select>

        <select
          value={modalityFilter}
          onChange={(e) => setModalityFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none"
        >
          <option value="ALL">{t(language, 'allModalities')}</option>
          <option value="X-Ray">X-Ray</option>
          <option value="CT">CT</option>
          <option value="MRI">MRI</option>
        </select>

        <select
          value={conditionFilter}
          onChange={(e) => setConditionFilter(e.target.value)}
          className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none"
        >
          <option value="ALL">{t(language, 'allConditions')}</option>
          <option value="Femoral Neck">Femoral Neck Fractures</option>
          <option value="Extra-Capsular / Differential">Extra-Capsular & Differentials</option>
        </select>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No synthetic patient cases match the selected filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('ALL');
              setModalityFilter('ALL');
              setConditionFilter('ALL');
            }}
            className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 bg-slate-50/70 dark:bg-slate-900/50">
                  <th className="py-3 px-4">Patient ID</th>
                  <th className="py-3 px-4">Demographics</th>
                  <th className="py-3 px-4">Suspected Condition & Mechanism</th>
                  <th className="py-3 px-4">Modalities</th>
                  <th className="py-3 px-4">Status · Completeness</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#0B1728] dark:text-white whitespace-nowrap">
                      {c.patientCode}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap font-mono tabular-nums">
                      {c.age}y · {c.sex}
                    </td>
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="font-medium text-slate-900 dark:text-white truncate">
                        {language === 'de' ? c.suspectedConditionDe : c.suspectedCondition}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {c.mechanismOfInjury} · {c.anticoagulantStatus}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {Array.from(new Set(c.imagingStudies.map((s) => s.modality))).join(' · ') || 'None'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{c.status}</div>
                      <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {c.completeness}% · {c.aiSuggestedGarden}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openCaseWorkspace(c.id, 'assistant')}
                          className="px-2.5 py-1.5 rounded-md bg-[#0D9488] hover:bg-teal-700 text-white text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTimelineCase(c)}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Clinical Timeline"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCase(c)}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Edit Case"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateCase(c.id)}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title="Duplicate Case"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => archiveCase(c.id)}
                          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          title={c.isArchived ? 'Restore Case' : 'Archive Case'}
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono font-semibold text-[#0B1728] dark:text-white">
                    {c.patientCode} · {c.age}y {c.sex[0]}
                  </span>
                  <span className="font-mono tabular-nums text-[#0D9488]">{c.completeness}%</span>
                </div>
                <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white leading-snug">
                  {language === 'de' ? c.suspectedConditionDe : c.suspectedCondition}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {c.presentingComplaint}
                </p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
                  <div>
                    <strong className="text-slate-700 dark:text-slate-300">Mobility:</strong> {c.baselineMobility}
                  </div>
                  <div>
                    <strong className="text-slate-700 dark:text-slate-300">Anticoagulants:</strong> {c.anticoagulantStatus}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{c.status}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTimelineCase(c)}
                    className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    title="Timeline"
                  >
                    <History className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCase(c)}
                    className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openCaseWorkspace(c.id, 'assistant')}
                    className="px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-medium cursor-pointer"
                  >
                    Open Workspace
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Case Modal */}
      {editingCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-xl bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Edit Synthetic Case · {editingCase.patientCode}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCase(null)}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5 max-h-[70vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Age</label>
                  <input
                    type="number"
                    min={18}
                    max={110}
                    value={editingCase.age}
                    onChange={(e) => setEditingCase({ ...editingCase, age: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Assessment Status</label>
                  <select
                    value={editingCase.status}
                    onChange={(e) =>
                      setEditingCase({ ...editingCase, status: e.target.value as AssessmentStatus })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  >
                    <option value="In Assessment">In Assessment</option>
                    <option value="Awaiting Review">Awaiting Review</option>
                    <option value="Needs Information">Needs Information</option>
                    <option value="Confirmed">Confirmed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Suspected Condition</label>
                <input
                  type="text"
                  value={editingCase.suspectedCondition}
                  onChange={(e) => setEditingCase({ ...editingCase, suspectedCondition: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Baseline Mobility</label>
                <input
                  type="text"
                  value={editingCase.baselineMobility}
                  onChange={(e) => setEditingCase({ ...editingCase, baselineMobility: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Anticoagulant Status</label>
                <input
                  type="text"
                  value={editingCase.anticoagulantStatus}
                  onChange={(e) => setEditingCase({ ...editingCase, anticoagulantStatus: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Surgeon Notes</label>
                <textarea
                  rows={3}
                  value={editingCase.surgeonNotes}
                  onChange={(e) => setEditingCase({ ...editingCase, surgeonNotes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCase(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0D9488] text-white text-xs font-medium cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Clinical Timeline Modal */}
      {timelineCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Clinical Timeline · {timelineCase.patientCode}
              </h3>
              <button
                type="button"
                onClick={() => setTimelineCase(null)}
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto">
              {timelineCase.timeline.map((ev) => (
                <div key={ev.id} className="flex items-start gap-3 text-xs border-b border-slate-100 dark:border-slate-800 pb-3 last:border-0">
                  <div className="font-mono text-[11px] text-slate-400 shrink-0 w-32 tabular-nums">
                    {ev.timestamp}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{ev.actor}</div>
                    <div className="text-slate-600 dark:text-slate-400 mt-0.5">{ev.summary}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

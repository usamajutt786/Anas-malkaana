'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';
import { GardenGrade, PauwelsType } from '@/lib/types';

const GARDEN_GRADES: {
  grade: GardenGrade;
  title: string;
  displacement: string;
  description: string;
  vascularRisk: string;
}[] = [
  {
    grade: 'Garden I',
    title: 'Incomplete / Valgus-Impacted',
    displacement: 'Incomplete or valgus impaction',
    description:
      'Inferior cortex remains intact; medial trabeculae show valgus alignment (>160°). Often clinically stable initially but check posterior tilt on lateral view.',
    vascularRisk: 'Low-to-moderate retinacular vessel disruption',
  },
  {
    grade: 'Garden II',
    title: 'Complete, Non-Displaced',
    displacement: 'Complete fracture line without displacement',
    description:
      'Cortical continuity interrupted across entire neck, yet trabecular alignment remains anatomical. May be occult on initial AP X-ray and require MRI.',
    vascularRisk: 'Moderate; secondary displacement risk if unstabilized',
  },
  {
    grade: 'Garden III',
    title: 'Complete, Partially Displaced (Varus)',
    displacement: 'Partial displacement with varus angulation',
    description:
      'Femoral head tilts into varus while posterior retinaculum of Weitbrecht often preserves partial tethering. Trabeculae of head no longer align with acetabulum.',
    vascularRisk: 'Elevated risk of femoral head avascular necrosis',
  },
  {
    grade: 'Garden IV',
    title: 'Complete, Fully Displaced',
    displacement: 'Complete dissociation of head and neck',
    description:
      'Total loss of bony continuity; femoral head sits independently inside acetabulum with normal trabecular orientation while shaft migrates proximally.',
    vascularRisk: 'High risk of disrupted femoral head blood supply',
  },
];

function GardenMiniDiagram({ grade }: { grade: string }) {
  return (
    <svg viewBox="0 0 120 90" className="w-full h-24 rounded-lg bg-[#0B1728] border border-slate-700">
      {/* Acetabular arc */}
      <path d="M22,22 C35,10 60,12 66,28" fill="none" stroke="#64748B" strokeWidth="3" />
      {grade === 'Garden I' && (
        <>
          <circle cx="48" cy="34" r="14" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M58,25 L88,36 L94,80 L76,80 L72,48 L56,43 Z" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M57,26 L61,39" stroke="#FBBF24" strokeWidth="2" strokeDasharray="3 2" />
        </>
      )}
      {grade === 'Garden II' && (
        <>
          <circle cx="48" cy="36" r="14" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M58,28 L88,40 L94,80 L76,80 L72,50 L56,45 Z" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M58,27 L55,46" stroke="#38BDF8" strokeWidth="2" strokeDasharray="3 2" />
        </>
      )}
      {grade === 'Garden III' && (
        <>
          <circle cx="46" cy="36" r="14" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M39,28 L53,43" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="2 2" />
          <path d="M62,25 L92,33 L98,78 L79,78 L75,45 L60,42 Z" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M60,25 L58,44" stroke="#F97316" strokeWidth="2.2" strokeDasharray="3 2" />
        </>
      )}
      {grade === 'Garden IV' && (
        <>
          <circle cx="44" cy="36" r="14" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M66,18 L94,25 L100,72 L81,72 L78,38 L64,34 Z" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M59,20 L57,44" stroke="#EF4444" strokeWidth="2.2" strokeDasharray="3 2" />
        </>
      )}
    </svg>
  );
}

export default function DiagnosticReviewView() {
  const { cases, activeCase, setActiveCaseId, updateCase, language, setActiveModule } = useApp();

  const [tab, setTab] = useState<'fracture' | 'differential'>('fracture');
  const [expandedGarden, setExpandedGarden] = useState<string | null>('Garden III');
  const [selectedGarden, setSelectedGarden] = useState<GardenGrade>(
    activeCase.surgeonConfirmedGarden || activeCase.aiSuggestedGarden
  );
  const [selectedPauwels, setSelectedPauwels] = useState<PauwelsType>(
    activeCase.surgeonConfirmedPauwels || activeCase.aiSuggestedPauwels
  );
  const [surgeonNoteInput, setSurgeonNoteInput] = useState(activeCase.surgeonNotes);

  // Add alternative differential modal/form
  const [newDiffName, setNewDiffName] = useState('');
  const [newDiffNotes, setNewDiffNotes] = useState('');
  const [showAddDiff, setShowAddDiff] = useState(false);

  const unresolvedChecklist = activeCase.missingInfoChecklist.filter((m) => !m.resolved);

  const handleConfirmClassification = () => {
    updateCase(activeCase.id, (prev) => ({
      ...prev,
      surgeonConfirmedGarden: selectedGarden,
      surgeonConfirmedPauwels: selectedPauwels,
      surgeonNotes: surgeonNoteInput,
      diagnosisConfirmedBySurgeon: true,
      status: 'Confirmed',
      timeline: [
        ...prev.timeline,
        {
          id: `tl-${Date.now()}`,
          timestamp: '2026-11-26 10:35',
          actor: 'Dr. Lukas Müller',
          summary: `Clinician confirmed classification: ${selectedGarden} · ${selectedPauwels}.`,
          type: 'surgeon',
        },
      ],
    }));
  };

  const handleDiffDecision = (diffId: string, decision: 'Accepted' | 'Rejected') => {
    updateCase(activeCase.id, (prev) => ({
      ...prev,
      differentials: prev.differentials.map((d) =>
        d.id === diffId ? { ...d, surgeonDecision: decision } : d
      ),
    }));
  };

  const handleAddAlternativeDiff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiffName.trim()) return;
    updateCase(activeCase.id, (prev) => ({
      ...prev,
      differentials: [
        ...prev.differentials,
        {
          id: `diff-custom-${Date.now()}`,
          condition: newDiffName.trim(),
          conditionDe: newDiffName.trim(),
          aiPriority: 'Secondary Consideration',
          supportingFindings: ['Added manually by orthopedic surgeon'],
          missingInformation: [],
          imagingConsiderations: newDiffNotes.trim() || 'Clinician-entered differential consideration.',
          references: ['Surgeon Clinical Assessment'],
          surgeonDecision: 'Accepted',
          surgeonNote: newDiffNotes.trim(),
        },
      ],
    }));
    setNewDiffName('');
    setNewDiffNotes('');
    setShowAddDiff(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'diagnostic_title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(language, 'diagnostic_subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={activeCase.id}
            onChange={(e) => {
              const next = cases.find((c) => c.id === e.target.value);
              setActiveCaseId(e.target.value);
              if (next) {
                setSelectedGarden(next.surgeonConfirmedGarden || next.aiSuggestedGarden);
                setSelectedPauwels(next.surgeonConfirmedPauwels || next.aiSuggestedPauwels);
                setSurgeonNoteInput(next.surgeonNotes);
              }
            }}
            className="text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            {cases
              .filter((c) => !c.isArchived)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.patientCode} · {c.age}y {c.sex[0]}
                </option>
              ))}
          </select>

          <div className="flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setTab('fracture')}
              className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                tab === 'fracture'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Femoral Neck Assessment
            </button>
            <button
              type="button"
              onClick={() => setTab('differential')}
              className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                tab === 'differential'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Differential Diagnosis ({activeCase.differentials.length})
            </button>
          </div>
        </div>
      </div>

      {/* Missing Info Warning Banner */}
      {unresolvedChecklist.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Missing Clinical Information ({unresolvedChecklist.length}):</strong>{' '}
              {unresolvedChecklist.map((u) => u.label).join(' · ')}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('assistant')}
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium whitespace-nowrap cursor-pointer"
          >
            Resolve in AI Assistant
          </button>
        </div>
      )}

      {tab === 'fracture' ? (
        <div className="space-y-5">
          {/* AI Suggested vs Surgeon Confirmed Split Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Left: Simulated AI Observation */}
            <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{t(language, 'simulatedLabel')} — No Diagnostic Confidence Claim</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white mt-1">
                    Simulated Fracture Pattern Summary · {activeCase.patientCode}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">AI-Suggested Garden</div>
                  <div className="text-base font-semibold text-[#0B1728] dark:text-white mt-0.5">
                    {activeCase.aiSuggestedGarden}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">AI-Suggested Pauwels</div>
                  <div className="text-base font-semibold text-[#0B1728] dark:text-white mt-0.5">
                    {activeCase.aiSuggestedPauwels}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div>
                  <strong>Clinical Presentation:</strong> {activeCase.presentingComplaint}
                </div>
                <div>
                  <strong>Imaging Findings:</strong>{' '}
                  {activeCase.imagingStudies[0]?.simulatedFindings.suspectedLocation || 'No study uploaded.'}
                </div>
                <div>
                  <strong>Displacement Note:</strong>{' '}
                  {activeCase.imagingStudies[0]?.simulatedFindings.displacement || 'Pending review.'}
                </div>
              </div>
            </div>

            {/* Right: Surgeon Confirmation Panel */}
            <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-medium text-[#0D9488]">
                    Clinician-Confirmed Classification
                  </div>
                  <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white mt-0.5">
                    Surgeon Assessment & Confirmation
                  </h3>
                </div>
                {activeCase.diagnosisConfirmedBySurgeon ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Confirmed
                  </span>
                ) : (
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    Pending Confirmation
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-medium mb-1">Confirm / Modify Garden Grade</label>
                  <select
                    value={selectedGarden}
                    onChange={(e) => setSelectedGarden(e.target.value as GardenGrade)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  >
                    <option value="Garden I">Garden I (Valgus Impacted)</option>
                    <option value="Garden II">Garden II (Non-Displaced)</option>
                    <option value="Garden III">Garden III (Partially Displaced)</option>
                    <option value="Garden IV">Garden IV (Completely Displaced)</option>
                    <option value="N/A (Extra-capsular)">N/A (Extra-capsular)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Confirm / Modify Pauwels Angle</label>
                  <select
                    value={selectedPauwels}
                    onChange={(e) => setSelectedPauwels(e.target.value as PauwelsType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  >
                    <option value="Pauwels I (<30°)">Pauwels I (&lt;30°)</option>
                    <option value="Pauwels II (30°–50°)">Pauwels II (30°–50°)</option>
                    <option value="Pauwels III (>50°)">Pauwels III (&gt;50°)</option>
                    <option value="N/A">N/A</option>
                  </select>
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-medium mb-1">Surgeon Diagnostic Notes</label>
                <textarea
                  rows={2}
                  value={surgeonNoteInput}
                  onChange={(e) => setSurgeonNoteInput(e.target.value)}
                  placeholder="Enter clinical rationale, posterior tilt notes, or reduction remarks..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setActiveModule('treatment')}
                  className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                >
                  Proceed to Treatment Planning →
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClassification}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-medium cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirm Surgeon Classification</span>
                </button>
              </div>
            </div>
          </div>

          {/* Garden I–IV Interactive Educational Reference */}
          <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
                  Garden Classification Reference (Educational Schematic Diagrams I–IV)
                </h3>
                <p className="text-xs text-slate-500">
                  Click any grade to expand radiographic & vascular considerations or apply it to your surgeon selection.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {GARDEN_GRADES.map((g) => {
                const isExpanded = expandedGarden === g.grade;
                const isAi = activeCase.aiSuggestedGarden === g.grade;
                const isConfirmed = selectedGarden === g.grade;
                return (
                  <div
                    key={g.grade}
                    className={`rounded-xl border p-3.5 space-y-3 transition-colors ${
                      isConfirmed
                        ? 'border-[#0D9488] bg-[#0D9488]/5'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <GardenMiniDiagram grade={g.grade} />
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900 dark:text-white">{g.grade}</span>
                        <span className="text-[10.5px] font-mono text-slate-500">
                          {isAi ? 'AI Suggested' : isConfirmed ? 'Selected' : ''}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-[#0D9488]">{g.title}</div>
                      <p className="text-[11px] text-slate-500">{g.displacement}</p>
                    </div>

                    {isExpanded && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11.5px] text-slate-600 dark:text-slate-300 space-y-1.5">
                        <p>{g.description}</p>
                        <p className="text-amber-700 dark:text-amber-400">
                          <strong>Vascular note:</strong> {g.vascularRisk}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setExpandedGarden(isExpanded ? null : g.grade)}
                        className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                      >
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        <span>{isExpanded ? 'Less' : 'Details'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedGarden(g.grade)}
                        className="font-medium text-[#2563EB] hover:underline cursor-pointer"
                      >
                        Select Grade
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pauwels Angle Reference */}
          <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white mb-3">
              Pauwels Classification (Biomechanical Shear Inclination)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {[
                {
                  type: 'Pauwels I (<30°)' as PauwelsType,
                  angle: '< 30° from horizontal',
                  forces: 'Compressive forces predominate; lower shear stress across fracture.',
                },
                {
                  type: 'Pauwels II (30°–50°)' as PauwelsType,
                  angle: '30° – 50° inclination',
                  forces: 'Balanced shear & compression; displacement risk depends on posterior comminution.',
                },
                {
                  type: 'Pauwels III (>50°)' as PauwelsType,
                  angle: '> 50° vertical shear',
                  forces: 'High vertical shear forces; elevated varus collapse & non-union risk in osteosynthesis.',
                },
              ].map((p) => (
                <button
                  key={p.type}
                  type="button"
                  onClick={() => setSelectedPauwels(p.type)}
                  className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    selectedPauwels === p.type
                      ? 'border-[#0D9488] bg-[#0D9488]/5'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="font-semibold text-slate-900 dark:text-white">{p.type}</div>
                  <div className="text-[11px] font-mono text-[#0D9488] mt-0.5">{p.angle}</div>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-400 mt-1.5">{p.forces}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* DIFFERENTIAL DIAGNOSIS REVIEW TAB */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Review simulated AI differential considerations for {activeCase.patientCode}. Accept, reject, or document alternative diagnoses.
            </p>
            <button
              type="button"
              onClick={() => setShowAddDiff(!showAddDiff)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1728] dark:bg-[#2563EB] text-white text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Alternative Diagnosis</span>
            </button>
          </div>

          {showAddDiff && (
            <form
              onSubmit={handleAddAlternativeDiff}
              className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 text-xs"
            >
              <div className="font-semibold text-slate-900 dark:text-white">
                Add Clinician Differential Consideration
              </div>
              <input
                type="text"
                required
                value={newDiffName}
                onChange={(e) => setNewDiffName(e.target.value)}
                placeholder="e.g., Stress Fracture of Superior Pubic Ramus"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
              <textarea
                rows={2}
                value={newDiffNotes}
                onChange={(e) => setNewDiffNotes(e.target.value)}
                placeholder="Supporting clinical or imaging notes..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddDiff(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#0D9488] text-white cursor-pointer"
                >
                  Add Consideration
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {activeCase.differentials.map((diff) => (
              <div
                key={diff.id}
                className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-slate-500">
                      {diff.aiPriority} · Status: {diff.surgeonDecision}
                    </div>
                    <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
                      {language === 'de' ? diff.conditionDe : diff.condition}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleDiffDecision(diff.id, 'Accepted')}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border cursor-pointer ${
                        diff.surgeonDecision === 'Accepted'
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Accept for Review</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDiffDecision(diff.id, 'Rejected')}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border cursor-pointer ${
                        diff.surgeonDecision === 'Rejected'
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-950/30'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Supporting Findings
                    </div>
                    <ul className="list-disc pl-4 text-slate-600 dark:text-slate-400 space-y-0.5">
                      {diff.supportingFindings.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Imaging Considerations
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">{diff.imagingConsiderations}</p>
                    {diff.missingInformation.length > 0 && (
                      <p className="text-amber-600 dark:text-amber-400 mt-1">
                        <strong>Open:</strong> {diff.missingInformation.join('; ')}
                      </p>
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Guideline References
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                      {diff.references.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

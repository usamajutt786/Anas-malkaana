'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Printer,
  Save,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';
import { ClinicalReport, PatientCase } from '@/lib/types';

function buildReportFromCase(c: PatientCase, author: string): ClinicalReport['sections'] {
  const selectedTx = c.treatmentOptions.find(
    (tx) => tx.id === c.selectedTreatmentId || tx.surgeonStatus === 'Selected for Plan'
  );
  const acceptedDiffs = c.differentials.filter((d) => d.surgeonDecision === 'Accepted');

  return {
    caseSummary: `${c.patientCode} — ${c.age}-year-old ${c.sex} presenting with ${c.suspectedCondition}. Chart completeness: ${c.completeness}%.`,
    clinicalPresentation: `${c.presentingComplaint} Mechanism: ${c.mechanismOfInjury}. Pain score: ${c.painScore}/10. Weight-bearing: ${c.weightBearingStatus}.`,
    medicalHistory: `${c.medicalHistory} Comorbidities: ${c.comorbidities.join(', ')}. Anticoagulants: ${c.anticoagulantStatus}. Baseline mobility: ${c.baselineMobility}.`,
    examFindings: c.examFindings,
    simulatedImagingReview: c.imagingStudies
      .map(
        (s) =>
          `[SIMULATED] ${s.modality} (${s.viewName}): ${s.simulatedFindings.suspectedLocation} ${s.simulatedFindings.displacement}`
      )
      .join('\n'),
    simulatedClassification: `[SIMULATED AI SUGGESTION] Garden: ${c.aiSuggestedGarden} · Pauwels: ${c.aiSuggestedPauwels}.`,
    confirmedClassification: c.diagnosisConfirmedBySurgeon
      ? `[CLINICIAN CONFIRMED] ${c.surgeonConfirmedGarden || c.aiSuggestedGarden} · ${
          c.surgeonConfirmedPauwels || c.aiSuggestedPauwels
        } — Confirmed by ${author}.`
      : '[PENDING CLINICIAN CONFIRMATION] Surgeon has not yet finalized classification sign-off.',
    differentialDiagnosis:
      acceptedDiffs.length > 0
        ? `Accepted Considerations: ${acceptedDiffs.map((d) => d.condition).join('; ')}.`
        : `Simulated Differentials Under Review: ${c.differentials.map((d) => d.condition).join('; ')}.`,
    treatmentConsiderations: selectedTx
      ? `[SURGEON-SELECTED PLAN] ${selectedTx.title} (${selectedTx.category}). ${selectedTx.clinicalConsiderations}`
      : `Options Evaluated: ${c.treatmentOptions.map((tx) => tx.title).join('; ')}. Pending final surgeon selection.`,
    supportingReferences: 'NICE CG124 · AO Surgery Reference 31B · AAOS Hip Fracture CPG · DGU/AWMF 012-001.',
    surgeonNotes: c.surgeonNotes || 'No additional free-text surgeon notes recorded.',
  };
}

export default function ReportsView() {
  const { cases, activeCase, setActiveCaseId, reports, saveReport, surgeonProfile, language } = useApp();

  const [editedByCase, setEditedByCase] = useState<Record<string, ClinicalReport['sections']>>({});
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const sections = editedByCase[activeCase.id] || buildReportFromCase(activeCase, surgeonProfile.name);
  const setSections = (updater: (prev: ClinicalReport['sections']) => ClinicalReport['sections']) => {
    setEditedByCase((prevMap) => {
      const base = prevMap[activeCase.id] || buildReportFromCase(activeCase, surgeonProfile.name);
      return { ...prevMap, [activeCase.id]: updater(base) };
    });
  };

  const buildPlainText = () => {
    return [
      'ORTHOINTEL AI — STRUCTURED CLINICAL CASE REPORT (RESEARCH PROTOTYPE)',
      '====================================================================',
      `Patient ID: ${activeCase.patientCode} | Author: ${surgeonProfile.name}`,
      'NOTICE: Research Prototype — Not for Clinical Use. Simulated AI sections are explicitly labeled.',
      '',
      '1. PATIENT CASE SUMMARY',
      sections.caseSummary,
      '',
      '2. CLINICAL PRESENTATION',
      sections.clinicalPresentation,
      '',
      '3. MEDICAL HISTORY & ANTICOAGULANTS',
      sections.medicalHistory,
      '',
      '4. EXAMINATION FINDINGS',
      sections.examFindings,
      '',
      '5. SIMULATED AI IMAGING REVIEW (NON-DIAGNOSTIC)',
      sections.simulatedImagingReview,
      '',
      '6. SIMULATED AI CLASSIFICATION SUGGESTION',
      sections.simulatedClassification,
      '',
      '7. CLINICIAN-CONFIRMED CLASSIFICATION',
      sections.confirmedClassification,
      '',
      '8. DIFFERENTIAL DIAGNOSIS',
      sections.differentialDiagnosis,
      '',
      '9. TREATMENT CONSIDERATIONS & PLAN',
      sections.treatmentConsiderations,
      '',
      '10. SUPPORTING REFERENCES',
      sections.supportingReferences,
      '',
      '11. SURGEON NOTES',
      sections.surgeonNotes,
    ].join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([buildPlainText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeCase.patientCode}-clinical-report-demo.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = (status: 'Draft' | 'Finalized') => {
    saveReport({
      id: `rep-${activeCase.patientCode}-${Date.now().toString().slice(-4)}`,
      caseId: activeCase.id,
      patientCode: activeCase.patientCode,
      createdAt: '2026-11-26 10:45',
      author: surgeonProfile.name,
      status,
      sections,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Header & Actions */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'reports_title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(language, 'reports_subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={activeCase.id}
            onChange={(e) => setActiveCaseId(e.target.value)}
            className="font-mono px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            {cases
              .filter((c) => !c.isArchived)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.patientCode} · {c.age}y {c.sex[0]}
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .TXT</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave('Draft')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1728] dark:bg-[#2563EB] text-white font-medium cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savedNotice ? 'Saved Locally' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave('Finalized')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white font-medium cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Finalize Report</span>
          </button>
        </div>
      </div>

      {/* Report Editor + Print Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Editable Report Sections */}
        <div className="no-print xl:col-span-5 bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3.5 text-xs">
          <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
            Editable Report Sections
          </h3>
          {(
            [
              ['caseSummary', 'Patient Case Summary'],
              ['clinicalPresentation', 'Clinical Presentation'],
              ['medicalHistory', 'Medical History & Anticoagulants'],
              ['examFindings', 'Physical Examination'],
              ['simulatedImagingReview', 'Simulated AI Imaging Review'],
              ['confirmedClassification', 'Clinician-Confirmed Classification'],
              ['differentialDiagnosis', 'Differential Diagnosis'],
              ['treatmentConsiderations', 'Treatment Considerations'],
              ['surgeonNotes', 'Surgeon Notes'],
            ] as [keyof ClinicalReport['sections'], string][]
          ).map(([field, label]) => (
            <div key={field}>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                {label}
              </label>
              <textarea
                rows={field === 'simulatedImagingReview' ? 3 : 2}
                value={sections[field]}
                onChange={(e) => setSections((prev) => ({ ...prev, [field]: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
          ))}
        </div>

        {/* Formatted Preview + Report History */}
        <div className="xl:col-span-7 space-y-5">
          <div className="print-container bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="text-xs font-mono text-[#0D9488]">
                  ORTHOINTEL AI · STRUCTURED CASE REPORT
                </div>
                <h3 className="text-lg font-bold text-[#0B1728] dark:text-white mt-0.5">
                  Case {activeCase.patientCode} · {activeCase.age}y {activeCase.sex}
                </h3>
                <div className="text-xs text-slate-500 mt-0.5">
                  Prepared by {surgeonProfile.name} · {surgeonProfile.hospital}
                </div>
              </div>
              <div className="text-right text-[11px] font-mono text-slate-500">
                <div>Status: {activeCase.diagnosisConfirmedBySurgeon ? 'Clinician Verified' : 'Draft Review'}</div>
                <div>2026-11-26</div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-[11.5px] text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Research Prototype — Not for Clinical Use. Simulated AI observations and clinician-confirmed decisions are separated below.
              </span>
            </div>

            {/* Clinician-Confirmed Section */}
            <div className="space-y-3 text-xs">
              <div className="text-xs font-semibold text-[#0D9488] uppercase tracking-wide">
                Clinician-Entered & Confirmed Clinical Record
              </div>
              <div className="space-y-2 text-slate-700 dark:text-slate-300 leading-relaxed">
                <p><strong>Summary:</strong> {sections.caseSummary}</p>
                <p><strong>Presentation:</strong> {sections.clinicalPresentation}</p>
                <p><strong>History:</strong> {sections.medicalHistory}</p>
                <p><strong>Exam:</strong> {sections.examFindings}</p>
                <p><strong>Confirmed Classification:</strong> {sections.confirmedClassification}</p>
                <p><strong>Differential Diagnosis:</strong> {sections.differentialDiagnosis}</p>
                <p><strong>Treatment Plan:</strong> {sections.treatmentConsiderations}</p>
                <p><strong>Surgeon Notes:</strong> {sections.surgeonNotes}</p>
              </div>
            </div>

            {/* Simulated AI Section */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="font-semibold text-amber-700 dark:text-amber-400">
                Simulated AI Observations (Non-Diagnostic Demonstration Output)
              </div>
              <p className="text-slate-600 dark:text-slate-400 whitespace-pre-line">
                {sections.simulatedImagingReview}
              </p>
              <p className="text-slate-600 dark:text-slate-400">{sections.simulatedClassification}</p>
              <p className="text-[11px] font-mono text-slate-500 pt-1">
                References: {sections.supportingReferences}
              </p>
            </div>
          </div>

          {/* Report History */}
          <div className="no-print bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
              Saved Report History ({reports.length})
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-white">
                      {rep.patientCode} · {rep.status}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {rep.author} · {rep.createdAt}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSections(() => rep.sections)}
                    className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Load into Preview
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

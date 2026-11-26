'use client';

import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { ImagingModality, ImagingStudy, PatientCase, SchematicStudyType } from '@/lib/types';

const SAMPLE_IMAGING_PRESETS: {
  id: string;
  label: string;
  modality: ImagingModality;
  schematicType: SchematicStudyType;
  viewName: string;
  viewNameDe: string;
}[] = [
  {
    id: 'preset-ap-g3',
    label: 'AP Pelvis X-Ray (Displaced Subcapital / Garden III)',
    modality: 'X-Ray',
    schematicType: 'ap-garden-3',
    viewName: 'AP Pelvis Radiograph (Schematic Demo)',
    viewNameDe: 'Beckenübersicht AP (Schematische Demo)',
  },
  {
    id: 'preset-lat',
    label: 'Cross-Table Lateral Hip X-Ray (Posterior Tilt)',
    modality: 'X-Ray',
    schematicType: 'lat-hip-displaced',
    viewName: 'Cross-Table Lateral Hip (Schematic Demo)',
    viewNameDe: 'Axiale Hüftaufnahme (Schematische Demo)',
  },
  {
    id: 'preset-ct',
    label: 'Coronal Hip CT Reconstruction',
    modality: 'CT',
    schematicType: 'ct-coronal-neck',
    viewName: 'Coronal Hip CT (Schematic Demo)',
    viewNameDe: 'Koronare Hüft-CT (Schematische Demo)',
  },
  {
    id: 'preset-mri',
    label: 'Coronal Hip MRI (STIR Marrow Edema)',
    modality: 'MRI',
    schematicType: 'mri-stir-occult',
    viewName: 'Coronal Hip MRI STIR (Schematic Demo)',
    viewNameDe: 'Koronares Hüft-MRT STIR (Schematische Demo)',
  },
];

export default function NewCaseWizardView() {
  const { createCase, language, tour, setActiveModule } = useApp();

  const [manualStep, setManualStep] = useState(1);
  const step = tour.active && tour.wizardStepOverride ? tour.wizardStepOverride : manualStep;
  const setStep = setManualStep;
  const idCounterRef = useRef(100);
  const [draftSavedToast, setDraftSavedToast] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [patientCode, setPatientCode] = useState('ORT-2026-0188');
  const [age, setAge] = useState(76);
  const [sex, setSex] = useState<'Female' | 'Male'>('Female');
  const [livingSituation, setLivingSituation] = useState('Independent home residence with spouse');

  const [presentingComplaint, setPresentingComplaint] = useState(
    'Acute left groin pain following low-energy slip on kitchen floor.'
  );
  const [mechanismOfInjury, setMechanismOfInjury] = useState('Standing-height fall onto left hip');
  const [painScore, setPainScore] = useState(8);
  const [weightBearingStatus, setWeightBearingStatus] = useState('Unable to bear weight');
  const [examFindings, setExamFindings] = useState(
    'Left leg shortened (~2 cm) and externally rotated; distal pulses intact.'
  );

  const [previousSurgeries, setPreviousSurgeries] = useState('None (native bilateral hips)');
  const [osteoporosisHistory, setOsteoporosisHistory] = useState('Osteopenia noted 2024; Vitamin D');
  const [comorbiditiesText, setComorbiditiesText] = useState('Hypertension, Atrial Fibrillation');
  const [medicationsText, setMedicationsText] = useState('Ramipril 5mg OD, Apixaban 5mg BD');
  const [anticoagulantStatus, setAnticoagulantStatus] = useState('Pending last-dose confirmation');
  const [baselineMobility, setBaselineMobility] = useState('Pending outdoor walking distance verification');

  const [selectedModality, setSelectedModality] = useState<ImagingModality>('X-Ray');
  const [uploadedStudies, setUploadedStudies] = useState<ImagingStudy[]>([
    {
      id: 'wiz-img-1',
      modality: 'X-Ray',
      viewName: 'AP Pelvis Radiograph (Schematic Demo)',
      viewNameDe: 'Beckenübersicht AP (Schematische Demo)',
      acquiredAt: '2026-11-26 10:20',
      schematicType: 'ap-garden-3',
      sliceCount: 1,
      imageQuality: 'Diagnostic — Optimal',
      simulatedFindings: {
        anatomicalRegion: 'Left Proximal Femur / Femoral Neck',
        suspectedLocation: 'Subcapital cortical step-off (simulated demo upload).',
        displacement: 'Varus angulation consistent with Garden III demonstration pattern.',
        reviewAreas: ['Verify posterior tilt on lateral projection.'],
        additionalConsiderations: 'Schematic demonstration asset.',
      },
      annotations: [
        {
          id: 'w-ann-1',
          label: 'Subcapital Fracture Line',
          labelDe: 'Subkapitale Frakturlinie',
          x: 63,
          y: 44,
          type: 'fracture',
          detail: 'Simulated demonstration highlight.',
        },
      ],
    },
  ]);

  const handleNext = () => {
    setValidationError(null);
    if (step === 1 && (!patientCode.trim() || age < 18)) {
      setValidationError('Please enter a valid anonymized patient identifier and age (≥18).');
      return;
    }
    if (step === 2 && (!presentingComplaint.trim() || !mechanismOfInjury.trim())) {
      setValidationError('Chief complaint and mechanism of injury are required.');
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleAddPresetStudy = (preset: (typeof SAMPLE_IMAGING_PRESETS)[number]) => {
    idCounterRef.current += 1;
    const newStudy: ImagingStudy = {
      id: `wiz-img-${idCounterRef.current}`,
      modality: preset.modality,
      viewName: preset.viewName,
      viewNameDe: preset.viewNameDe,
      acquiredAt: '2026-11-26 10:25',
      schematicType: preset.schematicType,
      sliceCount: preset.modality === 'X-Ray' ? 1 : 20,
      imageQuality: 'Diagnostic — Optimal',
      simulatedFindings: {
        anatomicalRegion: 'Left Femoral Neck',
        suspectedLocation: `Simulated findings for ${preset.label}.`,
        displacement: 'Requires surgeon verification.',
        reviewAreas: ['Evaluate Garden & Pauwels classification.'],
        additionalConsiderations: 'Schematic demonstration study.',
      },
      annotations: [],
    };
    setUploadedStudies((prev) => [...prev, newStudy]);
  };

  const handleFileUploadSim = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: ImagingStudy[] = Array.from(files).map((f, i) => {
      idCounterRef.current += 1;
      return {
        id: `upload-${idCounterRef.current}-${i}`,
        modality: selectedModality,
        viewName: `${f.name} (Simulated ${selectedModality} Schematic)`,
        viewNameDe: `${f.name} (Simulierte ${selectedModality}-Darstellung)`,
        acquiredAt: '2026-11-26 10:28',
        schematicType:
          selectedModality === 'CT'
            ? 'ct-coronal-neck'
            : selectedModality === 'MRI'
            ? 'mri-stir-occult'
            : 'ap-garden-3',
        sliceCount: selectedModality === 'X-Ray' ? 1 : 24,
        imageQuality: 'Diagnostic — Optimal',
        simulatedFindings: {
          anatomicalRegion: 'Proximal Femur (Demo Upload)',
          suspectedLocation: 'Mapped to schematic demonstration viewer.',
          displacement: 'Requires surgeon verification.',
          reviewAreas: ['Confirm fracture displacement & neck alignment.'],
          additionalConsiderations: 'Client-side demonstration only; no real DICOM parsing.',
        },
        annotations: [],
      };
    });
    setUploadedStudies((prev) => [...prev, ...added]);
  };

  const missingWarnings: string[] = [];
  if (anticoagulantStatus.toLowerCase().includes('pending') || !anticoagulantStatus.trim()) {
    missingWarnings.push('Anticoagulant last-dose timing requires verification.');
  }
  if (baselineMobility.toLowerCase().includes('pending') || !baselineMobility.trim()) {
    missingWarnings.push('Pre-injury outdoor mobility status requires verification.');
  }
  if (uploadedStudies.length === 0) {
    missingWarnings.push('No schematic imaging study attached yet.');
  }

  const handleStartAssessment = () => {
    idCounterRef.current += 1;
    const newId = `case-new-${idCounterRef.current}`;
    const newCase: PatientCase = {
      id: newId,
      patientCode: patientCode.trim(),
      age,
      sex,
      suspectedCondition: 'Suspected Left Femoral Neck Fracture',
      suspectedConditionDe: 'Verdacht auf Schenkelhalsfraktur links',
      presentingComplaint,
      mechanismOfInjury,
      painScore,
      weightBearingStatus,
      medicalHistory: `${previousSurgeries}. Living: ${livingSituation}.`,
      baselineMobility,
      osteoporosisHistory,
      cognitiveStatus: 'Intact (AMT 10/10)',
      medications: medicationsText.split(',').map((s) => s.trim()).filter(Boolean),
      anticoagulantStatus,
      comorbidities: comorbiditiesText.split(',').map((s) => s.trim()).filter(Boolean),
      examFindings,
      status: 'In Assessment',
      completeness: 72,
      lastUpdated: '2026-11-26 10:30',
      imagingStudies: uploadedStudies,
      missingInfoChecklist: [
        {
          id: 'n-mi-1',
          key: 'anticoagulants',
          label: 'Anticoagulant agent & last dose timing',
          labelDe: 'Antikoagulans & letzte Einnahmezeit',
          resolved: !anticoagulantStatus.toLowerCase().includes('pending'),
          value: anticoagulantStatus,
        },
        {
          id: 'n-mi-2',
          key: 'baselineMobility',
          label: 'Pre-injury outdoor mobility',
          labelDe: 'Präoperative Mobilität außer Haus',
          resolved: !baselineMobility.toLowerCase().includes('pending'),
          value: baselineMobility,
        },
        {
          id: 'n-mi-3',
          key: 'weightBearing',
          label: 'Weight-bearing tolerance',
          labelDe: 'Belastbarkeit',
          resolved: true,
          value: weightBearingStatus,
        },
      ],
      aiSuggestedGarden: 'Garden III',
      aiSuggestedPauwels: 'Pauwels II (30°–50°)',
      differentials: [
        {
          id: 'n-diff-1',
          condition: 'Displaced Intracapsular Femoral Neck Fracture (Garden III)',
          conditionDe: 'Dislozierte Schenkelhalsfraktur (Garden III)',
          aiPriority: 'Primary Consideration',
          supportingFindings: [examFindings, mechanismOfInjury],
          missingInformation: missingWarnings,
          imagingConsiderations: 'AP & lateral hip views recommended.',
          references: ['NICE CG124', 'DGU 012-001'],
          surgeonDecision: 'Pending',
        },
      ],
      treatmentOptions: [
        {
          id: 'n-tx-tha',
          category: 'Total Hip Arthroplasty',
          title: 'Total Hip Arthroplasty (Cemented Stem Consideration)',
          titleDe: 'Hüft-Totalendoprothese (Zementierte Option)',
          aiAlignment: 'Guideline-Aligned Option',
          clinicalConsiderations: 'Consider if pre-injury outdoor mobility and medical fitness criteria are met.',
          patientFactors: [`Age ${age}`, comorbiditiesText],
          advantages: ['Durable functional outcome'],
          limitations: ['Verify anticoagulation timing prior to surgery'],
          openQuestions: missingWarnings,
          guidelineReferences: ['NICE CG124', 'AAOS CPG'],
          surgeonStatus: 'Pending',
        },
        {
          id: 'n-tx-hemi',
          category: 'Hemiarthroplasty',
          title: 'Cemented Bipolar Hemiarthroplasty',
          titleDe: 'Zementierte Duokopfprothese',
          aiAlignment: 'Conditional Alternative',
          clinicalConsiderations: 'Option if limited mobility or elevated anesthetic risk.',
          patientFactors: [`Age ${age}`],
          advantages: ['Shorter surgical time', 'Lower early dislocation rate'],
          limitations: ['Potential long-term acetabular wear in high-demand patients'],
          openQuestions: [],
          guidelineReferences: ['NICE CG124'],
          surgeonStatus: 'Pending',
        },
      ],
      surgeonNotes: '',
      diagnosisConfirmedBySurgeon: false,
      timeline: [
        {
          id: `tl-${Date.now()}`,
          timestamp: '2026-11-26 10:30',
          actor: 'Surgeon Intake Wizard',
          summary: `Created synthetic case ${patientCode} with ${uploadedStudies.length} study/studies.`,
          type: 'intake',
        },
      ],
    };

    createCase(newCase, true);
  };

  const stepsMeta = [
    { num: 1, title: language === 'de' ? 'Patientendaten' : 'Patient Info' },
    { num: 2, title: language === 'de' ? 'Klinische Präsentation' : 'Presentation' },
    { num: 3, title: language === 'de' ? 'Vorerkrankungen' : 'Medical History' },
    { num: 4, title: language === 'de' ? 'Bildgebung' : 'Medical Imaging' },
    { num: 5, title: language === 'de' ? 'Prüfung & Start' : 'Clinical Review' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {language === 'de' ? 'Neuer Klinischer Fall (Aufnahme-Assistent)' : 'New Clinical Case Intake Wizard'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {language === 'de'
              ? 'Strukturierte Anamnese und Bildauswahl mit anonymisierten Demodaten.'
              : 'Structured orthopedic intake using anonymized synthetic identifiers only.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraftSavedToast(true);
            setTimeout(() => setDraftSavedToast(false), 2200);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{draftSavedToast ? 'Draft Saved Locally' : 'Save Draft'}</span>
        </button>
      </div>

      {/* Stepper */}
      <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="grid grid-cols-5 gap-2">
          {stepsMeta.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                className={`flex flex-col sm:flex-row items-center gap-2 p-2 rounded-lg text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B1728] text-white dark:bg-[#2563EB]'
                    : done
                    ? 'bg-teal-50 dark:bg-teal-950/30 text-teal-800 dark:text-teal-300'
                    : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-mono flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-[#0D9488] text-white'
                      : done
                      ? 'bg-[#0D9488] text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : s.num}
                </span>
                <span className="text-xs font-medium truncate">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {validationError && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Step Content */}
      <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Step 1 · Anonymized Patient Demographics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-medium mb-1">Anonymized Patient ID</label>
                <input
                  type="text"
                  value={patientCode}
                  onChange={(e) => setPatientCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Age (Years)</label>
                <input
                  type="number"
                  min={18}
                  max={110}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Sex</label>
                <select
                  value={sex}
                  onChange={(e) => setSex(e.target.value as 'Female' | 'Male')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
            </div>
            <div className="text-xs">
              <label className="block font-medium mb-1">Social & Living Demographics</label>
              <input
                type="text"
                value={livingSituation}
                onChange={(e) => setLivingSituation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Step 2 · Clinical Presentation & Physical Examination
            </h3>
            <div>
              <label className="block font-medium mb-1">Chief Complaint</label>
              <input
                type="text"
                value={presentingComplaint}
                onChange={(e) => setPresentingComplaint(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1">Mechanism of Injury</label>
                <input
                  type="text"
                  value={mechanismOfInjury}
                  onChange={(e) => setMechanismOfInjury(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Weight-Bearing Ability</label>
                <select
                  value={weightBearingStatus}
                  onChange={(e) => setWeightBearingStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value="Unable to bear weight">Unable to bear weight</option>
                  <option value="Painful partial weight-bearing">Painful partial weight-bearing</option>
                  <option value="Antalgic gait with aid">Antalgic gait with aid</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-medium mb-1">Pain Assessment (NRS {painScore}/10)</label>
              <input
                type="range"
                min={0}
                max={10}
                value={painScore}
                onChange={(e) => setPainScore(Number(e.target.value))}
                className="w-full accent-[#0D9488]"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Examination Findings</label>
              <textarea
                rows={3}
                value={examFindings}
                onChange={(e) => setExamFindings(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Step 3 · Medical History, Medications & Functional Baseline
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1">Previous Orthopedic Surgeries</label>
                <input
                  type="text"
                  value={previousSurgeries}
                  onChange={(e) => setPreviousSurgeries(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Osteoporosis History</label>
                <input
                  type="text"
                  value={osteoporosisHistory}
                  onChange={(e) => setOsteoporosisHistory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Comorbidities (comma separated)</label>
                <input
                  type="text"
                  value={comorbiditiesText}
                  onChange={(e) => setComorbiditiesText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Current Medications (comma separated)</label>
                <input
                  type="text"
                  value={medicationsText}
                  onChange={(e) => setMedicationsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Anticoagulant Last-Dose Status</label>
                <input
                  type="text"
                  value={anticoagulantStatus}
                  onChange={(e) => setAnticoagulantStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Baseline Functional Mobility</label>
                <input
                  type="text"
                  value={baselineMobility}
                  onChange={(e) => setBaselineMobility(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Step 4 · Medical Imaging Selection & Upload Simulation
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-slate-600 dark:text-slate-400">Modality for Upload:</span>
              {(['X-Ray', 'CT', 'MRI'] as ImagingModality[]).map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setSelectedModality(mod)}
                  className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-colors ${
                    selectedModality === mod
                      ? 'bg-[#0D9488] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>

            {/* Drag and Drop Box */}
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUploadSim(e.dataTransfer.files);
              }}
              className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/70 dark:bg-slate-900/40 hover:border-[#0D9488] cursor-pointer transition-colors text-center"
            >
              <UploadCloud className="w-7 h-7 text-[#0D9488] mb-2" />
              <div className="font-medium text-slate-800 dark:text-slate-200">
                Drop X-Ray, CT, or MRI files here or click to simulate upload
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Frontend demonstration only — uploaded filenames map to schematic viewer studies.
              </div>
              <input
                type="file"
                multiple
                className="hidden"
                onChange={(e) => handleFileUploadSim(e.target.files)}
              />
            </label>

            {/* Quick Demonstration Preset Studies */}
            <div className="space-y-2">
              <div className="font-medium text-slate-700 dark:text-slate-300">
                Or Attach Demonstration Schematic Studies:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SAMPLE_IMAGING_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleAddPresetStudy(p)}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#0D9488] text-left bg-white dark:bg-slate-900 cursor-pointer transition-colors"
                  >
                    <div className="font-medium text-slate-900 dark:text-white">{p.label}</div>
                    <div className="text-[11px] text-[#0D9488]">+ Add {p.modality} Study</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Attached Studies Preview List */}
            <div className="space-y-2 pt-2">
              <div className="font-medium text-slate-700 dark:text-slate-300">
                Attached Studies ({uploadedStudies.length})
              </div>
              {uploadedStudies.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileCheck className="w-4 h-4 text-[#0D9488] shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium text-slate-900 dark:text-white truncate">{s.viewName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {s.modality} · {s.sliceCount} slice(s)
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedStudies((prev) => prev.filter((item) => item.id !== s.id))}
                    className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                    aria-label="Remove study"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Step 5 · Clinical Intake Review & Start Simulated AI Assessment
            </h3>

            {missingWarnings.length > 0 && (
              <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 space-y-1">
                <div className="font-semibold">Missing Clinical Information Flagged for AI Follow-Up:</div>
                <ul className="list-disc pl-4 space-y-0.5">
                  {missingWarnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white">
                  <span>Patient & Presentation</span>
                  <button type="button" onClick={() => setStep(1)} className="text-[#2563EB] hover:underline cursor-pointer">
                    Edit
                  </button>
                </div>
                <p><strong>ID:</strong> {patientCode} ({age}y {sex})</p>
                <p><strong>Complaint:</strong> {presentingComplaint}</p>
                <p><strong>Mechanism:</strong> {mechanismOfInjury}</p>
                <p><strong>Weight-Bearing:</strong> {weightBearingStatus} (Pain {painScore}/10)</p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white">
                  <span>History & Imaging ({uploadedStudies.length})</span>
                  <button type="button" onClick={() => setStep(3)} className="text-[#2563EB] hover:underline cursor-pointer">
                    Edit
                  </button>
                </div>
                <p><strong>Comorbidities:</strong> {comorbiditiesText}</p>
                <p><strong>Anticoagulants:</strong> {anticoagulantStatus}</p>
                <p><strong>Mobility:</strong> {baselineMobility}</p>
                <p><strong>Studies:</strong> {uploadedStudies.map((u) => u.modality).join(', ') || 'None'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => (step === 1 ? setActiveModule('cases') : setStep((s) => s - 1))}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{step === 1 ? 'Cancel' : 'Back'}</span>
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#0B1728] hover:bg-[#132642] dark:bg-[#2563EB] text-white text-xs font-medium cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartAssessment}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-medium cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Start Simulated AI Assessment</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

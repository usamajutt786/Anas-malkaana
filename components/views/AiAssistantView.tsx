'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Edit2,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Paperclip,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';
import SchematicImaging from '@/components/SchematicImaging';
import { ImagingModality } from '@/lib/types';

export default function AiAssistantView() {
  const {
    cases,
    activeCase,
    setActiveCaseId,
    chatHistories,
    isTyping,
    sendChatMessage,
    startNewConsultation,
    setActiveModule,
    language,
  } = useApp();

  const [selectedStudyIdx, setSelectedStudyIdx] = useState(0);
  const [modalityTab, setModalityTab] = useState<'ALL' | ImagingModality>('ALL');
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showFindingsOverlay, setShowFindingsOverlay] = useState(true);
  const [compareMode, setCompareMode] = useState(false);
  const [fullscreenImaging, setFullscreenImaging] = useState(false);
  const [expandedContext, setExpandedContext] = useState(true);

  const [inputText, setInputText] = useState('');
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editedMsgText, setEditedMsgText] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  const filteredStudies =
    modalityTab === 'ALL'
      ? activeCase.imagingStudies
      : activeCase.imagingStudies.filter((s) => s.modality === modalityTab);
  const currentStudy = filteredStudies[selectedStudyIdx] || activeCase.imagingStudies[0];
  const secondaryStudy = activeCase.imagingStudies[1] || activeCase.imagingStudies[0];

  const messages = chatHistories[activeCase.id] || [];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendChatMessage(activeCase.id, inputText.trim());
    setInputText('');
  };

  return (
    <div className="space-y-4">
      {/* Top Workspace Selector Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-sm font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'assistant_title')}
          </h2>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <select
            value={activeCase.id}
            onChange={(e) => {
              setActiveCaseId(e.target.value);
              setSelectedStudyIdx(0);
            }}
            className="text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            aria-label="Select patient case"
          >
            {cases
              .filter((c) => !c.isArchived)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.patientCode} · {c.age}y {c.sex[0]} · {c.aiSuggestedGarden}
                </option>
              ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveModule('diagnostic')}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer"
          >
            {t(language, 'nav_diagnostic')}
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('treatment')}
            className="px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white font-medium cursor-pointer"
          >
            {t(language, 'nav_treatment')}
          </button>
        </div>
      </div>

      {/* THREE-PANEL CLINICAL WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* LEFT PANEL: Patient Context (3 cols) */}
        <section className="xl:col-span-3 bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-4 max-h-[760px] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <div className="text-[11px] font-medium text-[#0D9488]">
                {t(language, 'assistant_patient_context')}
              </div>
              <div className="text-base font-bold font-mono text-[#0B1728] dark:text-white">
                {activeCase.patientCode}
              </div>
              <div className="text-xs text-slate-500">
                {activeCase.age}y · {activeCase.sex} · {activeCase.status}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setExpandedContext(!expandedContext)}
              className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
              aria-label="Toggle patient details"
            >
              {expandedContext ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {/* Information Completeness Indicator */}
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {t(language, 'assistant_completeness')}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#0D9488]">
                {activeCase.completeness}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
                style={{ width: `${activeCase.completeness}%` }}
              />
            </div>
          </div>

          {/* Missing Clinical Information Checklist */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {t(language, 'assistant_missing_checklist')}
            </div>
            <div className="space-y-1.5">
              {activeCase.missingInfoChecklist.map((item) => (
                <div
                  key={item.id}
                  className={`p-2 rounded-lg border text-[11.5px] flex items-start gap-2 ${
                    item.resolved
                      ? 'border-emerald-200/70 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20 text-slate-700 dark:text-slate-300'
                      : 'border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {item.resolved ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="font-medium leading-snug">
                      {language === 'de' ? item.labelDe : item.label}
                    </div>
                    {item.value && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.value}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Expandable Clinical History */}
          {expandedContext && (
            <div className="space-y-3 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">Presenting Complaint</div>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">{activeCase.presentingComplaint}</p>
              </div>
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">Mechanism & Exam</div>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                  {activeCase.mechanismOfInjury}. {activeCase.examFindings}
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">Anticoagulants & Mobility</div>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                  <strong>Anticoagulants:</strong> {activeCase.anticoagulantStatus}
                </p>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                  <strong>Mobility:</strong> {activeCase.baselineMobility}
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">Comorbidities</div>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                  {activeCase.comorbidities.join(' · ')}
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  Studies Loaded ({activeCase.imagingStudies.length})
                </div>
                <div className="mt-1 space-y-1">
                  {activeCase.imagingStudies.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setModalityTab('ALL');
                        setSelectedStudyIdx(idx);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-md bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-mono text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      {st.modality} · {st.viewName}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* CENTER PANEL: Imaging Workstation (5 cols) */}
        <section
          className={`${
            fullscreenImaging
              ? 'fixed inset-4 z-50 bg-[#060C16] p-4 rounded-2xl border border-slate-700 flex flex-col gap-3'
              : 'xl:col-span-5 bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-3 max-h-[760px]'
          }`}
        >
          {/* Modality Tabs & Viewer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
              {(['ALL', 'X-Ray', 'CT', 'MRI'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setModalityTab(tab);
                    setSelectedStudyIdx(0);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    modalityTab === tab
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab === 'ALL' ? 'All' : tab}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setShowAnnotations(!showAnnotations)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border cursor-pointer ${
                  showAnnotations
                    ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0D9488]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                {showAnnotations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>Annotations</span>
              </button>
              <button
                type="button"
                onClick={() => setCompareMode(!compareMode)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border cursor-pointer ${
                  compareMode
                    ? 'border-[#2563EB] bg-blue-500/10 text-[#2563EB]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Compare</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreenImaging(!fullscreenImaging)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Toggle fullscreen imaging"
              >
                {fullscreenImaging ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Dark Schematic Radiology Canvas */}
          <div className={`flex-1 min-h-[340px] ${compareMode ? 'grid grid-cols-2 gap-2' : ''}`}>
            {currentStudy ? (
              <SchematicImaging
                schematicType={currentStudy.schematicType}
                patientCode={activeCase.patientCode}
                viewName={language === 'de' ? currentStudy.viewNameDe : currentStudy.viewName}
                modality={currentStudy.modality}
                acquiredAt={currentStudy.acquiredAt}
                showAnnotations={showAnnotations}
                annotations={currentStudy.annotations}
                language={language}
              />
            ) : (
              <div className="w-full h-full rounded-lg bg-slate-950 flex items-center justify-center text-xs text-slate-400">
                No study available for selected modality filter.
              </div>
            )}
            {compareMode && secondaryStudy && (
              <SchematicImaging
                schematicType={secondaryStudy.schematicType}
                patientCode={activeCase.patientCode}
                viewName={language === 'de' ? secondaryStudy.viewNameDe : secondaryStudy.viewName}
                modality={secondaryStudy.modality}
                acquiredAt={secondaryStudy.acquiredAt}
                showAnnotations={showAnnotations}
                annotations={secondaryStudy.annotations}
                language={language}
                compact
              />
            )}
          </div>

          {/* Study Thumbnail Navigation */}
          {filteredStudies.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {filteredStudies.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedStudyIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-mono whitespace-nowrap cursor-pointer border ${
                    idx === selectedStudyIdx
                      ? 'border-[#0D9488] bg-[#0D9488]/10 text-[#0D9488] font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  {s.modality} · {s.viewName.split('(')[0].trim()}
                </button>
              ))}
            </div>
          )}

          {/* Simulated Findings Overlay Card */}
          {currentStudy && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Simulated Imaging Findings Overlay
                </span>
                <button
                  type="button"
                  onClick={() => setShowFindingsOverlay(!showFindingsOverlay)}
                  className="text-[11px] text-[#2563EB] hover:underline cursor-pointer"
                >
                  {showFindingsOverlay ? 'Collapse' : 'Expand'}
                </button>
              </div>
              {showFindingsOverlay && (
                <div className="space-y-1 text-[11.5px] text-slate-600 dark:text-slate-300">
                  <div>
                    <strong>Region:</strong> {currentStudy.simulatedFindings.anatomicalRegion}
                  </div>
                  <div>
                    <strong>Simulated Observation:</strong> {currentStudy.simulatedFindings.suspectedLocation}
                  </div>
                  <div>
                    <strong>Alignment:</strong> {currentStudy.simulatedFindings.displacement}
                  </div>
                  <div className="text-[10.5px] text-amber-700 dark:text-amber-400 pt-0.5">
                    Simulated schematic interpretation for demonstration — verify directly on diagnostic PACS.
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* RIGHT PANEL: AI Clinical Assistant (4 cols) */}
        <section className="xl:col-span-4 bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col max-h-[760px] overflow-hidden">
          {/* Assistant Header */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[#0B1728] dark:text-white">
                {t(language, 'assistant_ai_panel')}
              </div>
              <div className="text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 shrink-0" />
                <span>{t(language, 'simulatedLabel')}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => startNewConsultation(activeCase.id)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{t(language, 'assistant_new_consult')}</span>
            </button>
          </div>

          {/* Conversation Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 ${
                  msg.role === 'surgeon' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[94%] rounded-xl p-3.5 text-xs leading-relaxed ${
                    msg.role === 'surgeon'
                      ? 'bg-[#0B1728] text-white dark:bg-[#2563EB]'
                      : 'bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-1.5 text-[10.5px] opacity-75">
                    <span className="font-semibold">
                      {msg.role === 'assistant'
                        ? 'OrthoIntel Assistant (Simulated)'
                        : 'Surgeon Response'}
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      <span>{msg.timestamp}</span>
                      {msg.role === 'surgeon' && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMsgId(msg.id);
                            setEditedMsgText(msg.content);
                          }}
                          className="hover:underline cursor-pointer"
                          title="Edit response"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {editingMsgId === msg.id ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={editedMsgText}
                        onChange={(e) => setEditedMsgText(e.target.value)}
                        className="w-full p-2 rounded bg-white/10 border border-white/20 text-white text-xs"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingMsgId(null)}
                          className="text-[11px] underline cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sendChatMessage(activeCase.id, editedMsgText);
                            setEditingMsgId(null);
                          }}
                          className="px-2 py-1 rounded bg-[#0D9488] text-white text-[11px] cursor-pointer"
                        >
                          Re-submit
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="whitespace-pre-line">{msg.content}</div>
                  )}

                  {/* Clinical Reasoning Summary */}
                  {msg.reasoningSummary && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-800 dark:text-slate-200">Reasoning Summary: </strong>
                      {msg.reasoningSummary}
                    </div>
                  )}

                  {/* Guideline Reference Cards */}
                  {msg.guidelineRefs && msg.guidelineRefs.length > 0 && (
                    <div className="mt-2.5 space-y-1.5">
                      {msg.guidelineRefs.map((ref) => (
                        <button
                          key={ref.title}
                          type="button"
                          onClick={() => setActiveModule('knowledge')}
                          className="w-full flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-700 hover:border-[#0D9488] text-left cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <BookOpen className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                            <span className="text-[11px] font-medium truncate text-slate-800 dark:text-slate-200">
                              {ref.title}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">{ref.source}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Suggested Next Assessment Steps */}
                  {msg.nextSteps && msg.nextSteps.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px]">
                      <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Suggested Next Steps:
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-400">
                        {msg.nextSteps.map((st) => (
                          <li key={st}>{st}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Suggested Response Buttons */}
                {msg.suggestedResponses && msg.suggestedResponses.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 max-w-[94%]">
                    {msg.suggestedResponses.map((sr) => (
                      <button
                        key={sr.label}
                        type="button"
                        onClick={() =>
                          sendChatMessage(activeCase.id, sr.label, {
                            updatesKey: sr.updatesKey,
                            updatesValue: sr.updatesValue,
                            nextBranchId: sr.nextBranchId,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-[#0D9488]/50 bg-[#0D9488]/5 hover:bg-[#0D9488]/15 text-[#0D9488] dark:text-teal-300 text-[11px] font-medium text-left transition-colors cursor-pointer"
                      >
                        {sr.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="text-xs text-slate-400 italic px-2">
                OrthoIntel Assistant (Simulated) is synthesizing clinical context...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-2"
          >
            {attachMenuOpen && (
              <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
                <div className="text-[11px] font-medium text-slate-500">
                  Select Schematic Study to Attach:
                </div>
                {activeCase.imagingStudies.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      sendChatMessage(activeCase.id, `Please review attached study: ${s.viewName}`, {
                        attachedImagingId: s.id,
                      });
                      setAttachMenuOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    {s.modality} · {s.viewName}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAttachMenuOpen(!attachMenuOpen)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-[#0D9488] cursor-pointer shrink-0"
                title={t(language, 'assistant_attach_imaging')}
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={t(language, 'assistant_input_placeholder')}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-medium flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t(language, 'assistant_send')}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

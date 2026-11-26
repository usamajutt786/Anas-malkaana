'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import {
  AppModule,
  ChatMessage,
  ClinicalReport,
  KnowledgeDocument,
  Language,
  MissingInfoItem,
  NotificationItem,
  PatientCase,
  SurgeonProfile,
  ThemeMode,
} from './types';
import {
  DEFAULT_SURGEON_PROFILE,
  GUIDED_TOUR_STEPS,
  INITIAL_CASES,
  INITIAL_KNOWLEDGE_DOCS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REPORTS,
  buildInitialChatForCase,
} from './demo-data';

const STORAGE_KEY = 'orthointel_workstation_v1';

interface PersistedState {
  isAuthenticated: boolean;
  rememberMe: boolean;
  theme: ThemeMode;
  language: Language;
  activeModule: AppModule;
  activeCaseId: string;
  cases: PatientCase[];
  chatHistories: Record<string, ChatMessage[]>;
  reports: ClinicalReport[];
  knowledgeDocs: KnowledgeDocument[];
  notifications: NotificationItem[];
  surgeonProfile: SurgeonProfile;
}

interface TourState {
  active: boolean;
  stepIndex: number; // 0 to 14 (steps 1..15)
  wizardStepOverride: number | null;
  demoCaseId: string | null;
}

interface AppContextValue {
  hydrated: boolean;
  isAuthenticated: boolean;
  theme: ThemeMode;
  language: Language;
  activeModule: AppModule;
  activeCaseId: string;
  sidebarCollapsed: boolean;
  cases: PatientCase[];
  activeCase: PatientCase;
  chatHistories: Record<string, ChatMessage[]>;
  isTyping: boolean;
  reports: ClinicalReport[];
  knowledgeDocs: KnowledgeDocument[];
  notifications: NotificationItem[];
  surgeonProfile: SurgeonProfile;
  tour: TourState;
  login: (email: string, remember: boolean, startTourAfter?: boolean) => void;
  logout: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  setActiveModule: (mod: AppModule) => void;
  setActiveCaseId: (id: string) => void;
  openCaseWorkspace: (id: string, mod?: AppModule) => void;
  setSidebarCollapsed: (val: boolean) => void;
  createCase: (newCase: PatientCase, openAssistant?: boolean) => void;
  updateCase: (id: string, updater: (prev: PatientCase) => PatientCase) => void;
  duplicateCase: (id: string) => void;
  archiveCase: (id: string) => void;
  sendChatMessage: (
    caseId: string,
    text: string,
    options?: {
      updatesKey?: MissingInfoItem['key'];
      updatesValue?: string;
      nextBranchId?: string;
      attachedImagingId?: string;
    }
  ) => void;
  startNewConsultation: (caseId: string) => void;
  saveReport: (report: ClinicalReport) => void;
  addKnowledgeDoc: (doc: KnowledgeDocument) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSurgeonProfile: (updater: (prev: SurgeonProfile) => SurgeonProfile) => void;
  resetDemoData: () => void;
  startGuidedTour: () => void;
  nextTourStep: () => void;
  prevTourStep: () => void;
  endGuidedTour: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function computeCompleteness(c: PatientCase): number {
  const checklistTotal = c.missingInfoChecklist.length || 1;
  const resolvedCount = c.missingInfoChecklist.filter((m) => m.resolved).length;
  const baseChecklistScore = (resolvedCount / checklistTotal) * 60;
  const imagingScore = c.imagingStudies.length > 0 ? 25 : 0;
  const historyScore = c.mechanismOfInjury && c.examFindings ? 15 : 8;
  return Math.min(100, Math.round(baseChecklistScore + imagingScore + historyScore));
}

function nowStamp(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function buildInitialChatsMap(cases: PatientCase[]): Record<string, ChatMessage[]> {
  const map: Record<string, ChatMessage[]> = {};
  cases.forEach((c) => {
    map[c.id] = buildInitialChatForCase(c);
  });
  return map;
}

const DEFAULT_PERSISTED: PersistedState = {
  isAuthenticated: false,
  rememberMe: true,
  theme: 'light',
  language: 'en',
  activeModule: 'dashboard',
  activeCaseId: 'case-0142',
  cases: INITIAL_CASES,
  chatHistories: buildInitialChatsMap(INITIAL_CASES),
  reports: INITIAL_REPORTS,
  knowledgeDocs: INITIAL_KNOWLEDGE_DOCS,
  notifications: INITIAL_NOTIFICATIONS,
  surgeonProfile: DEFAULT_SURGEON_PROFILE,
};

const emptySubscribe = () => () => {};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_PERSISTED);
  const hydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [tour, setTour] = useState<TourState>({
    active: false,
    stepIndex: 0,
    wizardStepOverride: null,
    demoCaseId: null,
  });

  // Load from localStorage on mount without synchronous setState in effect body
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            cases: parsed.cases && parsed.cases.length > 0 ? parsed.cases : INITIAL_CASES,
            knowledgeDocs:
              parsed.knowledgeDocs && parsed.knowledgeDocs.length > 0
                ? parsed.knowledgeDocs
                : INITIAL_KNOWLEDGE_DOCS,
            surgeonProfile: parsed.surgeonProfile || DEFAULT_SURGEON_PROFILE,
          }));
        }
      } catch {
        // ignore storage errors
      }
    });
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const activeCase =
    state.cases.find((c) => c.id === state.activeCaseId) ||
    state.cases.find((c) => !c.isArchived) ||
    state.cases[0];

  const login = useCallback((email: string, remember: boolean, startTourAfter = false) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      rememberMe: remember,
      activeModule: 'dashboard',
      surgeonProfile: email.trim()
        ? { ...prev.surgeonProfile, email: email.trim() }
        : prev.surgeonProfile,
    }));
    if (startTourAfter) {
      setTour({
        active: true,
        stepIndex: 0,
        wizardStepOverride: null,
        demoCaseId: 'case-0142',
      });
    }
  }, []);

  const logout = useCallback(() => {
    setTour({ active: false, stepIndex: 0, wizardStepOverride: null, demoCaseId: null });
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setActiveModule = useCallback((activeModule: AppModule) => {
    setState((prev) => ({ ...prev, activeModule }));
  }, []);

  const setActiveCaseId = useCallback((activeCaseId: string) => {
    setState((prev) => ({ ...prev, activeCaseId }));
  }, []);

  const openCaseWorkspace = useCallback((id: string, mod: AppModule = 'assistant') => {
    setState((prev) => ({ ...prev, activeCaseId: id, activeModule: mod }));
  }, []);

  const updateCase = useCallback((id: string, updater: (prev: PatientCase) => PatientCase) => {
    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((c) => {
        if (c.id !== id) return c;
        const updated = updater(c);
        const completeness = computeCompleteness(updated);
        return {
          ...updated,
          completeness,
          lastUpdated: `2026-11-26 ${nowStamp()}`,
        };
      }),
    }));
  }, []);

  const createCase = useCallback((newCase: PatientCase, openAssistant = true) => {
    const computed: PatientCase = {
      ...newCase,
      completeness: computeCompleteness(newCase),
    };
    setState((prev) => ({
      ...prev,
      cases: [computed, ...prev.cases],
      activeCaseId: computed.id,
      activeModule: openAssistant ? 'assistant' : 'cases',
      chatHistories: {
        ...prev.chatHistories,
        [computed.id]: buildInitialChatForCase(computed),
      },
    }));
  }, []);

  const duplicateCase = useCallback((id: string) => {
    setState((prev) => {
      const source = prev.cases.find((c) => c.id === id);
      if (!source) return prev;
      const copyId = `case-${Date.now().toString().slice(-4)}`;
      const copyCode = `${source.patientCode}-COPY`;
      const copy: PatientCase = {
        ...source,
        id: copyId,
        patientCode: copyCode,
        status: 'In Assessment',
        diagnosisConfirmedBySurgeon: false,
        lastUpdated: `2026-11-26 ${nowStamp()}`,
        timeline: [
          ...source.timeline,
          {
            id: `tl-${Date.now()}`,
            timestamp: `2026-11-26 ${nowStamp()}`,
            actor: prev.surgeonProfile.name,
            summary: `Duplicated case record from ${source.patientCode}.`,
            type: 'intake',
          },
        ],
      };
      return {
        ...prev,
        cases: [copy, ...prev.cases],
        activeCaseId: copyId,
        chatHistories: {
          ...prev.chatHistories,
          [copyId]: buildInitialChatForCase(copy),
        },
      };
    });
  }, []);

  const archiveCase = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((c) =>
        c.id === id ? { ...c, isArchived: !c.isArchived, status: c.isArchived ? 'Awaiting Review' : 'Archived' } : c
      ),
    }));
  }, []);

  const sendChatMessage = useCallback(
    (
      caseId: string,
      text: string,
      options?: {
        updatesKey?: MissingInfoItem['key'];
        updatesValue?: string;
        nextBranchId?: string;
        attachedImagingId?: string;
      }
    ) => {
      const surgeonMsg: ChatMessage = {
        id: `msg-${Date.now()}-u`,
        role: 'surgeon',
        content: text,
        timestamp: nowStamp(),
        attachedImagingId: options?.attachedImagingId,
      };

      setState((prev) => {
        const existing = prev.chatHistories[caseId] || [];
        let updatedCases = prev.cases;

        // Dynamically update missing info checklist & patient fields
        if (options?.updatesKey || text.toLowerCase().includes('apixaban') || text.toLowerCase().includes('outdoor') || text.toLowerCase().includes('walker')) {
          updatedCases = prev.cases.map((c) => {
            if (c.id !== caseId) return c;
            const keyToUpdate =
              options?.updatesKey ||
              (text.toLowerCase().includes('apixaban') || text.toLowerCase().includes('warfarin')
                ? 'anticoagulants'
                : text.toLowerCase().includes('outdoor') || text.toLowerCase().includes('walker') || text.toLowerCase().includes('stick')
                ? 'baselineMobility'
                : undefined);

            let next = { ...c };
            if (keyToUpdate) {
              next.missingInfoChecklist = c.missingInfoChecklist.map((item) =>
                item.key === keyToUpdate
                  ? { ...item, resolved: true, value: options?.updatesValue || text }
                  : item
              );
              if (keyToUpdate === 'anticoagulants') {
                next.anticoagulantStatus = options?.updatesValue || text;
              }
              if (keyToUpdate === 'baselineMobility') {
                next.baselineMobility = options?.updatesValue || text;
              }
              if (keyToUpdate === 'cognitiveStatus') {
                next.cognitiveStatus = options?.updatesValue || text;
              }
              if (keyToUpdate === 'weightBearing') {
                next.weightBearingStatus = options?.updatesValue || text;
              }
              if (keyToUpdate === 'osteoporosisHistory') {
                next.osteoporosisHistory = options?.updatesValue || text;
              }
            }
            next.completeness = computeCompleteness(next);
            next.timeline = [
              ...next.timeline,
              {
                id: `tl-${Date.now()}`,
                timestamp: `2026-11-26 ${nowStamp()}`,
                actor: prev.surgeonProfile.name,
                summary: `Updated clinical context via AI Consultation: "${text.slice(0, 85)}"`,
                type: 'surgeon',
              },
            ];
            return next;
          });
        }

        return {
          ...prev,
          cases: updatedCases,
          chatHistories: {
            ...prev.chatHistories,
            [caseId]: [...existing, surgeonMsg],
          },
        };
      });

      setIsTyping(true);
      setTimeout(() => {
        setState((prev) => {
          const targetCase = prev.cases.find((c) => c.id === caseId);
          if (!targetCase) return prev;
          const unresolved = targetCase.missingInfoChecklist.filter((m) => !m.resolved);
          const branch = options?.nextBranchId;

          let assistantMsg: ChatMessage;

          if (branch === 'branch-apixaban' || branch === 'branch-warfarin' || branch === 'branch-no-ac') {
            const acSummary =
              branch === 'branch-apixaban'
                ? 'Thank you — Apixaban 5mg BD (last dose 16h ago, eGFR 68) is now logged. Per institutional orthogeriatric guidance, surgical timing should account for DOAC clearance (~24–48h window depending on hemostasis & anesthesia plan).'
                : branch === 'branch-warfarin'
                ? 'Noted — Warfarin with INR 1.9 is now recorded. Preoperative reversal protocol considerations apply before regional or general anesthesia.'
                : 'Confirmed — no oral anticoagulants removes DOAC/VKA delay considerations.';

            if (unresolved.some((u) => u.key === 'baselineMobility')) {
              assistantMsg = {
                id: `msg-${Date.now()}-a`,
                role: 'assistant',
                isSimulated: true,
                timestamp: nowStamp(),
                content: `${acSummary}\n\nNext missing clinical item: What was ${targetCase.patientCode}’s pre-injury outdoor mobility status? NICE CG124 distinguishes independent outdoor ambulators (≤1 walking stick) when weighing Total Hip Arthroplasty against Hemiarthroplasty.`,
                reasoningSummary:
                  'Baseline outdoor mobility directly informs arthroplasty prosthesis selection in displaced intracapsular fractures.',
                suggestedResponses: [
                  {
                    label: 'Walked independently outdoors (>300m, no stick)',
                    updatesKey: 'baselineMobility',
                    updatesValue: 'Independent outdoor ambulator (>300m without aid)',
                    nextBranchId: 'branch-mobility-complete',
                  },
                  {
                    label: 'Indoor ambulator only using wheeled walker',
                    updatesKey: 'baselineMobility',
                    updatesValue: 'Indoor ambulator with wheeled walker',
                    nextBranchId: 'branch-mobility-walker',
                  },
                ],
                guidelineRefs: [
                  { title: 'NICE CG124 §1.6.3 — Total Hip Replacement Criteria', source: 'NICE', docId: 'doc-nice-cg124' },
                ],
                nextSteps: ['Verify baseline mobility', 'Proceed to Garden/Pauwels classification review'],
              };
            } else {
              assistantMsg = {
                id: `msg-${Date.now()}-a`,
                role: 'assistant',
                isSimulated: true,
                timestamp: nowStamp(),
                content: `${acSummary} Clinical intake is now ${targetCase.completeness}% complete. Ready to proceed to simulated imaging review and fracture classification.`,
                reasoningSummary: 'All priority perioperative safety items are captured.',
                nextSteps: ['Open Diagnostic Review', 'Compare Treatment Options'],
              };
            }
          } else if (branch === 'branch-mobility-complete' || branch === 'branch-mobility-walker') {
            const isActiveOutdoor = branch === 'branch-mobility-complete';
            assistantMsg = {
              id: `msg-${Date.now()}-a`,
              role: 'assistant',
              isSimulated: true,
              timestamp: nowStamp(),
              content: isActiveOutdoor
                ? `Pre-injury independent outdoor ambulation is now documented (Completeness: ${targetCase.completeness}%).\n\nSimulated Synthesis for ${targetCase.patientCode}:\n• Imaging Pattern: Subcapital fracture with varus tilt & ~26° posterior angulation (${targetCase.aiSuggestedGarden} / ${targetCase.aiSuggestedPauwels}).\n• Guideline Context: Given age ${targetCase.age}, intact cognition, and independent outdoor baseline, Total Hip Arthroplasty appears as a primary guideline-aligned consideration alongside Cemented Bipolar Hemiarthroplasty.\n• Please verify the classification in Diagnostic Review and confirm your preferred surgical plan.`
                : `Indoor walker mobility is now recorded (Completeness: ${targetCase.completeness}%).\n\nSimulated Synthesis for ${targetCase.patientCode}:\n• Imaging Pattern: ${targetCase.aiSuggestedGarden} displaced femoral neck fracture.\n• Guideline Context: With indoor-limited mobility, Cemented Bipolar Hemiarthroplasty is frequently highlighted for shorter operative time and lower early dislocation risk. Final selection remains at surgeon discretion.`,
              reasoningSummary:
                'Synthesized patient functional baseline, anticoagulation status, and simulated AP/Lateral/CT morphology.',
              guidelineRefs: [
                { title: 'NICE CG124: Arthroplasty Selection', source: 'NICE', docId: 'doc-nice-cg124' },
                { title: 'DGU / AWMF 012-001 Schenkelhalsfraktur', source: 'DGU', docId: 'doc-dgu-awmf' },
              ],
              nextSteps: [
                'Confirm Garden & Pauwels grade in Diagnostic Review',
                'Compare THA vs. Hemiarthroplasty in Treatment Planning',
              ],
            };
          } else if (options?.attachedImagingId) {
            const study = targetCase.imagingStudies.find((s) => s.id === options.attachedImagingId);
            assistantMsg = {
              id: `msg-${Date.now()}-a`,
              role: 'assistant',
              isSimulated: true,
              timestamp: nowStamp(),
              content: `Simulated imaging review of "${study?.viewName || 'Attached Study'}":\n• Region: ${study?.simulatedFindings.anatomicalRegion || 'Proximal femur'}\n• Observed Pattern: ${study?.simulatedFindings.suspectedLocation || 'Cortical disruption noted'}\n• Displacement: ${study?.simulatedFindings.displacement || 'Requires surgeon verification'}\n\nNote: This is a simulated schematic interpretation for demonstration only.`,
              reasoningSummary: 'Extracted structured region-of-interest observations from attached schematic study.',
              nextSteps: ['Inspect overlays in Imaging Workstation', 'Confirm differential diagnoses'],
            };
          } else {
            assistantMsg = {
              id: `msg-${Date.now()}-a`,
              role: 'assistant',
              isSimulated: true,
              timestamp: nowStamp(),
              content:
                unresolved.length > 0
                  ? `Recorded your clinical note ("${text}"). Note that ${unresolved.length} checklist item(s) remain open (${unresolved.map((u) => u.label).join('; ')}). Based on current data (${targetCase.completeness}% complete), simulated classification suggests ${targetCase.aiSuggestedGarden} (${targetCase.aiSuggestedPauwels}). Would you like to resolve remaining items or review treatment options?`
                  : `Clinical update recorded. Chart completeness is now ${targetCase.completeness}%. Simulated assessment aligns with ${targetCase.aiSuggestedGarden} (${targetCase.aiSuggestedPauwels}). You can now confirm your diagnosis in Diagnostic Review and generate a structured report.`,
              reasoningSummary:
                'Updated case context and checked remaining checklist dependencies against NICE/DGU intake criteria.',
              guidelineRefs: [
                { title: 'AO Surgery Reference 31B', source: 'AO Foundation', docId: 'doc-ao-31b' },
              ],
              nextSteps: ['Open Diagnostic Review', 'Open Treatment Planning'],
            };
          }

          return {
            ...prev,
            chatHistories: {
              ...prev.chatHistories,
              [caseId]: [...(prev.chatHistories[caseId] || []), assistantMsg],
            },
          };
        });
        setIsTyping(false);
      }, 650);
    },
    []
  );

  const startNewConsultation = useCallback((caseId: string) => {
    setState((prev) => {
      const target = prev.cases.find((c) => c.id === caseId);
      if (!target) return prev;
      return {
        ...prev,
        chatHistories: {
          ...prev.chatHistories,
          [caseId]: buildInitialChatForCase(target),
        },
      };
    });
  }, []);

  const saveReport = useCallback((report: ClinicalReport) => {
    setState((prev) => {
      const exists = prev.reports.some((r) => r.id === report.id);
      const nextReports = exists
        ? prev.reports.map((r) => (r.id === report.id ? report : r))
        : [report, ...prev.reports];
      return {
        ...prev,
        reports: nextReports,
        cases: prev.cases.map((c) =>
          c.id === report.caseId
            ? {
                ...c,
                status: report.status === 'Finalized' ? 'Confirmed' : c.status,
                timeline: [
                  ...c.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    timestamp: `2026-11-26 ${nowStamp()}`,
                    actor: prev.surgeonProfile.name,
                    summary: `Saved ${report.status.toLowerCase()} clinical case report (${report.id}).`,
                    type: 'report',
                  },
                ],
              }
            : c
        ),
      };
    });
  }, []);

  const addKnowledgeDoc = useCallback((doc: KnowledgeDocument) => {
    setState((prev) => ({
      ...prev,
      knowledgeDocs: [doc, ...prev.knowledgeDocs],
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updateSurgeonProfile = useCallback((updater: (prev: SurgeonProfile) => SurgeonProfile) => {
    setState((prev) => ({
      ...prev,
      surgeonProfile: updater(prev.surgeonProfile),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      ...DEFAULT_PERSISTED,
      isAuthenticated: true,
      theme: state.theme,
      language: state.language,
    });
    setTour({ active: false, stepIndex: 0, wizardStepOverride: null, demoCaseId: null });
  }, [state.theme, state.language]);

  // Orchestrate the 15-step end-to-end guided tour
  const applyTourStepEffects = useCallback((stepIdx: number) => {
    const stepDef = GUIDED_TOUR_STEPS[stepIdx];
    if (!stepDef) return;

    if (stepIdx === 0) {
      setState((prev) => ({ ...prev, activeModule: 'dashboard', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 0, wizardStepOverride: null }));
    } else if (stepIdx === 1) {
      setState((prev) => ({ ...prev, activeModule: 'new-case' }));
      setTour((t) => ({ ...t, stepIndex: 1, wizardStepOverride: 1 }));
    } else if (stepIdx === 2) {
      setState((prev) => ({ ...prev, activeModule: 'new-case' }));
      setTour((t) => ({ ...t, stepIndex: 2, wizardStepOverride: 3 }));
    } else if (stepIdx === 3) {
      setState((prev) => ({ ...prev, activeModule: 'new-case' }));
      setTour((t) => ({ ...t, stepIndex: 3, wizardStepOverride: 4 }));
    } else if (stepIdx === 4) {
      setState((prev) => ({ ...prev, activeModule: 'assistant', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 4, wizardStepOverride: null }));
    } else if (stepIdx === 5) {
      setState((prev) => ({ ...prev, activeModule: 'assistant', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 5 }));
    } else if (stepIdx === 6) {
      // Automatically simulate surgeon answering Apixaban + outdoor mobility if still unresolved
      setState((prev) => {
        const target = prev.cases.find((c) => c.id === 'case-0142');
        if (!target) return prev;
        const updatedCase: PatientCase = {
          ...target,
          anticoagulantStatus: 'Apixaban 5mg BD — last dose 16 hours ago (eGFR 68)',
          baselineMobility: 'Independent outdoor ambulator (>300m without aid)',
          missingInfoChecklist: target.missingInfoChecklist.map((m) => ({
            ...m,
            resolved: true,
            value:
              m.key === 'anticoagulants'
                ? 'Apixaban 5mg BD (16h ago)'
                : m.key === 'baselineMobility'
                ? 'Independent outdoor (>300m)'
                : m.value,
          })),
        };
        updatedCase.completeness = computeCompleteness(updatedCase);
        const existingMsgs = prev.chatHistories['case-0142'] || [];
        const hasDemoReply = existingMsgs.some((m) => m.id === 'tour-reply-1');
        const nextMsgs: ChatMessage[] = hasDemoReply
          ? existingMsgs
          : [
              ...existingMsgs,
              {
                id: 'tour-reply-1',
                role: 'surgeon',
                timestamp: nowStamp(),
                content:
                  'Patient takes Apixaban 5mg BD (last dose 16h ago, eGFR 68) and walked independently outdoors >300m without a stick prior to the fall.',
              },
              {
                id: 'tour-reply-2',
                role: 'assistant',
                isSimulated: true,
                timestamp: nowStamp(),
                content:
                  'Thank you. Anticoagulation timing and pre-injury outdoor mobility are now verified, bringing chart completeness to 100%. Simulated imaging review identifies a displaced left subcapital fracture (Garden III / Pauwels II) with ~26° posterior tilt. Next: inspect imaging findings and confirm classification.',
                reasoningSummary:
                  'Combined functional baseline (independent outdoor, AMT 10/10) with DOAC window and Garden III morphology.',
                guidelineRefs: [
                  { title: 'NICE CG124: Total Hip Replacement Criteria', source: 'NICE', docId: 'doc-nice-cg124' },
                ],
                nextSteps: ['Inspect Imaging Workstation', 'Confirm Garden & Pauwels Classification'],
              },
            ];
        return {
          ...prev,
          activeModule: 'assistant',
          activeCaseId: 'case-0142',
          cases: prev.cases.map((c) => (c.id === 'case-0142' ? updatedCase : c)),
          chatHistories: { ...prev.chatHistories, 'case-0142': nextMsgs },
        };
      });
      setTour((t) => ({ ...t, stepIndex: 6 }));
    } else if (stepIdx === 7) {
      setState((prev) => ({ ...prev, activeModule: 'assistant', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 7 }));
    } else if (stepIdx === 8) {
      setState((prev) => ({ ...prev, activeModule: 'imaging', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 8 }));
    } else if (stepIdx === 9) {
      setState((prev) => ({ ...prev, activeModule: 'diagnostic', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 9 }));
    } else if (stepIdx === 10) {
      setState((prev) => ({ ...prev, activeModule: 'diagnostic', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 10 }));
    } else if (stepIdx === 11) {
      setState((prev) => ({ ...prev, activeModule: 'treatment', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 11 }));
    } else if (stepIdx === 12) {
      // Confirm diagnosis & treatment plan for ORT-2026-0142
      setState((prev) => ({
        ...prev,
        activeModule: 'treatment',
        activeCaseId: 'case-0142',
        cases: prev.cases.map((c) =>
          c.id === 'case-0142'
            ? {
                ...c,
                surgeonConfirmedGarden: 'Garden III',
                surgeonConfirmedPauwels: 'Pauwels II (30°–50°)',
                diagnosisConfirmedBySurgeon: true,
                selectedTreatmentId: 'tx-tha',
                status: 'Confirmed',
                differentials: c.differentials.map((d, i) =>
                  i === 0 ? { ...d, surgeonDecision: 'Accepted' } : { ...d, surgeonDecision: 'Rejected' }
                ),
                treatmentOptions: c.treatmentOptions.map((tx) =>
                  tx.id === 'tx-tha' ? { ...tx, surgeonStatus: 'Selected for Plan' } : tx
                ),
              }
            : c
        ),
      }));
      setTour((t) => ({ ...t, stepIndex: 12 }));
    } else if (stepIdx === 13) {
      setState((prev) => ({ ...prev, activeModule: 'reports', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 13 }));
    } else if (stepIdx === 14) {
      setState((prev) => ({ ...prev, activeModule: 'dashboard', activeCaseId: 'case-0142' }));
      setTour((t) => ({ ...t, stepIndex: 14 }));
    }
  }, []);

  const startGuidedTour = useCallback(() => {
    setTour({
      active: true,
      stepIndex: 0,
      wizardStepOverride: null,
      demoCaseId: 'case-0142',
    });
    applyTourStepEffects(0);
  }, [applyTourStepEffects]);

  const nextTourStep = useCallback(() => {
    setTour((prev) => {
      const next = prev.stepIndex + 1;
      if (next >= GUIDED_TOUR_STEPS.length) {
        return { active: false, stepIndex: 0, wizardStepOverride: null, demoCaseId: null };
      }
      applyTourStepEffects(next);
      return { ...prev, stepIndex: next };
    });
  }, [applyTourStepEffects]);

  const prevTourStep = useCallback(() => {
    setTour((prev) => {
      const prevIdx = Math.max(0, prev.stepIndex - 1);
      applyTourStepEffects(prevIdx);
      return { ...prev, stepIndex: prevIdx };
    });
  }, [applyTourStepEffects]);

  const endGuidedTour = useCallback(() => {
    setTour({ active: false, stepIndex: 0, wizardStepOverride: null, demoCaseId: null });
  }, []);

  return (
    <AppContext.Provider
      value={{
        hydrated,
        isAuthenticated: state.isAuthenticated,
        theme: state.theme,
        language: state.language,
        activeModule: state.activeModule,
        activeCaseId: state.activeCaseId,
        sidebarCollapsed,
        cases: state.cases,
        activeCase,
        chatHistories: state.chatHistories,
        isTyping,
        reports: state.reports,
        knowledgeDocs: state.knowledgeDocs,
        notifications: state.notifications,
        surgeonProfile: state.surgeonProfile,
        tour,
        login,
        logout,
        setTheme,
        toggleTheme,
        setLanguage,
        setActiveModule,
        setActiveCaseId,
        openCaseWorkspace,
        setSidebarCollapsed,
        createCase,
        updateCase,
        duplicateCase,
        archiveCase,
        sendChatMessage,
        startNewConsultation,
        saveReport,
        addKnowledgeDoc,
        markNotificationRead,
        markAllNotificationsRead,
        updateSurgeonProfile,
        resetDemoData,
        startGuidedTour,
        nextTourStep,
        prevTourStep,
        endGuidedTour,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

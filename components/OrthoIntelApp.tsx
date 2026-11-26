'use client';

import React from 'react';
import { AppProvider, useApp } from '@/lib/store';
import LoginScreen from '@/components/LoginScreen';
import AppShell from '@/components/AppShell';
import GuidedTourOverlay from '@/components/GuidedTourOverlay';
import DashboardView from '@/components/views/DashboardView';
import PatientCasesView from '@/components/views/PatientCasesView';
import NewCaseWizardView from '@/components/views/NewCaseWizardView';
import AiAssistantView from '@/components/views/AiAssistantView';
import ImagingWorkstationView from '@/components/views/ImagingWorkstationView';
import DiagnosticReviewView from '@/components/views/DiagnosticReviewView';
import TreatmentPlanningView from '@/components/views/TreatmentPlanningView';
import KnowledgeBaseView from '@/components/views/KnowledgeBaseView';
import ReportsView from '@/components/views/ReportsView';
import AnalyticsView from '@/components/views/AnalyticsView';
import SettingsView from '@/components/views/SettingsView';

function WorkstationRouter() {
  const { hydrated, isAuthenticated, activeModule } = useApp();

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#0B1728] flex items-center justify-center text-slate-300 text-xs font-mono">
        Loading OrthoIntel AI Workstation...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <>
      <AppShell>
        {activeModule === 'dashboard' && <DashboardView />}
        {activeModule === 'cases' && <PatientCasesView />}
        {activeModule === 'new-case' && <NewCaseWizardView />}
        {activeModule === 'assistant' && <AiAssistantView />}
        {activeModule === 'imaging' && <ImagingWorkstationView />}
        {activeModule === 'diagnostic' && <DiagnosticReviewView />}
        {activeModule === 'treatment' && <TreatmentPlanningView />}
        {activeModule === 'knowledge' && <KnowledgeBaseView />}
        {activeModule === 'reports' && <ReportsView />}
        {activeModule === 'analytics' && <AnalyticsView />}
        {activeModule === 'settings' && <SettingsView />}
      </AppShell>
      <GuidedTourOverlay />
    </>
  );
}

export default function OrthoIntelApp() {
  return (
    <AppProvider>
      <WorkstationRouter />
    </AppProvider>
  );
}

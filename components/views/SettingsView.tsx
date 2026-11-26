'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';

export default function SettingsView() {
  const {
    surgeonProfile,
    updateSurgeonProfile,
    language,
    setLanguage,
    theme,
    setTheme,
    resetDemoData,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'privacy'>('profile');
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'settings_title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(language, 'settings_subtitle')}
          </p>
        </div>

        <div className="flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Profile & Preferences
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              activeTab === 'privacy'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Privacy & Clinical Safety
          </button>
        </div>
      </div>

      {activeTab === 'profile' ? (
        <form onSubmit={handleSave} className="space-y-5 text-xs">
          {/* Surgeon & Clinic Details */}
          <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
              Surgeon Profile & Clinic Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1">Surgeon Name</label>
                <input
                  type="text"
                  value={surgeonProfile.name}
                  onChange={(e) => updateSurgeonProfile((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Role / Title</label>
                <input
                  type="text"
                  value={surgeonProfile.title}
                  onChange={(e) => updateSurgeonProfile((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Hospital / Clinic</label>
                <input
                  type="text"
                  value={surgeonProfile.hospital}
                  onChange={(e) => updateSurgeonProfile((p) => ({ ...p, hospital: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Medical Specialty</label>
                <input
                  type="text"
                  value={surgeonProfile.specialty}
                  onChange={(e) => updateSurgeonProfile((p) => ({ ...p, specialty: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Language & Appearance */}
          <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
              Language & Appearance Preferences
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1">Interface Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as 'en' | 'de')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value="en">English (EN)</option>
                  <option value="de">Deutsch (DE)</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Workstation Theme</label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value="light">Clinical Light Mode</option>
                  <option value="dark">Radiology Dark Mode</option>
                </select>
              </div>
            </div>
          </div>

          {/* AI Assistance, Notifications & Privacy Toggles */}
          <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#0B1728] dark:text-white">
              AI Assistance, Notification & Privacy Preferences
            </h3>
            {(
              [
                ['autoHighlightMissingInfo', 'Automatically flag missing clinical intake items (e.g., anticoagulants, mobility)'],
                ['showSimulatedOverlaysByDefault', 'Show simulated schematic annotations by default in Imaging Viewer'],
                ['requireExplicitConfirmationBeforeReport', 'Require explicit surgeon sign-off indicator in exported reports'],
                ['notifyPendingReviews', 'Notify on cases awaiting diagnostic review'],
                ['anonymizeExportsByDefault', 'Use anonymized patient codes on all text/PDF exports'],
              ] as [keyof typeof surgeonProfile.preferences, string][]
            ).map(([key, desc]) => (
              <label key={key} className="flex items-center justify-between gap-4 py-1.5 cursor-pointer">
                <span className="text-slate-700 dark:text-slate-300">{desc}</span>
                <input
                  type="checkbox"
                  checked={surgeonProfile.preferences[key]}
                  onChange={(e) =>
                    updateSurgeonProfile((p) => ({
                      ...p,
                      preferences: { ...p.preferences, [key]: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[#0D9488]"
                />
              </label>
            ))}
          </div>

          {/* Data Management & Save */}
          <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">
                Local Demonstration Data Management
              </div>
              <div className="text-slate-500 mt-0.5">
                All cases, chats, and reports are stored locally in browser localStorage.
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={resetDemoData}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white font-medium cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{savedToast ? 'Preferences Saved' : 'Save Preferences'}</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        /* DEDICATED PRIVACY & SAFETY ARCHITECTURE PAGE */
        <div className="bg-white dark:bg-[#0B1728] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 text-xs leading-relaxed">
          <div className="flex items-start gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <ShieldCheck className="w-6 h-6 text-[#0D9488] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-semibold text-[#0B1728] dark:text-white">
                Research Prototype Safety, Privacy & Regulatory Architecture
              </h3>
              <p className="text-slate-500 mt-0.5">
                This prototype is NOT a certified medical device, NOT clinically validated, and NOT GDPR-certified for real patient care.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <h4 className="font-semibold text-slate-900 dark:text-white">1. Synthetic Demonstration Data Only</h4>
              <p className="text-slate-600 dark:text-slate-300">
                All patient identifiers (e.g., ORT-2026-0142), clinical histories, imaging schematics, and assistant responses are pre-authored synthetic examples stored solely in your local browser session.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-[#0D9488]" />
                <span>2. Human-in-the-Loop Clinical Oversight</span>
              </h4>
              <p className="text-slate-600 dark:text-slate-300">
                OrthoIntel AI separates simulated AI suggestions from clinician-confirmed classifications and treatment plans. The platform never autonomously selects definitive patient treatment.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-semibold text-slate-900 dark:text-white">3. Future Anonymization & Data Minimization</h4>
              <p className="text-slate-600 dark:text-slate-300">
                Prior to any future hospital pilot, DICOM metadata scrubbing (removing patient name, DOB, institution tags) and pseudonymized token mapping must be enforced server-side inside EU-resident infrastructure.
              </p>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-semibold text-slate-900 dark:text-white">4. Intended Clinical Validation & EU MDR / GDPR</h4>
              <p className="text-slate-600 dark:text-slate-300">
                Any clinical deployment in Europe would require formal retrospective and prospective multi-center validation, EU Medical Device Regulation (MDR 2017/745) conformity assessment, DPIA under GDPR Art. 35, and ISO 13485 quality management.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

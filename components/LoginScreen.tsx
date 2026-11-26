'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Activity,
  ArrowRight,
  Compass,
  FileCheck2,
  Globe,
  Lock,
  Mail,
  Moon,
  ShieldAlert,
  Stethoscope,
  Sun,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';

export default function LoginScreen() {
  const { login, language, setLanguage, theme, toggleTheme } = useApp();
  const [email, setEmail] = useState('l.mueller@nordklinik-ortho.example');
  const [password, setPassword] = useState('••••••••••••');
  const [remember, setRemember] = useState(true);
  const [visualError, setVisualError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, remember, false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F7FA] dark:bg-[#070F1C] text-[#172B4D] dark:text-slate-100">
      {/* Left Split — Deep Navy Clinical Showcase */}
      <div className="relative lg:w-[54%] bg-[#0B1728] text-white flex flex-col justify-between p-8 lg:p-12 overflow-hidden">
        {/* Top Brand Row */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0D9488] flex items-center justify-center shadow-sm">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight font-display">
                {t(language, 'brandName')}
              </div>
              <div className="text-xs text-slate-300">{t(language, 'tagline')}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white/10 hover:bg-white/15 text-slate-200 transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language.toUpperCase()}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-md bg-white/10 hover:bg-white/15 text-slate-200 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Center Orthopedic Visual + Headline */}
        <div className="relative z-10 my-8 lg:my-10 space-y-6">
          <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#081220]">
            {!visualError ? (
              <Image
                src="/images/ortho_login_visual.jpg"
                alt="Stylized anatomical femoral neck and hip joint clinical workstation visualization"
                fill
                priority
                referrerPolicy="no-referrer"
                className="object-cover"
                onError={() => setVisualError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0B1728] to-[#0D9488]/30">
                <Activity className="w-16 h-16 text-teal-400/70" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1728] via-[#0B1728]/30 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
              <span>
                {language === 'en'
                  ? 'Proximal Femur & Femoral Neck Decision Workstation'
                  : 'Workstation für proximalen Femur & Schenkelhalsfrakturen'}
              </span>
              <span className="font-mono text-teal-300">Garden I–IV · Pauwels I–III</span>
            </div>
          </div>

          <div className="space-y-2 max-w-xl">
            <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-balance leading-snug">
              {language === 'en'
                ? 'Structured orthopedic decision support, built for surgeon oversight.'
                : 'Strukturierte orthopädische Entscheidungsunterstützung unter ärztlicher Kontrolle.'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {language === 'en'
                ? 'Evaluate femoral neck fractures across schematic radiographs, CT, and MRI, surface missing perioperative context, and review NICE, AO, AAOS, and DGU treatment pathways.'
                : 'Bewerten Sie Schenkelhalsfrakturen anhand schematischer Röntgen-, CT- und MRT-Ansichten und vergleichen Sie Therapieoptionen nach NICE-, AO-, AAOS- und DGU-Leitlinien.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/10 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <Activity className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>
                {language === 'en'
                  ? '3-panel multimodal consultation & dynamic intake checks'
                  : '3-Spalten-Konsultation & dynamische Vollständigkeitsprüfung'}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Compass className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>
                {language === 'en'
                  ? 'Garden & Pauwels classification with manual confirmation'
                  : 'Garden- & Pauwels-Klassifikation mit ärztlicher Freigabe'}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <FileCheck2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>
                {language === 'en'
                  ? 'Audit-ready reports separating simulated AI vs. clinician notes'
                  : 'Strukturierte Berichte mit Trennung von KI-Hinweisen & Befund'}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Disclaimer */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-amber-200/90 border-t border-white/10 pt-4">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {t(language, 'researchNotice')} ·{' '}
            {language === 'en'
              ? 'All patient records, imaging illustrations, and AI outputs are synthetic.'
              : 'Alle Patientenfälle, Bildillustrationen und KI-Ausgaben sind synthetisch.'}
          </span>
        </div>
      </div>

      {/* Right Split — Sign-in Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md space-y-7">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#0D9488] dark:text-teal-400">
              {language === 'en' ? 'Nordklinik Orthopedic Trauma Demo' : 'Nordklinik Unfallchirurgie Demo'}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#0B1728] dark:text-white">
              {t(language, 'login_welcome')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t(language, 'login_subtitle')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t(language, 'login_email')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t(language, 'login_password')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
                />
                <span>{t(language, 'login_remember')}</span>
              </label>
              <span className="text-xs text-slate-400 font-mono">Simulated Auth</span>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#0B1728] hover:bg-[#132642] dark:bg-[#2563EB] dark:hover:bg-blue-600 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{t(language, 'login_signin')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            <span className="px-3 text-xs text-slate-400">
              {language === 'en' ? 'Instant Demonstration Access' : 'Direkter Demo-Zugang'}
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => login(email, true, false)}
              className="py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors cursor-pointer"
            >
              {t(language, 'login_explore')}
            </button>
            <button
              type="button"
              onClick={() => login(email, true, true)}
              className="py-2.5 px-4 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {t(language, 'login_guided')}
            </button>
          </div>

          <div className="p-3.5 rounded-lg border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <strong className="font-semibold">{t(language, 'researchNotice')}:</strong>{' '}
            {language === 'en'
              ? 'No real patient data, external APIs, or clinical diagnostic inference are executed in this frontend prototype.'
              : 'Dieser Frontend-Prototyp verarbeitet keine echten Patientendaten und führt keine klinische Primärdiagnostik durch.'}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Minimize2, Maximize2, X } from 'lucide-react';
import { useApp } from '@/lib/store';
import { GUIDED_TOUR_STEPS } from '@/lib/demo-data';

export default function GuidedTourOverlay() {
  const { tour, nextTourStep, prevTourStep, endGuidedTour, language } = useApp();
  const [minimized, setMinimized] = useState(false);

  if (!tour.active) return null;

  const current = GUIDED_TOUR_STEPS[tour.stepIndex] || GUIDED_TOUR_STEPS[0];
  const progressPct = Math.round(((tour.stepIndex + 1) / GUIDED_TOUR_STEPS.length) * 100);

  if (minimized) {
    return (
      <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1728] text-white border border-slate-700 shadow-lg">
        <Compass className="w-4 h-4 text-teal-400" />
        <span className="text-xs font-medium tabular-nums">
          Guided Demo · Step {current.step}/{GUIDED_TOUR_STEPS.length}
        </span>
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="p-1 rounded hover:bg-white/10 cursor-pointer"
          aria-label="Expand tour"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={endGuidedTour}
          className="p-1 rounded hover:bg-white/10 cursor-pointer"
          aria-label="Close tour"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 w-[370px] max-w-[calc(100vw-2rem)] rounded-xl bg-[#0B1728] text-white border border-slate-700/90 shadow-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#0D9488] flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-teal-300 tabular-nums">
              {language === 'en' ? 'GUIDED CLINICAL DEMO' : 'GEFÜHRTE KLINIK-DEMO'} · {current.step} / {GUIDED_TOUR_STEPS.length}
            </div>
            <h4 className="text-sm font-semibold leading-snug">
              {language === 'de' ? current.titleDe : current.title}
            </h4>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setMinimized(true)}
            className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
            aria-label="Minimize tour"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={endGuidedTour}
            className="p-1 rounded hover:bg-white/10 text-slate-300 cursor-pointer"
            aria-label="Exit guided demo"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-[#0D9488] transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">
        {language === 'de' ? current.descriptionDe : current.description}
      </p>

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={prevTourStep}
          disabled={tour.stepIndex === 0}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white/10 hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>{language === 'de' ? 'Zurück' : 'Previous'}</span>
        </button>

        <button
          type="button"
          onClick={nextTourStep}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium bg-[#0D9488] hover:bg-teal-600 text-white cursor-pointer transition-colors whitespace-nowrap"
        >
          <span>{language === 'de' ? current.actionLabelDe : current.actionLabel}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

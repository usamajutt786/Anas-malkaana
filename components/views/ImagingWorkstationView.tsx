'use client';

import React, { useEffect, useState } from 'react';
import {
  Columns2,
  Eye,
  EyeOff,
  FlipHorizontal,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Ruler,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';
import SchematicImaging, { WindowPreset } from '@/components/SchematicImaging';
import { ImagingAnnotation, ImagingStudy } from '@/lib/types';

export default function ImagingWorkstationView() {
  const { cases, activeCase, setActiveCaseId, language, setActiveModule } = useApp();

  const [studyIdx, setStudyIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [windowPreset, setWindowPreset] = useState<WindowPreset>('default');
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showCaliper, setShowCaliper] = useState(false);
  const [compareSideBySide, setCompareSideBySide] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [sliceIndex, setSliceIndex] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedAnnotation, setSelectedAnnotation] = useState<ImagingAnnotation | null>(null);

  const studies = activeCase.imagingStudies;
  const currentStudy: ImagingStudy | undefined = studies[studyIdx] || studies[0];
  const compareStudy: ImagingStudy | undefined = studies[1] || studies[0];

  // Cine play/pause for multi-slice CT/MRI sequences
  useEffect(() => {
    if (!isPlaying || !currentStudy || currentStudy.sliceCount <= 1) return;
    const id = setInterval(() => {
      setSliceIndex((prev) => (prev >= currentStudy.sliceCount ? 1 : prev + 1));
    }, 350);
    return () => clearInterval(id);
  }, [isPlaying, currentStudy]);

  const handleResetView = () => {
    setZoom(1);
    setRotation(0);
    setFlipped(false);
    setPan({ x: 0, y: 0 });
    setBrightness(100);
    setContrast(100);
    setWindowPreset('default');
    setShowCaliper(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#0B1728] dark:text-white">
            {t(language, 'imaging_title')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(language, 'imaging_subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeCase.id}
            onChange={(e) => {
              setActiveCaseId(e.target.value);
              setStudyIdx(0);
              setSliceIndex(1);
              setIsPlaying(false);
              setSelectedAnnotation(null);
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
          <button
            type="button"
            onClick={() => setActiveModule('diagnostic')}
            className="px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-medium cursor-pointer"
          >
            Open Diagnostic Review
          </button>
        </div>
      </div>

      {/* Main Dark Radiology Workstation Shell */}
      <div
        className={`${
          fullscreen
            ? 'fixed inset-3 z-50 rounded-2xl shadow-2xl'
            : 'rounded-xl'
        } bg-[#060C16] text-slate-200 border border-slate-800 overflow-hidden flex flex-col`}
      >
        {/* Radiology Toolbar */}
        <div className="px-4 py-2.5 bg-[#0B1728] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))}
              className="p-2 rounded-md hover:bg-white/10 text-slate-200 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
              className="p-2 rounded-md hover:bg-white/10 text-slate-200 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="p-2 rounded-md hover:bg-white/10 text-slate-200 cursor-pointer"
              title="Rotate 90°"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setFlipped(!flipped)}
              className={`p-2 rounded-md cursor-pointer ${flipped ? 'bg-[#0D9488] text-white' : 'hover:bg-white/10 text-slate-200'}`}
              title="Flip Horizontal"
            >
              <FlipHorizontal className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPan((p) => ({ x: p.x === 0 ? 18 : p.x === 18 ? -18 : 0, y: 0 }))}
              className="px-2.5 py-1.5 rounded-md hover:bg-white/10 text-xs font-mono text-slate-300 cursor-pointer"
              title="Cycle Pan Offset"
            >
              Pan
            </button>

            <span className="h-5 w-px bg-slate-700 mx-1" />

            {/* Windowing Presets */}
            {(['default', 'bone', 'soft', 'inverted'] as WindowPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setWindowPreset(preset)}
                className={`px-2.5 py-1 rounded text-xs font-medium capitalize cursor-pointer ${
                  windowPreset === preset
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {preset}
              </button>
            ))}

            <span className="h-5 w-px bg-slate-700 mx-1" />

            <button
              type="button"
              onClick={() => setShowAnnotations(!showAnnotations)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer ${
                showAnnotations ? 'bg-[#0D9488] text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {showAnnotations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>Annotations</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCaliper(!showCaliper)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer ${
                showCaliper ? 'bg-[#0D9488] text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Caliper Demo</span>
            </button>

            <button
              type="button"
              onClick={() => setCompareSideBySide(!compareSideBySide)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer ${
                compareSideBySide ? 'bg-[#2563EB] text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Side-by-Side</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetView}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setFullscreen(!fullscreen)}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              aria-label="Fullscreen"
            >
              {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Body: Thumbnail Strip + Diagnostic Canvas + Simulated AI Findings Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-[540px]">
          {/* Study Thumbnails Column */}
          <div className="lg:col-span-2 bg-[#08101E] border-b lg:border-b-0 lg:border-r border-slate-800 p-3 space-y-2.5">
            <div className="text-[11px] font-mono text-slate-400">
              STUDIES ({studies.length})
            </div>
            <div className="flex lg:flex-col gap-2 overflow-x-auto">
              {studies.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStudyIdx(idx);
                    setSliceIndex(1);
                    setIsPlaying(false);
                  }}
                  className={`p-2 rounded-lg border text-left transition-colors cursor-pointer shrink-0 lg:shrink ${
                    studyIdx === idx
                      ? 'border-[#0D9488] bg-[#0D9488]/15 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="text-[11px] font-mono font-semibold">{s.modality}</div>
                  <div className="text-[11px] leading-snug line-clamp-2 mt-0.5">
                    {language === 'de' ? s.viewNameDe : s.viewName}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-1">
                    {s.sliceCount} slice(s)
                  </div>
                </button>
              ))}
            </div>

            {/* Brightness & Contrast Sliders */}
            <div className="pt-3 border-t border-slate-800 space-y-3 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Brightness & Contrast</span>
              </div>
              <div>
                <div className="flex justify-between text-slate-400 font-mono mb-1">
                  <span>Brightness</span>
                  <span>{brightness}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={150}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-[#0D9488]"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 font-mono mb-1">
                  <span>Contrast</span>
                  <span>{contrast}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={160}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-[#0D9488]"
                />
              </div>
            </div>
          </div>

          {/* Diagnostic Canvas */}
          <div className="lg:col-span-7 p-4 flex flex-col gap-3 bg-[#050A12]">
            <div className={`flex-1 min-h-[380px] ${compareSideBySide ? 'grid grid-cols-1 md:grid-cols-2 gap-3' : ''}`}>
              {currentStudy && (
                <SchematicImaging
                  schematicType={currentStudy.schematicType}
                  patientCode={activeCase.patientCode}
                  viewName={language === 'de' ? currentStudy.viewNameDe : currentStudy.viewName}
                  modality={currentStudy.modality}
                  acquiredAt={currentStudy.acquiredAt}
                  sliceIndex={sliceIndex}
                  sliceCount={currentStudy.sliceCount}
                  zoom={zoom}
                  rotation={rotation}
                  flipped={flipped}
                  pan={pan}
                  brightness={brightness}
                  contrast={contrast}
                  windowPreset={windowPreset}
                  showAnnotations={showAnnotations}
                  showCaliper={showCaliper}
                  annotations={currentStudy.annotations}
                  language={language}
                  onSelectAnnotation={setSelectedAnnotation}
                  selectedAnnotationId={selectedAnnotation?.id}
                />
              )}
              {compareSideBySide && compareStudy && (
                <SchematicImaging
                  schematicType={compareStudy.schematicType}
                  patientCode={activeCase.patientCode}
                  viewName={language === 'de' ? compareStudy.viewNameDe : compareStudy.viewName}
                  modality={compareStudy.modality}
                  acquiredAt={compareStudy.acquiredAt}
                  zoom={zoom}
                  brightness={brightness}
                  contrast={contrast}
                  windowPreset={windowPreset}
                  showAnnotations={showAnnotations}
                  annotations={compareStudy.annotations}
                  language={language}
                />
              )}
            </div>

            {/* Slice Navigation & Sequence Play Controls */}
            {currentStudy && (
              <div className="flex items-center justify-between gap-4 px-3 py-2 rounded-lg bg-[#0B1728] border border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentStudy.sliceCount <= 1}
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play Sequence'}</span>
                  </button>
                  <span className="font-mono text-slate-400 tabular-nums">
                    Slice {sliceIndex} / {currentStudy.sliceCount}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={Math.max(1, currentStudy.sliceCount)}
                  value={sliceIndex}
                  disabled={currentStudy.sliceCount <= 1}
                  onChange={(e) => setSliceIndex(Number(e.target.value))}
                  className="flex-1 max-w-xs accent-[#0D9488]"
                />
              </div>
            )}
          </div>

          {/* Simulated AI Findings Panel */}
          <div className="lg:col-span-3 bg-[#0B1728] border-t lg:border-t-0 lg:border-l border-slate-800 p-4 space-y-4 overflow-y-auto">
            <div>
              <div className="text-[11px] font-mono text-amber-300">
                SIMULATED AI IMAGING FINDINGS
              </div>
              <h3 className="text-sm font-semibold text-white mt-0.5">
                {currentStudy?.viewName}
              </h3>
            </div>

            {selectedAnnotation && (
              <div className="p-3 rounded-lg bg-[#0D9488]/15 border border-[#0D9488]/50 text-xs space-y-1">
                <div className="font-semibold text-teal-300">
                  Selected Pin: {language === 'de' ? selectedAnnotation.labelDe : selectedAnnotation.label}
                </div>
                <p className="text-slate-300 text-[11.5px]">{selectedAnnotation.detail}</p>
              </div>
            )}

            {currentStudy && (
              <div className="space-y-3 text-xs">
                <div>
                  <div className="text-slate-400 text-[11px]">Anatomical Region</div>
                  <div className="text-slate-100 font-medium mt-0.5">
                    {currentStudy.simulatedFindings.anatomicalRegion}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Suspected Fracture Location</div>
                  <div className="text-slate-200 mt-0.5 leading-relaxed">
                    {currentStudy.simulatedFindings.suspectedLocation}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Displacement Assessment</div>
                  <div className="text-slate-200 mt-0.5 leading-relaxed">
                    {currentStudy.simulatedFindings.displacement}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Image Quality Indicator</div>
                  <div className="text-teal-300 font-mono text-[11.5px] mt-0.5">
                    {currentStudy.imageQuality}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Areas Requiring Surgeon Review</div>
                  <ul className="list-disc pl-4 text-slate-300 mt-1 space-y-1 text-[11.5px]">
                    {currentStudy.simulatedFindings.reviewAreas.map((area) => (
                      <li key={area}>{area}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-slate-400 text-[11px]">Additional Imaging Considerations</div>
                  <div className="text-slate-300 mt-0.5 text-[11.5px]">
                    {currentStudy.simulatedFindings.additionalConsiderations}
                  </div>
                </div>
              </div>
            )}

            <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-800/50 text-[11px] text-amber-200 leading-relaxed">
              Disclaimer: All imaging panels use schematic illustrations for frontend demonstration. No real DICOM parsing or diagnostic image analysis is performed.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

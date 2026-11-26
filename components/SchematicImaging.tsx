'use client';

import React from 'react';
import { ImagingAnnotation, Language, SchematicStudyType } from '@/lib/types';

export type WindowPreset = 'default' | 'bone' | 'soft' | 'inverted';

interface SchematicImagingProps {
  schematicType: SchematicStudyType;
  patientCode: string;
  viewName: string;
  modality: string;
  acquiredAt: string;
  sliceIndex?: number;
  sliceCount?: number;
  zoom?: number;
  rotation?: number;
  flipped?: boolean;
  pan?: { x: number; y: number };
  brightness?: number; // 50-150
  contrast?: number; // 50-150
  windowPreset?: WindowPreset;
  showAnnotations?: boolean;
  showCaliper?: boolean;
  annotations?: ImagingAnnotation[];
  language?: Language;
  compact?: boolean;
  onSelectAnnotation?: (ann: ImagingAnnotation) => void;
  selectedAnnotationId?: string | null;
}

export default function SchematicImaging({
  schematicType,
  patientCode,
  viewName,
  modality,
  acquiredAt,
  sliceIndex = 1,
  sliceCount = 1,
  zoom = 1,
  rotation = 0,
  flipped = false,
  pan = { x: 0, y: 0 },
  brightness = 100,
  contrast = 100,
  windowPreset = 'default',
  showAnnotations = true,
  showCaliper = false,
  annotations = [],
  language = 'en',
  compact = false,
  onSelectAnnotation,
  selectedAnnotationId,
}: SchematicImagingProps) {
  // Compute CSS filter for windowing presets
  let presetFilter = '';
  if (windowPreset === 'bone') {
    presetFilter = 'contrast(138%) brightness(106%)';
  } else if (windowPreset === 'soft') {
    presetFilter = 'contrast(82%) brightness(112%)';
  } else if (windowPreset === 'inverted') {
    presetFilter = 'invert(92%) contrast(110%)';
  }

  const combinedFilter = `brightness(${brightness}%) contrast(${contrast}%) ${presetFilter}`.trim();
  const sliceShift = sliceCount > 1 ? ((sliceIndex - Math.ceil(sliceCount / 2)) / sliceCount) * 14 : 0;

  const isLateral = schematicType.startsWith('lat-');
  const isCT = schematicType.startsWith('ct-');
  const isMRI = schematicType.startsWith('mri-');

  return (
    <div className="relative w-full h-full bg-[#060C16] text-slate-200 overflow-hidden select-none rounded-lg border border-slate-800">
      {/* Subtle radiology calibration grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Transformed Canvas Layer */}
      <div
        className="w-full h-full flex items-center justify-center transition-transform duration-150 ease-out"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg) scaleX(${flipped ? -1 : 1})`,
          filter: combinedFilter,
        }}
      >
        <svg
          viewBox="0 0 600 420"
          className="w-full h-full max-w-[680px] max-h-[480px]"
          role="img"
          aria-label={`Schematic medical illustration: ${viewName}`}
        >
          <defs>
            <radialGradient id="pelvisGlow" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor={isMRI ? '#1E293B' : '#1E2D40'} stopOpacity="0.85" />
              <stop offset="100%" stopColor="#060C16" stopOpacity="1" />
            </radialGradient>
            <linearGradient id="boneCortical" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isMRI ? '#64748B' : '#CBD5E1'} />
              <stop offset="50%" stopColor={isMRI ? '#475569' : '#94A3B8'} />
              <stop offset="100%" stopColor={isMRI ? '#334155' : '#64748B'} />
            </linearGradient>
            <linearGradient id="boneMarrow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isMRI ? '#1E293B' : '#334155'} />
              <stop offset="100%" stopColor={isMRI ? '#0F172A' : '#1E293B'} />
            </linearGradient>
            <radialGradient id="stirEdema" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#0D9488" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="600" height="420" fill="url(#pelvisGlow)" />

          {/* 1. AP PELVIS / PROXIMAL FEMUR SCHEMATICS */}
          {!isLateral && !isCT && !isMRI && (
            <g>
              {/* Pelvis Ilium Wings & Sacrum */}
              <path
                d="M155,75 C115,95 100,150 125,205 C140,232 182,245 205,230 C215,215 215,175 235,148 C252,125 275,112 300,112 C325,112 348,125 365,148 C385,175 385,215 395,230 C418,245 460,232 475,205 C500,150 485,95 445,75 C405,58 355,88 332,95 C310,102 290,102 268,95 C245,88 195,58 155,75 Z"
                fill="url(#boneMarrow)"
                stroke="url(#boneCortical)"
                strokeWidth="3"
                opacity="0.72"
              />
              {/* Pelvic Inlet & Obturator Rings */}
              <ellipse cx="300" cy="185" rx="68" ry="52" fill="#060C16" stroke="#64748B" strokeWidth="2.5" opacity="0.85" />
              <ellipse cx="242" cy="248" rx="26" ry="20" fill="#060C16" stroke="#64748B" strokeWidth="2" opacity="0.85" />
              <ellipse cx="358" cy="248" rx="26" ry="20" fill="#060C16" stroke="#64748B" strokeWidth="2" opacity="0.85" />

              {/* Patient RIGHT HIP (left side of screen: x ~ 170) */}
              <g>
                {schematicType === 'ap-garden-4' ? (
                  <>
                    {/* Head remains in acetabulum */}
                    <circle cx="195" cy="202" r="27" fill="url(#boneMarrow)" stroke="#CBD5E1" strokeWidth="3" />
                    {/* Shaft migrated superiorly and externally rotated */}
                    <path
                      d="M148,195 L168,215 L145,260 L145,390 L108,390 L108,242 L112,205 Z"
                      fill="url(#boneMarrow)"
                      stroke="#CBD5E1"
                      strokeWidth="3"
                    />
                    {/* Complete displacement fracture line */}
                    <path d="M168,185 L155,222" stroke="#F87171" strokeWidth="2.5" strokeDasharray="4 3" />
                  </>
                ) : schematicType === 'ap-garden-1' ? (
                  <>
                    {/* Valgus impacted right femoral neck */}
                    <circle cx="195" cy="200" r="27" fill="url(#boneMarrow)" stroke="#CBD5E1" strokeWidth="3" />
                    <path
                      d="M174,185 L142,218 L145,390 L108,390 L108,242 L115,204 L165,176 Z"
                      fill="url(#boneMarrow)"
                      stroke="#CBD5E1"
                      strokeWidth="3"
                    />
                    <path d="M164,179 L181,208" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="3 3" />
                  </>
                ) : schematicType === 'ap-intertrochanteric' ? (
                  <>
                    {/* Intact head/neck, oblique trochanteric break */}
                    <circle cx="195" cy="202" r="27" fill="url(#boneMarrow)" stroke="#CBD5E1" strokeWidth="3" />
                    <path
                      d="M172,186 L138,218 L145,390 L108,390 L108,242 L114,200 L168,176 Z"
                      fill="url(#boneMarrow)"
                      stroke="#CBD5E1"
                      strokeWidth="3"
                    />
                    <path d="M111,204 L148,258" stroke="#F87171" strokeWidth="3" strokeDasharray="5 3" />
                    {/* Avulsed lesser trochanter */}
                    <path d="M148,266 L163,275 L152,286 Z" fill="#94A3B8" stroke="#F87171" strokeWidth="1.5" />
                  </>
                ) : (
                  /* Normal Intact Right Hip (contralateral comparison) */
                  <>
                    <circle cx="195" cy="202" r="27" fill="url(#boneMarrow)" stroke="#CBD5E1" strokeWidth="2.8" />
                    <path
                      d="M172,186 L138,218 L145,390 L108,390 L108,242 L114,200 L168,176 Z"
                      fill="url(#boneMarrow)"
                      stroke="#CBD5E1"
                      strokeWidth="2.8"
                    />
                    {/* Normal trabecular lines */}
                    <path d="M196,184 Q164,200 132,250" stroke="#94A3B8" strokeWidth="1" opacity="0.45" fill="none" />
                  </>
                )}
              </g>

              {/* Patient LEFT HIP (right side of screen: x ~ 420) */}
              <g>
                {schematicType === 'ap-garden-3' ? (
                  <>
                    {/* Femoral head tilted in varus */}
                    <circle cx="406" cy="203" r="27" fill="url(#boneMarrow)" stroke="#CBD5E1" strokeWidth="3" />
                    {/* Varus tilted trabeculae */}
                    <path d="M398,186 L422,216" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="2 2" opacity="0.7" />
                    {/* Femoral neck & shaft shifted slightly superiorly */}
                    <path
                      d="M424,182 L478,195 L492,235 L492,390 L454,390 L454,252 L421,218 Z"
                      fill="url(#boneMarrow)"
                      stroke="#CBD5E1"
                      strokeWidth="3"
                    />
                    {/* Disrupted Shenton line */}
                    <path d="M358,255 Q395,244 430,248" stroke="#2DD4BF" strokeWidth="1.8" strokeDasharray="4 4" fill="none" opacity="0.85" />
                    <path d="M430,236 Q448,242 456,262" stroke="#F87171" strokeWidth="1.8" strokeDasharray="4 4" fill="none" opacity="0.85" />
                    {/* Subcapital fracture line */}
                    <path d="M422,180 L417,221" stroke="#F87171" strokeWidth="3" strokeDasharray="4 3" />
                  </>
                ) : schematicType === 'ap-pauwels-3' ? (
                  <>
                    <circle cx="405" cy="202" r="27" fill="url(#boneMarrow)" stroke="#CBD5E1" strokeWidth="3" />
                    <path
                      d="M426,184 L482,198 L492,238 L492,390 L454,390 L454,255 L420,218 Z"
                      fill="url(#boneMarrow)"
                      stroke="#CBD5E1"
                      strokeWidth="3"
                    />
                    {/* Steep ~68 degree vertical shear fracture */}
                    <path d="M434,182 L446,248" stroke="#F87171" strokeWidth="3" strokeDasharray="5 3" />
                    {/* Horizontal reference & angle arc */}
                    <line x1="400" y1="248" x2="476" y2="248" stroke="#FBBF24" strokeWidth="1.3" strokeDasharray="3 3" />
                    <text x="452" y="242" fill="#FBBF24" fontSize="11" fontFamily="monospace">68°</text>
                  </>
                ) : (
                  /* Intact Left Hip (e.g., ap-occult-normal or contralateral) */
                  <>
                    <circle cx="405" cy="202" r="27" fill="url(#boneMarrow)" stroke="#CBD5E1" strokeWidth="2.8" />
                    <path
                      d="M428,186 L462,218 L455,390 L492,390 L492,242 L486,200 L432,176 Z"
                      fill="url(#boneMarrow)"
                      stroke="#CBD5E1"
                      strokeWidth="2.8"
                    />
                    {schematicType === 'ap-occult-normal' && (
                      <circle cx="430" cy="204" r="19" fill="none" stroke="#38BDF8" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.7" />
                    )}
                  </>
                )}
              </g>

              {/* R / L Radiology Markers */}
              <text x="38" y="210" fill="#CBD5E1" fontSize="22" fontWeight="700" fontFamily="monospace">R</text>
              <text x="546" y="210" fill="#CBD5E1" fontSize="22" fontWeight="700" fontFamily="monospace">L</text>
            </g>
          )}

          {/* 2. CROSS-TABLE LATERAL HIP */}
          {isLateral && (
            <g>
              {/* Acetabular Cup Lateral */}
              <path d="M180,150 C205,120 260,122 280,155" fill="none" stroke="#94A3B8" strokeWidth="5" opacity="0.75" />
              {/* Femoral Head */}
              <circle cx="235" cy="182" r="36" fill="url(#boneMarrow)" stroke="#CBD5E1" strokeWidth="3" />
              {/* Femoral Neck & Shaft Angulated Posteriorly */}
              <path
                d={
                  schematicType === 'lat-hip-displaced'
                    ? 'M260,162 L355,205 L520,255 L505,296 L338,242 L252,212 Z'
                    : 'M262,158 L355,190 L520,230 L510,270 L345,228 L256,204 Z'
                }
                fill="url(#boneMarrow)"
                stroke="#CBD5E1"
                strokeWidth="3"
              />
              {/* Fracture line + posterior tilt arc */}
              <path d="M262,156 L250,216" stroke="#F87171" strokeWidth="3" strokeDasharray="4 3" />
              {schematicType === 'lat-hip-displaced' && (
                <>
                  <line x1="235" y1="182" x2="430" y2="182" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="4 4" />
                  <line x1="255" y1="186" x2="425" y2="238" stroke="#FBBF24" strokeWidth="1.4" strokeDasharray="3 3" />
                  <text x="368" y="207" fill="#FBBF24" fontSize="12" fontFamily="monospace">~26° posterior tilt</text>
                </>
              )}
              <text x="48" y="64" fill="#94A3B8" fontSize="12" fontFamily="monospace">ANTERIOR</text>
              <text x="48" y="366" fill="#94A3B8" fontSize="12" fontFamily="monospace">POSTERIOR</text>
            </g>
          )}

          {/* 3. CT CORONAL / AXIAL / SAGITTAL */}
          {isCT && (
            <g transform={`translate(${sliceShift}, ${sliceShift * 0.4})`}>
              {/* Soft tissue & pelvic musculature halo */}
              <ellipse cx="300" cy="215" rx="220" ry="155" fill="#0F172A" stroke="#1E293B" strokeWidth="2" />
              {schematicType === 'ct-axial-neck' ? (
                <>
                  {/* Axial Pelvis & Hip Ring */}
                  <circle cx="240" cy="210" r="34" fill="#1E293B" stroke="#E2E8F0" strokeWidth="3.5" />
                  <path d="M265,190 L385,178 L420,210 L388,242 L265,232 Z" fill="#1E293B" stroke="#E2E8F0" strokeWidth="3.5" />
                  <path d="M275,188 L272,234" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="4 3" />
                  <text x="292" y="166" fill="#38BDF8" fontSize="11" fontFamily="monospace">Posterior tilt ~7°</text>
                </>
              ) : (
                <>
                  {/* Coronal CT Hip Reconstruction */}
                  <path d="M210,70 C245,95 270,130 278,165 C245,195 245,225 278,242" fill="none" stroke="#E2E8F0" strokeWidth="4" />
                  <circle cx="295" cy="195" r="38" fill="#1E293B" stroke="#E2E8F0" strokeWidth="3.5" />
                  <path
                    d="M326,166 L418,178 L442,230 L442,375 L390,375 L390,252 L322,226 Z"
                    fill="#1E293B"
                    stroke="#E2E8F0"
                    strokeWidth="3.5"
                  />
                  {/* Trabecular bone texture */}
                  <path d="M270,188 Q325,186 392,235" stroke="#94A3B8" strokeWidth="1.2" opacity="0.5" fill="none" />
                  {/* Subcapital fracture gap */}
                  <path d="M325,164 L319,228" stroke="#F87171" strokeWidth="3" strokeDasharray="4 3" />
                  <text x="338" y="252" fill="#2DD4BF" fontSize="11" fontFamily="monospace">Intact Calcar</text>
                </>
              )}
            </g>
          )}

          {/* 4. MRI STIR / T1 CORONAL */}
          {isMRI && (
            <g transform={`translate(${sliceShift * 0.7}, 0)`}>
              {/* Coronal Hip Soft-Tissue Envelope */}
              <ellipse cx="300" cy="215" rx="215" ry="155" fill="#0B1320" stroke="#1E293B" strokeWidth="2" />
              {/* Acetabulum + Femoral Head + Neck */}
              <path d="M210,75 C242,102 266,134 274,168" fill="none" stroke="#475569" strokeWidth="4" />
              <circle cx="295" cy="196" r="37" fill="#1E293B" stroke="#64748B" strokeWidth="2.5" />
              <path
                d="M324,168 L415,182 L440,230 L440,375 L388,375 L388,252 L320,224 Z"
                fill="#1E293B"
                stroke="#64748B"
                strokeWidth="2.5"
              />
              {/* STIR Hyperintense Bone Marrow Edema */}
              <ellipse cx="348" cy="202" rx="48" ry="30" fill="url(#stirEdema)" />
              {/* Hypointense occult fracture line */}
              <path d="M332,171 L356,232" stroke="#020617" strokeWidth="3.5" />
              <path d="M332,171 L356,232" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="3 3" />
              <text x="372" y="160" fill="#38BDF8" fontSize="11" fontFamily="monospace">
                {schematicType === 'mri-stir-occult' ? 'STIR Marrow Edema' : 'T1 Hypointense Line'}
              </text>
            </g>
          )}

          {/* Simulated Measurement Caliper Overlay */}
          {showCaliper && (
            <g>
              <line x1="255" y1="168" x2="345" y2="225" stroke="#2DD4BF" strokeWidth="1.8" />
              <circle cx="255" cy="168" r="4" fill="#2DD4BF" />
              <circle cx="345" cy="225" r="4" fill="#2DD4BF" />
              <rect x="268" y="140" width="136" height="22" rx="4" fill="#0B1728" fillOpacity="0.88" stroke="#0D9488" strokeWidth="1" />
              <text x="276" y="155" fill="#2DD4BF" fontSize="10.5" fontFamily="monospace">
                Demo Span: 34.2 mm*
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Anatomical Annotation Pins */}
      {showAnnotations &&
        annotations.map((ann) => {
          const isSelected = selectedAnnotationId === ann.id;
          const colorCls =
            ann.type === 'fracture'
              ? 'bg-red-500/90 border-red-300 text-white'
              : ann.type === 'landmark'
              ? 'bg-teal-500/90 border-teal-200 text-white'
              : 'bg-amber-500/90 border-amber-200 text-slate-950';

          return (
            <button
              key={ann.id}
              type="button"
              onClick={() => onSelectAnnotation?.(ann)}
              style={{ left: `${ann.x}%`, top: `${ann.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border shadow-md transition-transform hover:scale-105 cursor-pointer ${colorCls} ${
                isSelected ? 'ring-2 ring-white scale-105' : ''
              }`}
              title={ann.detail}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              <span className="whitespace-nowrap">{language === 'de' ? ann.labelDe : ann.label}</span>
            </button>
          );
        })}

      {/* Radiology Workstation Corner Overlays (Tabular Mono) */}
      <div className="pointer-events-none absolute top-2.5 left-3 flex flex-col gap-0.5 text-[11px] font-mono text-slate-300/90 leading-tight">
        <span className="font-semibold text-white">{patientCode} · {modality}</span>
        <span>{viewName}</span>
        <span className="text-slate-400">{acquiredAt}</span>
      </div>

      <div className="pointer-events-none absolute top-2.5 right-3 text-right text-[10px] font-mono text-amber-300/90 leading-tight">
        <div>SCHEMATIC ILLUSTRATION</div>
        <div className="text-slate-400">SIMULATED FOR DEMO ONLY</div>
      </div>

      {!compact && (
        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10.5px] font-mono text-slate-400 tabular-nums">
          <span>
            Zoom {(zoom * 100).toFixed(0)}% · W/L Preset: {windowPreset.toUpperCase()}
            {sliceCount > 1 ? ` · Slice ${sliceIndex}/${sliceCount}` : ''}
          </span>
          {showCaliper && <span className="text-teal-300">*Simulated non-diagnostic measurement</span>}
        </div>
      )}
    </div>
  );
}

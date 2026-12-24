import React, { useState } from 'react';
import { FlipHorizontal, Grid2X2, RotateCcw, RotateCw, Square, ZoomIn, ZoomOut } from 'lucide-react';

export type ScanKind = 'femur-xray' | 'chest-xray' | 'ct-head' | 'mri-spine' | 'usg-fast';

interface ScanImageViewerProps {
  kind: ScanKind;
  patientId: string;
  patientName: string;
  studyTitle: string;
  modality: string;
  time: string;
}

export function inferScanKind(title: string, index: number): ScanKind {
  const t = title.toLowerCase();
  if (t.includes('femur') || t.includes('tibia') || t.includes('wrist') || t.includes('limb')) {
    return 'femur-xray';
  }
  if (t.includes('chest') || t.includes('rib')) return 'chest-xray';
  if (t.includes('ct') || t.includes('head') || t.includes('brain')) return 'ct-head';
  if (t.includes('mri') || t.includes('spine')) return 'mri-spine';
  if (t.includes('usg') || t.includes('fast') || t.includes('ultrasound')) return 'usg-fast';
  const fallbacks: ScanKind[] = ['femur-xray', 'chest-xray', 'ct-head', 'mri-spine', 'usg-fast'];
  return fallbacks[index % fallbacks.length];
}

export const ScanSvgGraphic: React.FC<{ kind: ScanKind; viewLabel?: string }> = ({
  kind,
  viewLabel,
}) => {
  return (
    <>
      {kind === 'femur-xray' && (
        <svg viewBox="0 0 260 180" className="h-full w-full">
          <path d="M90 10 Q105 90 95 170 L165 170 Q155 90 170 10 Z" fill="#1e293b" opacity="0.45" />
          <path
            d="M114 14 Q104 22 108 34 L117 38 L119 88 L141 84 L139 32 Q146 20 134 14 Z"
            fill="#cbd5e1"
            opacity="0.88"
          />
          <line x1="115" y1="90" x2="144" y2="82" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 2" />
          <path
            d="M123 93 L145 87 L147 152 Q153 164 140 168 L120 168 Q112 162 121 152 Z"
            fill="#e2e8f0"
            opacity="0.9"
          />
          <text x="152" y="88" fontSize="9" fill="#fda4af" fontFamily="monospace">
            FX
          </text>
          <text x="14" y="22" fontSize="10" fill="#94a3b8" fontFamily="monospace">
            {viewLabel ?? 'R'}
          </text>
        </svg>
      )}

      {kind === 'chest-xray' && (
        <svg viewBox="0 0 260 180" className="h-full w-full">
          <ellipse cx="130" cy="95" rx="74" ry="70" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <path d="M122 36 Q75 45 70 120 Q85 135 122 125 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
          <path d="M138 36 Q185 45 190 120 Q175 135 138 125 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
          <rect x="124" y="24" width="12" height="135" rx="3" fill="#cbd5e1" opacity="0.65" />
          {[48, 66, 84, 102, 120].map((y) => (
            <path
              key={y}
              d={`M 74 ${y} Q 130 ${y - 10} 186 ${y}`}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2.5"
              opacity="0.45"
            />
          ))}
          <ellipse cx="142" cy="108" rx="22" ry="28" fill="#94a3b8" opacity="0.55" />
          <text x="14" y="22" fontSize="10" fill="#94a3b8" fontFamily="monospace">
            {viewLabel ?? 'PA'}
          </text>
        </svg>
      )}

      {kind === 'ct-head' && (
        <svg viewBox="0 0 260 180" className="h-full w-full">
          <ellipse cx="130" cy="90" rx="64" ry="74" fill="#334155" stroke="#f8fafc" strokeWidth="6" />
          <ellipse cx="130" cy="90" rx="56" ry="66" fill="#475569" />
          <line x1="130" y1="26" x2="130" y2="154" stroke="#94a3b8" strokeWidth="1.5" />
          <path d="M126 72 Q115 86 122 104 Q128 95 128 86 Z" fill="#0f172a" />
          <path d="M134 72 Q145 86 138 104 Q132 95 132 86 Z" fill="#0f172a" />
          <path d="M90 64 Q105 70 98 85" fill="none" stroke="#1e293b" strokeWidth="2" />
          <path d="M170 64 Q155 70 162 85" fill="none" stroke="#1e293b" strokeWidth="2" />
          <text x="14" y="22" fontSize="10" fill="#94a3b8" fontFamily="monospace">
            {viewLabel ?? 'AXIAL'}
          </text>
        </svg>
      )}

      {kind === 'mri-spine' && (
        <svg viewBox="0 0 260 180" className="h-full w-full">
          <path d="M136 16 Q128 90 138 164" fill="none" stroke="#cbd5e1" strokeWidth="10" opacity="0.3" />
          <path d="M136 16 Q128 90 138 164" fill="none" stroke="#94a3b8" strokeWidth="3" />
          {[24, 46, 68, 90, 112, 134].map((y, idx) => (
            <rect
              key={y}
              x={104 - (idx % 2) * 1}
              y={y}
              width="24"
              height="16"
              rx="3"
              fill="#cbd5e1"
              opacity="0.82"
            />
          ))}
          <text x="14" y="22" fontSize="10" fill="#94a3b8" fontFamily="monospace">
            {viewLabel ?? 'SAG T2'}
          </text>
        </svg>
      )}

      {kind === 'usg-fast' && (
        <svg viewBox="0 0 260 180" className="h-full w-full">
          <path d="M130 18 L40 158 Q130 176 220 158 Z" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
          <path d="M130 18 L68 145 Q130 158 192 145 Z" fill="#334155" opacity="0.5" />
          <ellipse cx="122" cy="96" rx="28" ry="16" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
          <text x="14" y="22" fontSize="10" fill="#94a3b8" fontFamily="monospace">
            {viewLabel ?? 'FAST'}
          </text>
        </svg>
      )}
    </>
  );
};

export const ScanImageViewer: React.FC<ScanImageViewerProps> = ({
  kind,
  patientId,
  patientName,
  studyTitle,
  modality,
  time,
}) => {
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [flipX, setFlipX] = useState(false);
  const [multiView, setMultiView] = useState(false);

  const views = [
    { label: 'AP / PRIMARY', rot: 0, scale: 1 },
    { label: 'LATERAL 90°', rot: 90, scale: 1 },
    { label: 'OBLIQUE 45°', rot: 45, scale: 1.05 },
    { label: 'ZOOM ROI', rot: 0, scale: 1.45 },
  ];

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950 text-slate-200 shadow-inner">
      {/* Top DICOM + Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/80 px-3 py-1.5 font-mono text-[10px] text-sky-300">
        <span>
          {patientId} • {patientName} • {modality}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRotation((r) => r - 90)}
            className="rounded bg-slate-800 p-1 text-slate-200 hover:bg-sky-600"
            title="Rotate Left 90°"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setRotation((r) => r + 90)}
            className="rounded bg-slate-800 p-1 text-slate-200 hover:bg-sky-600"
            title="Rotate Right 90°"
          >
            <RotateCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setFlipX((f) => !f)}
            className={`rounded p-1 ${flipX ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-sky-600'}`}
            title="Flip Horizontal"
          >
            <FlipHorizontal className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            className="rounded bg-slate-800 p-1 text-slate-200 hover:bg-sky-600"
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
            className="rounded bg-slate-800 p-1 text-slate-200 hover:bg-sky-600"
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMultiView((m) => !m)}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-bold ${
              multiView ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-200 hover:bg-sky-600'
            }`}
            title="Toggle Multi-View (2x2)"
          >
            {multiView ? <Square className="h-3 w-3" /> : <Grid2X2 className="h-3 w-3" />}
            {multiView ? 'Single' : 'Multi-View'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRotation(0);
              setZoom(1);
              setFlipX(false);
            }}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-bold transition ${
              rotation !== 0 || zoom !== 1 || flipX
                ? 'bg-sky-500 text-white hover:bg-sky-600'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Reset to Normal View"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Scan Viewport */}
      {!multiView ? (
        <div className="flex h-56 items-center justify-center overflow-hidden bg-radial from-slate-900 to-black p-2">
          <div
            className="h-full w-full max-w-xs transition-transform duration-200"
            style={{
              transform: `rotate(${rotation}deg) scale(${flipX ? -zoom : zoom}, ${zoom})`,
            }}
          >
            <ScanSvgGraphic kind={kind} />
          </div>
        </div>
      ) : (
        <div className="grid h-56 grid-cols-2 gap-1 bg-slate-900 p-1">
          {views.map((v) => (
            <div
              key={v.label}
              className="relative flex items-center justify-center overflow-hidden rounded bg-black"
            >
              <div
                className="h-full w-full transition-transform duration-200"
                style={{
                  transform: `rotate(${rotation + v.rot}deg) scale(${flipX ? -zoom * v.scale : zoom * v.scale}, ${zoom * v.scale})`,
                }}
              >
                <ScanSvgGraphic kind={kind} viewLabel={v.label} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom Rotation Angle Slider & Info */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-800/80 bg-slate-900/80 px-3 py-1.5 font-mono text-[10px] text-slate-400">
        <span className="truncate">{studyTitle} • {time}</span>
        <div className="flex items-center gap-2">
          <span>{rotation}°</span>
          <input
            type="range"
            min={-180}
            max={180}
            step={5}
            value={rotation}
            onChange={(e) => setRotation(Number(e.target.value))}
            aria-label="Rotate scan angle"
            className="h-1 w-20 cursor-pointer accent-sky-400"
          />
          <span>{Math.round(zoom * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

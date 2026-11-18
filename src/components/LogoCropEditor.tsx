import { useEffect, useRef, useState } from "react";
import { Check, FlipHorizontal2, RotateCcw, RotateCw, X } from "lucide-react";
import {
  drawCroppedLogoToCanvas,
  exportCroppedLogo,
  loadImageElement,
  type LogoCropOptions,
} from "../lib/logoUtils";

type RatioPreset = "original" | "1:1" | "16:9" | "3:1";

const RATIO_OPTIONS: { id: RatioPreset; label: string; ratio?: number }[] = [
  { id: "original", label: "Original" },
  { id: "1:1", label: "Carré (1:1)", ratio: 1 },
  { id: "16:9", label: "Paysage (16:9)", ratio: 16 / 9 },
  { id: "3:1", label: "Bannière (3:1)", ratio: 3 },
];

interface LogoCropEditorProps {
  sourceUrl: string;
  borderRadiusPx: number;
  onApply: (croppedDataUrl: string) => void;
  onCancel: () => void;
}

export function LogoCropEditor({
  sourceUrl,
  borderRadiusPx,
  onApply,
  onCancel,
}: LogoCropEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState("");
  const [ratioPreset, setRatioPreset] = useState<RatioPreset>("original");
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadError("");
    loadImageElement(sourceUrl)
      .then((img) => {
        if (active) setImgEl(img);
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : "Impossible d'ouvrir ce logo pour le recadrage."
          );
        }
      });
    return () => {
      active = false;
    };
  }, [sourceUrl]);

  const naturalAspect = imgEl
    ? ((Math.abs(rotation) % 180 !== 0
        ? imgEl.naturalHeight / Math.max(1, imgEl.naturalWidth)
        : imgEl.naturalWidth / Math.max(1, imgEl.naturalHeight)) || 1)
    : 1;

  const activeAspect =
    ratioPreset === "original"
      ? Math.max(0.45, Math.min(3.2, naturalAspect))
      : RATIO_OPTIONS.find((r) => r.id === ratioPreset)?.ratio ?? 1;

  const boxW = 264;
  const boxH = Math.max(82, Math.min(264, Math.round(boxW / activeAspect)));

  const cropOpts: LogoCropOptions = {
    aspect: activeAspect,
    zoom,
    panX,
    panY,
    rotation,
    flipX,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(boxW * dpr);
    canvas.height = Math.round(boxH * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCroppedLogoToCanvas(canvas, imgEl, boxW, boxH, cropOpts);
  }, [imgEl, boxW, boxH, zoom, panX, panY, rotation, flipX, activeAspect]);

  const handleReset = () => {
    setRatioPreset("original");
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setRotation(0);
    setFlipX(false);
  };

  const handleConfirm = () => {
    if (!imgEl) return;
    try {
      const nextUrl = exportCroppedLogo(imgEl, cropOpts);
      onApply(nextUrl);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Erreur lors de l'export du logo.");
    }
  };

  const previewRadius = borderRadiusPx >= 999 ? "9999px" : `${borderRadiusPx}px`;

  return (
    <div className="rounded-2xl border border-[#3B5BFF]/25 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#0E0E10]">Recadrer & ajuster le logo</p>
          <p className="text-[11px] text-[#6B6B72]">
            Glisse l’image pour la centrer, zoome ou pivote avant d’appliquer.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Fermer l'éditeur de recadrage"
          className="p-1.5 rounded-full bg-[#F6F5F2] text-[#6B6B72] hover:text-[#0E0E10] cursor-pointer"
        >
          <X size={15} />
        </button>
      </div>

      {loadError && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {loadError}
        </p>
      )}

      {/* Format de recadrage */}
      <div>
        <span className="block text-[11px] font-medium text-[#6B6B72] mb-1.5">
          Format de recadrage
        </span>
        <div className="flex flex-wrap gap-1.5">
          {RATIO_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRatioPreset(opt.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                ratioPreset === opt.id
                  ? "border-[#3B5BFF] bg-[#3B5BFF]/10 text-[#3B5BFF]"
                  : "border-black/10 bg-[#F6F5F2] text-[#6B6B72] hover:text-[#0E0E10]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Zone interactive de recadrage */}
      <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F6F5F2] border border-black/8 p-4">
        <div
          className="relative overflow-hidden border border-[#3B5BFF]/50 shadow-sm cursor-grab active:cursor-grabbing select-none touch-none"
          style={{
            width: `${boxW}px`,
            height: `${boxH}px`,
            borderRadius: previewRadius,
            backgroundImage:
              "linear-gradient(45deg, #e7e5e0 25%, transparent 25%), linear-gradient(-45deg, #e7e5e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e7e5e0 75%), linear-gradient(-45deg, transparent 75%, #e7e5e0 75%)",
            backgroundSize: "16px 16px",
            backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
            backgroundColor: "#ffffff",
          }}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            dragStartRef.current = {
              clientX: e.clientX,
              clientY: e.clientY,
              panX,
              panY,
            };
          }}
          onPointerMove={(e) => {
            const start = dragStartRef.current;
            if (!start) return;
            const dx = (e.clientX - start.clientX) / (boxW * 0.5);
            const dy = (e.clientY - start.clientY) / (boxH * 0.5);
            setPanX(Math.max(-1.5, Math.min(1.5, start.panX + dx)));
            setPanY(Math.max(-1.5, Math.min(1.5, start.panY + dy)));
          }}
          onPointerUp={() => {
            dragStartRef.current = null;
          }}
          onPointerCancel={() => {
            dragStartRef.current = null;
          }}
        >
          <canvas
            ref={canvasRef}
            style={{ width: `${boxW}px`, height: `${boxH}px` }}
            className="block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border border-white/60 grid grid-cols-3 grid-rows-3"
          >
            {Array.from({ length: 9 }).map((_, idx) => (
              <span key={idx} className="border border-black/5" />
            ))}
          </div>
        </div>
      </div>

      {/* Contrôles Zoom / Rotation / Miroir */}
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="logo-crop-zoom" className="text-xs font-medium text-[#0E0E10]">
              Zoom
            </label>
            <span className="tabular-nums text-xs font-semibold text-[#3B5BFF]">
              {Math.round(zoom * 100)} %
            </span>
          </div>
          <input
            id="logo-crop-zoom"
            type="range"
            min={0.6}
            max={3.5}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-[#3B5BFF] cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="logo-crop-panx" className="block text-[11px] font-medium text-[#6B6B72] mb-1">
              Position horizontale
            </label>
            <input
              id="logo-crop-panx"
              type="range"
              min={-1.2}
              max={1.2}
              step={0.02}
              value={panX}
              onChange={(e) => setPanX(Number(e.target.value))}
              className="w-full accent-[#3B5BFF] cursor-pointer"
            />
          </div>
          <div>
            <label htmlFor="logo-crop-pany" className="block text-[11px] font-medium text-[#6B6B72] mb-1">
              Position verticale
            </label>
            <input
              id="logo-crop-pany"
              type="range"
              min={-1.2}
              max={1.2}
              step={0.02}
              value={panY}
              onChange={(e) => setPanY(Number(e.target.value))}
              className="w-full accent-[#3B5BFF] cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] hover:bg-black/8 px-3 py-1.5 text-xs font-medium text-[#0E0E10] cursor-pointer"
          >
            <RotateCw size={13} />
            <span>Pivoter 90°</span>
          </button>
          <button
            type="button"
            onClick={() => setFlipX((f) => !f)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer ${
              flipX
                ? "bg-[#3B5BFF]/10 text-[#3B5BFF]"
                : "bg-[#F6F5F2] hover:bg-black/8 text-[#0E0E10]"
            }`}
          >
            <FlipHorizontal2 size={13} />
            <span>Miroir</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] hover:bg-black/8 px-3 py-1.5 text-xs font-medium text-[#6B6B72] cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Réinitialiser</span>
          </button>
        </div>
      </div>

      {/* Boutons d'action */}
      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-black/6">
        <button
          type="button"
          onClick={onCancel}
          className="btn-touch rounded-full px-4 py-2 text-xs font-medium text-[#6B6B72] hover:text-[#0E0E10] cursor-pointer"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!imgEl}
          className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 transition-colors cursor-pointer"
        >
          <Check size={14} />
          <span>Appliquer le recadrage</span>
        </button>
      </div>
    </div>
  );
}

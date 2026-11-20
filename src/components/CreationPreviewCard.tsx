import type { PortfolioItem } from "../data/siteContent";
import { isSafeHexColor, isSafeImageSrc } from "../lib/logoUtils";

interface CreationPreviewCardProps {
  item: PortfolioItem;
  className?: string;
}

const DEFAULT_BLOCKS = ["Accueil", "Catalogue", "Paiement"];

export function CreationPreviewCard({ item, className = "" }: CreationPreviewCardProps) {
  const bgTone = isSafeHexColor(item.tone, "#E9E1D6");
  const hasSafeImage = isSafeImageSrc(item.imageUrl);
  const headline = item.previewHeadline?.trim() || item.title.trim() || "Aperçu du site";
  const sectorBadge = item.sector.trim() || "Activité";
  const blocks =
    item.previewBlocks && item.previewBlocks.length > 0
      ? item.previewBlocks.slice(0, 3)
      : DEFAULT_BLOCKS;

  while (blocks.length < 3) {
    blocks.push(DEFAULT_BLOCKS[blocks.length] ?? "Section");
  }

  return (
    <div className={`rounded-2xl border border-black/8 overflow-hidden bg-[#F6F5F2] ${className}`}>
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#F6F5F2] border-b border-black/8">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-black/15" />
          <span className="w-2 h-2 rounded-full bg-black/15" />
          <span className="w-2 h-2 rounded-full bg-black/15" />
        </div>
        <span className="text-[11px] font-medium text-[#6B6B72] truncate max-w-[200px]">
          {item.title.trim() || "Nouveau site"}
        </span>
        <span className="w-6" aria-hidden="true" />
      </div>

      {hasSafeImage ? (
        <div className="aspect-[16/10] w-full bg-white overflow-hidden">
          <img
            src={item.imageUrl}
            alt={`Aperçu du site ${item.title || "client"}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>
      ) : (
        <div
          className="aspect-[16/10] w-full p-4 sm:p-5 flex flex-col justify-between"
          style={{ background: bgTone }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-white/90 text-[11px] font-semibold text-[#0E0E10] truncate max-w-[60%]">
              {sectorBadge}
            </span>
            <span className="inline-block px-2.5 py-1 rounded-full bg-[#0E0E10] text-[10px] font-medium text-white shrink-0">
              En ligne
            </span>
          </div>

          <div className="my-auto py-2">
            <p className="text-sm sm:text-base font-semibold tracking-[-0.02em] text-[#0E0E10] line-clamp-1">
              {headline}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {blocks.map((label, idx) => (
              <div
                key={`${idx}-${label}`}
                className="rounded-xl bg-white/90 p-2.5 space-y-1.5 shadow-[0_2px_8px_rgba(14,14,16,0.04)]"
              >
                <div
                  className={`h-7 rounded-lg ${
                    idx === 1 ? "bg-[#3B5BFF]/15" : "bg-[#0E0E10]/8"
                  }`}
                />
                <p className="text-[11px] font-medium text-[#0E0E10] truncate">
                  {label.trim() || DEFAULT_BLOCKS[idx]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

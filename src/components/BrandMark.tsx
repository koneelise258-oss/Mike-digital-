import type { SiteConfigData } from "../data/siteContent";
import { isSafeHexColor, isSafeImageSrc } from "../lib/logoUtils";

interface BrandMarkProps {
  config: SiteConfigData;
  textClassName?: string;
}

export function BrandMark({ config, textClassName = "" }: BrandMarkProps) {
  const hasLogo = isSafeImageSrc(config.logoDataUrl);
  const showText = !hasLogo || config.logoMode === "logo_with_text";
  const style = config.content.logoStyle ?? { radius: 0, padding: 0, bg: "" };
  const radius = Math.max(0, style.radius || 0);
  const borderRadius = radius >= 999 ? "9999px" : `${radius}px`;
  const padding = Math.min(12, Math.max(0, style.padding || 0));
  const bg = style.bg?.trim() ? isSafeHexColor(style.bg, "") : "";
  const hasFrame = Boolean(bg) || padding > 0;
  const imgHeight = hasFrame ? Math.max(14, config.logoHeight - padding * 2) : config.logoHeight;

  return (
    <span className="inline-flex items-center gap-2.5 min-w-0">
      {hasLogo ? (
        hasFrame ? (
          <span
            style={{
              height: `${config.logoHeight}px`,
              padding: `${padding}px`,
              backgroundColor: bg || undefined,
              borderRadius,
            }}
            className="inline-flex items-center justify-center overflow-hidden shrink-0 border border-black/8"
          >
            <img
              src={config.logoDataUrl}
              alt={config.brand}
              style={{
                height: `${imgHeight}px`,
                borderRadius:
                  radius >= 999 ? "9999px" : `${Math.max(0, radius - Math.round(padding / 2))}px`,
              }}
              className="w-auto max-w-[150px] object-contain shrink-0"
            />
          </span>
        ) : (
          <img
            src={config.logoDataUrl}
            alt={config.brand}
            style={{ height: `${config.logoHeight}px`, borderRadius }}
            className="w-auto max-w-[150px] object-contain shrink-0"
          />
        )
      ) : (
        <span
          aria-hidden="true"
          className="inline-block w-2.5 h-2.5 rounded-full bg-[#3B5BFF] shrink-0"
        />
      )}

      {showText && (
        <span className={`font-semibold tracking-[-0.02em] truncate ${textClassName}`}>
          {config.brand}
        </span>
      )}
    </span>
  );
}

import { useSiteConfig } from "../context/SiteConfigContext";

export function SectorMarquee() {
  const { marquee } = useSiteConfig().content;

  return (
    <section
      aria-label={marquee.label}
      className="py-8 sm:py-10 border-y border-black/6 bg-white/75"
    >
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 mb-4">
        <p className="text-xs font-medium text-[#6B6B72] text-center sm:text-left">
          {marquee.label}
        </p>
      </div>

      <div className="overflow-hidden">
        <div className="marquee-slow-track items-center gap-10">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-10 pr-10">
              {marquee.sectors.map((sector, i) => (
                <span
                  key={`${dup}-${i}`}
                  className="flex items-center gap-10 text-base sm:text-lg font-medium tracking-[-0.02em] text-[#0E0E10] whitespace-nowrap"
                >
                  <span>{sector}</span>
                  <span aria-hidden="true" className="text-[#3B5BFF]">
                    ·
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

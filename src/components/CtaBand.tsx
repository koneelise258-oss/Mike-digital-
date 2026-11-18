import { ArrowRight } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

export function CtaBand({ onStart }: { onStart: () => void }) {
  const { finalCta } = useSiteConfig().content;

  return (
    <section id="contact" className="py-20 sm:py-28 bg-[#F6F5F2]">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6">
        <div className="rounded-[28px] bg-[#0E0E10] text-white p-7 sm:p-12 sm:flex sm:items-center sm:justify-between gap-10">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#8FA2FF] mb-3">{finalCta.eyebrow}</p>
            <h2 className="text-[clamp(1.85rem,3.8vw,2.9rem)] font-semibold leading-[1.08] mb-3">
              {finalCta.title}
            </h2>
            <p className="text-base text-white/70 leading-relaxed">{finalCta.subtitle}</p>
          </div>
          <div className="mt-8 sm:mt-0 shrink-0 flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={onStart}
              className="btn-touch inline-flex items-center justify-center gap-2.5 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-[15px] font-semibold px-7 py-3.5 transition-colors cursor-pointer active:scale-[0.98]"
            >
              <span>{finalCta.submit}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className="text-xs text-white/55">{finalCta.directNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { Plus } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { Reveal } from "./Reveal";

export function FaqAccordion() {
  const { faq } = useSiteConfig().content;
  const [openId, setOpenId] = useState<string | null>(faq.items[0]?.id ?? null);

  return (
    <section id="faq" className="py-20 sm:py-28 bg-[#F6F5F2]">
      <div className="max-w-[860px] mx-auto px-4 sm:px-6">
        <Reveal className="mb-12">
          <p className="text-sm font-medium text-[#3B5BFF] mb-3">{faq.eyebrow}</p>
          <h2 className="text-[clamp(1.85rem,3.8vw,3rem)] font-semibold leading-[1.08] text-[#0E0E10]">
            {faq.title}
          </h2>
        </Reveal>

        <div className="flex flex-col gap-3.5">
          {faq.items.map((item) => {
            const isOpen = openId === item.id;
            const btnId = `faq-btn-${item.id}`;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div key={item.id} className="card-solid px-5 py-4 sm:px-7 sm:py-5">
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId((cur) => (cur === item.id ? null : item.id))}
                  className="btn-touch w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-base sm:text-lg font-semibold text-[#0E0E10]">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`shrink-0 w-9 h-9 rounded-full bg-[#F6F5F2] text-[#0E0E10] flex items-center justify-center transition-transform duration-200 ${
                      isOpen ? "rotate-45 bg-[#3B5BFF] text-white" : "rotate-0"
                    }`}
                  >
                    <Plus size={18} />
                  </span>
                </button>

                {isOpen && (
                  <div id={panelId} role="region" aria-labelledby={btnId} className="pt-3 pr-8">
                    <p className="text-[15px] leading-relaxed text-[#6B6B72]">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

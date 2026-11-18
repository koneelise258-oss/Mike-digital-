import { Check, X } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { Reveal } from "./Reveal";

export function ProblemSolution() {
  const { problemSolution } = useSiteConfig().content;
  const { comparison } = problemSolution;

  return (
    <section id="probleme" className="py-20 sm:py-28 bg-[#F6F5F2]">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <Reveal className="max-w-2xl mb-12 sm:mb-14">
          <p className="text-sm font-medium text-[#3B5BFF] mb-3">
            {problemSolution.eyebrow}
          </p>
          <h2 className="text-[clamp(1.85rem,3.8vw,3rem)] font-semibold leading-[1.08] text-[#0E0E10] mb-4">
            {problemSolution.title}
          </h2>
          <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed">
            {problemSolution.subtitle}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <article className="card-solid p-7 sm:p-9">
            <p className="text-xs font-medium text-[#6B6B72] mb-2">Avant</p>
            <h3 className="text-xl sm:text-2xl font-semibold text-[#0E0E10] mb-6">
              {comparison.beforeTitle}
            </h3>
            <ul className="space-y-4">
              {comparison.beforeItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[15px] text-[#6B6B72]">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-black/5 text-[#6B6B72] flex items-center justify-center"
                  >
                    <X size={13} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="card-solid p-7 sm:p-9">
            <p className="text-xs font-medium text-[#3B5BFF] mb-2">Après</p>
            <h3 className="text-xl sm:text-2xl font-semibold text-[#0E0E10] mb-6">
              {comparison.afterTitle}
            </h3>
            <ul className="space-y-4">
              {comparison.afterItems.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[15px] text-[#0E0E10]">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-[#3B5BFF]/12 text-[#3B5BFF] flex items-center justify-center"
                  >
                    <Check size={13} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

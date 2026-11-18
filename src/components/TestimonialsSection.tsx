import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { Reveal } from "./Reveal";

export function TestimonialsSection() {
  const { testimonials } = useSiteConfig().content;

  if (!testimonials.items.length) return null;

  return (
    <section id="avis" className="py-20 sm:py-28 bg-[#F6F5F2]">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
          <Reveal className="max-w-2xl">
            <p className="text-sm font-medium text-[#3B5BFF] mb-3">{testimonials.eyebrow}</p>
            <h2 className="text-[clamp(1.85rem,3.8vw,3rem)] font-semibold leading-[1.08] text-[#0E0E10] mb-4">
              {testimonials.title}
            </h2>
            <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed">
              {testimonials.subtitle}
            </p>
          </Reveal>

          <Link
            to="/nos-creations"
            className="btn-touch shrink-0 inline-flex items-center gap-2 rounded-full bg-white border border-black/10 hover:border-black/25 text-[#0E0E10] text-sm font-semibold px-5 py-2.5 transition-colors self-start md:self-auto"
          >
            <span>Voir nos créations</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {testimonials.items.slice(0, 3).map((item, idx) => {
            const stars = Math.min(5, Math.max(1, Math.round(item.rating || 5)));
            return (
              <Reveal key={item.id} delay={idx * 90} className="flex">
                <article className="card-solid lift w-full p-6 sm:p-7 flex flex-col justify-between gap-6">
                  <div>
                    <div
                      className="flex items-center gap-1 mb-4"
                      aria-label={`Note : ${stars} sur 5`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={15}
                          className={
                            i < stars
                              ? "fill-[#3B5BFF] text-[#3B5BFF]"
                              : "text-black/15"
                          }
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <blockquote className="text-[15px] leading-relaxed text-[#0E0E10]">
                      « {item.quote} »
                    </blockquote>
                  </div>

                  <div className="pt-4 border-t border-black/6 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0E0E10] truncate">
                        {item.author}
                      </p>
                      <p className="text-xs text-[#6B6B72] truncate">{item.role}</p>
                    </div>
                    {item.project && (
                      <span className="shrink-0 text-[11px] font-medium text-[#3B5BFF] bg-[#3B5BFF]/8 px-2.5 py-1 rounded-full">
                        {item.project}
                      </span>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

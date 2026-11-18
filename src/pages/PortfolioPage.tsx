import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink, Sparkles, Star } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { CreationPreviewCard } from "../components/CreationPreviewCard";
import { Reveal } from "../components/Reveal";

type CategoryFilter = "all" | "ecommerce" | "vitrine" | "sur-mesure";

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: "Tous les sites",
  ecommerce: "Boutiques en ligne",
  vitrine: "Sites vitrines",
  "sur-mesure": "Sur-mesure",
};

const CATEGORY_BADGE: Record<"ecommerce" | "vitrine" | "sur-mesure", string> = {
  ecommerce: "Boutique en ligne",
  vitrine: "Site vitrine",
  "sur-mesure": "Sur-mesure",
};

function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return trimmed.startsWith("https://") || trimmed.startsWith("http://");
}

export default function PortfolioPage() {
  const { portfolio, testimonials } = useSiteConfig().content;
  const [filter, setFilter] = useState<CategoryFilter>("all");

  const filteredItems = useMemo(() => {
    if (filter === "all") return portfolio.items;
    return portfolio.items.filter((item) => item.category === filter);
  }, [portfolio.items, filter]);

  return (
    <div className="pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6 bg-[#F6F5F2]">
      <div className="max-w-[1140px] mx-auto">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-medium text-[#3B5BFF] mb-3">{portfolio.eyebrow}</p>
          <h1 className="text-[clamp(2rem,4.5vw,3.3rem)] font-semibold leading-[1.05] text-[#0E0E10] mb-4">
            {portfolio.title}
          </h1>
          <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed">
            {portfolio.subtitle}
          </p>
        </div>

        {portfolio.items.length > 0 && (
          <div
            role="tablist"
            aria-label="Filtrer nos créations"
            className="flex flex-wrap gap-2.5 mb-10"
          >
            {(["all", "ecommerce", "vitrine", "sur-mesure"] as const).map((key) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(key)}
                  className={`btn-touch rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0E0E10] text-white"
                      : "bg-white border border-black/10 text-[#6B6B72] hover:text-[#0E0E10]"
                  }`}
                >
                  {CATEGORY_LABELS[key]}
                </button>
              );
            })}
          </div>
        )}

        {portfolio.items.length === 0 ? (
          <div className="card-solid p-8 sm:p-12 text-center mb-12 space-y-4">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0E0E10]">
              Les premiers sites publiés apparaîtront ici.
            </h2>
            <p className="text-sm sm:text-base text-[#6B6B72] max-w-lg mx-auto leading-relaxed">
              Chaque site réalisé est ajouté directement depuis l’espace administrateur avec son
              prévisuel et son lien en ligne. En attendant, parle-nous de ton activité pour voir des
              idées adaptées.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/commencer"
                className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-sm font-semibold px-6 py-3 transition-colors"
              >
                <span>Démarrer mon projet</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/modeles"
                className="btn-touch inline-flex items-center gap-2 rounded-full border border-black/12 bg-white hover:border-black/30 text-[#0E0E10] text-sm font-medium px-5 py-3 transition-colors"
              >
                <span>Voir les modèles</span>
              </Link>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="card-solid p-10 text-center text-sm text-[#6B6B72] mb-12">
            Aucun site dans cette catégorie pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-12">
            {filteredItems.map((item, idx) => {
              const hasLiveUrl = isSafeHttpUrl(item.liveUrl);
              return (
                <Reveal key={item.id} delay={idx % 2 === 0 ? 0 : 90} className="flex">
                  <article className="card-solid lift w-full p-5 sm:p-6 flex flex-col justify-between gap-5">
                    <div>
                      <CreationPreviewCard item={item} className="mb-5" />

                      <div className="flex flex-wrap items-center gap-2 mb-2.5">
                        <span className="text-xs font-semibold text-[#3B5BFF] bg-[#3B5BFF]/8 px-2.5 py-1 rounded-full">
                          {CATEGORY_BADGE[item.category]}
                        </span>
                        {item.delivery && (
                          <span className="text-xs font-medium text-[#6B6B72]">
                            {item.delivery}
                          </span>
                        )}
                      </div>

                      <h2 className="text-xl font-semibold text-[#0E0E10] mb-1.5">
                        {item.title || "Site client"}
                      </h2>
                      {item.description && (
                        <p className="text-sm text-[#6B6B72] leading-relaxed mb-3">
                          {item.description}
                        </p>
                      )}

                      {item.result && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E0E10] bg-[#F6F5F2] rounded-xl px-3 py-1.5">
                          <Sparkles size={13} className="text-[#3B5BFF]" aria-hidden="true" />
                          <span>{item.result}</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-black/6 flex flex-wrap items-center gap-2.5">
                      <Link
                        to={`/commencer?offre=${item.category}`}
                        className="btn-touch inline-flex items-center justify-center gap-2 rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold px-5 py-2.5 transition-colors"
                      >
                        <span>Je veux un site similaire</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      {hasLiveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-touch inline-flex items-center justify-center gap-1.5 rounded-full border border-black/12 bg-white hover:border-black/30 text-[#0E0E10] text-sm font-medium px-4 py-2.5 transition-colors"
                        >
                          <span>Visiter le site</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}

        {/* Encart "Autre projet ?" */}
        <Reveal className="mb-16">
          <div className="card-solid p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#3B5BFF] mb-1.5">Projet différent ?</p>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#0E0E10] mb-1.5">
                Tu as une autre idée en tête ?
              </h2>
              <p className="text-sm sm:text-base text-[#6B6B72]">
                Site de réservation, vitrine de services, catalogue spécial : explique-nous ce que tu
                veux grâce à l’option « Autre » et on s’adapte.
              </p>
            </div>
            <Link
              to="/commencer?type=autre"
              className="btn-touch shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <span>Décrire un autre projet</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {testimonials.items.length > 0 && (
          <section id="avis" aria-labelledby="creations-reviews-title" className="pt-4">
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-medium text-[#3B5BFF] mb-3">{testimonials.eyebrow}</p>
              <h2
                id="creations-reviews-title"
                className="text-[clamp(1.75rem,3.6vw,2.7rem)] font-semibold leading-[1.08] text-[#0E0E10] mb-3"
              >
                {testimonials.title}
              </h2>
              <p className="text-base text-[#6B6B72] leading-relaxed">{testimonials.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {testimonials.items.map((item, idx) => {
                const stars = Math.min(5, Math.max(1, Math.round(item.rating || 5)));
                return (
                  <Reveal key={item.id} delay={idx * 70} className="flex">
                    <article className="card-solid w-full p-6 sm:p-7 flex flex-col justify-between gap-6">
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
          </section>
        )}
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  Cpu,
  ExternalLink,
  FolderGit2,
  Globe,
  Sparkles,
  Star,
} from "lucide-react";
import type { PortfolioItem } from "../data/siteContent";
import { useSiteConfig } from "../context/SiteConfigContext";
import { CreationPreviewCard } from "../components/CreationPreviewCard";
import { isSafeExternalUrl } from "../lib/logoUtils";
import { Reveal } from "../components/Reveal";

type AxisFilter =
  | "all"
  | "site-web"
  | "projet-numerique"
  | "solution-innovation"
  | "en-developpement";

const AXIS_LABELS: Record<AxisFilter, string> = {
  all: "Toutes les réalisations",
  "site-web": "Sites web réalisés",
  "projet-numerique": "Projets numériques",
  "solution-innovation": "Solutions & innovations",
  "en-developpement": "Projets en développement",
};

const CREATION_POLES: {
  id: Exclude<AxisFilter, "all">;
  title: string;
  description: string;
  icon: typeof Globe;
}[] = [
  {
    id: "site-web",
    title: "Sites web réalisés",
    description:
      "Sites vitrines institutionnels, plateformes de présentation et boutiques e-commerce développés par MIKE Digital.",
    icon: Globe,
  },
  {
    id: "projet-numerique",
    title: "Projets numériques",
    description:
      "Outils web, interfaces métier sur mesure et plateformes digitales conçues pour répondre à des usages concrets.",
    icon: Code2,
  },
  {
    id: "solution-innovation",
    title: "Solutions & innovations",
    description:
      "Systèmes d'automatisation, parcours intelligents et modules technologiques pensés pour simplifier l'activité.",
    icon: Cpu,
  },
  {
    id: "en-developpement",
    title: "Projets en développement",
    description:
      "Initiatives en cours de conception et d'expérimentation au sein des branches de MIKE.",
    icon: FolderGit2,
  },
];

function resolveItemAxis(item: PortfolioItem): Exclude<AxisFilter, "all"> {
  if (item.nature) return item.nature;
  if (item.category === "sur-mesure") return "projet-numerique";
  return "site-web";
}

function resolveItemStatus(item: PortfolioItem): string {
  if (item.status) return item.status;
  if (item.nature === "en-developpement") return "En développement";
  return isSafeExternalUrl(item.liveUrl) ? "En ligne" : "Livré";
}

export default function PortfolioPage() {
  const { portfolio, testimonials } = useSiteConfig().content;
  const [filter, setFilter] = useState<AxisFilter>("all");

  const filteredItems = useMemo(() => {
    if (filter === "all") return portfolio.items;
    return portfolio.items.filter((item) => resolveItemAxis(item) === filter);
  }, [portfolio.items, filter]);

  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-28 px-4 sm:px-6 bg-[#F6F5F2]">
      <div className="max-w-[1140px] mx-auto space-y-12">
        {/* En-tête */}
        <header className="max-w-3xl space-y-4">
          <p className="text-sm font-medium text-[#3B5BFF]">MIKE · {portfolio.eyebrow}</p>
          <h1 className="text-[clamp(2rem,4.5vw,3.3rem)] font-semibold leading-[1.05] text-[#0E0E10]">
            Réalisations, projets numériques et initiatives de MIKE.
          </h1>
          <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed">
            Cette page rassemble uniquement les créations officiellement publiées par MIKE et sa
            branche MIKE Digital : sites web réalisés, projets numériques, solutions et projets en
            cours de développement.
          </p>
        </header>

        {/* 4 pôles structurés (transparents sur les réalisations effectives) */}
        <section aria-label="Domaines de création" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CREATION_POLES.map((pole) => {
            const Icon = pole.icon;
            const count = portfolio.items.filter((it) => resolveItemAxis(it) === pole.id).length;
            const active = filter === pole.id;
            return (
              <button
                key={pole.id}
                type="button"
                onClick={() => setFilter((prev) => (prev === pole.id ? "all" : pole.id))}
                className={`text-left rounded-2xl p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                  active
                    ? "bg-[#0E0E10] text-white border-[#0E0E10]"
                    : "bg-white text-[#0E0E10] border-black/8 hover:border-black/20"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon
                    size={18}
                    className={active ? "text-[#7D95FF]" : "text-[#3B5BFF]"}
                    aria-hidden="true"
                  />
                  <span
                    className={`tabular-nums text-xs font-medium px-2.5 py-0.5 rounded-full ${
                      active ? "bg-white/15 text-white" : "bg-[#F6F5F2] text-[#6B6B72]"
                    }`}
                  >
                    {count} {count > 1 ? "projets" : "projet"}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-semibold mb-1">{pole.title}</h2>
                  <p
                    className={`text-xs leading-relaxed ${
                      active ? "text-white/75" : "text-[#6B6B72]"
                    }`}
                  >
                    {pole.description}
                  </p>
                </div>
              </button>
            );
          })}
        </section>

        {/* Filtres si des créations existent */}
        {portfolio.items.length > 0 && (
          <div
            role="tablist"
            aria-label="Filtrer nos créations"
            className="flex flex-wrap gap-2.5"
          >
            {(Object.keys(AXIS_LABELS) as AxisFilter[]).map((key) => {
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
                  {AXIS_LABELS[key]}
                </button>
              );
            })}
          </div>
        )}

        {/* Liste des réalisations ou état vide honnête */}
        {portfolio.items.length === 0 ? (
          <section className="card-solid p-8 sm:p-12 text-center space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#3B5BFF]">
              Catalogue en cours de publication
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0E0E10]">
              Aucune réalisation publique n’a encore été publiée ici.
            </h2>
            <p className="text-sm sm:text-base text-[#6B6B72] max-w-xl mx-auto leading-relaxed">
              Par souci d’authenticité, MIKE n’affiche aucun faux projet de démonstration. Les
              sites web, projets numériques, solutions et projets en développement ajoutés depuis
              l’espace d’administration apparaîtront automatiquement ici avec leur aperçu, leur
              description et leur statut.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/nos-branches"
                className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold px-6 py-3 transition-colors"
              >
                <span>Découvrir nos branches</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/commencer"
                className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-sm font-semibold px-6 py-3 transition-colors"
              >
                <span>Démarrer un projet</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/modeles"
                className="btn-touch inline-flex items-center gap-2 rounded-full border border-black/12 bg-white hover:border-black/30 text-[#0E0E10] text-sm font-medium px-5 py-3 transition-colors"
              >
                <span>Voir les modèles</span>
              </Link>
            </div>
          </section>
        ) : filteredItems.length === 0 ? (
          <div className="card-solid p-10 text-center space-y-3">
            <p className="text-sm text-[#6B6B72]">
              Aucune réalisation publiée dans la catégorie « {AXIS_LABELS[filter]} » pour le moment.
            </p>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="btn-touch rounded-full bg-[#0E0E10] text-white text-xs font-semibold px-5 py-2 cursor-pointer"
            >
              Afficher toutes les catégories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {filteredItems.map((item, idx) => {
              const hasLiveUrl = isSafeExternalUrl(item.liveUrl);
              const axisLabel = AXIS_LABELS[resolveItemAxis(item)];
              const statusLabel = resolveItemStatus(item);

              return (
                <Reveal key={item.id} delay={idx % 2 === 0 ? 0 : 90} className="flex">
                  <article className="card-solid lift w-full p-5 sm:p-6 flex flex-col justify-between gap-5">
                    <div>
                      <CreationPreviewCard item={item} className="mb-5" />

                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <span className="text-xs font-semibold text-[#3B5BFF] bg-[#3B5BFF]/10 px-2.5 py-1 rounded-full">
                          {axisLabel}
                        </span>
                        <span className="text-xs font-medium text-[#0E0E10] bg-[#F6F5F2] border border-black/8 px-2.5 py-1 rounded-full">
                          {statusLabel}
                        </span>
                      </div>

                      <h2 className="text-xl font-semibold text-[#0E0E10] mb-1.5">
                        {item.title || "Réalisation MIKE"}
                      </h2>
                      {item.sector && (
                        <p className="text-xs text-[#6B6B72] mb-2">
                          {item.sector}
                          {item.delivery ? ` · ${item.delivery}` : ""}
                        </p>
                      )}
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
                        <span>Projet similaire</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      {hasLiveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-touch inline-flex items-center justify-center gap-1.5 rounded-full border border-black/12 bg-white hover:border-black/30 text-[#0E0E10] text-sm font-medium px-4 py-2.5 transition-colors"
                        >
                          <span>Visiter</span>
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

        {/* Encart projet sur mesure */}
        <Reveal>
          <div className="card-solid p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#3B5BFF] mb-1.5">MIKE Digital</p>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#0E0E10] mb-1.5">
                Tu souhaites lancer un projet avec nos équipes ?
              </h2>
              <p className="text-sm sm:text-base text-[#6B6B72]">
                Site vitrine, boutique e-commerce, projet numérique ou solution dédiée : décris ton
                besoin pour échanger directement avec MIKE Digital.
              </p>
            </div>
            <Link
              to="/commencer?type=autre"
              className="btn-touch shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-sm font-semibold px-6 py-3 transition-colors"
            >
              <span>Démarrer mon projet</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        {testimonials.items.length > 0 && (
          <section id="avis" aria-labelledby="creations-reviews-title" className="pt-2">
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

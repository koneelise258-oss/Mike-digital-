import { Link } from "react-router-dom";
import { ArrowRight, Building2, Check, Layers, PlusCircle } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { DEFAULT_ABOUT_LEGAL } from "../data/siteContent";
import { Reveal } from "../components/Reveal";

export default function BranchesPage() {
  const { content } = useSiteConfig();
  const aboutLegal = {
    ...DEFAULT_ABOUT_LEGAL,
    ...(content.aboutLegal ?? {}),
    branches:
      content.aboutLegal?.branches && content.aboutLegal.branches.length > 0
        ? content.aboutLegal.branches
        : DEFAULT_ABOUT_LEGAL.branches,
  };

  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-28 px-4 sm:px-6 bg-[#F6F5F2]">
      <div className="max-w-[980px] mx-auto space-y-10">
        {/* En-tête institutionnel */}
        <header className="max-w-3xl space-y-4">
          <p className="text-sm font-medium text-[#3B5BFF]">
            Organisation de l’entreprise {aboutLegal.companyName}
          </p>
          <h1 className="text-[clamp(2rem,4.4vw,3.2rem)] font-semibold leading-[1.06] text-[#0E0E10]">
            Une structure principale, des branches opérationnelles spécialisées.
          </h1>
          <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed">
            {aboutLegal.companyName}, fondée et dirigée par {aboutLegal.ownerName}, est
            l’entreprise principale qui porte la vision, les standards de qualité et la
            gouvernance. Ses branches déploient des services spécialisés sous l’identité commune{" "}
            {aboutLegal.companyName}.
          </p>
        </header>

        {/* Architecture maison mère -> branches */}
        <Reveal>
          <section
            aria-labelledby="org-structure-title"
            className="card-solid p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-black/8">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#0E0E10] text-white flex items-center justify-center shrink-0">
                  <Building2 size={20} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#3B5BFF]">Structure principale</p>
                  <h2 id="org-structure-title" className="text-xl sm:text-2xl font-semibold text-[#0E0E10]">
                    {aboutLegal.companyName}
                  </h2>
                  <p className="text-sm text-[#6B6B72] mt-0.5">
                    {aboutLegal.ownerRole} :{" "}
                    <span className="font-medium text-[#0E0E10]">{aboutLegal.ownerName}</span>
                  </p>
                </div>
              </div>
              <span className="self-start sm:self-center text-xs font-medium text-[#0E0E10] bg-[#F6F5F2] border border-black/8 px-3.5 py-1.5 rounded-full">
                Marque mère & direction générale
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-2xl bg-[#F6F5F2] p-4 space-y-1">
                <p className="font-semibold text-[#0E0E10]">Identité unifiée</p>
                <p className="text-[#6B6B72] leading-relaxed">
                  Toutes les activités respectent la signature et l’exigence d’exécution de{" "}
                  {aboutLegal.companyName}.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F6F5F2] p-4 space-y-1">
                <p className="font-semibold text-[#0E0E10]">Spécialisation métier</p>
                <p className="text-[#6B6B72] leading-relaxed">
                  Chaque branche concentre un savoir-faire précis pour répondre clairement aux
                  besoins de ses clients.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F6F5F2] p-4 space-y-1">
                <p className="font-semibold text-[#0E0E10]">Évolutivité</p>
                <p className="text-[#6B6B72] leading-relaxed">
                  Le modèle permet d’intégrer de nouvelles branches opérationnelles au fil du
                  développement de l’entreprise.
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Liste des branches opérationnelles */}
        <section aria-labelledby="branches-list-title" className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="branches-list-title" className="text-xl sm:text-2xl font-semibold text-[#0E0E10]">
              Branches opérationnelles
            </h2>
            <span className="text-xs font-medium text-[#6B6B72]">
              {aboutLegal.branches.length}{" "}
              {aboutLegal.branches.length > 1 ? "branches actives" : "branche active"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {aboutLegal.branches.map((branch, idx) => (
              <Reveal key={branch.id} delay={idx * 70}>
                <article className="card-solid p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BFF] bg-[#3B5BFF]/10 px-3 py-1 rounded-full">
                          <Layers size={13} aria-hidden="true" />
                          <span>{branch.status || "Branche active"}</span>
                        </span>
                        {branch.domain && (
                          <span className="text-xs font-medium text-[#6B6B72]">{branch.domain}</span>
                        )}
                      </div>
                      <h3 className="text-2xl font-semibold text-[#0E0E10] pt-1">{branch.name}</h3>
                    </div>

                    {branch.ctaLabel && branch.ctaHref && (
                      <Link
                        to={branch.ctaHref}
                        className="btn-touch shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold px-5 py-2.5 transition-colors"
                      >
                        <span>{branch.ctaLabel}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  <p className="text-[15px] text-[#6B6B72] leading-relaxed">{branch.description}</p>

                  {branch.services && branch.services.length > 0 && (
                    <div className="pt-4 border-t border-black/6">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#6B6B72] mb-3">
                        Domaines d’intervention
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {branch.services.map((srv, sIdx) => (
                          <li
                            key={sIdx}
                            className="flex items-start gap-2.5 text-sm text-[#0E0E10]"
                          >
                            <Check
                              size={16}
                              className="shrink-0 mt-0.5 text-[#3B5BFF]"
                              aria-hidden="true"
                            />
                            <span>{srv}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              </Reveal>
            ))}

            {/* Emplacement évolutif transparent (sans inventer de fausse branche) */}
            <Reveal delay={80}>
              <article className="rounded-[24px] border border-dashed border-black/15 bg-white/55 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-start gap-3.5 max-w-2xl">
                  <div className="w-10 h-10 rounded-xl bg-[#F6F5F2] border border-black/8 text-[#3B5BFF] flex items-center justify-center shrink-0 mt-0.5">
                    <PlusCircle size={18} aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-semibold text-[#0E0E10]">
                      Une architecture prête pour de futures branches
                    </h3>
                    <p className="text-sm text-[#6B6B72] leading-relaxed">
                      D’autres branches opérationnelles pourront rejoindre l’organisation{" "}
                      {aboutLegal.companyName} au fur et à mesure de leur lancement officiel.
                      Seules les branches réellement actives sont présentées sur cette page.
                    </p>
                  </div>
                </div>
                <Link
                  to="/contact"
                  className="btn-touch shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-black/12 bg-white hover:border-black/25 text-[#0E0E10] text-sm font-medium px-5 py-2.5 transition-colors"
                >
                  <span>Contacter {aboutLegal.companyName}</span>
                </Link>
              </article>
            </Reveal>
          </div>
        </section>
      </div>
    </div>
  );
}

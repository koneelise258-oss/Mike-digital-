import { Link } from "react-router-dom";
import { ArrowRight, Building2, Layers, Quote } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { DEFAULT_ABOUT_LEGAL } from "../data/siteContent";
import { Reveal } from "../components/Reveal";

export default function AboutPage() {
  const { content } = useSiteConfig();
  const aboutLegal = { ...DEFAULT_ABOUT_LEGAL, ...(content.aboutLegal ?? {}) };

  const sections = [
    { heading: aboutLegal.historyHeading, body: aboutLegal.historyBody },
    { heading: aboutLegal.philosophyHeading, body: aboutLegal.philosophyBody },
    { heading: aboutLegal.methodHeading, body: aboutLegal.methodBody },
    { heading: aboutLegal.ambitionsHeading, body: aboutLegal.ambitionsBody },
    { heading: aboutLegal.branchesOverviewHeading, body: aboutLegal.branchesOverviewBody },
    { heading: aboutLegal.innovationHeading, body: aboutLegal.innovationBody },
  ];

  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-28 px-4 sm:px-6 bg-[#F6F5F2]">
      <div className="max-w-[820px] mx-auto space-y-8">
        {/* En-tête institutionnel */}
        <header className="space-y-4">
          <p className="text-sm font-medium text-[#3B5BFF]">
            À propos de l’entreprise {aboutLegal.companyName}
          </p>
          <h1 className="text-[clamp(1.95rem,4.4vw,3rem)] font-semibold leading-[1.06] text-[#0E0E10]">
            {aboutLegal.aboutTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-sm text-[#6B6B72]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-black/8 px-3.5 py-1.5 text-[#0E0E10] font-medium">
              <Building2 size={14} className="text-[#3B5BFF]" aria-hidden="true" />
              <span>Entreprise principale : {aboutLegal.companyName}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-black/8 px-3.5 py-1.5">
              <span>{aboutLegal.ownerRole} :</span>
              <strong className="font-semibold text-[#0E0E10]">{aboutLegal.ownerName}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-black/8 px-3.5 py-1.5">
              <Layers size={14} className="text-[#3B5BFF]" aria-hidden="true" />
              <span>Branche connue : MIKE Digital</span>
            </span>
          </div>
        </header>

        {/* Sections éditoriales structurées */}
        <div className="space-y-5">
          {sections.map((sec, idx) => (
            <Reveal key={sec.heading} delay={idx % 2 === 0 ? 0 : 60}>
              <section className="card-solid p-6 sm:p-8 space-y-2.5">
                <h2 className="text-xl font-semibold text-[#0E0E10]">{sec.heading}</h2>
                <p className="text-[15px] text-[#6B6B72] leading-relaxed whitespace-pre-line">
                  {sec.body}
                </p>
              </section>
            </Reveal>
          ))}

          {/* Mot du fondateur : Koné Massapi Béni Israël Élisé */}
          <Reveal delay={80}>
            <section className="card-solid p-6 sm:p-8 border-l-4 border-l-[#3B5BFF] space-y-3">
              <div className="flex items-center gap-2.5 text-[#3B5BFF]">
                <Quote size={18} aria-hidden="true" />
                <h2 className="text-xl font-semibold text-[#0E0E10]">
                  {aboutLegal.founderWordHeading}
                </h2>
              </div>
              <p className="text-[15px] text-[#0E0E10] leading-relaxed whitespace-pre-line">
                {aboutLegal.founderWordBody}
              </p>
            </section>
          </Reveal>
        </div>

        {/* Navigation institutionnelle suite */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Link
            to="/nos-branches"
            className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-[15px] font-semibold px-6 py-3.5 transition-colors"
          >
            <span>Découvrir nos branches</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            to="/nos-creations"
            className="btn-touch inline-flex items-center gap-2 rounded-full bg-white border border-black/10 hover:border-black/25 text-[#0E0E10] text-[15px] font-medium px-6 py-3.5 transition-colors"
          >
            <span>Nos créations</span>
          </Link>
          <Link
            to="/contact"
            className="btn-touch inline-flex items-center gap-2 rounded-full bg-white border border-black/10 hover:border-black/25 text-[#0E0E10] text-[15px] font-medium px-6 py-3.5 transition-colors"
          >
            <span>Contacter {aboutLegal.companyName}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

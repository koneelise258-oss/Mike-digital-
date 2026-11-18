import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

export default function AboutPage() {
  const { brand } = useSiteConfig();
  const initials = brand
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-[720px] mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#0E0E10] text-white flex items-center justify-center text-xl font-semibold shrink-0">
            {initials || "MD"}
          </div>
          <div>
            <p className="text-sm font-medium text-[#3B5BFF] mb-1">À propos</p>
            <h1 className="text-[clamp(1.85rem,4.2vw,2.8rem)] font-semibold leading-[1.06]">
              Derrière {brand}
            </h1>
          </div>
        </div>

        <div className="space-y-5">
          <section className="card-solid p-6 sm:p-8 space-y-2">
            <h2 className="text-xl font-semibold">Mon histoire</h2>
            <p className="text-[15px] text-[#6B6B72] leading-relaxed">
              [À COMPLÉTER : qui tu es, d’où tu viens, pourquoi tu aides les commerçants à vendre en
              ligne.]
            </p>
          </section>

          <section className="card-solid p-6 sm:p-8 space-y-2">
            <h2 className="text-xl font-semibold">Comment je travaille</h2>
            <p className="text-[15px] text-[#6B6B72] leading-relaxed">
              Simple : on se parle en français clair, sans jargon. Tu me dis ce que tu vends, je
              m’occupe du reste. Tu vois l’avancement avant la mise en ligne.
            </p>
          </section>

          <section className="card-solid p-6 sm:p-8 space-y-2">
            <h2 className="text-xl font-semibold">Ce que tu peux attendre de moi</h2>
            <p className="text-[15px] text-[#6B6B72] leading-relaxed">
              Un site qui rassure tes clients dès la première seconde, rapide sur téléphone, et que
              tu sais gérer seul(e).
            </p>
          </section>
        </div>

        <div className="pt-2">
          <Link
            to="/commencer"
            className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-[15px] font-semibold px-7 py-3.5 transition-colors active:scale-[0.98]"
          >
            <span>Démarrer mon projet</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

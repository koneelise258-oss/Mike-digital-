import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Reveal } from "../components/Reveal";

const MODELS = [
  {
    id: "mode",
    name: "Mode & prêt-à-porter",
    tones: ["#E9E1D6", "#C9B8A3", "#8C7A66"],
    items: ["Robe en lin", "Veste", "Sac"],
  },
  {
    id: "beaute",
    name: "Beauté & cosmétiques",
    tones: ["#F1E4E0", "#DDBFB6", "#A87F74"],
    items: ["Sérum", "Baume", "Huile"],
  },
  {
    id: "food",
    name: "Food & traiteur",
    tones: ["#EFE6D2", "#D8C08A", "#9B7B3C"],
    items: ["Plateau", "Menu", "Dessert"],
  },
  {
    id: "bijoux",
    name: "Bijoux & accessoires",
    tones: ["#E6E8EE", "#B9C0D4", "#6E7896"],
    items: ["Collier", "Bague", "Bracelet"],
  },
];

export default function ModelsPage() {
  return (
    <div className="pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-[1080px] mx-auto">
        <h1 className="text-[clamp(2rem,4.5vw,3.2rem)] font-semibold leading-[1.05] mb-3">
          Des modèles pour t’inspirer
        </h1>
        <p className="text-base sm:text-lg text-[#6B6B72] mb-10 max-w-xl">
          Modèles de démonstration : ton site sera personnalisé à ton image.
        </p>

        <div className="grid gap-6 sm:grid-cols-2">
          {MODELS.map((m, idx) => (
            <Reveal key={m.id} delay={idx % 2 === 0 ? 0 : 100}>
              <article className="card-solid lift p-5 sm:p-6 flex flex-col gap-5">
                <div className="rounded-2xl border border-black/8 overflow-hidden" aria-hidden="true">
                  <div className="flex gap-1.5 px-3 py-2.5 bg-[#F6F5F2] border-b border-black/8">
                    <span className="w-2 h-2 rounded-full bg-black/15" />
                    <span className="w-2 h-2 rounded-full bg-black/15" />
                    <span className="w-2 h-2 rounded-full bg-black/15" />
                  </div>
                  <div className="p-4" style={{ background: m.tones[0] }}>
                    <div
                      className="h-3 w-1/3 rounded-full mb-4"
                      style={{ background: m.tones[2] }}
                    />
                    <div className="grid grid-cols-3 gap-3">
                      {m.items.map((it, i) => (
                        <div key={it} className="rounded-xl bg-white/80 p-2">
                          <div
                            className="aspect-square rounded-lg mb-1.5"
                            style={{ background: m.tones[i % 2 === 0 ? 1 : 2] }}
                          />
                          <p className="text-[11px] text-[#0E0E10] truncate">{it}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">{m.name}</h2>
                  <Link
                    to={`/commencer?categorie=${m.id}`}
                    className="btn-touch shrink-0 inline-flex items-center rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold px-5 transition-colors"
                  >
                    Je veux ce style
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/commencer"
            className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-[15px] font-semibold px-7 py-3.5 transition-colors active:scale-[0.98]"
          >
            <span>Démarrer mon projet</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link
            to="/commencer?type=autre"
            className="btn-touch inline-flex items-center gap-2 rounded-full border border-black/12 bg-white hover:border-black/30 text-[#0E0E10] text-[15px] font-medium px-6 py-3.5 transition-colors"
          >
            <span>Autre style ou projet spécial</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

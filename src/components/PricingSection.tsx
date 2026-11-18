import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import type { OfferTier } from "../data/siteContent";
import { useSiteConfig } from "../context/SiteConfigContext";
import { Reveal } from "./Reveal";

interface PricingSectionProps {
  onSelectOffer: (offerId: string) => void;
}

export function PricingSection({ onSelectOffer }: PricingSectionProps) {
  const { offers } = useSiteConfig().content;

  return (
    <section id="offres" className="py-20 sm:py-28 bg-[#F6F5F2] overflow-x-clip">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <Reveal className="max-w-2xl mb-12 sm:mb-16">
          <p className="text-sm font-medium text-[#3B5BFF] mb-3">{offers.eyebrow}</p>
          <h2 className="text-[clamp(1.85rem,3.8vw,3rem)] font-semibold leading-[1.08] text-[#0E0E10] mb-4">
            {offers.title}
          </h2>
          <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed">
            {offers.subtitle}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {offers.tiers.map((tier, idx) =>
            tier.featured ? (
              <OfferCard
                key={tier.id}
                tier={tier}
                onSelect={() => onSelectOffer(tier.id)}
              />
            ) : (
              <Reveal key={tier.id} delay={idx === 0 ? 0 : 120} className="flex">
                <OfferCard
                  tier={tier}
                  onSelect={() => onSelectOffer(tier.id)}
                />
              </Reveal>
            )
          )}
        </div>

        <Reveal className="mt-8">
          <div className="card-solid p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-base font-semibold text-[#0E0E10]">
                Tu as un autre besoin ou un projet particulier ?
              </p>
              <p className="text-sm text-[#6B6B72] mt-0.5">
                Décris librement ce que tu recherches et reçois une proposition adaptée.
              </p>
            </div>
            <Link
              to="/commencer?type=autre"
              className="btn-touch shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#F6F5F2] hover:bg-[#0E0E10] text-[#0E0E10] hover:text-white border border-black/10 text-sm font-semibold px-5 py-2.5 transition-colors"
            >
              <span>Décrire un autre projet</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function OfferCard({
  tier,
  onSelect,
}: {
  tier: OfferTier;
  onSelect: () => void;
}) {
  if (tier.featured) {
    return (
      <div className="relative flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-[32px]"
          style={{
            background:
              "radial-gradient(circle at 30% 20%, rgba(59,91,255,0.28), transparent 60%), radial-gradient(circle at 80% 85%, rgba(14,14,16,0.12), transparent 60%)",
          }}
        />
        <article className="glass relative w-full p-7 sm:p-8 flex flex-col justify-between gap-8">
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <h3 className="text-xl sm:text-2xl font-semibold text-[#0E0E10]">{tier.name}</h3>
              <span className="text-xs font-semibold text-[#3B5BFF]">Populaire</span>
            </div>
            <p className="text-sm text-[#6B6B72] mb-6">{tier.subtitle}</p>

            <div className="mb-6 pb-6 border-b border-black/8">
              <p className="tabular-nums text-4xl font-semibold tracking-[-0.03em] text-[#0E0E10]">
                {tier.price}
              </p>
              <p className="text-xs text-[#6B6B72] mt-1">{tier.delivery}</p>
            </div>

            <ul className="space-y-3.5">
              {tier.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-[14.5px] text-[#0E0E10]">
                  <Check
                    size={17}
                    className="shrink-0 mt-0.5 text-[#3B5BFF]"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onSelect}
            className="btn-touch w-full rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-sm font-semibold py-3.5 px-6 transition-colors cursor-pointer active:scale-[0.98]"
          >
            {tier.cta}
          </button>
        </article>
      </div>
    );
  }

  return (
    <article className="card-solid lift w-full p-7 sm:p-8 flex flex-col justify-between gap-8">
      <div>
        <h3 className="text-xl sm:text-2xl font-semibold text-[#0E0E10] mb-2">{tier.name}</h3>
        <p className="text-sm text-[#6B6B72] mb-6">{tier.subtitle}</p>

        <div className="mb-6 pb-6 border-b border-black/6">
          <p className="tabular-nums text-4xl font-semibold tracking-[-0.03em] text-[#0E0E10]">
            {tier.price}
          </p>
          <p className="text-xs text-[#6B6B72] mt-1">{tier.delivery}</p>
        </div>

        <ul className="space-y-3.5">
          {tier.features.map((feat, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-[14.5px] text-[#0E0E10]">
              <Check size={17} className="shrink-0 mt-0.5 text-[#3B5BFF]" aria-hidden="true" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={onSelect}
        className="btn-touch w-full rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold py-3.5 px-6 transition-colors cursor-pointer"
      >
        {tier.cta}
      </button>
    </article>
  );
}

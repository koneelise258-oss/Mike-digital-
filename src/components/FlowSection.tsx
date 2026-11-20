import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, ShoppingBag, Bell } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

gsap.registerPlugin(ScrollTrigger);

function parsePriceValue(raw: string): number {
  const cleaned = raw.replace(",", ".").replace(/[^\d.]/g, "");
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function FlowSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const config = useSiteConfig();
  const { flow } = config.content;

  const totalNum = Math.round(
    flow.phoneProducts.reduce((sum, p) => sum + parsePriceValue(p.price), 0)
  );
  const currency = flow.phoneProducts.some((p) => p.price.includes("$"))
    ? "$"
    : flow.phoneProducts.some((p) => p.price.toLowerCase().includes("fcfa"))
      ? "FCFA"
      : "€";
  const totalFormatted = `${totalNum} ${currency}`;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ".flow",
            start: "top top",
            end: "+=2100",
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.from(".step1 .card", { y: 40, opacity: 0, stagger: 0.15, duration: 0.5 })
          .to(".step1-label", { opacity: 0.4, duration: 0.3 })
          .to(".step1", { opacity: 0, y: -30, duration: 0.45 }, "<")
          .from(".step2", { opacity: 0, y: 30, duration: 0.45 })
          .to(".step2-label", { opacity: 1, duration: 0.3 }, "<")
          .to(".price", { innerText: totalNum, snap: { innerText: 1 }, duration: 1 })
          .to(".step2-label", { opacity: 0.4, duration: 0.3 })
          .to(".step2", { opacity: 0, y: -30, duration: 0.45 }, "<")
          .from(".step3", { opacity: 0, y: 30, duration: 0.45 })
          .to(".step3-label", { opacity: 1, duration: 0.3 }, "<")
          .to(".pay-btn", { scale: 0.96, yoyo: true, repeat: 1, duration: 0.15 })
          .to(".pay-label", { opacity: 0, duration: 0.15 })
          .to(".pay-check", { opacity: 1, scale: 1, duration: 0.25 }, "<")
          .from(".toast", { y: 20, opacity: 0, duration: 0.4 });
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".step").forEach((stepEl) => {
          gsap.from(stepEl, {
            y: 24,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: stepEl,
              start: "top 85%",
              once: true,
            },
          });
        });
      });
    }, el);

    return () => ctx.revert();
  }, [totalNum]);

  return (
    <section
      id="methode"
      ref={sectionRef}
      className="flow relative min-h-[100dvh] bg-[#0E0E10] text-white py-16 lg:py-0 flex items-center"
    >
      <div className="w-full max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10 lg:mb-12">
          <p className="text-sm font-medium text-[#3B5BFF] mb-3">{flow.eyebrow}</p>
          <h2 className="text-[clamp(1.85rem,4vw,3.1rem)] font-semibold leading-[1.06] text-white mb-3">
            {flow.title}
          </h2>
          <p className="text-base text-white/70 leading-relaxed">{flow.subtitle}</p>
        </div>

        <div className="hidden lg:grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            {flow.steps.map((s, idx) => (
              <div
                key={s.id}
                className={`${s.id}-label rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-opacity ${
                  idx === 0 ? "opacity-100" : "opacity-40"
                }`}
              >
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="tabular-nums text-sm font-semibold text-[#3B5BFF]">
                    {s.num}
                  </span>
                  <h3 className="text-xl font-semibold text-white">{s.title}</h3>
                </div>
                <p className="text-sm text-white/75 leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-[330px] h-[540px] rounded-[42px] border-[6px] border-white/15 bg-[#16161A] p-4 shadow-[0_30px_80px_rgba(0,0,0,0.65)] overflow-hidden">
              <div className="mx-auto w-24 h-5 rounded-full bg-black/70 mb-4" aria-hidden="true" />

              <div className="flex items-center justify-between px-1 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <ShoppingBag size={15} className="text-[#3B5BFF]" aria-hidden="true" />
                  <span className="text-xs font-medium text-white">{config.brand}</span>
                </div>
                <span className="text-[11px] text-white/55">Boutique en ligne</span>
              </div>

              <div className="relative h-[430px] mt-4">
                <div className="step1 absolute inset-0 flex flex-col gap-3">
                  <p className="text-xs font-medium text-white/60 mb-1">Catalogue du jour</p>
                  {flow.phoneProducts.map((prod, idx) => (
                    <div
                      key={`${prod.name}-${idx}`}
                      className="card rounded-2xl bg-white text-[#0E0E10] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-semibold">{prod.name}</p>
                        <p className="text-[11px] text-[#6B6B72]">{prod.meta}</p>
                      </div>
                      <span className="tabular-nums text-sm font-semibold text-[#3B5BFF]">
                        {prod.price}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="step2 absolute inset-0 flex flex-col justify-between pb-4">
                  <div>
                    <p className="text-xs font-medium text-white/60 mb-3">Panier du client</p>
                    <div className="space-y-2.5">
                      {flow.phoneProducts.map((prod, idx) => (
                        <div
                          key={`${prod.name}-${idx}`}
                          className="rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5 flex items-center justify-between text-xs"
                        >
                          <span className="text-white/90">1 × {prod.name}</span>
                          <span className="tabular-nums font-medium text-white">{prod.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white text-[#0E0E10] p-4 flex items-center justify-between">
                    <span className="text-xs font-medium text-[#6B6B72]">Total à payer</span>
                    <span className="tabular-nums text-2xl font-semibold text-[#0E0E10]">
                      <span className="price">0</span> {currency}
                    </span>
                  </div>
                </div>

                <div className="step3 absolute inset-0 flex flex-col justify-center items-center gap-5 px-2">
                  <div className="w-full rounded-2xl bg-white/8 border border-white/12 p-4 text-center">
                    <p className="text-xs text-white/60 mb-1">Montant sécurisé</p>
                    <p className="tabular-nums text-3xl font-semibold text-white">
                      {totalFormatted}
                    </p>
                  </div>

                  <div className="pay-btn relative w-full h-12 rounded-2xl bg-[#3B5BFF] flex items-center justify-center font-semibold text-sm text-white">
                    <span className="pay-label">Payer {totalFormatted}</span>
                    <span className="pay-check absolute inset-0 flex items-center justify-center gap-2 opacity-0 scale-75">
                      <Check size={18} aria-hidden="true" />
                      <span>Paiement validé</span>
                    </span>
                  </div>

                  <div className="toast w-full rounded-2xl bg-white text-[#0E0E10] p-3.5 flex items-center gap-3 shadow-lg">
                    <div className="w-8 h-8 rounded-full bg-[#3B5BFF]/15 text-[#3B5BFF] flex items-center justify-center shrink-0">
                      <Bell size={15} aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold">Commande reçue · {totalFormatted}</p>
                      <p className="text-[11px] text-[#6B6B72]">Prête à être expédiée</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:hidden grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {flow.steps.map((s, idx) => (
            <article
              key={s.id}
              className="step rounded-[24px] border border-white/12 bg-[#16161A] p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-baseline gap-2.5 mb-2">
                  <span className="tabular-nums text-sm font-semibold text-[#3B5BFF]">
                    {s.num}
                  </span>
                  <h3 className="text-xl font-semibold text-white">{s.title}</h3>
                </div>
                <p className="text-sm text-white/75 leading-relaxed">{s.description}</p>
              </div>

              {idx === 0 && (
                <div className="space-y-2.5">
                  {flow.phoneProducts.map((p, i) => (
                    <div
                      key={`${p.name}-${i}`}
                      className="rounded-xl bg-white text-[#0E0E10] px-4 py-3 flex items-center justify-between text-sm"
                    >
                      <span className="font-medium">{p.name}</span>
                      <span className="tabular-nums font-semibold text-[#3B5BFF]">{p.price}</span>
                    </div>
                  ))}
                </div>
              )}

              {idx === 1 && (
                <div className="rounded-2xl bg-white text-[#0E0E10] p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#6B6B72]">
                      {flow.phoneProducts.length} articles dans le panier
                    </p>
                    <p className="text-sm font-semibold">Livraison suivie incluse</p>
                  </div>
                  <span className="tabular-nums text-2xl font-semibold text-[#3B5BFF]">
                    {totalFormatted}
                  </span>
                </div>
              )}

              {idx === 2 && (
                <div className="space-y-3">
                  <div className="rounded-xl bg-[#3B5BFF] text-white py-3 px-4 flex items-center justify-center gap-2 text-sm font-semibold">
                    <Check size={16} aria-hidden="true" />
                    <span>Paiement validé · {totalFormatted}</span>
                  </div>
                  <div className="rounded-xl bg-white text-[#0E0E10] px-4 py-3 flex items-center gap-3">
                    <Bell size={16} className="text-[#3B5BFF] shrink-0" aria-hidden="true" />
                    <span className="text-xs font-medium">
                      Notification : « Commande reçue »
                    </span>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

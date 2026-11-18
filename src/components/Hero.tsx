import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Check, ShoppingBag, ShieldCheck } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

interface HeroProps {
  onNavigate: (href: string) => void;
}

export function Hero({ onNavigate }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const magneticBtnRef = useRef<HTMLAnchorElement>(null);
  const [selectedItem, setSelectedItem] = useState(0);
  const { hero } = useSiteConfig().content;

  // Titre ligne par ligne (overflow hidden + translateY 100% -> 0, 0.8s, power3.out)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-line", {
        yPercent: 100,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, el);

    return () => ctx.revert();
  }, []);

  // Bouton CTA principal : effet magnétique léger sur desktop uniquement (déplacement max 8px)
  useEffect(() => {
    const btn = magneticBtnRef.current;
    if (!btn) return;
    const isDesktopFine =
      window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isDesktopFine || reduced) return;

    const onEnter = () => {
      btn.style.willChange = "transform";
    };

    const onMove = (e: PointerEvent) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const tx = Math.max(-8, Math.min(8, dx * 0.12));
      const ty = Math.max(-8, Math.min(8, dy * 0.12));
      btn.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    };

    const onLeave = () => {
      btn.style.transform = "translate3d(0, 0, 0)";
      btn.style.willChange = "auto";
    };

    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("pointermove", onMove);
    btn.addEventListener("pointerleave", onLeave);

    return () => {
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("pointermove", onMove);
      btn.removeEventListener("pointerleave", onLeave);
      btn.style.transform = "";
      btn.style.willChange = "auto";
    };
  }, []);

  return (
    <section
      id="accueil"
      ref={heroRef}
      className="relative min-h-[100dvh] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 flex items-center"
    >
      <div className="w-full max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Colonne gauche : accroche + CTA principal en verre + compteurs */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <p className="text-[13px] sm:text-sm font-medium text-[#3B5BFF] mb-4">
              {hero.kicker}
            </p>

            <h1 className="text-[clamp(2.25rem,5.2vw,4.25rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#0E0E10] mb-6">
              {hero.titleLines.map((line, i) => (
                <span key={i} className="block overflow-hidden">
                  <span className="hero-line block">{line}</span>
                </span>
              ))}
            </h1>

            <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed max-w-xl mb-8">
              {hero.subtitle}
            </p>

            {/* Zone d'action : (4) Bouton CTA principal en .glass */}
            <div className="flex flex-wrap items-center gap-4 mb-12">
              <div className="relative inline-block">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1 rounded-full bg-[#3B5BFF]/20 blur-md"
                />
                <a
                  ref={magneticBtnRef}
                  href="/commencer"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("/commencer");
                  }}
                  className="glass btn-touch relative inline-flex items-center gap-2.5 px-6 py-3.5 text-[15px] font-semibold text-[#0E0E10] hover:text-[#3B5BFF] transition-transform duration-150 ease-out"
                  style={{ "--r": "999px" } as React.CSSProperties}
                >
                  <span>{hero.primaryCta}</span>
                  <ArrowRight size={17} className="text-[#3B5BFF]" aria-hidden="true" />
                </a>
              </div>

              <a
                href="#methode"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("#methode");
                }}
                className="btn-touch inline-flex items-center gap-2 px-4 py-3 text-[15px] font-medium text-[#0E0E10] hover:text-[#3B5BFF] transition-colors"
              >
                <span>{hero.secondaryCta}</span>
              </a>
            </div>

            {/* Compteurs au scroll */}
            <div className="w-full pt-8 border-t border-black/8 grid grid-cols-3 gap-4 sm:gap-8">
              {hero.stats.map((stat, i) => (
                <AnimatedCounter
                  key={i}
                  value={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  label={stat.label}
                />
              ))}
            </div>
          </div>

          {/* Colonne droite : (2) Carte du Hero en .glass.glass--lens avec aperçu de boutique */}
          <div className="lg:col-span-5 relative mt-6 lg:mt-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 sm:-inset-6 rounded-[36px] overflow-hidden"
            >
              <div
                className="absolute -top-10 -right-8 w-56 h-56 rounded-full"
                style={{
                  background: "radial-gradient(circle, rgba(59,91,255,0.42), transparent 70%)",
                }}
              />
              <div
                className="absolute -bottom-10 -left-6 w-48 h-48 rounded-full"
                style={{
                  background: "radial-gradient(circle, rgba(14,14,16,0.16), transparent 70%)",
                }}
              />
              <svg className="w-full h-full opacity-35" viewBox="0 0 400 440" fill="none">
                <circle cx="310" cy="95" r="78" stroke="#3B5BFF" strokeWidth="1.5" />
                <line x1="20" y1="220" x2="380" y2="220" stroke="#0E0E10" strokeOpacity="0.18" />
                <line x1="200" y1="20" x2="200" y2="420" stroke="#0E0E10" strokeOpacity="0.12" />
              </svg>
            </div>

            <div className="glass glass--lens relative p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-black/8">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0E0E10] text-white flex items-center justify-center">
                    <ShoppingBag size={17} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0E0E10]">
                      {hero.previewCard.storeName}
                    </p>
                    <p className="text-xs text-[#6B6B72]">{hero.previewCard.status}</p>
                  </div>
                </div>
                <ShieldCheck size={18} className="text-[#3B5BFF] shrink-0" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-2 gap-3 my-5">
                {hero.previewCard.products.map((prod, idx) => {
                  const active = selectedItem === idx;
                  return (
                    <button
                      key={`${prod.name}-${idx}`}
                      type="button"
                      onClick={() => setSelectedItem(idx)}
                      className={`text-left p-3 rounded-2xl bg-white transition-shadow cursor-pointer border ${
                        active
                          ? "border-[#3B5BFF] shadow-[0_6px_18px_rgba(59,91,255,0.12)]"
                          : "border-black/6 hover:border-black/15"
                      }`}
                    >
                      <div className="aspect-[4/3] w-full rounded-xl bg-[#F6F5F2] mb-3 flex items-center justify-center overflow-hidden">
                        {idx === 0 ? (
                          <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                            <path
                              d="M22 14h20l4 10-6 4v22H24V28l-6-4 4-10Z"
                              fill="#E6E4DE"
                              stroke="#0E0E10"
                              strokeWidth="1.6"
                              strokeLinejoin="round"
                            />
                            <path d="M26 14c2 4 10 4 12 0" stroke="#3B5BFF" strokeWidth="1.6" />
                          </svg>
                        ) : (
                          <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                            <rect
                              x="16"
                              y="24"
                              width="32"
                              height="24"
                              rx="5"
                              fill="#DCD9D0"
                              stroke="#0E0E10"
                              strokeWidth="1.6"
                            />
                            <path d="M24 24v-4a8 8 0 0 1 16 0v4" stroke="#3B5BFF" strokeWidth="1.8" />
                          </svg>
                        )}
                      </div>

                      <p className="text-[11px] text-[#6B6B72] mb-0.5">{prod.tag}</p>
                      <p className="text-[13px] font-medium text-[#0E0E10] truncate">
                        {prod.name}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="tabular-nums text-sm font-semibold text-[#0E0E10]">
                          {prod.price}
                        </span>
                        {active && (
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#3B5BFF] text-white">
                            <Check size={12} aria-hidden="true" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-[#0E0E10] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-white/65">Panier prêt à encaisser</p>
                  <p className="tabular-nums text-base font-semibold">
                    {hero.previewCard.cartTotal}
                  </p>
                </div>
                <a
                  href="#methode"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("#methode");
                  }}
                  className="btn-touch inline-flex items-center justify-center rounded-xl bg-[#3B5BFF] hover:bg-[#2d4be8] text-white text-xs sm:text-[13px] font-medium px-4 py-2.5 transition-colors whitespace-nowrap shrink-0"
                >
                  {hero.previewCard.checkoutLabel}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AnimatedCounter({
  value,
  prefix,
  suffix,
  label,
}: {
  value: number;
  prefix: string;
  suffix: string;
  label: string;
}) {
  const [count, setCount] = useState(value);
  const elRef = useRef<HTMLDivElement>(null);
  const animated = useRef(false);

  useEffect(() => {
    const node = elRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(value);
      return;
    }

    if (animated.current) {
      setCount(value);
      return;
    }

    setCount(0);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animated.current) {
          animated.current = true;
          const start = performance.now();
          const duration = 900;
          const step = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setCount(Math.round(eased * value));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [value]);

  return (
    <div ref={elRef}>
      <div className="tabular-nums text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10]">
        {prefix}
        {count}
        <span className="text-[#3B5BFF]">{suffix}</span>
      </div>
      <p className="text-xs sm:text-[13px] text-[#6B6B72] mt-1">{label}</p>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Layers, MonitorSmartphone, Sparkles } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

interface HeroProps {
  onNavigate: (href: string) => void;
}

export function Hero({ onNavigate }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const magneticBtnRef = useRef<HTMLAnchorElement>(null);
  const [activeScene, setActiveScene] = useState(0);
  const { hero } = useSiteConfig().content;

  // Titre ligne par ligne (overflow hidden + translateY 100% -> 0, 0.75s, power3.out)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-line", {
        yPercent: 100,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, el);

    return () => ctx.revert();
  }, []);

  // Alternance douce de la scène Motion Design toutes les 4,8 s (pause si reduced-motion)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveScene((prev) => (prev === 0 ? 1 : 0));
    }, 4800);
    return () => window.clearInterval(timer);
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

  const preview = hero.previewCard;
  const ctaHref = preview.checkoutLabel.toLowerCase().includes("création")
    ? "/nos-creations"
    : "#methode";

  return (
    <section
      id="accueil"
      ref={heroRef}
      className="relative min-h-[100dvh] pt-28 pb-14 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 flex items-center"
    >
      <div className="w-full max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Colonne gauche : accroche + CTA principal en verre + compteurs */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <p className="text-[13px] sm:text-sm font-medium text-[#3B5BFF] mb-4">
              {hero.kicker}
            </p>

            <h1 className="text-[clamp(2.2rem,5.2vw,4.25rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#0E0E10] mb-6">
              {hero.titleLines.map((line, i) => (
                <span key={i} className="block overflow-hidden">
                  <span className="hero-line block">{line}</span>
                </span>
              ))}
            </h1>

            <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed max-w-xl mb-8">
              {hero.subtitle}
            </p>

            {/* Zone d'action : Bouton CTA principal en .glass */}
            <div className="flex flex-wrap items-center gap-4 mb-10 sm:mb-12">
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
            <div className="w-full pt-7 sm:pt-8 border-t border-black/8 grid grid-cols-3 gap-4 sm:gap-8">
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

          {/* Colonne droite : Vitrine Motion Design Digital en .glass.glass--lens */}
          <div className="lg:col-span-5 relative mt-4 lg:mt-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 sm:-inset-6 rounded-[36px] overflow-hidden"
            >
              <div
                className="hero-orb-float absolute -top-10 -right-8 w-56 h-56 rounded-full"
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

            <div className="glass glass--lens relative p-5 sm:p-6">
              {/* En-tête Studio Digital */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-black/8">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#0E0E10] text-white flex items-center justify-center shrink-0">
                    <Layers size={17} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0E0E10] truncate">
                      {preview.storeName}
                    </p>
                    <p className="text-xs text-[#6B6B72] truncate">{preview.status}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#3B5BFF] shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[#3B5BFF] animate-pulse" aria-hidden="true" />
                  Live
                </span>
              </div>

              {/* Scène Motion Design Interactive */}
              <div className="relative my-4 rounded-2xl bg-[#0E0E10] text-white p-4 sm:p-5 overflow-hidden min-h-[210px] flex flex-col justify-between">
                {/* Grille architecturale subtile */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
                    backgroundSize: "24px 24px",
                  }}
                />

                {/* Barre fenêtre studio */}
                <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] text-white/60">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white/30" />
                    <span className="w-2 h-2 rounded-full bg-white/30" />
                    <span className="w-2 h-2 rounded-full bg-[#3B5BFF]" />
                    <span className="ml-1.5 font-medium text-white/80">
                      {activeScene === 0 ? "Responsive Grid · 1280 → 375px" : "Courbe Motion · cubic-bezier"}
                    </span>
                  </div>
                  <span className="tabular-nums text-[10px] text-[#7D95FF]">
                    {activeScene === 0 ? "UI 01" : "FX 02"}
                  </span>
                </div>

                {/* Animation centrale : morphing Desktop/Mobile ou Courbe Motion */}
                <div className="relative z-10 my-4 flex items-center justify-center h-[112px]">
                  {activeScene === 0 ? (
                    <div className="w-full flex items-center justify-center gap-3.5">
                      {/* Maquette Desktop animée */}
                      <div className="motion-frame-desktop w-[62%] rounded-xl border border-white/15 bg-white/[0.06] p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="h-2 w-12 rounded-full bg-[#3B5BFF]" />
                          <div className="flex gap-1">
                            <span className="h-1.5 w-4 rounded-full bg-white/30" />
                            <span className="h-1.5 w-4 rounded-full bg-white/30" />
                          </div>
                        </div>
                        <div className="h-8 rounded-lg bg-gradient-to-r from-[#3B5BFF]/45 to-white/10 border border-white/10 flex items-center px-2">
                          <div className="h-1.5 w-16 rounded-full bg-white/80" />
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <div className="h-5 rounded bg-white/10" />
                          <div className="h-5 rounded bg-[#3B5BFF]/30" />
                          <div className="h-5 rounded bg-white/10" />
                        </div>
                      </div>

                      {/* Maquette Mobile synchronisée */}
                      <div className="motion-frame-mobile w-[28%] rounded-2xl border border-[#3B5BFF]/60 bg-[#171820] p-2 space-y-1.5 shadow-[0_8px_24px_rgba(59,91,255,0.28)]">
                        <div className="mx-auto w-6 h-1 rounded-full bg-white/25" />
                        <div className="h-7 rounded-md bg-gradient-to-br from-[#3B5BFF] to-[#2339a8]" />
                        <div className="space-y-1">
                          <div className="h-2 rounded bg-white/20" />
                          <div className="h-2 w-3/4 rounded bg-white/12" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center px-1">
                      <svg viewBox="0 0 280 96" className="w-full h-full overflow-visible" aria-hidden="true">
                        <defs>
                          <linearGradient id="motionCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#3B5BFF" stopOpacity="0.2" />
                            <stop offset="50%" stopColor="#3B5BFF" stopOpacity="1" />
                            <stop offset="100%" stopColor="#9DB2FF" stopOpacity="1" />
                          </linearGradient>
                        </defs>
                        {/* Axes & repères */}
                        <line x1="12" y1="78" x2="268" y2="78" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
                        <line x1="12" y1="18" x2="268" y2="18" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                        {/* Tangentes */}
                        <line x1="16" y1="76" x2="96" y2="20" stroke="rgba(125,149,255,0.4)" strokeWidth="1" />
                        <line x1="184" y1="76" x2="264" y2="20" stroke="rgba(125,149,255,0.4)" strokeWidth="1" />
                        {/* Courbe fluide */}
                        <path
                          d="M16 76 C 96 76, 128 20, 264 20"
                          fill="none"
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <path
                          d="M16 76 C 96 76, 128 20, 264 20"
                          fill="none"
                          stroke="url(#motionCurveGrad)"
                          strokeWidth="3"
                          strokeLinecap="round"
                          className="motion-dash-path"
                        />
                        {/* Points d'ancrage */}
                        <circle cx="16" cy="76" r="4" fill="#FFFFFF" />
                        <circle cx="96" cy="20" r="3" fill="#7D95FF" />
                        <circle cx="184" cy="76" r="3" fill="#7D95FF" />
                        <circle cx="264" cy="20" r="5" fill="#3B5BFF" stroke="#FFFFFF" strokeWidth="1.5" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Timeline piste basse */}
                <div className="relative z-10 flex items-center gap-3">
                  <div className="flex-1 h-1.5 rounded-full bg-white/12 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3B5BFF] transition-all duration-500 ease-out"
                      style={{ width: activeScene === 0 ? "52%" : "92%" }}
                    />
                  </div>
                  <span className="tabular-nums text-[11px] font-medium text-white/75">
                    {activeScene === 0 ? "Mobile · Tablette · PC" : "Fluidité 60 FPS"}
                  </span>
                </div>
              </div>

              {/* Sélecteur des 2 piliers digitaux */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {preview.products.map((item, idx) => {
                  const active = activeScene === idx;
                  return (
                    <button
                      key={`${item.name}-${idx}`}
                      type="button"
                      onClick={() => setActiveScene(idx)}
                      className={`text-left p-3 rounded-2xl bg-white transition-all cursor-pointer border ${
                        active
                          ? "border-[#3B5BFF] shadow-[0_6px_18px_rgba(59,91,255,0.12)]"
                          : "border-black/6 hover:border-black/15"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-medium text-[#3B5BFF]">{item.tag}</span>
                        <span className="text-[#0E0E10]/70">
                          {idx === 0 ? (
                            <MonitorSmartphone size={14} aria-hidden="true" />
                          ) : (
                            <Sparkles size={14} aria-hidden="true" />
                          )}
                        </span>
                      </div>
                      <p className="text-[13px] font-semibold text-[#0E0E10] truncate">
                        {item.name}
                      </p>
                      <p className="tabular-nums text-xs font-medium text-[#6B6B72] mt-1">
                        {item.price}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Barre signature Entreprise Mike */}
              <div className="rounded-2xl bg-[#0E0E10] text-white p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] text-white/60">Conception & Ingénierie</p>
                  <p className="text-sm font-semibold text-white truncate">
                    {preview.cartTotal}
                  </p>
                </div>
                <a
                  href={ctaHref}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(ctaHref);
                  }}
                  className="btn-touch inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#3B5BFF] hover:bg-[#2d4be8] text-white text-xs sm:text-[13px] font-medium px-4 py-2.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{preview.checkoutLabel}</span>
                  <ArrowRight size={14} aria-hidden="true" />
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
          const duration = 800;
          const step = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setCount(Math.round(eased * value));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.25 }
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

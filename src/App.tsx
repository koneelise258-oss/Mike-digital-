import { Suspense, lazy, useCallback, useEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { WhatsAppFab } from "./components/WhatsAppFab";
import { useSiteConfig } from "./context/SiteConfigContext";

const HomePage = lazy(() => import("./pages/HomePage"));
const StartPage = lazy(() => import("./pages/StartPage"));
const ThanksPage = lazy(() => import("./pages/ThanksPage"));
const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));
const ModelsPage = lazy(() => import("./pages/ModelsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const { brand } = useSiteConfig();
  const lenisRef = useRef<Lenis | null>(null);
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const isAdmin = pathname.startsWith("/admin");

  // Compatibilité avec d'éventuels anciens liens #admin
  useEffect(() => {
    if (hash === "#admin" && !isAdmin) {
      navigate("/admin", { replace: true });
    }
  }, [hash, isAdmin, navigate]);

  // Lenis actif uniquement sur les pages publiques (scroll natif dans l'espace admin)
  useEffect(() => {
    if (isAdmin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAdmin]);

  const scrollToHash = useCallback((target: string) => {
    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -12 });
    else el.scrollIntoView({ behavior: "smooth" });
  }, []);

  /** href : "#offres" (ancre de l'accueil) ou "/commencer" (page). */
  const handleNavigate = useCallback(
    (href: string) => {
      if (href.startsWith("#")) {
        if (pathname === "/") scrollToHash(href);
        else navigate(`/${href}`);
        return;
      }
      navigate(href);
    },
    [pathname, navigate, scrollToHash]
  );

  // Titre d'onglet dynamique selon la route
  useEffect(() => {
    const titles: Record<string, string> = {
      "/": `${brand} — Sites vitrines & boutiques en ligne pour commerçants`,
      "/nos-creations": `Nos créations & Avis clients · ${brand}`,
      "/portfolio": `Nos créations & Avis clients · ${brand}`,
      "/commencer": `Démarrer mon projet · ${brand}`,
      "/merci": `Demande reçue · ${brand}`,
      "/modeles": `Modèles de sites · ${brand}`,
      "/a-propos": `À propos · ${brand}`,
      "/mentions-legales": `Mentions légales · ${brand}`,
      "/confidentialite": `Confidentialité · ${brand}`,
      "/cgv": `CGV · ${brand}`,
    };
    if (isAdmin) {
      document.title = `Espace Admin · ${brand}`;
    } else {
      document.title = titles[pathname] ?? `${brand}`;
    }
  }, [pathname, isAdmin, brand]);

  // À chaque changement de page : retour en haut (ou vers l'ancre), puis recalcul des ScrollTrigger
  useEffect(() => {
    if (isAdmin) return;
    const t = window.setTimeout(() => {
      if (hash) scrollToHash(hash);
      else if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      ScrollTrigger.refresh();
    }, 150);
    return () => window.clearTimeout(t);
  }, [pathname, hash, isAdmin, scrollToHash]);

  return (
    <div className="min-h-[100dvh] bg-[#F6F5F2] text-[#0E0E10] selection:bg-[#3B5BFF]/15 selection:text-[#0E0E10]">
      {/* Filtre SVG #lens (desktop Chromium uniquement, scale max = 10, aucun feColorMatrix) */}
      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <filter id="lens" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008"
            numOctaves="1"
            seed="3"
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="10"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      {!isAdmin && <Navbar onNavigate={handleNavigate} />}

      <main>
        <Suspense fallback={<div className="min-h-[60dvh]" aria-hidden="true" />}>
          <Routes>
            <Route path="/" element={<HomePage onNavigate={handleNavigate} />} />
            <Route path="/commencer" element={<StartPage />} />
            <Route path="/merci" element={<ThanksPage />} />
            <Route path="/nos-creations" element={<PortfolioPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/modeles" element={<ModelsPage />} />
            <Route path="/a-propos" element={<AboutPage />} />
            <Route path="/mentions-legales" element={<LegalPage kind="mentions" />} />
            <Route path="/confidentialite" element={<LegalPage kind="privacy" />} />
            <Route path="/cgv" element={<LegalPage kind="cgv" />} />
            <Route path="/admin/*" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      {!isAdmin && <Footer onNavigate={handleNavigate} />}
      {!isAdmin && <WhatsAppFab />}
    </div>
  );
}

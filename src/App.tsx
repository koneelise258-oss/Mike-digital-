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
const BranchesPage = lazy(() => import("./pages/BranchesPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const PaymentPage = lazy(() => import("./pages/PaymentPage"));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const { brand } = useSiteConfig();
  const lenisRef = useRef<Lenis | null>(null);
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const isAdmin = pathname.startsWith("/gestion-md");

  // Raccourci clavier discret (Ctrl+Shift+A / Cmd+Shift+A) pour accéder à l'espace de gestion
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        navigate("/gestion-md");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  // Lenis actif uniquement sur les pages publiques (scroll natif dans l'espace admin)
  useEffect(() => {
    if (isAdmin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      respectReducedMotion: true,
    });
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

  // Métadonnées SEO, Open Graph et canonical dynamiques selon la route
  useEffect(() => {
    const pageMeta: Record<string, { title: string; description: string }> = {
      "/": {
        title: `${brand} — Sites vitrines & boutiques en ligne pour commerçants`,
        description:
          "Passe des ventes en DM à ta propre boutique en ligne avec catalogue et paiement sécurisé. Sites vitrines et e-commerce livrés clé en main.",
      },
      "/nos-creations": {
        title: `Nos créations & Avis clients · ${brand}`,
        description: `Découvre les sites vitrines, boutiques en ligne et retours clients réalisés avec ${brand}.`,
      },
      "/portfolio": {
        title: `Nos créations & Avis clients · ${brand}`,
        description: `Découvre les sites vitrines, boutiques en ligne et retours clients réalisés avec ${brand}.`,
      },
      "/commencer": {
        title: `Démarrer mon projet · ${brand}`,
        description: `Décris ton besoin en 3 minutes et reçois une proposition claire pour ton site vitrine ou boutique e-commerce avec ${brand}.`,
      },
      "/paiement": {
        title: `Paiement sécurisé des formules · ${brand}`,
        description: `Règle ta formule ${brand} par Google Pay, PayPal ou Mobile Money Côte d'Ivoire (Orange Money, MTN MoMo, Moov Money, Wave).`,
      },
      "/merci": {
        title: `Demande reçue · ${brand}`,
        description: `Confirmation de réception de ta demande de projet ${brand}.`,
      },
      "/modeles": {
        title: `Modèles de sites · ${brand}`,
        description: `Inspire-toi de nos modèles pour ton site vitrine ou boutique en ligne ${brand}.`,
      },
      "/a-propos": {
        title: `À propos de MIKE · Fondée par Koné Massapi Béni Israël Élisé`,
        description: `Découvre l'histoire, la vision, la mission et l'organisation multi-branches de MIKE, fondée et dirigée par Koné Massapi Béni Israël Élisé.`,
      },
      "/nos-branches": {
        title: `Nos branches · MIKE`,
        description: `Organisation de l'entreprise MIKE autour de ses branches opérationnelles spécialisées, dont MIKE Digital.`,
      },
      "/contact": {
        title: `Contact et informations institutionnelles · MIKE`,
        description: `Coordonnées et points de contact officiels de l'entreprise MIKE et de sa branche numérique MIKE Digital.`,
      },
      "/mentions-legales": {
        title: `Mentions légales · MIKE`,
        description: `Mentions légales de l'entreprise MIKE (fondée par Koné Massapi Béni Israël Élisé) et cadre réglementaire applicable en Côte d'Ivoire.`,
      },
      "/confidentialite": {
        title: `Politique de confidentialité · MIKE`,
        description: `Politique de confidentialité et protection des données personnelles sur le site de MIKE (Loi n° 2013-450).`,
      },
      "/cgu": {
        title: `Conditions générales d'utilisation · MIKE`,
        description: `Conditions générales d'utilisation du site institutionnel de l'entreprise MIKE.`,
      },
      "/cgv": {
        title: `CGV · MIKE Digital`,
        description: `Conditions générales de vente des prestations de la branche MIKE Digital.`,
      },
    };

    const meta = isAdmin
      ? {
          title: `Espace Admin · ${brand}`,
          description: `Interface d'administration ${brand}.`,
        }
      : pageMeta[pathname] ?? {
          title: `${brand}`,
          description: `Sites vitrines et boutiques en ligne clé en main par ${brand}.`,
        };

    document.title = meta.title;

    const setMeta = (selector: string, attr: "name" | "property", key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMeta('meta[name="description"]', "name", "description", meta.description);
    setMeta('meta[property="og:title"]', "property", "og:title", meta.title);
    setMeta('meta[property="og:description"]', "property", "og:description", meta.description);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", meta.title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", meta.description);

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    const robotsValue = isAdmin || pathname === "/merci" ? "noindex, nofollow" : "index, follow";
    setMeta('meta[name="robots"]', "name", "robots", robotsValue);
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
            <Route path="/paiement" element={<PaymentPage />} />
            <Route path="/merci" element={<ThanksPage />} />
            <Route path="/nos-creations" element={<PortfolioPage />} />
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/modeles" element={<ModelsPage />} />
            <Route path="/a-propos" element={<AboutPage />} />
            <Route path="/nos-branches" element={<BranchesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/mentions-legales" element={<LegalPage kind="mentions" />} />
            <Route path="/confidentialite" element={<LegalPage kind="privacy" />} />
            <Route path="/cgu" element={<LegalPage kind="cgu" />} />
            <Route path="/cgv" element={<LegalPage kind="cgv" />} />
            <Route path="/gestion-md/*" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      {!isAdmin && <Footer onNavigate={handleNavigate} />}
      {!isAdmin && <WhatsAppFab />}
    </div>
  );
}

# PROMPT V4 — Mike Digital : pages dédiées, parcours « Commencer mon site », envoi des demandes

> À coller dans Google AI Studio, **dans le projet existant** (React + TypeScript + Vite + Tailwind v4 + Firebase). Ne recrée pas le projet. Base de design : le site actuel (fond `#F6F5F2`, texte `#0E0E10`, accent `#3B5BFF`, police Inter, verre limité aux 5 éléments déjà définis). Ce prompt **ajoute** des pages et un parcours de demande ; il ne refait pas la page d'accueil.

---

## 0. Constats sur le projet actuel : à vérifier et corriger d'abord

Ces points viennent de l'analyse du zip exporté. **Vérifie chacun dans le projet courant** : s'il est déjà corrigé, ne touche à rien.

1. **`MERCHANT_CONTENT` n'existe plus.** Tous les composants (Navbar, Hero, Pricing, FAQ, Footer, Flow, ProblemSolution, SectorMarquee, ContactSection) importent `MERCHANT_CONTENT` depuis `siteContent.ts`, mais ce fichier n'exporte plus que `DEFAULT_SITE_CONFIG` et `mergeSiteConfig`. Le build casse. → Corrigé en 2.2 (contexte React branché sur Firestore).
2. **Le formulaire de contact n'envoie rien.** `ContactSection.handleSubmit` affiche « Demande bien reçue » mais n'appelle jamais `submitLead`. Les demandes sont perdues. → Remplacé par le parcours `/commencer` (section 3) et la vraie sauvegarde (section 4).
3. **Firebase mal câblé.** `firebase` n'est pas dans `package.json`, et `firestore.rules` est **vide** (comme `security_spec.md` et `firebase-blueprint.json`). → Règles complètes en section 5, à publier dans la console Firebase.
4. **Le logo envoyé depuis l'espace admin ne s'affiche pas.** `BrandMark.tsx` existe mais ni la Navbar ni le Footer ne l'utilisent (point bleu codé en dur). → Corrigé en 2.5.
5. **L'espace admin n'est pas dans le zip** (aucun composant admin, aucune route). S'il existe dans le projet courant, **garde-le tel quel** et applique seulement la section 6. S'il n'existe pas, crée-le comme décrit en 6.

## 1. Ce qui est validé : ne pas y toucher

- Le design : palette claire, accent bleu `#3B5BFF`, Inter, cartes `.card-solid`, règle « verre uniquement sur navbar, carte hero, carte de prix centrale, CTA principal, menu mobile ».
- Les sections Hero, Marquee, Problème/Solution, FlowSection (motion design), Offres, FAQ, leur contenu et leurs animations.
- L'espace admin existant (connexion Google, modification du logo et des textes via `saveSiteConfig`).
- Les fichiers `logoUtils.ts`, `BrandMark.tsx`, `ErrorBoundary.tsx`.

## 2. Architecture : vraies pages et navigation

La page d'accueil reste une page unique. **« Commencer mon site » quitte le bas de la page d'accueil** : il devient la page `/commencer`.

| Route | Contenu |
|---|---|
| `/` | Accueil actuel, avec une bande d'appel à l'action en bas (au lieu du formulaire) |
| `/commencer` | Parcours de demande en 7 étapes animées (section 3) |
| `/merci` | Confirmation après envoi (section 4) |
| `/modeles` | Modèles de boutiques par secteur (section 7) |
| `/a-propos` | Qui est derrière Mike Digital (section 7) |
| `/mentions-legales`, `/confidentialite`, `/cgv` | Pages légales (section 7) |
| `/admin` | Espace administrateur existant, sans Navbar ni Footer publics |
| `*` | Page 404 |

### 2.1 Dépendances

`npm i react-router-dom firebase` (`motion`, `gsap`, `lenis` et `lucide-react` sont déjà installés).

Routage : utilise `BrowserRouter`. Le serveur doit renvoyer `index.html` pour toute URL inconnue (sinon recharger `/commencer` donne une erreur 404). Si l'hébergement ne le permet pas, passe sur `HashRouter` et signale-le.

### 2.2 `src/context/SiteConfigContext.tsx` : nouveau fichier

Les textes viennent de Firestore (modifiables dans l'admin) avec les valeurs par défaut en secours, donc **aucun flash** au chargement.

```tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_SITE_CONFIG, mergeSiteConfig, type SiteConfigData } from "../data/siteContent";
import { subscribeSiteConfig } from "../lib/firebase";

const SiteConfigContext = createContext<SiteConfigData>(DEFAULT_SITE_CONFIG);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfigData>(() => mergeSiteConfig(null));

  useEffect(() => {
    const unsubscribe = subscribeSiteConfig(setConfig, (err) => console.error(err));
    return unsubscribe;
  }, []);

  return <SiteConfigContext.Provider value={config}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig(): SiteConfigData {
  return useContext(SiteConfigContext);
}
```

Dans **chaque composant** qui utilise `MERCHANT_CONTENT`, remplace l'import et la ligne de déstructuration :

```tsx
// avant : const { hero } = MERCHANT_CONTENT;
const { content } = useSiteConfig();
const { hero } = content;
// Navbar et Footer : const config = useSiteConfig(); const { nav } = config.content;
```

### 2.3 `src/main.tsx` : remplacer

```tsx
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/liquid-glass.css";
import "./index.css";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SiteConfigProvider } from "./context/SiteConfigContext";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <BrowserRouter>
      <SiteConfigProvider>
        <App />
      </SiteConfigProvider>
    </BrowserRouter>
  </ErrorBoundary>
);
```

### 2.4 `src/App.tsx` : remplacer (garde le filtre SVG `#lens` existant)

Lenis et le comportement de scroll sont conservés. Les liens `#ancre` fonctionnent aussi depuis les autres pages (`/#offres`).

```tsx
import { Suspense, lazy, useCallback, useEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { WhatsAppFab } from "./components/WhatsAppFab";

const HomePage = lazy(() => import("./pages/HomePage"));
const StartPage = lazy(() => import("./pages/StartPage"));
const ThanksPage = lazy(() => import("./pages/ThanksPage"));
const ModelsPage = lazy(() => import("./pages/ModelsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const AdminPage = lazy(() => import("./pages/AdminPage")); // composant admin EXISTANT, à brancher ici

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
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
  }, []);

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

  // À chaque changement de page : retour en haut (ou vers l'ancre), puis recalcul des ScrollTrigger
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (hash) scrollToHash(hash);
      else if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      ScrollTrigger.refresh();
    }, 150);
    return () => window.clearTimeout(t);
  }, [pathname, hash, scrollToHash]);

  return (
    <div className="min-h-[100dvh] bg-[#F6F5F2] text-[#0E0E10] selection:bg-[#3B5BFF]/15 selection:text-[#0E0E10]">
      {/* ← garde ici le <svg> du filtre #lens existant */}

      {!isAdmin && <Navbar onNavigate={handleNavigate} />}

      <main>
        <Suspense fallback={<div className="min-h-[60dvh]" aria-hidden="true" />}>
          <Routes>
            <Route path="/" element={<HomePage onNavigate={handleNavigate} />} />
            <Route path="/commencer" element={<StartPage />} />
            <Route path="/merci" element={<ThanksPage />} />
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
```

### 2.5 Modifications des composants existants

**Navbar.tsx**
- Logo : remplace les deux blocs « point bleu + `{brand}` » (barre et menu mobile) par `<BrandMark config={config} />` (le logo de l'admin s'affiche enfin).
- CTA (barre et menu mobile) : `href="/commencer"` et `onClick={(e) => handleLinkClick(e, "/commencer")}`. Les liens `nav.links` restent tels quels ; ceux qui commencent par `/` ouvrent une page, ceux qui commencent par `#` scrollent sur l'accueil.

**Hero.tsx** : les deux liens « Créer mon site maintenant » qui pointent vers `#contact` (attribut `href` et `onNavigate("#contact")`) deviennent `/commencer`. Le lien secondaire `#methode` reste.

**PricingSection.tsx** : `onSelectOffer` reçoit désormais l'**id** de la formule : `onSelect={() => onSelectOffer(tier.id)}` (et le type de la prop : `(offerId: string) => void`).

**Footer.tsx** : `BrandMark` à la place du point bleu, et ajoute sous la navigation une ligne de liens, avec `onNavigate` :

```tsx
const MORE_LINKS = [
  { label: "Modèles", href: "/modeles" },
  { label: "À propos", href: "/a-propos" },
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "Confidentialité", href: "/confidentialite" },
  { label: "CGV", href: "/cgv" },
];
// <nav aria-label="Informations">{MORE_LINKS.map(l => <a href={l.href} onClick={(e) => { e.preventDefault(); onNavigate(l.href); }} className="text-xs text-[#6B6B72] hover:text-[#0E0E10]">{l.label}</a>)}</nav>
```

**siteContent.ts** (valeurs par défaut)
- `nav.links` : ajoute `{ id: "modeles", label: "Modèles", href: "/modeles" }` entre « Offres » et « FAQ ».
- `footer` : ajoute le champ `whatsapp: ""` (dans l'interface `SiteEditorContent.footer` **et** dans les défauts). Vide = les options WhatsApp sont masquées partout. Format attendu : numéro international sans `+` ni espaces (ex. `33612345678`).
- `finalCta` : nouveaux textes (voir section 8). Garde `fields`, `errors`, `successTitle`, etc. dans le type pour ne pas casser l'admin.

### 2.6 `src/pages/HomePage.tsx` et `src/components/CtaBand.tsx` : nouveaux fichiers

Supprime `ContactSection` de la page d'accueil (le fichier peut être supprimé).

```tsx
// src/pages/HomePage.tsx
import { useNavigate } from "react-router-dom";
import { Hero } from "../components/Hero";
import { SectorMarquee } from "../components/SectorMarquee";
import { ProblemSolution } from "../components/ProblemSolution";
import { FlowSection } from "../components/FlowSection";
import { PricingSection } from "../components/PricingSection";
import { FaqAccordion } from "../components/FaqAccordion";
import { CtaBand } from "../components/CtaBand";

export default function HomePage({ onNavigate }: { onNavigate: (href: string) => void }) {
  const navigate = useNavigate();
  return (
    <>
      <Hero onNavigate={onNavigate} />
      <SectorMarquee />
      <ProblemSolution />
      <FlowSection />
      <PricingSection onSelectOffer={(id) => navigate(`/commencer?offre=${id}`)} />
      <FaqAccordion />
      <CtaBand onStart={() => navigate("/commencer")} />
    </>
  );
}
```

```tsx
// src/components/CtaBand.tsx : bande sombre solide, sans verre
import { ArrowRight } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

export function CtaBand({ onStart }: { onStart: () => void }) {
  const { finalCta } = useSiteConfig().content;
  return (
    <section id="contact" className="py-20 sm:py-28 bg-[#F6F5F2]">
      <div className="max-w-[960px] mx-auto px-4 sm:px-6">
        <div className="rounded-[28px] bg-[#0E0E10] text-white p-7 sm:p-12 sm:flex sm:items-center sm:justify-between gap-10">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#8FA2FF] mb-3">{finalCta.eyebrow}</p>
            <h2 className="text-[clamp(1.85rem,3.8vw,2.9rem)] font-semibold leading-[1.08] mb-3">{finalCta.title}</h2>
            <p className="text-base text-white/70 leading-relaxed">{finalCta.subtitle}</p>
          </div>
          <div className="mt-8 sm:mt-0 shrink-0 flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={onStart}
              className="btn-touch inline-flex items-center justify-center gap-2.5 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-[15px] font-semibold px-7 py-3.5 transition-colors cursor-pointer"
            >
              <span>{finalCta.submit}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className="text-xs text-white/55">{finalCta.directNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

## 3. La page `/commencer` : le parcours en 7 étapes

**Principe** : une question par écran, des choix à toucher plutôt qu'à taper, une barre de progression, des transitions animées, un brouillon enregistré sur l'appareil (le visiteur peut fermer la page et reprendre). Aucun verre dans cette page (la navbar mise à part) : cartes `.card-solid`, bouton principal bleu.

| # | Étape | Saisie |
|---|---|---|
| 1 | Type de site | Boutique en ligne / Site vitrine / Sur mesure / Je ne sais pas |
| 2 | Activité | Mode, Beauté, Food, Artisanat, Bijoux, Bien-être, Services, Autre (précision) |
| 3 | Projet | Description libre, nombre de produits (sauf vitrine), ce qu'il a déjà (logo, photos, domaine, textes) |
| 4 | Formule | Les 3 formules de `content.offers.tiers` (prix et délai affichés) |
| 5 | Budget et délai | Deux groupes de puces |
| 6 | Coordonnées | Nom, e-mail ou WhatsApp, Instagram/TikTok (optionnel) |
| 7 | Récapitulatif et envoi | Récap modifiable, choix du canal d'envoi, consentement |

Préremplissage par l'URL : `/commencer?offre=ecommerce` (depuis les cartes de prix : type et formule choisis, démarre à l'étape 2) et `/commencer?categorie=mode` (depuis la page Modèles).

### 3.1 `src/lib/wizard.ts` : nouveau fichier (données, brouillon, messages)

```ts
import {
  Briefcase, Gem, Heart, Lightbulb, Mail, MessageCircle, Palette, Send, Shirt,
  ShoppingBag, Sparkles, Store, Utensils, type LucideIcon,
} from "lucide-react";

export interface Option { id: string; label: string; hint?: string; icon?: LucideIcon }
export type Channel = "admin" | "whatsapp" | "email";
export const STEP_COUNT = 7;

export const SITE_TYPES: Option[] = [
  { id: "ecommerce", label: "Une boutique en ligne", hint: "Catalogue, panier et paiement en ligne.", icon: ShoppingBag },
  { id: "vitrine", label: "Un site vitrine", hint: "Présenter ton activité et recevoir des demandes.", icon: Store },
  { id: "sur-mesure", label: "Un projet sur mesure", hint: "Besoins spécifiques : réservation, fidélité, connexions…", icon: Sparkles },
  { id: "unsure", label: "Je ne sais pas encore", hint: "On te conseille la bonne formule.", icon: Lightbulb },
];

export const CATEGORIES: Option[] = [
  { id: "mode", label: "Mode & prêt-à-porter", icon: Shirt },
  { id: "beaute", label: "Beauté & cosmétiques", icon: Sparkles },
  { id: "food", label: "Food & traiteur", icon: Utensils },
  { id: "artisanat", label: "Artisanat & déco", icon: Palette },
  { id: "bijoux", label: "Bijoux & accessoires", icon: Gem },
  { id: "bien-etre", label: "Bien-être & soins", icon: Heart },
  { id: "services", label: "Services & coaching", icon: Briefcase },
  { id: "autre", label: "Autre activité", icon: Lightbulb },
];

export const PRODUCT_COUNTS: Option[] = [
  { id: "1-10", label: "1 à 10" },
  { id: "10-50", label: "10 à 50" },
  { id: "50+", label: "Plus de 50" },
];

export const ASSETS: Option[] = [
  { id: "logo", label: "Un logo" },
  { id: "photos", label: "Des photos de mes produits" },
  { id: "domain", label: "Un nom de domaine" },
  { id: "texts", label: "Des textes de présentation" },
  { id: "none", label: "Rien pour l’instant" },
];

export const BUDGETS: Option[] = [
  { id: "lt-500", label: "Moins de 500 €" },
  { id: "500-900", label: "500 à 900 €" },
  { id: "900-1500", label: "900 à 1 500 €" },
  { id: "gt-1500", label: "Plus de 1 500 €" },
  { id: "discuss", label: "Je préfère en discuter" },
];

export const DEADLINES: Option[] = [
  { id: "asap", label: "Dès que possible" },
  { id: "2-weeks", label: "Sous 2 semaines" },
  { id: "1-month", label: "Dans le mois" },
  { id: "flexible", label: "Pas pressé(e)" },
];

export const CHANNELS: (Option & { id: Channel })[] = [
  { id: "admin", label: "Envoyer ma demande à Mike Digital", hint: "Recommandé : ta demande arrive tout de suite.", icon: Send },
  { id: "whatsapp", label: "L’envoyer aussi par WhatsApp", hint: "On ouvre WhatsApp avec ton message déjà prêt.", icon: MessageCircle },
  { id: "email", label: "L’envoyer aussi par e-mail", hint: "On ouvre ton e-mail avec ton message déjà prêt.", icon: Mail },
];

export interface WizardData {
  siteType: string;
  category: string;
  categoryOther: string;
  description: string;
  productCount: string;
  assets: string[];
  offerId: string;
  budget: string;
  deadline: string;
  name: string;
  contact: string;
  instagram: string;
  channel: Channel;
  consent: boolean;
  website: string; // piège anti-robot (champ caché, doit rester vide)
}

export const EMPTY_DRAFT: WizardData = {
  siteType: "", category: "", categoryOther: "", description: "", productCount: "", assets: [],
  offerId: "", budget: "", deadline: "", name: "", contact: "", instagram: "",
  channel: "admin", consent: false, website: "",
};

export const labelOf = (list: Option[], id: string) => list.find((o) => o.id === id)?.label ?? id;

export const categoryLabel = (d: WizardData) =>
  d.category === "autre" ? `Autre : ${d.categoryOther.trim()}` : labelOf(CATEGORIES, d.category);

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const isPhone = (v: string) => /^[+\d\s().-]{7,}$/.test(v.trim());

export function canContinue(step: number, d: WizardData): boolean {
  switch (step) {
    case 0: return Boolean(d.siteType);
    case 1: return Boolean(d.category) && (d.category !== "autre" || d.categoryOther.trim().length >= 2);
    case 2: return d.description.trim().length >= 10;
    case 3: return Boolean(d.offerId);
    case 4: return Boolean(d.budget && d.deadline);
    case 5: return d.name.trim().length >= 2 && (isEmail(d.contact) || isPhone(d.contact));
    case 6: return d.consent;
    default: return false;
  }
}

/* ---- Brouillon enregistré sur l'appareil ---- */
const KEY = "md_wizard_v1";

export function loadDraft(): { data: WizardData; step: number } | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return { data: { ...EMPTY_DRAFT, ...p.data, consent: false, website: "" }, step: Number(p.step) || 0 };
  } catch {
    return null;
  }
}
export function saveDraft(data: WizardData, step: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ data: { ...data, consent: false, website: "" }, step }));
  } catch { /* stockage indisponible : on continue sans brouillon */ }
}
export function clearDraft() {
  try { localStorage.removeItem(KEY); } catch { /* rien */ }
}

/* ---- Référence de demande (ex. MD-K7P2QX) ---- */
export function makeRef(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "MD-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/* ---- Message prêt à envoyer (WhatsApp / e-mail) ---- */
export function buildLeadMessage(d: WizardData, ref: string, offerLabel: string): string {
  return [
    `Bonjour Mike Digital, voici ma demande (réf. ${ref}) :`,
    `• Type de site : ${labelOf(SITE_TYPES, d.siteType)}`,
    `• Activité : ${categoryLabel(d)}`,
    `• Formule : ${offerLabel}`,
    `• Budget : ${labelOf(BUDGETS, d.budget)}`,
    `• Délai souhaité : ${labelOf(DEADLINES, d.deadline)}`,
    d.productCount ? `• Nombre de produits : ${labelOf(PRODUCT_COUNTS, d.productCount)}` : "",
    d.assets.length ? `• J’ai déjà : ${d.assets.map((a) => labelOf(ASSETS, a)).join(", ")}` : "",
    `• Projet : ${d.description.trim()}`,
    d.instagram.trim() ? `• Instagram / TikTok : ${d.instagram.trim()}` : "",
    `• Nom : ${d.name.trim()}`,
    `• Contact : ${d.contact.trim()}`,
  ].filter(Boolean).join("\n");
}

export const whatsappUrl = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export const mailtoUrl = (email: string, subject: string, body: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
```

### 3.2 `src/pages/StartPage.tsx` : nouveau fichier

Animations : changement d'étape avec glissement latéral selon le sens (avant/arrière), barre de progression en `scaleX`, choix qui apparaissent en cascade, pastille de validation qui « pop » sur le choix sélectionné, retour tactile au toucher. Tout est coupé si `prefers-reduced-motion`. On n'anime que `transform` et `opacity`.

```tsx
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Loader2, Send } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { submitLead } from "../lib/firebase";
import type { OfferTier } from "../data/siteContent";
import {
  ASSETS, BUDGETS, CATEGORIES, CHANNELS, DEADLINES, EMPTY_DRAFT, PRODUCT_COUNTS, SITE_TYPES, STEP_COUNT,
  buildLeadMessage, canContinue, categoryLabel, clearDraft, labelOf, loadDraft, mailtoUrl, makeRef,
  saveDraft, whatsappUrl, type Channel, type Option, type WizardData,
} from "../lib/wizard";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STEPS = [
  { title: "Quel type de site veux-tu ?", hint: "Choisis ce qui ressemble le plus à ton besoin." },
  { title: "Que vends-tu ?", hint: "Ça nous aide à te proposer le bon design." },
  { title: "Raconte-nous ton projet", hint: "Quelques phrases suffisent. Pas besoin d’être précis." },
  { title: "Quelle formule te convient ?", hint: "Tu pourras en changer après notre échange." },
  { title: "Budget et délai", hint: "Pour qu’on te propose quelque chose de réaliste." },
  { title: "Comment te joindre ?", hint: "Pour t’envoyer ta proposition." },
  { title: "Tout est bon ?", hint: "Vérifie ta demande avant de l’envoyer." },
];

const ERRORS = [
  "Choisis une option pour continuer.",
  "Choisis ton activité (et précise-la si tu as coché « Autre »).",
  "Décris ton projet en une phrase au moins (10 caractères).",
  "Choisis une formule pour continuer.",
  "Choisis un budget et un délai.",
  "Indique ton nom et un e-mail ou un numéro WhatsApp valide.",
  "Coche la case pour pouvoir envoyer ta demande.",
];

const listVariants = { center: { transition: { staggerChildren: 0.05 } } };
const itemVariants = { enter: { opacity: 0, y: 12 }, center: { opacity: 1, y: 0 } };
const itemStatic = { enter: { opacity: 1, y: 0 }, center: { opacity: 1, y: 0 } };

const inputCls =
  "w-full min-h-[48px] rounded-2xl bg-[#F6F5F2] border border-black/10 px-4 py-3 text-base text-[#0E0E10] placeholder:text-[#6B6B72]/70 focus:outline-none focus:border-[#3B5BFF]";

function init(params: URLSearchParams, tiers: OfferTier[]) {
  const draft = loadDraft();
  let data: WizardData = draft ? draft.data : { ...EMPTY_DRAFT };
  let step = draft ? draft.step : 0;
  const tier = tiers.find((t) => t.id === params.get("offre"));
  if (tier) {
    data = { ...data, siteType: tier.id, offerId: tier.id };
    if (step < 1) step = 1;
  }
  const cat = params.get("categorie");
  if (cat && CATEGORIES.some((c) => c.id === cat)) data = { ...data, category: cat };
  return { data, step: Math.min(Math.max(step, 0), STEP_COUNT - 1) };
}

/* ---------- Petits composants ---------- */
function Choice(props: {
  selected: boolean; onClick: () => void; label: string; hint?: string; meta?: string; badge?: string;
  icon?: Option["icon"];
}) {
  const reduce = useReducedMotion();
  const Icon = props.icon;
  return (
    <motion.button
      type="button"
      variants={reduce ? itemStatic : itemVariants}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      onClick={props.onClick}
      aria-pressed={props.selected}
      className={`btn-touch relative w-full text-left rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5 cursor-pointer transition-colors ${
        props.selected ? "border-[#3B5BFF] bg-[#3B5BFF]/[0.06]" : "border-black/10 bg-white hover:border-black/25"
      }`}
    >
      {Icon && (
        <span className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${props.selected ? "bg-[#3B5BFF] text-white" : "bg-[#F6F5F2] text-[#0E0E10]"}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1 pr-7">
        <span className="flex items-center gap-2">
          <span className="text-[15px] font-semibold text-[#0E0E10]">{props.label}</span>
          {props.badge && <span className="text-[11px] font-semibold text-[#3B5BFF]">{props.badge}</span>}
        </span>
        {props.hint && <span className="block text-[13px] text-[#6B6B72] mt-0.5">{props.hint}</span>}
        {props.meta && <span className="block text-[13px] font-semibold text-[#0E0E10] mt-1.5 tabular-nums">{props.meta}</span>}
      </span>
      <AnimatePresence>
        {props.selected && (
          <motion.span
            key="check"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: reduce ? 0 : 0.18 }}
            className="absolute top-3 right-3 w-6 h-6 rounded-full bg-[#3B5BFF] text-white flex items-center justify-center"
          >
            <Check size={14} aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`btn-touch rounded-full border px-4 py-2.5 text-[14px] font-medium cursor-pointer transition-colors active:scale-[0.97] ${
        selected ? "bg-[#0E0E10] border-[#0E0E10] text-white" : "bg-white border-black/12 text-[#0E0E10] hover:border-black/30"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------- Page ---------- */
export default function StartPage() {
  const { content } = useSiteConfig();
  const { footer } = content;
  const tiers = content.offers.tiers;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const reduce = useReducedMotion();

  const [initial] = useState(() => init(params, tiers));
  const [data, setData] = useState<WizardData>(initial.data);
  const [step, setStep] = useState(initial.step);
  const [dir, setDir] = useState(1);
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [fallbackMessage, setFallbackMessage] = useState("");
  const autoRef = useRef<number | undefined>(undefined);

  useEffect(() => { saveDraft(data, step); }, [data, step]);
  useEffect(() => () => window.clearTimeout(autoRef.current), []);

  const shift = reduce ? 0 : 36;
  const stepVariants = {
    enter: (d: number) => ({ opacity: 0, x: d * shift }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: d * -shift }),
  };

  const tier = tiers.find((t) => t.id === data.offerId);
  const set = <K extends keyof WizardData>(key: K, value: WizardData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const goTo = (i: number) => { setTouched(false); setDir(i < step ? -1 : 1); setStep(i); };
  const next = () => {
    setTouched(true);
    if (!canContinue(step, data)) return;
    setTouched(false); setDir(1); setStep((s) => Math.min(s + 1, STEP_COUNT - 1));
  };
  const back = () => { setTouched(false); setDir(-1); setStep((s) => Math.max(s - 1, 0)); };

  // Passage automatique à l'étape suivante après un choix unique (sauf si le visiteur a déjà bougé)
  const autoAdvance = (from: number) => {
    window.clearTimeout(autoRef.current);
    autoRef.current = window.setTimeout(() => {
      setDir(1); setTouched(false);
      setStep((s) => (s === from ? s + 1 : s));
    }, reduce ? 0 : 280);
  };
  const pickType = (id: string) => {
    setData((d) => ({ ...d, siteType: id, offerId: id === "unsure" ? "ecommerce" : id }));
    autoAdvance(0);
  };
  const pickCategory = (id: string) => { set("category", id); if (id !== "autre") autoAdvance(1); };

  const toggleAsset = (id: string) =>
    setData((d) => {
      if (id === "none") return { ...d, assets: d.assets.includes("none") ? [] : ["none"] };
      const base = d.assets.filter((a) => a !== "none");
      return { ...d, assets: base.includes(id) ? base.filter((a) => a !== id) : [...base, id] };
    });

  const channelOptions = CHANNELS.filter(
    (c) => c.id === "admin" || (c.id === "whatsapp" && footer.whatsapp) || (c.id === "email" && footer.email)
  );
  const channel: Channel = channelOptions.some((c) => c.id === data.channel) ? data.channel : "admin";

  const submit = async () => {
    setTouched(true);
    if (!canContinue(STEP_COUNT - 1, data) || sending) return;

    const ref = makeRef();
    const offerLabel = tier ? `${tier.name} (${tier.price})` : data.offerId;
    const message = buildLeadMessage(data, ref, offerLabel);
    const state = { ref, name: data.name.trim(), channel, message };

    // Champ piège rempli = robot : on simule un succès sans rien enregistrer
    if (data.website) { navigate("/merci", { state }); return; }

    setSending(true);
    setError("");
    try {
      await submitLead({
        ref,
        name: data.name,
        contact: data.contact,
        offer: offerLabel,
        instagram: data.instagram,
        message: data.description,
        siteType: labelOf(SITE_TYPES, data.siteType),
        category: categoryLabel(data),
        productCount: data.productCount ? labelOf(PRODUCT_COUNTS, data.productCount) : "",
        assets: data.assets.map((a) => labelOf(ASSETS, a)),
        budget: labelOf(BUDGETS, data.budget),
        deadline: labelOf(DEADLINES, data.deadline),
        channel,
      });
      clearDraft();
      navigate("/merci", { state });
    } catch {
      setFallbackMessage(message);
      setError("L’envoi n’a pas abouti. Vérifie ta connexion et réessaie, ou envoie ta demande directement :");
    } finally {
      setSending(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step === STEP_COUNT - 1) void submit();
    else next();
  };

  const rows = [
    { label: "Type de site", value: labelOf(SITE_TYPES, data.siteType), step: 0 },
    { label: "Activité", value: categoryLabel(data), step: 1 },
    { label: "Projet", value: data.description.trim(), step: 2 },
    { label: "Formule", value: tier ? `${tier.name} · ${tier.price}` : "—", step: 3 },
    { label: "Budget", value: labelOf(BUDGETS, data.budget), step: 4 },
    { label: "Délai", value: labelOf(DEADLINES, data.deadline), step: 4 },
    { label: "Contact", value: `${data.name.trim()} · ${data.contact.trim()}`, step: 5 },
  ];

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <motion.div variants={listVariants} className="grid gap-3">
            {SITE_TYPES.map((o) => (
              <Choice key={o.id} icon={o.icon} label={o.label} hint={o.hint} selected={data.siteType === o.id} onClick={() => pickType(o.id)} />
            ))}
          </motion.div>
        );
      case 1:
        return (
          <div className="space-y-4">
            <motion.div variants={listVariants} className="grid gap-3 sm:grid-cols-2">
              {CATEGORIES.map((o) => (
                <Choice key={o.id} icon={o.icon} label={o.label} selected={data.category === o.id} onClick={() => pickCategory(o.id)} />
              ))}
            </motion.div>
            {data.category === "autre" && (
              <div>
                <label htmlFor="wz-other" className="block text-xs font-medium mb-2">Précise ton activité</label>
                <input id="wz-other" type="text" maxLength={60} value={data.categoryOther}
                  onChange={(e) => set("categoryOther", e.target.value)} placeholder="Ex. Fleuriste, librairie…" className={inputCls} />
              </div>
            )}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="wz-desc" className="block text-xs font-medium mb-2">Ton projet en quelques phrases</label>
              <textarea id="wz-desc" rows={4} maxLength={1000} value={data.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Ex. Je vends des vêtements et des cosmétiques, environ 25 produits, sur Instagram et WhatsApp."
                className={`${inputCls} resize-y min-h-[120px]`} />
              <p className="mt-1.5 text-xs text-[#6B6B72] text-right tabular-nums">{data.description.length}/1000</p>
            </div>
            {data.siteType !== "vitrine" && (
              <div>
                <p className="text-xs font-medium mb-3">Combien de produits environ ?</p>
                <div className="flex flex-wrap gap-2.5">
                  {PRODUCT_COUNTS.map((o) => (
                    <Chip key={o.id} selected={data.productCount === o.id} onClick={() => set("productCount", o.id)}>{o.label}</Chip>
                  ))}
                </div>
              </div>
            )}
            <div>
              <p className="text-xs font-medium mb-3">Qu’as-tu déjà ? (plusieurs choix possibles)</p>
              <div className="flex flex-wrap gap-2.5">
                {ASSETS.map((o) => (
                  <Chip key={o.id} selected={data.assets.includes(o.id)} onClick={() => toggleAsset(o.id)}>{o.label}</Chip>
                ))}
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <motion.div variants={listVariants} className="grid gap-3">
            {tiers.map((t) => (
              <Choice key={t.id} label={t.name} hint={t.subtitle} meta={`${t.price} · ${t.delivery}`}
                badge={t.featured ? "Populaire" : undefined} selected={data.offerId === t.id} onClick={() => set("offerId", t.id)} />
            ))}
          </motion.div>
        );
      case 4:
        return (
          <div className="space-y-7">
            <div>
              <p className="text-sm font-semibold mb-3">Ton budget</p>
              <div className="flex flex-wrap gap-2.5">
                {BUDGETS.map((o) => (<Chip key={o.id} selected={data.budget === o.id} onClick={() => set("budget", o.id)}>{o.label}</Chip>))}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold mb-3">Ton délai</p>
              <div className="flex flex-wrap gap-2.5">
                {DEADLINES.map((o) => (<Chip key={o.id} selected={data.deadline === o.id} onClick={() => set("deadline", o.id)}>{o.label}</Chip>))}
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-5">
            <div>
              <label htmlFor="wz-name" className="block text-xs font-medium mb-2">Ton prénom et nom</label>
              <input id="wz-name" type="text" autoComplete="name" maxLength={120} value={data.name}
                onChange={(e) => set("name", e.target.value)} placeholder="Ex. Awa Diallo" className={inputCls} />
            </div>
            <div>
              <label htmlFor="wz-contact" className="block text-xs font-medium mb-2">Ton e-mail ou numéro WhatsApp</label>
              <input id="wz-contact" type="text" inputMode="email" autoComplete="email" maxLength={160} value={data.contact}
                onChange={(e) => set("contact", e.target.value)} placeholder="awa@boutique.com ou +33 6 …" className={inputCls} />
            </div>
            <div>
              <label htmlFor="wz-insta" className="block text-xs font-medium mb-2">Ton @ Instagram / TikTok (optionnel)</label>
              <input id="wz-insta" type="text" maxLength={100} value={data.instagram}
                onChange={(e) => set("instagram", e.target.value)} placeholder="@maboutique" className={inputCls} />
            </div>
            {/* Piège anti-robot : invisible pour les humains */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={data.website}
              onChange={(e) => set("website", e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <dl className="divide-y divide-black/8 rounded-2xl border border-black/8 bg-[#F6F5F2]/60">
              {rows.map((r) => (
                <div key={r.label} className="flex items-start justify-between gap-4 px-4 py-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-[#6B6B72]">{r.label}</dt>
                    <dd className="text-[15px] text-[#0E0E10] break-words">{r.value}</dd>
                  </div>
                  <button type="button" onClick={() => goTo(r.step)} className="btn-touch shrink-0 text-sm font-medium text-[#3B5BFF] cursor-pointer">Modifier</button>
                </div>
              ))}
            </dl>
            <div>
              <p className="text-sm font-semibold mb-3">Comment veux-tu nous envoyer ta demande ?</p>
              <motion.div variants={listVariants} className="grid gap-3">
                {channelOptions.map((c) => (
                  <Choice key={c.id} icon={c.icon} label={c.label} hint={c.hint} selected={channel === c.id} onClick={() => set("channel", c.id)} />
                ))}
              </motion.div>
            </div>
            <label className="flex items-start gap-3 text-sm text-[#0E0E10] cursor-pointer">
              <input type="checkbox" checked={data.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#3B5BFF]" />
              <span>
                J’accepte que Mike Digital utilise ces informations pour répondre à ma demande.{" "}
                <Link to="/confidentialite" target="_blank" rel="noopener" className="underline">Politique de confidentialité</Link>
              </span>
            </label>
          </div>
        );
    }
  };

  const isLast = step === STEP_COUNT - 1;

  return (
    <div className="pt-28 pb-10 sm:pt-32 sm:pb-20 px-4 sm:px-6">
      <div className="max-w-[720px] mx-auto">
        <div className="flex items-center justify-between mb-5">
          <Link to="/" className="btn-touch inline-flex items-center gap-1.5 text-sm text-[#6B6B72] hover:text-[#0E0E10] transition-colors">
            <ArrowLeft size={16} aria-hidden="true" /> Retour au site
          </Link>
          <p className="text-sm text-[#6B6B72] tabular-nums" aria-live="polite">Étape {step + 1} sur {STEP_COUNT}</p>
        </div>

        <div className="h-1.5 rounded-full bg-black/8 overflow-hidden mb-6" role="progressbar" aria-label="Progression"
          aria-valuemin={1} aria-valuemax={STEP_COUNT} aria-valuenow={step + 1}>
          <motion.div className="h-full w-full origin-left rounded-full bg-[#3B5BFF]" initial={false}
            animate={{ scaleX: (step + 1) / STEP_COUNT }} transition={{ duration: reduce ? 0 : 0.4, ease: EASE }} />
        </div>

        <form onSubmit={onSubmit} noValidate>
          <div className="card-solid p-5 sm:p-8 overflow-hidden">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div key={step} custom={dir} variants={stepVariants} initial="enter" animate="center" exit="exit"
                transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}>
                <h1 className="text-[clamp(1.5rem,3.4vw,2.1rem)] font-semibold leading-[1.1] mb-2">{STEPS[step].title}</h1>
                <p className="text-[15px] text-[#6B6B72] mb-6">{STEPS[step].hint}</p>
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Barre d'actions : collée en bas sur mobile (sans verre) */}
          <div className="sticky bottom-0 z-30 -mx-4 mt-5 px-4 pt-3 bg-[#F6F5F2] border-t border-black/8 sm:static sm:mx-0 sm:px-0 sm:bg-transparent sm:border-0"
            style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
            {touched && !canContinue(step, data) && (
              <p role="alert" className="mb-3 flex items-center gap-1.5 text-xs text-red-600">
                <AlertCircle size={14} aria-hidden="true" /> <span>{ERRORS[step]}</span>
              </p>
            )}
            {error && (
              <div role="alert" className="mb-3 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p>{error}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {footer.whatsapp && (
                    <a href={whatsappUrl(footer.whatsapp, fallbackMessage)} target="_blank" rel="noopener noreferrer"
                      className="btn-touch inline-flex items-center rounded-full bg-[#0E0E10] px-4 text-white text-sm font-medium">WhatsApp</a>
                  )}
                  {footer.email && (
                    <a href={mailtoUrl(footer.email, "Nouvelle demande de site", fallbackMessage)}
                      className="btn-touch inline-flex items-center rounded-full bg-[#0E0E10] px-4 text-white text-sm font-medium">E-mail</a>
                  )}
                </div>
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={back} disabled={step === 0}
                className="btn-touch rounded-full px-5 text-sm font-medium text-[#0E0E10] cursor-pointer disabled:opacity-0 disabled:pointer-events-none">
                Retour
              </button>
              <button type="submit" disabled={sending}
                className="btn-touch inline-flex items-center justify-center gap-2.5 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] disabled:opacity-60 text-white text-[15px] font-semibold px-7 py-3.5 transition-colors cursor-pointer active:scale-[0.98]">
                {sending ? <Loader2 size={17} className="animate-spin" aria-hidden="true" /> : isLast ? <Send size={17} aria-hidden="true" /> : null}
                <span>{sending ? "Envoi…" : isLast ? "Envoyer ma demande" : "Continuer"}</span>
                {!isLast && !sending && <ArrowRight size={17} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
```

> Si TypeScript signale une erreur de typage sur `motion`, une icône `lucide-react` introuvable ou un variant, corrige localement en gardant le comportement décrit. Ne simplifie pas le parcours.

## 4. Envoi des demandes et page `/merci`

### 4.1 Principe : toujours enregistrer d'abord, puis proposer le canal choisi

Le visiteur choisit « Mike Digital seulement », « aussi par WhatsApp » ou « aussi par e-mail ». **Dans tous les cas la demande est enregistrée dans Firestore** (elle apparaît dans l'espace admin), parce que `wa.me` et `mailto:` ne font qu'ouvrir l'application du visiteur avec un message prérempli : rien n'est envoyé tant qu'il n'appuie pas lui-même sur « Envoyer ». Après l'enregistrement, la page `/merci` affiche un gros bouton « Envoyer aussi sur WhatsApp » ou « par e-mail » (un vrai clic du visiteur : aucun blocage de pop-up, notamment sur iPhone). **N'appelle jamais `window.open` après un `await`.**

Si l'enregistrement échoue (hors-ligne, règles) : message d'erreur et boutons WhatsApp / e-mail de secours avec le message complet (déjà dans `StartPage`). Une demande n'est jamais perdue.

### 4.2 `src/lib/firebase.ts` : remplacer `LeadRecord`, `submitLead` et le mapping de `subscribeLeads`

Supprime aussi la fonction `testConnection()` et son appel (elle lit un document interdit par les nouvelles règles).

```ts
export type LeadChannel = "admin" | "whatsapp" | "email";

export interface LeadRecord {
  id: string;
  ref: string;
  name: string;
  contact: string;
  offer: string;
  instagram: string;
  message: string;
  siteType: string;
  category: string;
  productCount: string;
  assets: string[];
  budget: string;
  deadline: string;
  channel: LeadChannel;
  status: "new" | "contacted" | "archived";
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LeadInput {
  ref: string; name: string; contact: string; offer: string; instagram: string; message: string;
  siteType: string; category: string; productCount: string; assets: string[];
  budget: string; deadline: string; channel: LeadChannel;
}

export async function submitLead(input: LeadInput): Promise<void> {
  const leadId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `leads/${leadId}`;
  try {
    await setDoc(doc(db, "leads", leadId), {
      ref: input.ref.slice(0, 20),
      name: input.name.trim().slice(0, 120),
      contact: input.contact.trim().slice(0, 160),
      offer: input.offer.trim().slice(0, 100),
      instagram: input.instagram.trim().slice(0, 100),
      message: input.message.trim().slice(0, 2000),
      siteType: input.siteType.slice(0, 60),
      category: input.category.slice(0, 100),
      productCount: input.productCount.slice(0, 60),
      assets: input.assets.slice(0, 8).map((a) => a.slice(0, 40)),
      budget: input.budget.slice(0, 60),
      deadline: input.deadline.slice(0, 60),
      channel: input.channel,
      status: "new",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
```

Dans `subscribeLeads`, le `map` retourne aussi les nouveaux champs (anciennes demandes comprises, donc avec valeurs par défaut) :

```ts
ref: String(data.ref ?? ""),
siteType: String(data.siteType ?? ""),
category: String(data.category ?? ""),
productCount: String(data.productCount ?? ""),
assets: Array.isArray(data.assets) ? data.assets.map(String) : [],
budget: String(data.budget ?? ""),
deadline: String(data.deadline ?? ""),
channel: data.channel === "whatsapp" || data.channel === "email" ? data.channel : "admin",
```

### 4.3 `src/pages/ThanksPage.tsx` : nouveau fichier

Animation : cercle puis coche qui se dessinent (SVG `pathLength`), contenu qui apparaît ensuite. Si la page est ouverte sans demande (pas d'état), redirection vers `/commencer`.

```tsx
import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Mail, MessageCircle } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { mailtoUrl, whatsappUrl, type Channel } from "../lib/wizard";

interface ThanksState { ref: string; name: string; channel: Channel; message: string }

export default function ThanksPage() {
  const location = useLocation();
  const state = location.state as ThanksState | null;
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { footer } = useSiteConfig().content;

  useEffect(() => {
    if (!state) navigate("/commencer", { replace: true });
  }, [state, navigate]);
  if (!state) return null;

  const firstName = state.name.split(" ")[0];
  const d = (s: number) => (reduce ? 0 : s);

  return (
    <div className="pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-[640px] mx-auto card-solid p-7 sm:p-12 text-center">
        <motion.svg viewBox="0 0 52 52" className="mx-auto mb-6 w-16 h-16" aria-hidden="true">
          <motion.circle cx="26" cy="26" r="24" fill="none" stroke="#3B5BFF" strokeWidth="2.5"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: d(0.6) }} />
          <motion.path d="M15 27l8 8 14-16" fill="none" stroke="#3B5BFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: d(0.4), delay: d(0.5) }} />
        </motion.svg>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: d(0.5), delay: d(0.8) }}>
          <h1 className="text-[clamp(1.7rem,4vw,2.4rem)] font-semibold leading-[1.1] mb-3">
            Merci {firstName}, ta demande est bien reçue !
          </h1>
          <p className="text-base text-[#6B6B72] leading-relaxed mb-2">
            Mike Digital étudie ton projet et te répond sous 24 h ouvrées avec une proposition claire : formule, prix et délai.
          </p>
          <p className="text-sm text-[#6B6B72] mb-8">
            Ta référence : <span className="font-semibold text-[#0E0E10] tabular-nums">{state.ref}</span>
          </p>

          {state.channel === "whatsapp" && footer.whatsapp && (
            <div className="mb-6">
              <a href={whatsappUrl(footer.whatsapp, state.message)} target="_blank" rel="noopener noreferrer"
                className="btn-touch inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0E0E10] text-white text-[15px] font-semibold px-7 py-3.5">
                <MessageCircle size={18} aria-hidden="true" /> Envoyer aussi sur WhatsApp
              </a>
              <p className="mt-2 text-xs text-[#6B6B72]">Ton message est déjà prêt : il te reste à appuyer sur « Envoyer ».</p>
            </div>
          )}
          {state.channel === "email" && footer.email && (
            <div className="mb-6">
              <a href={mailtoUrl(footer.email, `Demande de site ${state.ref}`, state.message)}
                className="btn-touch inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0E0E10] text-white text-[15px] font-semibold px-7 py-3.5">
                <Mail size={18} aria-hidden="true" /> Envoyer aussi par e-mail
              </a>
              <p className="mt-2 text-xs text-[#6B6B72]">Ton message est déjà prêt : il te reste à appuyer sur « Envoyer ».</p>
            </div>
          )}

          <ol className="text-left max-w-sm mx-auto mb-8 space-y-3 text-[15px] text-[#0E0E10]">
            <li className="flex gap-3"><span className="font-semibold text-[#3B5BFF] tabular-nums">1</span> On lit ta demande.</li>
            <li className="flex gap-3"><span className="font-semibold text-[#3B5BFF] tabular-nums">2</span> Tu reçois ta proposition sous 24 h ouvrées.</li>
            <li className="flex gap-3"><span className="font-semibold text-[#3B5BFF] tabular-nums">3</span> Tu valides, on démarre.</li>
          </ol>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/" className="btn-touch inline-flex items-center rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-sm font-semibold px-6 transition-colors">Retour à l’accueil</Link>
            <Link to="/modeles" className="btn-touch inline-flex items-center rounded-full border border-black/12 text-sm font-medium px-6 hover:border-black/30 transition-colors">Voir des modèles</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
```

### 4.4 `src/components/WhatsAppFab.tsx` : bouton WhatsApp flottant (si numéro renseigné)

Rond sombre solide, qui apparaît après 400 px de scroll (`opacity` + `transform`). Masqué sur `/commencer` et `/merci`.

```tsx
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { whatsappUrl } from "../lib/wizard";

export function WhatsAppFab() {
  const number = useSiteConfig().content.footer.whatsapp;
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!number || pathname === "/commencer" || pathname === "/merci") return null;

  return (
    <a
      href={whatsappUrl(number, "Bonjour Mike Digital, j’ai une question sur vos sites.")}
      target="_blank" rel="noopener noreferrer" aria-label="Nous écrire sur WhatsApp"
      className={`fixed z-40 right-4 sm:right-6 w-14 h-14 rounded-full bg-[#0E0E10] text-white flex items-center justify-center shadow-lg transition-[opacity,transform] duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
      }`}
      style={{ bottom: "max(16px, env(safe-area-inset-bottom))" }}
    >
      <MessageCircle size={24} aria-hidden="true" />
    </a>
  );
}
```

## 5. Règles Firestore : à publier

Le fichier `firestore.rules` est vide dans l'export. Mets ce contenu dans `firestore.rules` **et** publie-le dans la console Firebase, sur la base nommée `ai-studio-mikedigital-…` (pas la base `(default)`). Sans règles strictes, n'importe qui peut lire ou modifier les demandes de tes clients.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAdmin() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email == "koneelise258@gmail.com";
    }

    function validLead(d) {
      return d.keys().hasOnly(['ref','name','contact','offer','instagram','message','siteType','category','productCount','assets','budget','deadline','channel','status','createdAt','updatedAt'])
        && d.keys().hasAll(['ref','name','contact','offer','instagram','message','siteType','category','productCount','assets','budget','deadline','channel','status','createdAt','updatedAt'])
        && d.ref is string && d.ref.size() >= 4 && d.ref.size() <= 20
        && d.name is string && d.name.size() >= 2 && d.name.size() <= 120
        && d.contact is string && d.contact.size() >= 5 && d.contact.size() <= 160
        && d.offer is string && d.offer.size() <= 100
        && d.instagram is string && d.instagram.size() <= 100
        && d.message is string && d.message.size() >= 10 && d.message.size() <= 2000
        && d.siteType is string && d.siteType.size() <= 60
        && d.category is string && d.category.size() <= 100
        && d.productCount is string && d.productCount.size() <= 60
        && d.assets is list && d.assets.size() <= 8
        && d.budget is string && d.budget.size() <= 60
        && d.deadline is string && d.deadline.size() <= 60
        && d.channel in ['admin','whatsapp','email']
        && d.status == 'new'
        && d.createdAt == request.time
        && d.updatedAt == request.time;
    }

    // Demandes : tout visiteur peut en CRÉER une valide ; seul l'admin peut les lire, modifier, supprimer
    match /leads/{leadId} {
      allow create: if validLead(request.resource.data);
      allow get, list, update, delete: if isAdmin();
    }

    // Contenu du site : lecture publique, écriture admin uniquement
    match /site_config/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Anti-spam : le champ piège `website` bloque les robots simples. Pour une vraie protection, active **Firebase App Check** (reCAPTCHA) plus tard ; la clé est prévue dans `firebase-applet-config.json` (`recaptchaSiteKey`, vide aujourd'hui).

## 6. Espace admin : extension (sans rien casser)

Cherche l'espace admin existant dans le projet.

**S'il existe** : garde sa connexion, son éditeur de logo et de textes. Ajoute seulement :
- Dans la liste des demandes : afficher `ref`, `siteType`, `category`, `offer`, `budget`, `deadline`, `productCount`, `assets` et `channel` (pastille « WhatsApp » ou « E-mail » si le visiteur a demandé aussi l'envoi par ce canal), en plus des champs existants.
- Filtres par statut (Nouvelles / Contactées / Archivées) avec compteur de nouvelles, tri de la plus récente à la plus ancienne.
- Bouton « Répondre » : lien `wa.me` si le contact ressemble à un numéro, `mailto:` si c'est un e-mail.
- Dans l'éditeur de contenu : champ `footer.whatsapp` (numéro international sans `+`) et `footer.email`.
- Montage sur la route `/admin` (voir 2.4).

**S'il n'existe pas** : crée `src/pages/AdminPage.tsx` avec connexion Google (`signInWithPopup(auth, googleProvider)`), accès refusé si l'e-mail n'est pas `PRIMARY_ADMIN_EMAIL`, onglet « Demandes » (liste en temps réel via `subscribeLeads`, changement de statut via `updateLeadStatus`, suppression via `deleteLead`) et onglet « Contenu » (logo via `processLogoFile`, marque, textes et WhatsApp/e-mail via `saveSiteConfig`). Style : mêmes cartes `.card-solid`, sans verre, utilisable sur téléphone.

L'e-mail admin dans le code sert à l'affichage ; **la vraie sécurité, ce sont les règles de la section 5.**

## 7. Les autres pages

Toutes : même style que l'accueil, `pt-28 sm:pt-36`, titre en `h1`, un seul CTA vers `/commencer` en bas, aucun verre.

### 7.1 `/modeles` : `src/pages/ModelsPage.tsx`

Titre : « Des modèles pour t'inspirer ». Sous-titre : « Modèles de démonstration : ton site sera personnalisé à ton image. » Une grille de 4 cartes (1 colonne mobile, 2 desktop), chacune avec une mini-fenêtre de navigateur dessinée en CSS (3 pastilles en haut, 3 vignettes produit aux couleurs du secteur) et un bouton « Je veux ce style » vers `/commencer?categorie=<id>`.

```tsx
import { Link } from "react-router-dom";

const MODELS = [
  { id: "mode", name: "Mode & prêt-à-porter", tones: ["#E9E1D6", "#C9B8A3", "#8C7A66"], items: ["Robe en lin", "Veste", "Sac"] },
  { id: "beaute", name: "Beauté & cosmétiques", tones: ["#F1E4E0", "#DDBFB6", "#A87F74"], items: ["Sérum", "Baume", "Huile"] },
  { id: "food", name: "Food & traiteur", tones: ["#EFE6D2", "#D8C08A", "#9B7B3C"], items: ["Plateau", "Menu", "Dessert"] },
  { id: "bijoux", name: "Bijoux & accessoires", tones: ["#E6E8EE", "#B9C0D4", "#6E7896"], items: ["Collier", "Bague", "Bracelet"] },
];

export default function ModelsPage() {
  return (
    <div className="pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-[1080px] mx-auto">
        <h1 className="text-[clamp(2rem,4.5vw,3.2rem)] font-semibold leading-[1.05] mb-3">Des modèles pour t’inspirer</h1>
        <p className="text-base sm:text-lg text-[#6B6B72] mb-10 max-w-xl">Modèles de démonstration : ton site sera personnalisé à ton image.</p>
        <div className="grid gap-6 sm:grid-cols-2">
          {MODELS.map((m) => (
            <article key={m.id} className="card-solid p-5 sm:p-6 flex flex-col gap-5">
              <div className="rounded-2xl border border-black/8 overflow-hidden" aria-hidden="true">
                <div className="flex gap-1.5 px-3 py-2.5 bg-[#F6F5F2] border-b border-black/8">
                  <span className="w-2 h-2 rounded-full bg-black/15" /><span className="w-2 h-2 rounded-full bg-black/15" /><span className="w-2 h-2 rounded-full bg-black/15" />
                </div>
                <div className="p-4" style={{ background: m.tones[0] }}>
                  <div className="h-3 w-1/3 rounded-full mb-4" style={{ background: m.tones[2] }} />
                  <div className="grid grid-cols-3 gap-3">
                    {m.items.map((it, i) => (
                      <div key={it} className="rounded-xl bg-white/80 p-2">
                        <div className="aspect-square rounded-lg mb-1.5" style={{ background: m.tones[i % 2 === 0 ? 1 : 2] }} />
                        <p className="text-[11px] text-[#0E0E10] truncate">{it}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{m.name}</h2>
                <Link to={`/commencer?categorie=${m.id}`} className="btn-touch shrink-0 inline-flex items-center rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold px-5 transition-colors">Je veux ce style</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
```

### 7.2 `/a-propos` : `src/pages/AboutPage.tsx`

Page de confiance (les petits commerçants achètent d'abord à une personne). Structure : photo ou monogramme rond, titre « Derrière Mike Digital », 3 blocs courts (« Mon histoire », « Comment je travaille », « Ce que tu peux attendre de moi »), CTA `/commencer`. **N'invente aucun fait.** Les phrases à compléter par le propriétaire sont marquées `[À COMPLÉTER]` ; tant qu'elles ne sont pas remplies, ne publie pas la page.

Texte de base :
- Mon histoire : « [À COMPLÉTER : qui tu es, d'où tu viens, pourquoi tu aides les commerçants à vendre en ligne.] »
- Comment je travaille : « Simple : on se parle en français clair, sans jargon. Tu me dis ce que tu vends, je m'occupe du reste. Tu vois l'avancement avant la mise en ligne. »
- Ce que tu peux attendre : « Un site qui rassure tes clients dès la première seconde, rapide sur téléphone, et que tu sais gérer seul(e). »

### 7.3 Pages légales : `src/pages/LegalPage.tsx` (prop `kind`)

Collecter des noms et coordonnées rend ces pages **obligatoires** (en France et dans l'UE, au minimum mentions légales et politique de confidentialité). Un seul composant avec un objet de contenu par `kind`, mise en page lisible (largeur 720 px, titres `h2`).

| `kind` | Sections |
|---|---|
| `mentions` | Éditeur du site (nom, statut, adresse, e-mail, n° d'entreprise), responsable de publication, hébergeur (Google Firebase / Cloud : `[À COMPLÉTER]`), propriété intellectuelle |
| `privacy` | Données collectées (nom, e-mail ou WhatsApp, Instagram/TikTok, description du projet, choix de formule, budget, délai), finalité (répondre à la demande), base légale (consentement), durée de conservation `[À COMPLÉTER]`, destinataires (Mike Digital, Google Firebase comme sous-traitant), droits (accès, rectification, suppression), contact, stockage local du brouillon sur l'appareil |
| `cgv` | Objet, formules et prix (repris de `content.offers`), délais, modalités de paiement `[À COMPLÉTER]`, livraison et validation, propriété du site livré, responsabilité, litiges |

Rédige un vrai texte en français pour chaque section, avec les marqueurs `[À COMPLÉTER]` bien visibles là où une information manque. Ce n'est pas un avis juridique : le texte doit être relu par le propriétaire (ou un juriste) avant la mise en ligne.

### 7.4 404 : `src/pages/NotFoundPage.tsx`

```tsx
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="pt-36 pb-24 px-4 text-center">
      <p className="text-sm font-medium text-[#3B5BFF] mb-3">Erreur 404</p>
      <h1 className="text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.05] mb-4">Cette page n’existe pas.</h1>
      <p className="text-base text-[#6B6B72] mb-8">Le lien est peut-être ancien ou mal écrit.</p>
      <Link to="/" className="btn-touch inline-flex items-center rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold px-6 transition-colors">Retour à l’accueil</Link>
    </div>
  );
}
```

## 8. Textes marketing

À mettre dans `DEFAULT_SITE_CONFIG` (et à saisir dans l'admin si une version est déjà enregistrée dans Firestore : elle prend le dessus sur les défauts).

| Emplacement | Nouveau texte |
|---|---|
| `finalCta.eyebrow` | Prêt à encaisser en ligne ? |
| `finalCta.title` | Dis-nous ce que tu vends, on s'occupe du reste. |
| `finalCta.subtitle` | Réponds à quelques questions simples (environ 3 minutes). Tu reçois une proposition claire sous 24 h, sans engagement. |
| `finalCta.submit` | Démarrer mon projet |
| `finalCta.directNote` | Gratuit · Sans engagement · Réponse sous 24 h |
| `faq.items` (3 ajouts) | « Que se passe-t-il après avoir envoyé ma demande ? » → « Tu reçois une confirmation avec ta référence. Mike Digital étudie ton projet et te répond sous 24 h ouvrées avec une proposition claire (formule, prix, délai). Tu décides ensuite, sans engagement. » · « Combien de temps prend la demande ? » → « Environ 3 minutes. Tes réponses sont gardées sur ton appareil : tu peux fermer la page et reprendre plus tard. » · « Mes informations sont-elles protégées ? » → « Elles servent uniquement à répondre à ta demande. Les détails sont dans notre politique de confidentialité. » |

**À vérifier avant la mise en ligne (affirmations non démontrées dans le contenu actuel)** :
- Les statistiques du hero : « +50 boutiques livrées » et « Déjà adopté par des commerçants indépendants ». Si ce n'est pas exact aujourd'hui, remplace par ce qui est vrai (ex. « 7 jours de livraison moyenne », « 0 % de commission », « Réponse sous 24 h ») : une affirmation fausse est une pratique commerciale trompeuse.
- « Mobile Money », « Apple Pay », « Google Pay » (FAQ et Problème/Solution) : ne les garde que si tu peux réellement les proposer.
- La boutique « Maison Awa » dans le hero et la démo : c'est un exemple ; ajoute « Exemple » ou « Démo » à côté.

## 9. Animations légères (sans alourdir)

Règles : `transform` et `opacity` uniquement, `prefers-reduced-motion` respecté, aucun `opacity`, `filter` ou `mask` animé sur un parent d'un élément `.glass` (ça casse le verre), jamais sur la carte de prix centrale ni la carte hero.

**9.1 `src/components/Reveal.tsx`** : apparition au scroll (fondu + montée de 20 px), une seule fois.

```tsx
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setShown(true); io.disconnect(); } },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${shown ? "is-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
```

À ajouter dans `src/index.css` :

```css
.reveal { opacity: 0; transform: translate3d(0, 20px, 0); transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
.reveal.is-in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } }
@media (hover: hover) {
  .lift { transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease; }
  .lift:hover { transform: translate3d(0, -3px, 0); box-shadow: 0 14px 34px rgba(14, 14, 16, 0.08); }
}
```

**Où l'utiliser** : titres de section (eyebrow + h2 + sous-titre) de Problème/Solution, Offres, FAQ ; les 2 cartes de prix latérales (`delay` 0 / 120 ms) ; les cartes de la page Modèles. Pas sur FlowSection (déjà animée et épinglée), pas sur la carte hero ni la carte de prix centrale en verre. Classe `lift` sur les `.card-solid` cliquables (formules latérales, modèles).

**9.2 Retours tactiles** : `active:scale-[0.98]` sur les boutons principaux (déjà dans le parcours). Le reste des animations de la page d'accueil (titre du hero, bouton magnétique, marquee, compteurs, FlowSection) reste inchangé.

## 10. Idées à garder pour plus tard (hors de ce prompt)

1. **Notification automatique** : un e-mail ou un message à chaque nouvelle demande (extension Firebase « Trigger Email » ou un service comme Resend). Aujourd'hui tu vois les demandes en ouvrant l'admin.
2. **App Check** (anti-spam renforcé).
3. **Suivi de demande** : une page où le client entre sa référence (`MD-XXXXXX`) pour voir « reçue / en étude / proposition envoyée ».
4. **Témoignages et réalisations réelles** dès que tu as de vrais clients (avec leur accord).
5. **Référencement** : un `<title>` et une description propres à chaque page, une image de partage (Open Graph), un `sitemap.xml`.

## 11. Critères d'acceptation

- [ ] Plus aucune occurrence de `MERCHANT_CONTENT` ; `npm run lint` et `npm run build` passent.
- [ ] Le bas de la page d'accueil ne contient plus de formulaire : une bande sombre avec le bouton « Démarrer mon projet » mène à `/commencer`.
- [ ] Les boutons du hero, de la navbar, du menu mobile et des cartes de prix mènent à `/commencer` (les cartes de prix avec `?offre=` : formule préchoisie, démarrage à l'étape 2).
- [ ] Recharger `/commencer`, `/modeles`, `/merci` ne donne pas d'erreur 404. Depuis une autre page, le lien « Offres » ouvre `/#offres` et scrolle jusqu'à la section.
- [ ] Parcours complet sur mobile 360 px et 390 px : aucun scroll horizontal, boutons ≥ 44 px, barre d'actions collée en bas sans masquer les champs, texte des champs en 16 px (pas de zoom iOS).
- [ ] Fermer la page à l'étape 4 puis revenir : le brouillon est restauré. Après envoi réussi, il est effacé.
- [ ] Chaque étape est animée (glissement, barre de progression, choix en cascade, pastille de validation) ; avec `prefers-reduced-motion`, plus de mouvement.
- [ ] Envoi réussi : un document apparaît dans `leads` (visible dans l'admin avec ref, type, activité, formule, budget, délai, canal), puis `/merci` s'affiche avec la référence.
- [ ] Canal WhatsApp ou e-mail choisi : `/merci` montre le gros bouton qui ouvre l'application avec le message prêt. Numéro WhatsApp vide dans l'admin : l'option WhatsApp et le bouton flottant n'apparaissent pas.
- [ ] Hors-ligne ou erreur d'envoi : message clair et boutons WhatsApp / e-mail de secours.
- [ ] Sécurité : une personne non connectée ne peut **pas** lire `leads` (test dans le simulateur de règles de la console) ; elle peut en créer une valide ; un compte non admin ne peut pas écrire dans `site_config`.
- [ ] Le logo téléversé dans l'admin s'affiche dans la Navbar, le menu mobile et le Footer.
- [ ] Aucun nouvel élément en verre ; aucun `.glass` dans un `.glass` ; aucun parent animé en `opacity` autour d'un `.glass`.
- [ ] Les pages légales n'ont plus aucun `[À COMPLÉTER]` visible (liste fournie au propriétaire dans le livrable).

## 12. À ne pas faire

- Ne recrée pas le projet, l'accueil ni l'espace admin existant. N'écrase pas `siteContent.ts` : modifie-le.
- N'appelle pas `window.open` après un `await` (bloqué sur iPhone) : le bouton WhatsApp / e-mail se trouve sur `/merci`.
- N'envoie pas la demande uniquement par `wa.me` ou `mailto:` : elle doit toujours être enregistrée dans Firestore d'abord.
- Ne laisse jamais de règles Firestore ouvertes (`allow read, write: if true`) sur `leads`.
- N'ajoute pas de verre dans le parcours ni sur les nouvelles pages.
- N'invente aucun chiffre, témoignage, adresse, statut juridique ou numéro de téléphone : utilise `[À COMPLÉTER]` ou laisse le champ vide.
- Ne supprime pas les champs `finalCta.fields`, `finalCta.errors` du type : l'éditeur admin peut encore les utiliser.

## 13. Livrable

Le projet complet mis à jour, qui compile. À la fin, liste en quelques lignes :
1. les fichiers créés et modifiés ;
2. ce qui a été corrigé parmi les 5 constats de la section 0 ;
3. **ce que le propriétaire doit faire à la main** : publier `firestore.rules` dans la console Firebase (base `ai-studio-mikedigital-…`), renseigner `footer.whatsapp` et `footer.email` dans l'admin, remplir les `[À COMPLÉTER]` (À propos, mentions légales, confidentialité, CGV), vérifier les affirmations de la section 8, tester un envoi réel de bout en bout.

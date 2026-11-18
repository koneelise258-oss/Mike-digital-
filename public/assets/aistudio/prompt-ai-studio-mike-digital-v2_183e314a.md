# PROMPT V2 — Mike Digital : Liquid Glass corrigé + palette noir / blanc / marron

> À coller dans Google AI Studio, **dans le projet existant** (React + TypeScript + Vite + Tailwind). Ne recrée pas le projet : applique les modifications ci-dessous. Si tu pars d'un projet vierge, garde la structure du site v1 (hero, services, projets, méthode, chiffres, témoignages, tarifs, FAQ, contact, footer) et applique ce document.

---

## 0. Ce qui est validé : ne pas y toucher

La **texture du verre** actuelle est validée : fond translucide en dégradé, ombres internes blanches, flou de fond, reflet qui suit le curseur, élasticité (ressort, écrasement, rebond), lentille curseur, structure et contenu des sections. Ne change rien à ça, sauf les couleurs listées plus bas.

## 1. Ce qu'il faut corriger

### 1.1 Les reflets arc-en-ciel des bordures sont faux

Aujourd'hui, `.lg::before` dessine un `conic-gradient` avec des couleurs arc-en-ciel **codées en dur**. C'est un autocollant : il ne dépend pas de ce qui se trouve derrière le verre.

Dans le vrai Liquid Glass, l'arc-en-ciel est une **dispersion optique** : chaque couleur de la lumière est déviée d'un angle légèrement différent en traversant le bord courbe du verre. Conséquences physiques à respecter :

- l'arc-en-ciel apparaît **uniquement là où un contour net passe derrière le bord du verre** (un trait blanc, une lettre, un disque, une arête). Sur une zone de fond uni ou flou, il n'y en a **pas** ;
- sa forme et ses couleurs **changent quand le fond bouge** (défilement, animation, déplacement de l'élément) ;
- un contour blanc sur fond sombre donne un spectre rouge → vert → bleu/violet ; il n'est pas peint, il est calculé.

**À faire** :
1. Supprimer toute couleur arc-en-ciel dessinée en CSS. Le liseré `.lg::before` devient une lumière **blanche uniquement** (voir le CSS fourni).
2. Remplacer l'aberration chromatique à 3 canaux par une **dispersion spectrale à 5 échantillons** (code fourni dans `liquid-glass.ts`).
3. Garder le **bord net** et ne dépolir que l'**intérieur** : le flou appliqué sur tout l'élément écrasait la dispersion (le code fourni le fait dans le filtre SVG, à l'aide d'un masque dérivé de la carte de déplacement). La texture dépolie de l'intérieur reste identique à avant.
4. Mettre derrière le verre des **éléments nets à fort contraste** (section 3). Sans eux, il n'y aura rien à disperser et le bord restera incolore, ce qui est normal.

### 1.2 Palette : noir, blanc, marrons (plus aucun bleu)

Supprime tous les bleus du site (`#0a2fd0`, `#1456f0`, `#4cb4ff`, `#bfe3ff`, `#78c8ff`, `#07185e`, `#06144d`, `#0e2c8a`, ombres `rgba(0,20,90,…)`, etc.).

| Rôle | Valeur |
|---|---|
| Noir de fond | `#0a0706` |
| Encre | `#140e0a` |
| Marrons (du plus sombre au plus clair) | `#24160e` · `#35200f` · `#4d2f19` · `#6b4429` · `#8a5a36` · `#a9794f` (caramel) · `#c9a27c` |
| Sable | `#e7d6c3` |
| Crème | `#f4ede4` |
| Blanc | `#ffffff` |

Le fond est **sombre** (noir + marrons) avec une grande tache crème/blanche qui rappelle la lumière de l'image de référence. Le texte est blanc.

## 2. Fichiers à remplacer ou modifier

### 2.1 `src/styles/liquid-glass.css` : remplacer en entier

Ce fichier contient les variables de palette, le fond fluide, le matériau `.lg`, les variantes (boutons, cartes, champs, curseur), la mise en page du hero et le fallback. Il a été testé dans Chrome.

```css
@property --lg-angle {
  syntax: "<angle>";
  inherits: true;
  initial-value: 35deg;
}

:root {
  --font: "Hanken Grotesk", system-ui, -apple-system, sans-serif;

  /* Palette : noir · blanc · marrons */
  --black: #0a0706;
  --ink: #140e0a;
  --brown-900: #24160e;
  --brown-800: #35200f;
  --brown-700: #4d2f19;
  --brown-600: #6b4429;
  --brown-500: #8a5a36;
  --brown-400: #a9794f;
  --brown-300: #c9a27c;
  --sand: #e7d6c3;
  --cream: #f4ede4;
  --white: #ffffff;

  --bg-base: var(--black);
  --text: #ffffff;
  --text-dim: rgba(255, 255, 255, 0.76);
  --accent: var(--brown-300);
  --radius-xl: 36px;
  --radius-lg: 28px;
}

html { scroll-behavior: smooth; }

body {
  margin: 0;
  font-family: var(--font);
  color: var(--text);
  background: var(--bg-base);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
}

h1, h2, h3 { font-weight: 500; letter-spacing: -0.045em; line-height: 0.95; margin: 0; text-wrap: balance; }
h1 { font-size: clamp(44px, 8.2vw, 116px); }
h2 { font-size: clamp(34px, 5.2vw, 68px); }

/* ===== Fond fluide (flou, sans détail) ===== */
.bg { position: fixed; inset: 0; z-index: -2; overflow: hidden; background: var(--bg-base); }

.blob {
  position: absolute;
  border-radius: 60% 40% 55% 45% / 50% 60% 40% 50%;
  filter: blur(70px);
  will-change: transform;
  animation: drift 22s ease-in-out infinite alternate;
}
.b1 { width: 80vmax; height: 80vmax; left: -25vmax; top: -20vmax;
      background: radial-gradient(circle at 40% 40%, #7a4d2b 0%, #3a2314 50%, transparent 70%); }
.b2 { width: 60vmax; height: 60vmax; right: -20vmax; top: 0;
      background: radial-gradient(circle, #c9a27c 0%, #8a5a36 45%, transparent 70%);
      animation-duration: 28s; animation-delay: -6s; }
.b3 { width: 70vmax; height: 70vmax; left: 10vmax; bottom: -35vmax;
      background: radial-gradient(circle, #5a3820 0%, #2a180d 45%, transparent 70%);
      animation-duration: 32s; animation-delay: -12s; }
.b4 { width: 45vmax; height: 45vmax; right: 5vmax; bottom: -10vmax;
      background: radial-gradient(circle, #f4ede4 0%, #c9a27c 40%, transparent 70%);
      opacity: 0.85; animation-duration: 26s; animation-delay: -3s; }

@keyframes drift {
  0%   { transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
         border-radius: 60% 40% 55% 45% / 50% 60% 40% 50%; }
  50%  { transform: translate3d(6vmax, -4vmax, 0) rotate(40deg) scale(1.12);
         border-radius: 40% 60% 45% 55% / 60% 40% 60% 40%; }
  100% { transform: translate3d(-4vmax, 5vmax, 0) rotate(-25deg) scale(0.95);
         border-radius: 55% 45% 60% 40% / 40% 55% 45% 60%; }
}

.grain {
  position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: 0.075; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
}

/* ===== Décor NET placé derrière le verre =====
   C'est lui qui fait apparaître l'arc-en-ciel : la dispersion n'est visible que là où un contour
   net (trait blanc, texte, disque) passe sous le bord d'un élément en verre. */
.scenery { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.scenery * { vector-effect: non-scaling-stroke; }
.outline-text {
  color: transparent;
  -webkit-text-stroke: 1.5px rgba(255, 255, 255, 0.85);
  paint-order: stroke fill;
  user-select: none;
}

/* ===== Matériau Liquid Glass : toute surface en verre porte .lg ===== */
.lg {
  --lg-radius: 28px;
  position: relative;
  isolation: isolate;
  border-radius: var(--lg-radius);
  color: var(--text);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04));
  /* Fallback (Safari/Firefox). En Chromium, le JS remplace cette valeur par le filtre de réfraction. */
  -webkit-backdrop-filter: blur(18px) saturate(1.3) brightness(1.08);
  backdrop-filter: blur(18px) saturate(1.3) brightness(1.08);
  box-shadow:
    inset 1.5px 1.5px 0 -0.5px rgba(255, 255, 255, 0.65),
    inset -1px -1px 0 -0.5px rgba(255, 255, 255, 0.28),
    inset 0 0 22px 2px rgba(255, 255, 255, 0.07),
    0 18px 50px -14px rgba(0, 0, 0, 0.55),
    0 2px 6px rgba(0, 0, 0, 0.18);
  transition: --lg-angle 0.4s ease, box-shadow 0.3s ease;
  will-change: transform;
}
.lg > * { position: relative; z-index: 1; }

/* Liseré de bord : BLANC uniquement (lumière qui accroche l'arête). Plus aucune couleur dessinée :
   l'arc-en-ciel vient exclusivement de la dispersion du fond dans le filtre SVG. */
.lg::before {
  content: "";
  position: absolute; inset: 0; z-index: 2;
  border-radius: inherit;
  padding: 1.5px;
  pointer-events: none;
  background:
    conic-gradient(from var(--lg-angle),
      rgba(255, 255, 255, 0) 0deg,
      rgba(255, 255, 255, 0.95) 40deg,
      rgba(255, 255, 255, 0) 110deg,
      rgba(255, 255, 255, 0) 190deg,
      rgba(255, 255, 255, 0.55) 225deg,
      rgba(255, 255, 255, 0) 290deg,
      rgba(255, 255, 255, 0) 360deg),
    linear-gradient(rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  opacity: 0.85;
}

/* Reflet spéculaire qui suit le pointeur */
.lg::after {
  content: "";
  position: absolute; inset: 0; z-index: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(240px circle at var(--mx, 30%) var(--my, 0%),
    rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0) 62%);
  opacity: 0;
  transition: opacity 0.35s ease;
}
.lg:hover::after { opacity: 1; }

/* ===== Variantes ===== */
.lg-btn {
  --lg-radius: 999px;
  display: inline-flex; align-items: center; justify-content: center; gap: 0.6em;
  padding: 0.95em 1.7em;
  border: 0; cursor: pointer;
  font: 500 0.97rem/1 var(--font);
  color: #fff; text-decoration: none;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.45);
  -webkit-tap-highlight-color: transparent;
  user-select: none; white-space: nowrap;
}
.lg-btn--primary { background: linear-gradient(135deg, rgba(201, 162, 124, 0.5), rgba(255, 255, 255, 0.12)); }

.lg-card { --lg-radius: var(--radius-lg); padding: clamp(20px, 3vw, 36px); }
.lg-card--featured { background: linear-gradient(135deg, rgba(169, 121, 79, 0.42), rgba(255, 255, 255, 0.06)); }

.lg-input {
  --lg-radius: 22px;
  width: 100%; box-sizing: border-box; padding: 0.95em 1.2em;
  font: 400 1rem/1.4 var(--font); color: #fff; border: 0; outline: 0;
  background: linear-gradient(135deg, rgba(20, 14, 10, 0.4), rgba(255, 255, 255, 0.07));
}
.lg-input::placeholder { color: rgba(255, 255, 255, 0.6); }
.lg-input option { background: #24160e; color: #fff; }
.lg-input:focus {
  box-shadow:
    inset 1.5px 1.5px 0 -0.5px rgba(255, 255, 255, 0.8),
    inset 0 0 0 1.5px rgba(255, 255, 255, 0.55),
    0 0 0 4px rgba(201, 162, 124, 0.35),
    0 18px 50px -14px rgba(0, 0, 0, 0.55);
}

.lg:focus-visible, .lg-btn:focus-visible, a:focus-visible, button:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.92); outline-offset: 3px;
}

/* Lentille qui suit le curseur (desktop) */
.lg-cursor {
  position: fixed; left: 0; top: 0; z-index: 9999;
  width: 72px; height: 72px; --lg-radius: 999px;
  pointer-events: none; background: rgba(255, 255, 255, 0.05);
}

/* Fallback sans réfraction (Safari/Firefox) : verre dépoli, mêmes bordures et reflets */
.lg--fallback {
  -webkit-backdrop-filter: blur(20px) saturate(1.3) brightness(1.08);
  backdrop-filter: blur(20px) saturate(1.3) brightness(1.08);
}

/* Lisibilité du texte sur verre */
.lg-copy { text-shadow: 0 1px 10px rgba(0, 0, 0, 0.4); }
.lg-scrim { background: rgba(20, 14, 10, 0.35); border-radius: 18px; padding: 14px 18px; }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .blob { animation: none; }
  .lg { transition: none; }
}

/* ===== Hero ===== */
.hero { min-height: 100svh; display: grid; place-items: center; padding: 96px 0 44px; position: relative; }
.hero-card {
  width: min(1240px, 100% - 32px); min-height: 78vh; box-sizing: border-box;
  padding: clamp(24px, 4vw, 56px);
  display: flex; flex-direction: column; justify-content: space-between;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.03));
}
@media (min-width: 640px) { .hero-card { width: min(1240px, 100% - 48px); } }
.hero-top, .hero-foot { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
.badge { display: inline-flex; gap: 10px; align-items: center; font-size: 1rem; font-weight: 500; letter-spacing: -0.02em; }
.eyebrow { font-size: 0.98rem; color: var(--text-dim); margin: 0 0 14px; text-shadow: 0 1px 10px rgba(0, 0, 0, 0.4); }
.hero-body { margin-top: auto; padding-top: clamp(32px, 8vh, 84px); padding-bottom: clamp(28px, 6vw, 72px); }
.hero-body h1 { text-shadow: 0 4px 28px rgba(0, 0, 0, 0.3); }
.hero-foot { color: var(--text-dim); }
.cta { display: flex; gap: 12px; flex-wrap: wrap; }
```

### 2.2 `src/lib/liquid-glass.ts` : remplacer en entier

Nouveautés : dispersion spectrale à `samples` échantillons (5 par défaut, 3 sur mobile), option `rimGain` (largeur de la zone nette du bord), bord net + intérieur dépoli, plus de `blur()` CSS devant le filtre. Les options `undefined` passées par les hooks n'écrasent plus les valeurs par défaut. Testé dans Chrome.

```ts
/* liquid-glass.ts (v2) — réfraction + DISPERSION SPECTRALE via SVG feDisplacementMap.
   L'arc-en-ciel n'est plus dessiné : il naît de la déformation du fond réel (chaque longueur d'onde
   est déviée d'un angle légèrement différent). Pas de contraste derrière = pas d'arc-en-ciel. */

const NS = "http://www.w3.org/2000/svg";
const UA = typeof navigator !== "undefined" ? navigator.userAgent : "";

export const SUPPORTS_REFRACTION =
  /Chrome\/|Chromium\/|Edg\//.test(UA) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(UA);

let defs: SVGDefsElement | null = null;

function getDefs(): SVGDefsElement {
  if (defs) return defs;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;"; // pas display:none (casse les filtres)
  defs = document.createElementNS(NS, "defs");
  svg.appendChild(defs);
  document.body.appendChild(svg);
  return defs;
}

/* Poids spectraux (R,G,B) pour n échantillons, du rouge (t=0) au bleu/violet (t=1).
   Chaque canal est normalisé pour que la somme = 1 : un fond blanc reste blanc, seuls les CONTOURS se dispersent. */
function spectrum(n: number): Array<[number, number, number]> {
  const rows: number[][] = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    rows.push([
      Math.max(0, 1 - t / 0.6),
      Math.max(0, 1 - Math.abs(t - 0.5) / 0.4),
      Math.max(0, 1 - (1 - t) / 0.6),
    ]);
  }
  const sums = [0, 1, 2].map((c) => rows.reduce((a, r) => a + r[c], 0) || 1);
  return rows.map((r) => [r[0] / sums[0], r[1] / sums[1], r[2] / sums[2]]);
}

/* Carte de déplacement : R = décalage X, G = décalage Y, 128 = neutre.
   Seul le bord (bezel) déforme, avec un profil de lentille convexe. */
function buildMap(w: number, h: number, r: number, bezel: number): string {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(w, h);
  const d = img.data;

  const sd = (x: number, y: number) => {
    const qx = Math.abs(x - w / 2) - (w / 2 - r);
    const qy = Math.abs(y - h / 2) - (h / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const dist = -sd(px, py); // >0 à l'intérieur
      let rx = 128;
      let ry = 128;
      if (dist < bezel) {
        const gx = sd(px + 1, py) - sd(px - 1, py);
        const gy = sd(px, py + 1) - sd(px, py - 1);
        const len = Math.hypot(gx, gy) || 1;
        const t = Math.max(dist, 0) / bezel; // 0 = bord, 1 = intérieur
        const m = Math.pow(1 - t, 2.4); // profil convexe : fort au bord, nul au centre
        rx = 128 - (gx / len) * m * 127;
        ry = 128 - (gy / len) * m * 127;
      }
      const i = (y * w + x) * 4;
      d[i] = rx;
      d[i + 1] = ry;
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

export interface LiquidGlassOptions {
  bezel?: number;
  scale?: number;
  /** Écart de dispersion entre le rouge et le violet (0.3 = ±30 % du scale). */
  aberration?: number;
  /** Nombre d'échantillons spectraux (3 = séparation RVB, 5 = arc-en-ciel lisse). */
  samples?: number;
  /** Largeur de la zone nette du bord : plus grand = bande de dispersion plus large. */
  rimGain?: number;
  blur?: number;
  saturate?: number;
  brightness?: number;
  priority?: boolean;
}

export interface LiquidGlassInstance {
  update: () => void;
  destroy: () => void;
}

let uid = 0;

// Budget : max ~7 filtres de réfraction actifs à l'écran pour tenir 60 fps
const MAX_ACTIVE_FILTERS = 7;
const activeFilters = new Set<HTMLElement>();

export function createLiquidGlass(el: HTMLElement, opts: LiquidGlassOptions = {}): LiquidGlassInstance {
  const isMobile = typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;
  const mobileFactor = isMobile ? 0.7 : 1;

  const o = {
    bezel: 26,
    scale: 70,
    aberration: 0.35,
    samples: 5,
    rimGain: 3,
    blur: 1.5,
    saturate: 1.3,
    brightness: 1.08,
    priority: false,
    ...Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined)),
  } as Required<LiquidGlassOptions>;

  const effectiveBezel = o.bezel * mobileFactor;
  const effectiveScale = o.scale * mobileFactor;
  const samples = isMobile ? Math.min(o.samples, 3) : o.samples;

  const apply = (v: string) => {
    el.style.backdropFilter = v;
    (el.style as CSSStyleDeclaration & { webkitBackdropFilter: string }).webkitBackdropFilter = v;
  };

  if (!SUPPORTS_REFRACTION) {
    el.classList.add("lg--fallback");
    return {
      update() {},
      destroy() {
        el.classList.remove("lg--fallback");
      },
    };
  }

  const id = `lg-${++uid}`;
  const filter = document.createElementNS(NS, "filter");
  filter.setAttribute("id", id);
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.setAttribute("filterUnits", "userSpaceOnUse");
  filter.setAttribute("primitiveUnits", "userSpaceOnUse");
  getDefs().appendChild(filter);

  /* Un échantillon = le fond déplacé d'une quantité propre à sa longueur d'onde,
     puis teinté par son poids spectral. La somme de tous les échantillons recompose l'image. */
  const buildSamples = () => {
    const weights = spectrum(samples);
    let out = "";
    weights.forEach(([wr, wg, wb], i) => {
      const t = samples === 1 ? 0.5 : i / (samples - 1);
      const s = effectiveScale * (1 + o.aberration * (1 - 2 * t)); // rouge dévié le plus, violet le moins
      out += `
        <feDisplacementMap in="SourceGraphic" in2="map" scale="${s.toFixed(2)}"
          xChannelSelector="R" yChannelSelector="G" result="d${i}"/>
        <feColorMatrix in="d${i}" type="matrix"
          values="${wr.toFixed(4)} 0 0 0 0  0 ${wg.toFixed(4)} 0 0 0  0 0 ${wb.toFixed(4)} 0 0  0 0 0 0 1" result="c${i}"/>`;
      out +=
        i === 0
          ? `<feComposite in="c0" in2="c0" operator="arithmetic" k1="0" k2="1" k3="0" k4="0" result="acc0"/>`
          : `<feComposite in="acc${i - 1}" in2="c${i}" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="acc${i}"/>`;
    });
    return { markup: out, last: `acc${weights.length - 1}` };
  };

  /* Bord NET + intérieur DÉPOLI.
     - rim : masque dérivé de la carte de déplacement (|décalage X| + |décalage Y|) → 1 sur le bord, 0 au centre.
     - la dispersion (arc-en-ciel) n'est gardée que sur le bord, sans flou, sinon le flou l'efface ;
     - l'intérieur reçoit le flou (texture verre dépoli). */
  const buildFrost = (last: string) => `
      <feComponentTransfer in="map" result="mabs">
        <feFuncR type="table" tableValues="1 0 1"/>
        <feFuncG type="table" tableValues="1 0 1"/>
        <feFuncB type="discrete" tableValues="0"/>
      </feComponentTransfer>
      <feColorMatrix in="mabs" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${o.rimGain} ${o.rimGain} 0 0 0" result="rim"/>
      <feComposite in="${last}" in2="rim" operator="in" result="sharp"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="${o.blur}" result="frost0"/>
      <feComposite in="frost0" in2="rim" operator="out" result="frostIn"/>
      <feComposite in="sharp" in2="frostIn" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>`;

  let raf = 0;
  let isVisible = true;
  let hasFilterBuilt = false;

  const render = () => {
    if (!isVisible && !o.priority) {
      activeFilters.delete(el);
      el.classList.add("lg--fallback");
      apply("");
      return;
    }
    if (!o.priority && activeFilters.size >= MAX_ACTIVE_FILTERS && !activeFilters.has(el)) {
      el.classList.add("lg--fallback");
      apply("");
      return;
    }

    const w = Math.round(el.offsetWidth);
    const h = Math.round(el.offsetHeight);
    if (!w || !h) return;

    activeFilters.add(el);
    el.classList.remove("lg--fallback");

    const cs = getComputedStyle(el);
    const r = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2);
    const bezel = Math.min(effectiveBezel, Math.min(w, h) / 2);
    const k = Math.min(1, Math.sqrt(450000 / (w * h)));
    const url = buildMap(
      Math.max(1, Math.round(w * k)),
      Math.max(1, Math.round(h * k)),
      r * k,
      bezel * k
    );

    const { markup, last } = buildSamples();
    filter.setAttribute("x", "0");
    filter.setAttribute("y", "0");
    filter.setAttribute("width", String(w));
    filter.setAttribute("height", String(h));
    filter.innerHTML = `
      <feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
      ${markup}
      ${buildFrost(last)}`;

    hasFilterBuilt = true;
    apply(`url(#${id}) saturate(${o.saturate}) brightness(${o.brightness})`);
  };

  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(render);
  });
  ro.observe(el);

  let io: IntersectionObserver | null = null;
  if (!o.priority && typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry?.isIntersecting);
        if (nextVisible !== isVisible || (nextVisible && !hasFilterBuilt)) {
          isVisible = nextVisible;
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(render);
        }
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(el);
  }

  render();

  return {
    update: render,
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      activeFilters.delete(el);
      filter.remove();
      apply("");
    },
  };
}

/* Reflet spéculaire + angle de la lumière du bord (blanc uniquement) qui suivent le pointeur */
export function trackLight(el: HTMLElement): () => void {
  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", x * 100 + "%");
    el.style.setProperty("--my", y * 100 + "%");
    el.style.setProperty("--lg-angle", (Math.atan2(y - 0.5, x - 0.5) * 180) / Math.PI + 90 + "deg");
  };
  el.addEventListener("pointermove", onMove);
  return () => el.removeEventListener("pointermove", onMove);
}

/* Applique tout aux éléments .lg. Réglages : data-lg-bezel, data-lg-scale, data-lg-blur, data-lg-aberration, data-lg-samples */
export function initLiquidGlass(root: ParentNode = document): LiquidGlassInstance[] {
  const map: Array<[keyof LiquidGlassOptions, string]> = [
    ["bezel", "lgBezel"],
    ["scale", "lgScale"],
    ["blur", "lgBlur"],
    ["aberration", "lgAberration"],
    ["samples", "lgSamples"],
  ];
  return [...root.querySelectorAll<HTMLElement>(".lg:not(.lg-cursor)")].map((el) => {
    const o: LiquidGlassOptions = {};
    for (const [key, attr] of map) {
      if (el.dataset[attr] !== undefined) (o as Record<string, number | boolean>)[key] = Number(el.dataset[attr]);
    }
    if (el.dataset.lgPriority === "true") o.priority = true;
    const untrack = trackLight(el);
    const inst = createLiquidGlass(el, o);
    return {
      update: inst.update,
      destroy() {
        untrack();
        inst.destroy();
      },
    };
  });
}
```

### 2.3 `src/lib/elastic.ts` : une seule modification

Le hook `useLiquidGlass` ne transmet que certaines options. Remplace-le pour qu'il transmette aussi `samples` et `rimGain` (sinon les nouveaux réglages sont ignorés). `makeElastic`, `liquidCursor` et `useElastic` restent identiques. Dans `liquidCursor`, ajoute `samples: 3` aux options de `createLiquidGlass`.

```ts
export function useLiquidGlass<T extends HTMLElement>(
  ref: RefObject<T | null>,
  options: LiquidGlassOptions = {}
) {
  const { bezel, scale, aberration, samples, rimGain, blur, saturate, brightness, priority } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const untrack = trackLight(el);
    const glass = createLiquidGlass(el, {
      bezel, scale, aberration, samples, rimGain, blur, saturate, brightness, priority,
    });
    return () => {
      untrack();
      glass.destroy();
    };
  }, [ref, bezel, scale, aberration, samples, rimGain, blur, saturate, brightness, priority]);
}
```

### 2.4 `src/components/FluidBackground.tsx` : remplacer en entier

Les blobs flous donnent l'ambiance. Le calque `.scenery` fournit les contours **nets** qui passent sous le verre : ce sont eux qui font naître l'arc-en-ciel.

```tsx
export function FluidBackground() {
  return (
    <>
      <div className="bg" aria-hidden="true">
        <i className="blob b1" />
        <i className="blob b2" />
        <i className="blob b3" />
        <i className="blob b4" />
        <svg className="scenery" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
          <g fill="none" stroke="#fff" strokeOpacity={0.85} strokeWidth={1.5}>
            <circle cx="1180" cy="240" r="340" />
            <circle cx="1180" cy="240" r="215" strokeOpacity={0.45} />
            <circle cx="320" cy="720" r="420" />
            <circle cx="320" cy="720" r="270" strokeOpacity={0.45} />
            <path d="M -80 540 C 320 260, 740 820, 1680 340" />
            <path d="M -80 600 C 340 330, 760 880, 1680 400" strokeOpacity={0.4} />
          </g>
          <g stroke="#fff" strokeOpacity={0.3} strokeWidth={1}>
            <line x1="0" y1="180" x2="1600" y2="180" />
            <line x1="0" y1="820" x2="1600" y2="820" />
            <line x1="520" y1="0" x2="520" y2="1000" />
            <line x1="1080" y1="0" x2="1080" y2="1000" />
          </g>
          <g fill="#fff">
            <circle cx="900" cy="120" r="14" />
            <circle cx="260" cy="150" r="9" />
            <circle cx="1400" cy="800" r="18" />
            <circle cx="640" cy="900" r="7" />
          </g>
        </svg>
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
```

### 2.5 `src/components/Hero.tsx` : les deux mots géants derrière la carte

Remplace les deux `<span>` géants par des mots en **contour blanc net** (classe `.outline-text`, sans remplissage). Un contour fin est ce qui disperse le mieux : l'arc-en-ciel s'accroche aux lettres qui passent sous le bord de la carte. Garde la position, la taille et la rotation actuelles.

```tsx
<span className="outline-text block text-[clamp(76px,16vw,230px)] font-medium tracking-[-0.055em] leading-[0.82] whitespace-nowrap -rotate-2">
  MIKE DIGITAL
</span>
<span
  className="outline-text block text-[clamp(64px,13vw,185px)] font-medium tracking-[-0.055em] leading-[0.82] whitespace-nowrap translate-x-12"
  style={{ WebkitTextStrokeColor: "rgba(231, 214, 195, 0.8)" }}
>
  STUDIO WEB
</span>
```

Retire `opacity-45` du conteneur de ces mots (le trait doit rester net et lumineux, pas délavé). Les réglages du hero restent : `bezel 34, scale 80, blur 6, priority`.

## 3. Du décor net derrière CHAQUE élément en verre

Règle : **chaque section** doit avoir, derrière ses cartes et boutons, au moins un élément net et contrasté qui passe sous leurs bords. Sinon le bord reste incolore.

- **Services / Méthode / Tarifs / FAQ** : un très grand mot en contour (`.outline-text`) derrière la grille (« SERVICES », « MÉTHODE »…), partiellement caché par les cartes.
- **Marquee** (`ProofMarquee`) : texte blanc net qui défile. C'est la meilleure démonstration : l'arc-en-ciel doit bouger avec les mots.
- **Projets** : les vignettes gardent leurs traits blancs fins, avec des fonds marron/noir.
- **Navbar** : elle flotte sur tout le site, donc elle croise les traits blancs du `.scenery` fixe et du contenu qui défile derrière.
- **Contact** : deux grands cercles en contour derrière la carte du formulaire.

Évite les contours très épais (> 3 px) : la dispersion se lit mieux sur des traits fins.

## 4. Recoloration des composants (bleu → noir / blanc / marron)

Applique ces remplacements dans tous les composants et dans `src/data/siteContent.ts` :

| Ancien | Nouveau |
|---|---|
| `#bfe3ff` (textes d'accent, chiffres, étiquettes) | `#e7d6c3` |
| `#4cb4ff`, `#78c8ff` (coches, puces, accents) | `#c9a27c` |
| `rgba(76,180,255,…)` | `rgba(201,162,124,…)` |
| `bg-[#0a2fd0]/xx`, `rgba(10,47,208,…)` | `bg-[#140e0a]/xx`, `rgba(20,14,10,…)` |
| `bg-[#07185e]/xx` (fonds des modales) | `bg-[#0a0706]/xx` |
| `#06144d` (dégradé des vignettes projets) | `#0a0706` |
| `rgba(0,20,90,…)` (ombres) | `rgba(0,0,0,…)` |
| `accentA` des projets : `#0a2fd0`, `#1456f0`, `#0c3ae0`, `#09259c` | `#35200f`, `#4d2f19`, `#6b4429`, `#24160e` |
| `accentB` des projets : `#4cb4ff`, `#bfe3ff`, `#78c8ff`, `#4cb4ff` | `#c9a27c`, `#e7d6c3`, `#a9794f`, `#c9a27c` |
| Messages d'erreur `#ffd2d2` | `#ffb9a3` |

Dans `Hero.tsx` et `Navbar.tsx`, les dégradés des pastilles actives (`rgba(255,255,255,0.38) → rgba(76,180,255,0.22)`) deviennent `rgba(255,255,255,0.34) → rgba(201,162,124,0.2)`. Pas de dégradé bleu nulle part.

## 5. Réglages recommandés

| Élément | bezel | scale | blur | aberration | samples |
|---|---|---|---|---|---|
| Boutons / pilules | 18 | 60 | 1 | 0.35 | 5 |
| Cartes | 28 | 70 | 3 | 0.35 | 5 |
| Carte hero | 34 | 80 | 6 | 0.35 | 5 |
| Navbar | 22 | 60 | 2 | 0.35 | 5 |
| Lentille curseur | 18 | 90 | 0.5 | 0.35 | 3 |

- `aberration` : écart de dispersion. 0.2 = discret, 0.35 = visible, 0.5 = très marqué.
- `rimGain` (défaut 3) : largeur de la bande nette du bord. 2 = bande plus large, 4 = plus fine.
- Le budget de 7 filtres actifs à l'écran reste en vigueur. Les 5 échantillons coûtent plus que l'ancien rendu à 3 canaux : sur mobile le code passe à 3 échantillons.

## 6. Critères d'acceptation

- [ ] Plus aucun `conic-gradient` coloré dans le CSS. Le liseré `.lg::before` est blanc uniquement.
- [ ] Sur Chrome/Edge : en faisant passer un contour blanc net sous le bord d'une carte, un spectre rouge → vert → bleu/violet apparaît **à cet endroit seulement**. Sur une zone de fond sans contour, le bord reste incolore.
- [ ] Quand le fond bouge (marquee, défilement), l'arc-en-ciel bouge avec lui.
- [ ] L'intérieur des cartes garde le même aspect dépoli qu'avant (flou, brillance, ombres internes).
- [ ] Aucune nuance de bleu nulle part (inspecter : CSS, Tailwind, SVG, `siteContent.ts`).
- [ ] Palette : fond noir, marrons, blanc/crème, texte blanc lisible partout (ajouter `text-shadow` ou `.lg-scrim` si besoin).
- [ ] Safari/Firefox : verre dépoli propre, mêmes bordures blanches, reflets et élasticité, aucune erreur console.
- [ ] Le build TypeScript passe sans erreur.

## 7. À ne pas faire

- Ne remets aucun arc-en-ciel dessiné en CSS, en SVG ou en image : il doit sortir du filtre.
- Ne mets pas `blur()` dans la chaîne `backdrop-filter` en dehors du filtre SVG (ça réécrase la dispersion).
- Ne place pas d'élément en verre sur un fond uni sans contour derrière et ne conclus pas que l'effet est cassé : c'est le comportement physique attendu.
- N'utilise pas `transform` pour positionner un élément `.lg` (centrage inclus) : `makeElastic` écrit dans `style.transform`.

## 8. Livrable

Le projet complet mis à jour, qui compile. À la fin, liste en quelques lignes les fichiers modifiés et indique où régler `aberration`, `samples` et `rimGain`.

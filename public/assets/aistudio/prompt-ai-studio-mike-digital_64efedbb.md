# PROMPT — Site web « Mike Digital » (agence de création de sites web) en Liquid Glass

> À coller dans Google AI Studio (Build). **Joindre l'image de référence** (carte en verre dépoli sur fond bleu fluide) avec ce prompt.

---

## 0. Rôle et objectif

Tu es un directeur artistique et développeur front-end senior, spécialiste du glassmorphism et du « Liquid Glass » d'Apple (iOS 26+).

Construis le site vitrine complet de **Mike Digital**, une agence de création de sites web. Le site est en **français**, en **une seule page** à défilement, avec une navigation par ancres. Il doit être fonctionnel, responsive et prêt à être déployé.

Direction artistique : l'image jointe pour la page d'accueil (hero) et l'ambiance générale. **Tous les boutons, la navigation, les cartes, les champs de formulaire et les interactions** doivent être en Liquid Glass, avec :

- une transparence réelle et la réfraction du fond sur les bords (le contenu derrière se déforme comme dans une vraie lentille) ;
- un liseré arc-en-ciel sur la bordure, qui réagit au curseur ;
- un reflet spéculaire qui suit le pointeur ;
- un comportement **élastique, étirable et malléable** (ressort, écrasement au clic, rebond gélatineux, étirement dans le sens du mouvement).

Les modules de code ci-dessous sont la **référence technique** : intègre-les tels quels (en les adaptant en hooks/composants si tu génères en React), ne les simplifie pas.

## 1. Stack

- React + TypeScript + Vite + Tailwind si possible. À défaut : HTML/CSS/JS vanilla dans un seul projet.
- Le CSS du Liquid Glass (section 5) reste du CSS pur (fichier `liquid-glass.css`), pas converti en classes Tailwind.
- Police : **Hanken Grotesk** (Google Fonts), graisses 400 et 500. Titres en 500, interlettrage serré (`letter-spacing: -0.045em`), interligne `0.95`.
- Aucune image externe obligatoire : les visuels sont générés en CSS/SVG.

## 2. Direction artistique (d'après l'image de référence)

- **Fond** : dégradé fluide flou, bleu électrique profond (`#0a2fd0`) qui tourbillonne vers du bleu ciel (`#4cb4ff` → `#bfe3ff`), sur une base gris-lilas clair (`#cfccd6`). Formes organiques, très floues, avec un léger grain.
- **Carte hero** : grand rectangle très arrondi (rayon ~36px), verre quasi transparent, fine bordure blanche translucide, texte blanc.
- **Contenu de la carte** :
  - en haut à gauche, un petit badge avec une icône astérisque `✳` et le texte « Mike Digital » ;
  - en haut à droite, une flèche fine et longue ;
  - au milieu, une petite ligne d'accroche (eyebrow) ;
  - en dessous, un très gros titre sur 3 lignes, tassé ;
  - en bas à gauche, un petit handle (`@mikedigital`).
- **Ambiance générale** : aérée, premium, beaucoup d'espace, peu de couleurs. Bleu + blanc + verre. Pas de noir pur.

Variables de design :

```css
:root {
  --font: "Hanken Grotesk", system-ui, sans-serif;
  --blue-900: #0a2fd0;
  --blue-700: #1456f0;
  --blue-400: #4cb4ff;
  --blue-100: #bfe3ff;
  --bg-base: #cfccd6;
  --text: #ffffff;
  --text-dim: rgba(255, 255, 255, 0.72);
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
}
h1, h2, h3 { font-weight: 500; letter-spacing: -0.045em; line-height: 0.95; margin: 0; }
h1 { font-size: clamp(44px, 8.5vw, 120px); }
h2 { font-size: clamp(34px, 5.5vw, 72px); }
```

## 3. Fond fluide animé (à intégrer)

**Important** : la réfraction du verre ne se voit que s'il y a du contraste et du détail *derrière* le verre. Place donc derrière les cartes des éléments qui passent sous elles : gros mot « MIKE DIGITAL » en texte géant semi-transparent, formes flottantes, vignettes de projets, marquee. Un fond uni ne montrerait presque rien.

```html
<div class="bg" aria-hidden="true">
  <i class="blob b1"></i><i class="blob b2"></i><i class="blob b3"></i><i class="blob b4"></i>
</div>
<div class="grain" aria-hidden="true"></div>
```

```css
.bg { position: fixed; inset: 0; z-index: -2; overflow: hidden; background: var(--bg-base); }
.blob {
  position: absolute; border-radius: 60% 40% 55% 45% / 50% 60% 40% 50%;
  filter: blur(70px); will-change: transform;
  animation: drift 22s ease-in-out infinite alternate;
}
.b1 { width: 80vmax; height: 80vmax; left: -25vmax; top: -20vmax;
      background: radial-gradient(circle at 40% 40%, #0a3cff 0%, #0a1fa8 50%, transparent 70%); }
.b2 { width: 60vmax; height: 60vmax; right: -20vmax; top: 0;
      background: radial-gradient(circle, #4cb4ff 0%, #8fd0ff 45%, transparent 70%);
      animation-duration: 28s; animation-delay: -6s; }
.b3 { width: 70vmax; height: 70vmax; left: 10vmax; bottom: -35vmax;
      background: radial-gradient(circle, #0b2fd0 0%, #1456f0 45%, transparent 70%);
      animation-duration: 32s; animation-delay: -12s; }
.b4 { width: 45vmax; height: 45vmax; right: 5vmax; bottom: -10vmax;
      background: radial-gradient(circle, #f1eff6 0%, #cfccd6 50%, transparent 70%);
      animation-duration: 26s; animation-delay: -3s; }
@keyframes drift {
  0%   { transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
         border-radius: 60% 40% 55% 45% / 50% 60% 40% 50%; }
  50%  { transform: translate3d(6vmax, -4vmax, 0) rotate(40deg) scale(1.12);
         border-radius: 40% 60% 45% 55% / 60% 40% 60% 40%; }
  100% { transform: translate3d(-4vmax, 5vmax, 0) rotate(-25deg) scale(0.95);
         border-radius: 55% 45% 60% 40% / 40% 55% 45% 60%; }
}
.grain {
  position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: 0.07; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
}
@media (prefers-reduced-motion: reduce) { .blob { animation: none; } }
```

## 4. Comment fonctionne le Liquid Glass (à respecter)

Le vrai Liquid Glass = **frosted glass + réfraction + aberration chromatique + reflets** :

1. **Réfraction** : une carte de déplacement (displacement map) générée en canvas déforme le fond derrière l'élément, uniquement sur ses bords (lentille convexe). Le centre reste net.
2. **Aberration chromatique** : trois `feDisplacementMap` à échelles légèrement différentes (rouge, vert, bleu) recombinés avec `feBlend screen`. Ça donne le fin liseré arc-en-ciel sur la déformation.
3. **Matériau CSS** : fond translucide, `backdrop-filter` (blur léger + saturation), ombres internes blanches (bords lumineux), ombre portée douce.
4. **Liseré arc-en-ciel** sur la bordure : `conic-gradient` masqué en anneau, dont l'angle suit le curseur.
5. **Reflet spéculaire** : un `radial-gradient` qui suit le pointeur.
6. **Élasticité** : physique de ressort (raideur / amortissement) pour le survol, l'écrasement au clic et le rebond.

**Compatibilité** : un filtre SVG dans `backdrop-filter` ne fonctionne que sur Chrome, Edge, Brave et Arc (Chromium). Sur Safari et Firefox, bascule automatiquement sur un fallback « verre dépoli » (blur + saturation) avec **exactement les mêmes bordures, reflets et élasticité**.

## 5. CSS Liquid Glass (fichier `liquid-glass.css`)

```css
@property --lg-angle { syntax: "<angle>"; inherits: true; initial-value: 35deg; }

/* ===== Matériau de base : toute surface en verre porte la classe .lg ===== */
.lg {
  --lg-radius: 28px;
  position: relative;
  isolation: isolate;
  border-radius: var(--lg-radius);
  color: var(--text);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04));
  /* Fallback (Safari/Firefox). En Chromium, le JS remplace cette valeur par le filtre de réfraction. */
  -webkit-backdrop-filter: blur(18px) saturate(1.8) brightness(1.08);
  backdrop-filter: blur(18px) saturate(1.8) brightness(1.08);
  box-shadow:
    inset 1.5px 1.5px 0 -0.5px rgba(255, 255, 255, 0.65),   /* bord lumineux haut-gauche */
    inset -1px -1px 0 -0.5px rgba(255, 255, 255, 0.28),     /* bord lumineux bas-droite */
    inset 0 0 22px 2px rgba(255, 255, 255, 0.07),           /* lueur interne */
    0 18px 50px -14px rgba(0, 20, 90, 0.38),                /* ombre portée */
    0 2px 6px rgba(0, 0, 0, 0.08);
  transition: --lg-angle 0.4s ease, box-shadow 0.3s ease;
  will-change: transform;
}
.lg > * { position: relative; z-index: 1; }

/* Liseré arc-en-ciel sur la bordure (anneau de 1.5px) */
.lg::before {
  content: "";
  position: absolute; inset: 0; z-index: 2;
  border-radius: inherit;
  padding: 1.5px;
  pointer-events: none;
  background:
    conic-gradient(from var(--lg-angle),
      rgba(255, 255, 255, 0) 0deg,
      rgba(255, 90, 160, 0.9) 22deg,
      rgba(255, 200, 70, 0.85) 46deg,
      rgba(120, 255, 160, 0.7) 70deg,
      rgba(70, 220, 255, 0.95) 94deg,
      rgba(140, 100, 255, 0.9) 118deg,
      rgba(255, 255, 255, 0) 150deg,
      rgba(255, 255, 255, 0) 185deg,
      rgba(255, 90, 160, 0.55) 205deg,
      rgba(255, 200, 70, 0.5) 230deg,
      rgba(70, 220, 255, 0.6) 262deg,
      rgba(140, 100, 255, 0.55) 290deg,
      rgba(255, 255, 255, 0) 325deg,
      rgba(255, 255, 255, 0) 360deg),
    linear-gradient(rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.22));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  opacity: 0.8;
}

/* Reflet spéculaire qui suit le pointeur */
.lg::after {
  content: "";
  position: absolute; inset: 0; z-index: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(240px circle at var(--mx, 30%) var(--my, 0%),
    rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0) 62%);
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
  font: 500 1rem/1 var(--font);
  color: #fff; text-decoration: none;
  text-shadow: 0 1px 8px rgba(0, 30, 120, 0.35);
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}
.lg-btn--primary {
  background: linear-gradient(135deg, rgba(30, 100, 255, 0.55), rgba(110, 190, 255, 0.22));
}
.lg-card  { --lg-radius: var(--radius-lg); padding: clamp(20px, 3vw, 36px); }
.lg-input {
  --lg-radius: 22px;
  width: 100%; box-sizing: border-box; padding: 1em 1.2em;
  font: 400 1rem var(--font); color: #fff; border: 0; outline: 0;
}
.lg-input::placeholder { color: var(--text-dim); }
.lg-input:focus { box-shadow:
    inset 1.5px 1.5px 0 -0.5px rgba(255,255,255,.8), inset 0 0 0 1.5px rgba(255,255,255,.55),
    0 0 0 4px rgba(76,180,255,.35), 0 18px 50px -14px rgba(0,20,90,.38); }

/* Lentille qui suit le curseur (desktop) */
.lg-cursor {
  position: fixed; left: 0; top: 0; z-index: 9999;
  width: 72px; height: 72px; --lg-radius: 999px;
  pointer-events: none; background: rgba(255, 255, 255, 0.05);
}

/* Fallback sans réfraction : plus de flou pour compenser */
.lg--fallback { -webkit-backdrop-filter: blur(20px) saturate(1.8) brightness(1.08); backdrop-filter: blur(20px) saturate(1.8) brightness(1.08); }

@media (prefers-reduced-motion: reduce) { .lg { transition: none; } }
```

## 6. JS réfraction (fichier `liquid-glass.js`)

```js
/* liquid-glass.js — réfraction + aberration chromatique via SVG feDisplacementMap */
const NS = "http://www.w3.org/2000/svg";
const UA = navigator.userAgent;
export const SUPPORTS_REFRACTION =
  /Chrome\/|Chromium\/|Edg\//.test(UA) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(UA);

let defs = null;
function getDefs() {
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

/* Carte de déplacement : R = décalage X, G = décalage Y, 128 = neutre.
   Seul le bord (bezel) déforme, avec un profil de lentille convexe. */
function buildMap(w, h, r, bezel) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const sd = (x, y) => {                       // distance signée au rectangle arrondi (<0 = dedans)
    const qx = Math.abs(x - w / 2) - (w / 2 - r);
    const qy = Math.abs(y - h / 2) - (h / 2 - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5, py = y + 0.5;
      const dist = -sd(px, py);                // >0 à l'intérieur
      let rx = 128, ry = 128;
      if (dist < bezel) {
        const gx = sd(px + 1, py) - sd(px - 1, py);
        const gy = sd(px, py + 1) - sd(px, py - 1);
        const len = Math.hypot(gx, gy) || 1;
        const t = Math.max(dist, 0) / bezel;   // 0 = bord, 1 = intérieur
        const m = Math.pow(1 - t, 2.4);        // profil convexe : fort au bord, nul au centre
        rx = 128 - (gx / len) * m * 127;       // échantillonne vers l'intérieur (effet loupe)
        ry = 128 - (gy / len) * m * 127;
      }
      const i = (y * w + x) * 4;
      d[i] = rx; d[i + 1] = ry; d[i + 2] = 128; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

let uid = 0;
export function createLiquidGlass(el, opts = {}) {
  const o = { bezel: 26, scale: 70, aberration: 0.18, blur: 1.5, saturate: 1.7, brightness: 1.08, ...opts };
  const apply = (v) => { el.style.backdropFilter = v; el.style.webkitBackdropFilter = v; };

  if (!SUPPORTS_REFRACTION) {                  // Safari / Firefox : verre dépoli
    el.classList.add("lg--fallback");
    return { update() {}, destroy() { el.classList.remove("lg--fallback"); } };
  }

  const id = `lg-${++uid}`;
  const filter = document.createElementNS(NS, "filter");
  filter.setAttribute("id", id);
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.setAttribute("filterUnits", "userSpaceOnUse");
  filter.setAttribute("primitiveUnits", "userSpaceOnUse");
  getDefs().appendChild(filter);

  const channel = (name, scale, matrix) => `
    <feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}"
      xChannelSelector="R" yChannelSelector="G" result="d${name}"/>
    <feColorMatrix in="d${name}" type="matrix" values="${matrix}" result="${name}"/>`;

  let raf = 0;
  const render = () => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h) return;
    const cs = getComputedStyle(el);
    const r = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2); // rayon en px (pas en %)
    const bezel = Math.min(o.bezel, Math.min(w, h) / 2);
    const k = Math.min(1, Math.sqrt(450000 / (w * h)));                         // carte basse résolution si grand
    const url = buildMap(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), r * k, bezel * k);

    filter.setAttribute("x", "0"); filter.setAttribute("y", "0");
    filter.setAttribute("width", w); filter.setAttribute("height", h);
    filter.innerHTML = `
      <feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
      ${channel("r", o.scale * (1 + o.aberration), "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0")}
      ${channel("g", o.scale,                      "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0")}
      ${channel("b", o.scale * (1 - o.aberration), "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0")}
      <feBlend in="r" in2="g" mode="screen" result="rg"/>
      <feBlend in="rg" in2="b" mode="screen"/>`;

    apply(`blur(${o.blur}px) url(#${id}) saturate(${o.saturate}) brightness(${o.brightness})`);
  };

  const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); });
  ro.observe(el);
  render();
  return { update: render, destroy() { ro.disconnect(); filter.remove(); apply(""); } };
}

/* Reflet + angle du liseré arc-en-ciel qui suivent le pointeur */
export function trackLight(el) {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", x * 100 + "%");
    el.style.setProperty("--my", y * 100 + "%");
    el.style.setProperty("--lg-angle", (Math.atan2(y - 0.5, x - 0.5) * 180) / Math.PI + 90 + "deg");
  });
}

/* Applique tout aux éléments .lg. Réglages par attributs : data-lg-bezel, data-lg-scale, data-lg-blur, data-lg-aberration */
export function initLiquidGlass(root = document) {
  const map = [["bezel", "lgBezel"], ["scale", "lgScale"], ["blur", "lgBlur"], ["aberration", "lgAberration"]];
  return [...root.querySelectorAll(".lg:not(.lg-cursor)")].map((el) => {
    const o = {};
    for (const [key, attr] of map) if (el.dataset[attr] !== undefined) o[key] = Number(el.dataset[attr]);
    trackLight(el);
    return createLiquidGlass(el, o);
  });
}
```

Réglages recommandés par type d'élément :

| Élément | bezel | scale | blur |
|---|---|---|---|
| Boutons / pills | 18 | 60 | 1 |
| Cartes | 28 | 70 | 3 |
| Carte hero | 34 | 80 | 6 |
| Barre de navigation | 22 | 60 | 2 |
| Lentille curseur | 18 | 90 | 0.5 |

## 7. Élasticité : ressort, écrasement, rebond (fichier `elastic.js`)

```js
/* elastic.js — physique de ressort pour un effet gélatineux (étirable, malléable) */
export function makeElastic(el, opts = {}) {
  const c = { stiffness: 190, damping: 13, magnet: 0.14, hover: 1.05, press: 0.92, ...opts };
  const s = { x: 0, y: 0, sx: 1, sy: 1 };   // état courant
  const v = { x: 0, y: 0, sx: 0, sy: 0 };   // vitesses
  const t = { x: 0, y: 0, sx: 1, sy: 1 };   // cibles
  const keys = ["x", "y", "sx", "sy"];
  let raf = 0, last = 0, down = false;

  const tick = (now) => {
    const dt = Math.min((now - last) / 1000 || 0.016, 0.032);
    last = now;
    let moving = false;
    for (const k of keys) {
      const a = c.stiffness * (t[k] - s[k]) - c.damping * v[k];   // sous-amorti = rebond
      v[k] += a * dt;
      s[k] += v[k] * dt;
      if (Math.abs(v[k]) > 0.01 || Math.abs(t[k] - s[k]) > 0.001) moving = true;
    }
    el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) scale(${s.sx}, ${s.sy})`;
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2 - s.x, cy = r.top + r.height / 2 - s.y;   // centre sans le décalage
    const dx = e.clientX - cx, dy = e.clientY - cy;
    t.x = dx * c.magnet; t.y = dy * c.magnet;                                  // attraction magnétique
    if (!down) {                                                               // étirement vers le curseur
      const nx = Math.min(Math.abs(dx) / r.width, 0.5), ny = Math.min(Math.abs(dy) / r.height, 0.5);
      t.sx = c.hover + nx * 0.06;
      t.sy = c.hover + ny * 0.06 - nx * 0.03;
    }
    go();
  };
  const onLeave = () => { down = false; Object.assign(t, { x: 0, y: 0, sx: 1, sy: 1 }); go(); };
  const onDown = () => { down = true; t.sx = 1.06; t.sy = c.press; go(); };    // écrasement : plus large, plus plat
  const onUp = () => {
    if (!down) return;
    down = false; t.sx = c.hover; t.sy = c.hover;
    v.sx += 2.2; v.sy -= 1.6; go();                                             // impulsion = rebond gélatineux
  };

  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointerdown", onDown);
  window.addEventListener("pointerup", onUp);
  return () => {
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerleave", onLeave);
    el.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    cancelAnimationFrame(raf);
  };
}

/* Lentille de verre qui suit le curseur et s'étire dans le sens de la vitesse (desktop uniquement) */
import { createLiquidGlass } from "./liquid-glass.js";
export function liquidCursor() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("div");
  el.className = "lg lg-cursor";
  document.body.appendChild(el);
  createLiquidGlass(el, { bezel: 18, scale: 90, blur: 0.5, aberration: 0.25 });
  const p = { x: innerWidth / 2, y: innerHeight / 2 }, m = { ...p };
  let vx = 0, vy = 0;
  addEventListener("pointermove", (e) => { m.x = e.clientX; m.y = e.clientY; });
  (function loop() {
    vx += (m.x - p.x) * 0.18; vy += (m.y - p.y) * 0.18;     // ressort vers le curseur
    vx *= 0.62; vy *= 0.62;
    p.x += vx; p.y += vy;
    const speed = Math.hypot(vx, vy);
    const k = Math.min(speed / 40, 0.55), a = Math.atan2(vy, vx);
    el.style.transform = `translate3d(${p.x - 36}px, ${p.y - 36}px, 0) rotate(${a}rad) scale(${1 + k}, ${1 - k * 0.45})`;
    requestAnimationFrame(loop);
  })();
}
```

### Initialisation (vanilla)

```js
import { initLiquidGlass } from "./liquid-glass.js";
import { makeElastic, liquidCursor } from "./elastic.js";

document.addEventListener("DOMContentLoaded", () => {
  initLiquidGlass();
  document.querySelectorAll(".lg-btn, .lg-card").forEach((el) => makeElastic(el));
  document.querySelectorAll(".lg-card").forEach((el) => makeElastic(el, { magnet: 0.04, hover: 1.015, stiffness: 150 })); // cartes plus sobres
  liquidCursor();
});
```

En React : un hook `useLiquidGlass(ref, options)` qui appelle `createLiquidGlass` + `trackLight` dans un `useEffect` et renvoie `destroy()` au démontage, et un hook `useElastic(ref, options)` pour `makeElastic`.

**Règles à respecter** :

- Ne **jamais** utiliser `transform` pour positionner un élément en verre (centrage `translateX(-50%)`…), car `makeElastic` écrit dans `style.transform`. Centrer avec flex, `margin: auto` ou `inset-inline: 0; width: fit-content`.
- Les rayons de bordure des éléments `.lg` sont en **px**, jamais en `%` (sauf via `--lg-radius: 999px` pour une pilule).
- Si le contenu d'un élément en verre change de taille, `ResizeObserver` régénère automatiquement la carte.

## 8. Composants à réaliser (tous en Liquid Glass)

1. **Navigation** : barre flottante sticky en pilule de verre, centrée en haut (`top: 16px`). Logo « ✳ Mike Digital » à gauche, liens (Services, Projets, Méthode, Tarifs, Contact), bouton primaire « Démarrer un projet ». Un **indicateur de verre** (une pilule `.lg` plus petite) glisse sous le lien actif avec un ressort : il s'étire pendant le déplacement puis se stabilise avec un léger rebond (utilise la physique de `makeElastic` sur la largeur/position). Sur mobile : bouton menu qui ouvre un panneau de verre plein écran.
2. **Boutons** : `.lg-btn` (secondaire) et `.lg-btn--primary`. Élastiques (ressort, écrasement au clic, rebond).
3. **Switch FR / EN** (optionnel) : style interrupteur iOS, le « pouce » est un `.lg` qui s'étire en largeur pendant l'appui.
4. **Cartes** : `.lg-card` avec icône SVG, titre, texte. Au survol : reflet qui suit le curseur et liseré arc-en-ciel qui tourne vers le pointeur.
5. **Champs de formulaire** : `.lg-input` (texte, e-mail, textarea, select) avec focus lumineux.
6. **Accordéon FAQ** : chaque question est une carte de verre qui s'étire en hauteur avec un ressort à l'ouverture.
7. **Marquee** : bande de verre qui fait défiler des mots (« Sites vitrines · E-commerce · UI/UX · SEO · Performance ») : le texte se déforme en passant sous les bords du verre (c'est la démonstration de la réfraction).
8. **Lentille curseur** (desktop) : `liquidCursor()`.

## 9. Structure du site (d'après l'analyse de sites d'agences web)

Les sites d'agences performants suivent un parcours : accroche → preuve → offre → méthode → réassurance → action. Respecte cet ordre :

1. **Hero** (reproduit l'image de référence)
   - Carte de verre plein écran (`.lg`, `--lg-radius: 36px`, bezel 34, blur 6), largeur `min(1240px, 100% - 48px)`, hauteur ~80vh, padding `clamp(24px, 4vw, 56px)`.
   - Haut : badge `✳ Mike Digital` à gauche, flèche fine `→` à droite (lien vers les projets).
   - Eyebrow : « Agence de création de sites web ».
   - H1 sur 3 lignes : « Des sites web / qui captent / la lumière. » (variante libre dans le même esprit).
   - Bas : `@mikedigital` à gauche. Deux boutons : « Démarrer un projet » (primaire) et « Voir nos réalisations ».
   - Derrière la carte : le fond fluide + le mot géant « MIKE DIGITAL » à moitié transparent qui dépasse sous la carte, pour que la réfraction soit visible.

   ```html
   <section class="hero" id="accueil">
     <article class="lg hero-card" style="--lg-radius:36px" data-lg-bezel="34" data-lg-blur="6" data-lg-scale="80">
       <header class="hero-top">
         <span class="badge"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/></svg> Mike Digital</span>
         <a href="#projets" aria-label="Voir les projets"><svg width="46" height="14" viewBox="0 0 46 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 7h44M39 1l6 6-6 6"/></svg></a>
       </header>
       <div class="hero-body">
         <p class="eyebrow">Agence de création de sites web</p>
         <h1>Des sites web<br>qui captent<br>la lumière.</h1>
       </div>
       <footer class="hero-foot"><span>@mikedigital</span><div class="cta"><a class="lg lg-btn lg-btn--primary" href="#contact">Démarrer un projet</a><a class="lg lg-btn" href="#projets">Voir nos réalisations</a></div></footer>
     </article>
   </section>
   ```
   ```css
   .hero { min-height: 100svh; display: grid; place-items: center; padding: 96px 0 40px; position: relative; }
   .hero-card { width: min(1240px, 100% - 48px); min-height: 78vh; box-sizing: border-box;
     padding: clamp(24px, 4vw, 56px); display: flex; flex-direction: column; justify-content: space-between; }
   .hero-top, .hero-foot { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
   .badge { display: inline-flex; gap: 10px; align-items: center; font-size: 1rem; }
   .eyebrow { font-size: 0.95rem; color: var(--text-dim); margin: 0 0 14px; }
   .hero-body { margin-top: auto; padding-bottom: clamp(24px, 6vw, 80px); }
   .hero-foot { color: var(--text-dim); }
   .cta { display: flex; gap: 12px; flex-wrap: wrap; }
   ```

2. **Preuve rapide** : bande de logos / mots-clés en marquee (placeholders « Client 1 » à « Client 6 »).
3. **Services** (`#services`) : grille bento de 6 cartes de verre :
   - Site vitrine
   - E-commerce
   - Refonte de site
   - UI/UX design
   - SEO & performance
   - Maintenance & support
4. **Projets** (`#projets`) : 4 à 6 études de cas en cartes (vignette générée en CSS/SVG, nom du projet, secteur, résultat). Au survol, une lentille de verre agrandit la vignette.
5. **Méthode** (`#methode`) : 4 étapes numérotées dans une frise de verre : Découverte → Design → Développement → Lancement & suivi.
6. **Chiffres** : 3 ou 4 stats avec compteur animé (projets livrés, années d'expérience, satisfaction, délai moyen). Valeurs en placeholders clairement identifiables.
7. **Témoignages** : carrousel de 3 cartes de verre (avatar initiales, citation, nom, entreprise). Placeholders.
8. **Tarifs** (`#tarifs`) : 3 formules (Essentiel / Pro / Sur-mesure), celle du milieu mise en avant (verre teinté bleu). Prix placeholders « XXX XXX FCFA ».
9. **FAQ** : 5 questions (délais, prix, hébergement, maintenance, modifications) en accordéon.
10. **Contact** (`#contact`) : grande carte de verre : titre « Parlons de votre projet », formulaire (nom, e-mail, type de projet, budget, message) en champs `.lg-input`, bouton primaire d'envoi. Validation côté client et message de confirmation. Coordonnées à droite (e-mail, WhatsApp, réseaux) en placeholders.
11. **Footer** : barre de verre avec logo, liens, réseaux, « © Mike Digital ».

Textes : rédige du **vrai contenu en français**, concis et vendeur (pas de lorem ipsum). Ne copie le contenu d'aucun site existant. Tout ce qui est inventé (chiffres, prix, clients, témoignages) doit être facile à repérer et à remplacer.

## 10. Règles de performance, accessibilité, compatibilité

- **Performance** : limite à ~6 éléments avec filtre de réfraction visibles en même temps (c'est coûteux). Les éléments hors écran n'ont pas besoin de rendre. Sur mobile (`max-width: 768px`), réduis `data-lg-bezel` et `data-lg-scale` d'environ 30 % et désactive la lentille curseur.
- **Safari / Firefox** : fallback « verre dépoli » automatique (déjà géré), mêmes bordures, reflets et élasticité.
- **Accessibilité** :
  - contraste suffisant du texte blanc sur verre : ajoute `text-shadow` léger et, au besoin, un fond plus dense (`rgba(10, 47, 208, 0.25)`) derrière les paragraphes ;
  - focus clavier visible sur tous les éléments interactifs ;
  - respecte `prefers-reduced-motion` (pas de ressort, pas de blobs animés, pas de lentille) ;
  - HTML sémantique (`header`, `nav`, `main`, `section`, `footer`), attributs `aria-*` sur le menu et l'accordéon.
- **SEO** : `<title>`, meta description, balises Open Graph, une seule `h1`, `lang="fr"`.
- **Responsive** : mobile-first, de 360px à 1920px, aucun défilement horizontal.

## 11. Critères d'acceptation

- [ ] Le hero reproduit la composition de l'image : fond bleu fluide, grande carte de verre arrondie, badge, flèche, eyebrow, gros titre tassé, handle.
- [ ] Sur Chrome/Edge : la réfraction est **visible** sur les bords des cartes et boutons, avec un fin liseré arc-en-ciel.
- [ ] Le liseré arc-en-ciel et le reflet suivent le curseur.
- [ ] Les boutons et cartes s'écrasent au clic, rebondissent au relâchement et s'étirent vers le curseur au survol.
- [ ] La lentille curseur s'étire dans le sens du mouvement (desktop).
- [ ] L'indicateur de navigation glisse avec un effet d'étirement.
- [ ] Sur Safari/Firefox : verre dépoli propre, aucune erreur console.
- [ ] Aucun `transform` de positionnement sur les éléments `.lg`.
- [ ] Toutes les sections de la section 9 sont présentes, dans l'ordre.

## 12. Livrable

Fournis le projet complet et fonctionnel (fichiers organisés : `index.html`, `liquid-glass.css`, `liquid-glass.js`, `elastic.js`, le reste du CSS/JS). À la fin, donne la liste courte des éléments à personnaliser (textes, prix, chiffres, logos, coordonnées, domaine).

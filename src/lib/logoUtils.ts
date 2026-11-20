const MAX_LOGO_LENGTH = 700000;

export function isSafeImageSrc(src: string | undefined | null): boolean {
  const trimmed = String(src ?? "").trim();
  if (!trimmed) return false;
  if (
    /^data:image\/(png|jpeg|jpg|webp|svg\+xml);(base64|utf8),/i.test(trimmed)
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

export function isSafeHexColor(value: string | undefined | null, fallback = "#E9E1D6"): string {
  const trimmed = String(value ?? "").trim();
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)
    ? trimmed
    : fallback;
}

export function isSafeExternalUrl(url: string | undefined | null): boolean {
  const trimmed = String(url ?? "").trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

function sanitizeSvgMarkup(raw: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(raw, "image/svg+xml");
  if (doc.querySelector("parsererror")) {
    throw new Error("Le fichier SVG semble invalide ou corrompu.");
  }
  const root = doc.documentElement;
  if (!root || root.tagName.toLowerCase() !== "svg") {
    throw new Error("Le fichier SVG semble invalide.");
  }

  const forbiddenTags = [
    "script",
    "foreignobject",
    "iframe",
    "object",
    "embed",
    "link",
    "meta",
    "base",
    "audio",
    "video",
    "form",
    "input",
    "textarea",
    "button",
  ];
  for (const tag of forbiddenTags) {
    const nodes = root.querySelectorAll(tag);
    nodes.forEach((n) => n.remove());
  }

  const allElements = [root, ...Array.from(root.querySelectorAll("*"))];
  for (const el of allElements) {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();

      if (name.startsWith("on")) {
        el.removeAttribute(attr.name);
        continue;
      }

      if (name === "style" && /url\s*\(|expression\s*\(|@import/i.test(val)) {
        el.removeAttribute(attr.name);
        continue;
      }

      if (
        (name === "href" || name === "xlink:href" || name === "src" || name === "action") &&
        !val.startsWith("#")
      ) {
        el.removeAttribute(attr.name);
      }
    }
  }

  return new XMLSerializer().serializeToString(root);
}

export async function processLogoFile(file: File): Promise<string> {
  if (!file) {
    throw new Error("Aucun fichier sélectionné.");
  }

  const validTypes = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/svg+xml",
  ];
  if (!validTypes.includes(file.type)) {
    throw new Error("Format non pris en charge. Utilise PNG, JPG, WebP ou SVG.");
  }

  if (file.type === "image/svg+xml") {
    const raw = await file.text();
    const cleaned = sanitizeSvgMarkup(raw);

    const encoded = `data:image/svg+xml;utf8,${encodeURIComponent(cleaned)}`;
    if (encoded.length > MAX_LOGO_LENGTH) {
      throw new Error("Le SVG est trop volumineux (max ~680 Ko).");
    }
    return encoded;
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Impossible de lire le fichier."));
    reader.readAsDataURL(file);
  });

  // Vérifier que l'image est valide
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image corrompue ou illisible."));
    image.src = dataUrl;
  });

  // Si le logo tient dans la limite HD (jusqu'à ~700 Ko encodés), on le garde TEL QUEL sans aucune compression ni réduction
  if (dataUrl.length <= MAX_LOGO_LENGTH) {
    return dataUrl;
  }

  // Sinon, léger ajustement HD uniquement pour respecter la limite Firestore (1 Mo par document)
  const maxDim = 1280;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round((img.width || 400) * scale));
  const h = Math.max(1, Math.round((img.height || 400) * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexte canvas indisponible.");
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);

  let out = canvas.toDataURL("image/png");
  if (out.length > MAX_LOGO_LENGTH) {
    out = canvas.toDataURL("image/webp", 0.96);
  }
  if (out.length > MAX_LOGO_LENGTH) {
    out = canvas.toDataURL("image/webp", 0.88);
  }
  if (out.length > MAX_LOGO_LENGTH) {
    throw new Error("Logo trop volumineux (même en HD). Choisis un fichier sous ~700 Ko.");
  }

  return out;
}

const MAX_PORTFOLIO_IMAGE_LENGTH = 95000;

export async function processPortfolioImage(file: File): Promise<string> {
  if (!file) {
    throw new Error("Aucun fichier sélectionné.");
  }

  const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
  if (!validTypes.includes(file.type)) {
    throw new Error("Format non pris en charge. Utilise PNG, JPG ou WebP.");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Impossible de lire l'image."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image corrompue ou illisible."));
    image.src = dataUrl;
  });

  const maxW = 840;
  const scale = Math.min(1, maxW / Math.max(img.width || 1, 1));
  const w = Math.max(1, Math.round((img.width || 640) * scale));
  const h = Math.max(1, Math.round((img.height || 400) * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexte canvas indisponible.");
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);

  let out = canvas.toDataURL("image/webp", 0.82);
  if (!out.startsWith("data:image/webp") || out.length > MAX_PORTFOLIO_IMAGE_LENGTH) {
    out = canvas.toDataURL("image/jpeg", 0.78);
  }
  if (out.length > MAX_PORTFOLIO_IMAGE_LENGTH) {
    out = canvas.toDataURL("image/jpeg", 0.62);
  }
  if (out.length > MAX_PORTFOLIO_IMAGE_LENGTH) {
    throw new Error("Capture trop lourde après compression. Utilise une image plus légère.");
  }

  return out;
}

export interface LogoCropOptions {
  aspect: number; // width / height ratio of crop box
  zoom: number; // 0.6 .. 3.5
  panX: number; // -1 .. 1
  panY: number; // -1 .. 1
  rotation: number; // 0 | 90 | 180 | 270
  flipX: boolean;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Impossible de charger le logo pour le recadrage."));
    img.src = src;
  });
}

export function drawCroppedLogoToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  W: number,
  H: number,
  opts: LogoCropOptions
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const natW = img.naturalWidth || img.width || 120;
  const natH = img.naturalHeight || img.height || 120;
  const isRotatedOdd = Math.abs(opts.rotation) % 180 !== 0;
  const rotW = isRotatedOdd ? natH : natW;
  const rotH = isRotatedOdd ? natW : natH;
  const baseScale = Math.max(W / rotW, H / rotH);
  const drawScale = baseScale * opts.zoom;

  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.save();
  ctx.translate(W / 2 + opts.panX * W * 0.5, H / 2 + opts.panY * H * 0.5);
  ctx.rotate((opts.rotation * Math.PI) / 180);
  ctx.scale(opts.flipX ? -drawScale : drawScale, drawScale);
  ctx.drawImage(img, -natW / 2, -natH / 2, natW, natH);
  ctx.restore();
}

export function exportCroppedLogo(img: HTMLImageElement, opts: LogoCropOptions): string {
  const maxSide = 1200;
  const aspect = Math.max(0.3, Math.min(4, opts.aspect || 1));
  const outW = aspect >= 1 ? maxSide : Math.max(120, Math.round(maxSide * aspect));
  const outH = aspect >= 1 ? Math.max(120, Math.round(maxSide / aspect)) : maxSide;

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  drawCroppedLogoToCanvas(canvas, img, outW, outH, opts);

  let out = canvas.toDataURL("image/png");
  if (out.length > MAX_LOGO_LENGTH) {
    out = canvas.toDataURL("image/webp", 0.96);
  }
  if (out.length > MAX_LOGO_LENGTH) {
    out = canvas.toDataURL("image/webp", 0.88);
  }
  if (out.length > MAX_LOGO_LENGTH) {
    throw new Error("Le logo recadré dépasse la limite autorisée (~700 Ko).");
  }
  return out;
}

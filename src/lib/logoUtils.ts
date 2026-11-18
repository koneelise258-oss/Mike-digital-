const MAX_LOGO_LENGTH = 175000;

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
    const cleaned = raw
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      .replace(/\son\w+="[^"]*"/gi, "")
      .replace(/\son\w+='[^']*'/gi, "");

    if (!cleaned.includes("<svg")) {
      throw new Error("Le fichier SVG semble invalide.");
    }

    const encoded = `data:image/svg+xml;utf8,${encodeURIComponent(cleaned)}`;
    if (encoded.length > MAX_LOGO_LENGTH) {
      throw new Error("Le SVG est trop volumineux (max ~150 Ko).");
    }
    return encoded;
  }

  // Raster image: resize cleanly via offscreen canvas to preserve crispness under Firestore size limit
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Impossible de lire le fichier."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image corrompue ou illisible."));
    image.src = dataUrl;
  });

  const maxDim = 360;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round((img.width || 120) * scale));
  const h = Math.max(1, Math.round((img.height || 120) * scale));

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

  let out = canvas.toDataURL("image/webp", 0.9);
  if (!out.startsWith("data:image/webp") || out.length > MAX_LOGO_LENGTH) {
    out = canvas.toDataURL("image/png");
  }
  if (out.length > MAX_LOGO_LENGTH) {
    out = canvas.toDataURL("image/webp", 0.72);
  }
  if (out.length > MAX_LOGO_LENGTH) {
    throw new Error("Logo trop lourd après compression. Essaie un fichier plus léger.");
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
  const maxSide = 420;
  const aspect = Math.max(0.3, Math.min(4, opts.aspect || 1));
  const outW = aspect >= 1 ? maxSide : Math.max(60, Math.round(maxSide * aspect));
  const outH = aspect >= 1 ? Math.max(60, Math.round(maxSide / aspect)) : maxSide;

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  drawCroppedLogoToCanvas(canvas, img, outW, outH, opts);

  let out = canvas.toDataURL("image/webp", 0.92);
  if (!out.startsWith("data:image/webp") || out.length > MAX_LOGO_LENGTH) {
    out = canvas.toDataURL("image/png");
  }
  if (out.length > MAX_LOGO_LENGTH) {
    out = canvas.toDataURL("image/webp", 0.78);
  }
  if (out.length > MAX_LOGO_LENGTH) {
    throw new Error("Le logo recadré est trop lourd. Réduis légèrement la zone ou le fichier.");
  }
  return out;
}

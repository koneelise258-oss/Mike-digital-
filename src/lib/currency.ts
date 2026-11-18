import { useEffect, useState } from "react";

export interface ParsedPrice {
  amount: number;
  currency: string;
}

export interface LocalCurrencyState {
  currency: string;
  ratesFromEur: Record<string, number>;
}

const DEFAULT_RATES_FROM_EUR: Record<string, number> = {
  EUR: 1,
  XOF: 655.957,
  XAF: 655.957,
  USD: 1.08,
  CAD: 1.49,
  GBP: 0.84,
  CHF: 0.94,
  MAD: 10.75,
  TND: 3.38,
  DZD: 145.0,
  NGN: 1720.0,
  GHS: 16.5,
  CDF: 3050.0,
  GNF: 9300.0,
  MRU: 43.0,
  MGA: 4950.0,
  RWF: 1480.0,
  KES: 140.0,
  ZAR: 19.5,
  JPY: 165.0,
  AED: 3.97,
};

const COUNTRY_TO_CURRENCY: Record<string, string> = {
  // Zone UEMOA (FCFA XOF)
  CI: "XOF",
  SN: "XOF",
  ML: "XOF",
  BF: "XOF",
  BJ: "XOF",
  TG: "XOF",
  NE: "XOF",
  GW: "XOF",
  // Zone CEMAC (FCFA XAF)
  CM: "XAF",
  GA: "XAF",
  CG: "XAF",
  TD: "XAF",
  CF: "XAF",
  GQ: "XAF",
  // Maghreb & Afrique
  MA: "MAD",
  TN: "TND",
  DZ: "DZD",
  CD: "CDF",
  GN: "GNF",
  MR: "MRU",
  MG: "MGA",
  NG: "NGN",
  GH: "GHS",
  RW: "RWF",
  KE: "KES",
  ZA: "ZAR",
  // Amérique / Europe / Autres
  US: "USD",
  CA: "CAD",
  GB: "GBP",
  CH: "CHF",
  AE: "AED",
  JP: "JPY",
  FR: "EUR",
  BE: "EUR",
  LU: "EUR",
  DE: "EUR",
  ES: "EUR",
  IT: "EUR",
  PT: "EUR",
  NL: "EUR",
};

const TIMEZONE_TO_CURRENCY: Record<string, string> = {
  "Africa/Abidjan": "XOF",
  "Africa/Dakar": "XOF",
  "Africa/Bamako": "XOF",
  "Africa/Ouagadougou": "XOF",
  "Africa/Porto-Novo": "XOF",
  "Africa/Lome": "XOF",
  "Africa/Niamey": "XOF",
  "Africa/Bissau": "XOF",
  "Africa/Douala": "XAF",
  "Africa/Libreville": "XAF",
  "Africa/Brazzaville": "XAF",
  "Africa/Ndjamena": "XAF",
  "Africa/Bangui": "XAF",
  "Africa/Malabo": "XAF",
  "Africa/Casablanca": "MAD",
  "Africa/Tunis": "TND",
  "Africa/Algiers": "DZD",
  "Africa/Kinshasa": "CDF",
  "Africa/Lubumbashi": "CDF",
  "Africa/Conakry": "GNF",
  "Africa/Nouakchott": "MRU",
  "Africa/Lagos": "NGN",
  "Africa/Accra": "GHS",
  "Africa/Kigali": "RWF",
  "Africa/Nairobi": "KES",
  "Africa/Johannesburg": "ZAR",
  "Europe/London": "GBP",
  "Europe/Zurich": "CHF",
  "Europe/Paris": "EUR",
  "Europe/Brussels": "EUR",
  "Europe/Luxembourg": "EUR",
  "America/Toronto": "CAD",
  "America/Montreal": "CAD",
  "America/Vancouver": "CAD",
  "America/New_York": "USD",
  "America/Chicago": "USD",
  "America/Denver": "USD",
  "America/Los_Angeles": "USD",
  "Asia/Dubai": "AED",
  "Asia/Tokyo": "JPY",
};

const GEO_CACHE_KEY = "md_visitor_currency_v1";
const RATES_CACHE_KEY = "md_eur_rates_v1";

export function inferCurrencyFromBrowser(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_CURRENCY[tz]) {
      return TIMEZONE_TO_CURRENCY[tz];
    }
    if (tz && tz.startsWith("America/")) return "USD";
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const lang of langs) {
      const region = lang?.split(/[-_]/)[1]?.toUpperCase();
      if (region && COUNTRY_TO_CURRENCY[region]) {
        return COUNTRY_TO_CURRENCY[region];
      }
    }
  } catch {
    // Environnement sans Intl complet
  }
  return "EUR";
}

export function parseOfferPrice(rawPrice: string): ParsedPrice | null {
  const clean = rawPrice.replace(/\u00A0|\u202F/g, " ").trim();
  const match = clean.match(/(\d[\d\s.,]*)/);
  if (!match) return null;

  let numStr = match[1].replace(/\s+/g, "");
  if (numStr.includes(",") && numStr.includes(".")) {
    numStr = numStr.replace(/,/g, "");
  } else if (numStr.includes(",")) {
    numStr = numStr.replace(",", ".");
  }
  const amount = Number.parseFloat(numStr);
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const upper = clean.toUpperCase();
  let currency = "EUR";
  if (upper.includes("FCFA") || upper.includes("CFA") || upper.includes("XOF")) {
    currency = "XOF";
  } else if (upper.includes("XAF")) {
    currency = "XAF";
  } else if (upper.includes("$") || upper.includes("USD")) {
    currency = "USD";
  } else if (upper.includes("CAD")) {
    currency = "CAD";
  } else if (upper.includes("£") || upper.includes("GBP")) {
    currency = "GBP";
  } else if (upper.includes("CHF")) {
    currency = "CHF";
  } else if (upper.includes("€") || upper.includes("EUR")) {
    currency = "EUR";
  }

  return { amount, currency };
}

export function formatLocalConvertedPrice(
  rawPrice: string,
  targetCurrency: string,
  ratesFromEur: Record<string, number>
): string | null {
  const parsed = parseOfferPrice(rawPrice);
  if (!parsed) return null;

  const target = targetCurrency.toUpperCase();
  if (!target || target === parsed.currency) return null;

  const sourceRate = ratesFromEur[parsed.currency];
  const targetRate = ratesFromEur[target];
  if (!sourceRate || !targetRate) return null;

  const inEur = parsed.amount / sourceRate;
  const converted = inEur * targetRate;
  if (!Number.isFinite(converted) || converted <= 0) return null;

  if (target === "XOF" || target === "XAF") {
    const rounded = Math.round(converted);
    return `≈ ${rounded.toLocaleString("fr-FR")} FCFA`;
  }

  if (target === "USD") {
    const rounded = converted >= 10 ? Math.round(converted) : Math.round(converted * 100) / 100;
    return `≈ ${rounded.toLocaleString("fr-FR")} $ USD`;
  }

  if (target === "CAD") {
    const rounded = Math.round(converted);
    return `≈ ${rounded.toLocaleString("fr-FR")} $ CAD`;
  }

  try {
    const formatted = new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: target,
      maximumFractionDigits: converted >= 20 ? 0 : 2,
    }).format(converted);
    return `≈ ${formatted}`;
  } catch {
    return `≈ ${Math.round(converted).toLocaleString("fr-FR")} ${target}`;
  }
}

export function formatLocalConvertedRange(
  rawPrice: string,
  targetCurrency: string,
  ratesFromEur: Record<string, number>
): string | null {
  const matches = rawPrice.match(
    /\d[\d\s.,]*\s*(?:€|EUR|\$|USD|CAD|£|GBP|CHF|FCFA|CFA|XOF|XAF)/gi
  );
  if (matches && matches.length >= 2) {
    const first = formatLocalConvertedPrice(matches[0], targetCurrency, ratesFromEur);
    const second = formatLocalConvertedPrice(matches[1], targetCurrency, ratesFromEur);
    if (first && second) {
      const secondClean = second.replace(/^≈\s*/, "");
      const perMonth = /\/\s*mois|par\s+mois/i.test(rawPrice) ? " / mois" : "";
      return `${first} à ${secondClean}${perMonth}`;
    }
  }
  const single = formatLocalConvertedPrice(rawPrice, targetCurrency, ratesFromEur);
  if (!single) return null;
  const perMonth = /\/\s*mois|par\s+mois/i.test(rawPrice) ? " / mois" : "";
  return `${single}${perMonth}`;
}

async function detectVisitorCurrency(): Promise<string> {
  try {
    const cached = sessionStorage.getItem(GEO_CACHE_KEY);
    if (cached) return cached;
  } catch {
    // Ignore storage error
  }

  const endpoints = [
    async () => {
      const controller = new AbortController();
      const t = window.setTimeout(() => controller.abort(), 2400);
      try {
        const res = await fetch("https://ipapi.co/json/", { signal: controller.signal });
        if (!res.ok) return "";
        const data = (await res.json()) as { currency?: string; country_code?: string };
        return (
          data.currency?.toUpperCase() ||
          (data.country_code ? COUNTRY_TO_CURRENCY[data.country_code.toUpperCase()] : "") ||
          ""
        );
      } finally {
        window.clearTimeout(t);
      }
    },
    async () => {
      const controller = new AbortController();
      const t = window.setTimeout(() => controller.abort(), 2400);
      try {
        const res = await fetch("https://ipwho.is/", { signal: controller.signal });
        if (!res.ok) return "";
        const data = (await res.json()) as {
          success?: boolean;
          country_code?: string;
          currency?: { code?: string };
        };
        if (data.success === false) return "";
        return (
          data.currency?.code?.toUpperCase() ||
          (data.country_code ? COUNTRY_TO_CURRENCY[data.country_code.toUpperCase()] : "") ||
          ""
        );
      } finally {
        window.clearTimeout(t);
      }
    },
  ];

  for (const probe of endpoints) {
    try {
      const found = await probe();
      if (found && /^[A-Z]{3}$/.test(found)) {
        try {
          sessionStorage.setItem(GEO_CACHE_KEY, found);
        } catch {
          // Ignore storage error
        }
        return found;
      }
    } catch {
      // Try next fallback
    }
  }

  return inferCurrencyFromBrowser();
}

async function fetchEurRates(): Promise<Record<string, number>> {
  try {
    const raw = localStorage.getItem(RATES_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { ts: number; rates: Record<string, number> };
      if (Date.now() - parsed.ts < 6 * 60 * 60 * 1000 && parsed.rates?.USD) {
        return { ...DEFAULT_RATES_FROM_EUR, ...parsed.rates, XOF: 655.957, XAF: 655.957 };
      }
    }
  } catch {
    // Ignore cache parse error
  }

  const controller = new AbortController();
  const t = window.setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/EUR", {
      signal: controller.signal,
    });
    if (!res.ok) return DEFAULT_RATES_FROM_EUR;
    const data = (await res.json()) as { result?: string; rates?: Record<string, number> };
    if (data.result === "success" && data.rates) {
      const merged = {
        ...DEFAULT_RATES_FROM_EUR,
        ...data.rates,
        EUR: 1,
        XOF: 655.957,
        XAF: 655.957,
      };
      try {
        localStorage.setItem(RATES_CACHE_KEY, JSON.stringify({ ts: Date.now(), rates: merged }));
      } catch {
        // Ignore storage error
      }
      return merged;
    }
  } catch {
    // Fall back silently to static rates
  } finally {
    window.clearTimeout(t);
  }

  return DEFAULT_RATES_FROM_EUR;
}

export function useVisitorCurrency(): LocalCurrencyState {
  const [state, setState] = useState<LocalCurrencyState>(() => ({
    currency: inferCurrencyFromBrowser(),
    ratesFromEur: DEFAULT_RATES_FROM_EUR,
  }));

  useEffect(() => {
    let active = true;
    Promise.all([detectVisitorCurrency(), fetchEurRates()]).then(([currency, ratesFromEur]) => {
      if (!active) return;
      setState({ currency, ratesFromEur });
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { DEFAULT_PAYMENT_SETTINGS } from "../data/siteContent";
import { useSiteConfig } from "../context/SiteConfigContext";
import { formatLocalConvertedPrice, parseOfferPrice, useVisitorCurrency } from "../lib/currency";
import { submitLead } from "../lib/firebase";
import { isSafeExternalUrl } from "../lib/logoUtils";
import { isEmail, isPhone, makeRef } from "../lib/wizard";
import {
  GooglePayLogo,
  MoovMoneyLogo,
  MtnMomoLogo,
  OrangeMoneyLogo,
  PayPalLogo,
  WaveLogo,
} from "../components/PaymentLogos";

type PaymentMethod = "momo_ci" | "paypal" | "google_pay";
type CiOperatorId = "orange" | "mtn" | "moov" | "wave";

const XOF_RATE = 655.957;

interface CiOperatorInfo {
  id: CiOperatorId;
  name: string;
  ussdCode: string;
  ussdTel: string;
  accent: string;
  hint: string;
}

const CI_OPERATORS: CiOperatorInfo[] = [
  {
    id: "orange",
    name: "Orange Money CI",
    ussdCode: "#144#",
    ussdTel: "tel:*144%23",
    accent: "#FF7900",
    hint: "Compose #144# ou utilise l'app Orange Money.",
  },
  {
    id: "mtn",
    name: "MTN MoMo CI",
    ussdCode: "*133#",
    ussdTel: "tel:*133%23",
    accent: "#FFCC00",
    hint: "Compose *133# ou utilise l'app MTN MoMo.",
  },
  {
    id: "moov",
    name: "Moov Money CI",
    ussdCode: "*155#",
    ussdTel: "tel:*155%23",
    accent: "#005BAA",
    hint: "Compose *155# ou utilise l'app Moov Money.",
  },
  {
    id: "wave",
    name: "Wave CI",
    ussdCode: "App Wave",
    ussdTel: "",
    accent: "#1DC8FF",
    hint: "Ouvre ton application Wave et envoie le montant exact.",
  },
];

function buildPayPalCheckoutUrl(handleOrEmail: string, amountEur: number, itemName: string): string {
  const clean = handleOrEmail.trim();
  if (!clean) return "";

  if (/^https?:\/\//i.test(clean)) {
    if (!isSafeExternalUrl(clean)) return "";
    if (/paypal\.me/i.test(clean)) {
      const base = clean.replace(/\/+$/, "");
      return `${base}/${amountEur}EUR`;
    }
    return clean;
  }

  if (clean.includes("@") && !clean.startsWith("@")) {
    return `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(
      clean
    )}&amount=${amountEur}&currency_code=EUR&item_name=${encodeURIComponent(itemName)}`;
  }

  const slug = clean.replace(/^@+/, "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!slug) return "";
  return `https://www.paypal.com/paypalme/${slug}/${amountEur}EUR`;
}

export default function PaymentPage() {
  const { content } = useSiteConfig();
  const tiers = content.offers.tiers;
  const payment = content.payment ?? DEFAULT_PAYMENT_SETTINGS;
  const showLocal = content.offers.showLocalCurrency !== false;
  const { currency, ratesFromEur } = useVisitorCurrency();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const pricedTiers = useMemo(
    () => tiers.filter((t) => parseOfferPrice(t.price) !== null),
    [tiers]
  );

  const initialOfferId = useMemo(() => {
    const requested = params.get("offre");
    if (requested && pricedTiers.some((t) => t.id === requested)) return requested;
    return (
      pricedTiers.find((t) => t.featured)?.id ??
      pricedTiers.find((t) => t.id === "ecommerce")?.id ??
      pricedTiers[0]?.id ??
      ""
    );
  }, [params, pricedTiers]);

  const [selectedOfferId, setSelectedOfferId] = useState(initialOfferId);
  const [maquetteLevel, setMaquetteLevel] = useState<5 | 8>(5);
  const [method, setMethod] = useState<PaymentMethod>("momo_ci");
  const [ciOperator, setCiOperator] = useState<CiOperatorId>("orange");

  const [payerName, setPayerName] = useState("");
  const [payerContact, setPayerContact] = useState("");
  const [payerEmail, setPayerEmail] = useState("");
  const [txRef, setTxRef] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState("");

  const [copiedNumber, setCopiedNumber] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const mountTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (initialOfferId && !pricedTiers.some((t) => t.id === selectedOfferId)) {
      setSelectedOfferId(initialOfferId);
    }
  }, [initialOfferId, pricedTiers, selectedOfferId]);

  const activeTier = pricedTiers.find((t) => t.id === selectedOfferId) ?? pricedTiers[0];
  const parsedBase = activeTier ? parseOfferPrice(activeTier.price) : null;
  const amountEur =
    activeTier?.id === "maquette"
      ? maquetteLevel
      : parsedBase && parsedBase.currency === "EUR"
        ? parsedBase.amount
        : parsedBase?.amount ?? 200;

  const amountFcfa = Math.round(amountEur * XOF_RATE);
  const formattedFcfa = `${amountFcfa.toLocaleString("fr-FR")} FCFA`;
  const formattedEur = `${amountEur.toLocaleString("fr-FR")} €`;
  const localEquivalent =
    showLocal && currency !== "EUR" && currency !== "XOF" && currency !== "XAF"
      ? formatLocalConvertedPrice(`${amountEur} €`, currency, ratesFromEur)
      : null;

  const operatorNumberMap: Record<CiOperatorId, string> = {
    orange: payment.orangeMoneyNumber?.trim() || "",
    mtn: payment.mtnMoneyNumber?.trim() || "",
    moov: payment.moovMoneyNumber?.trim() || "",
    wave: payment.waveNumber?.trim() || "",
  };
  const activeOperator = CI_OPERATORS.find((o) => o.id === ciOperator) ?? CI_OPERATORS[0];
  const activeMerchantNumber = operatorNumberMap[ciOperator];

  const paypalCheckoutUrl = activeTier
    ? buildPayPalCheckoutUrl(
        payment.paypalHandleOrEmail || "",
        amountEur,
        `Mike Digital — ${activeTier.name}`
      )
    : "";

  const googlePayCheckoutUrl = isSafeExternalUrl(payment.googlePayUrl)
    ? payment.googlePayUrl.trim()
    : "";

  const handleCopyNumber = async () => {
    if (!activeMerchantNumber) return;
    try {
      await navigator.clipboard.writeText(activeMerchantNumber);
      setCopiedNumber(true);
      window.setTimeout(() => setCopiedNumber(false), 2200);
    } catch {
      // Clipboard indisponible
    }
  };

  const renderOperatorLogo = (id: CiOperatorId, className = "h-8 w-auto") => {
    switch (id) {
      case "orange":
        return <OrangeMoneyLogo className={className} />;
      case "mtn":
        return <MtnMomoLogo className={className} />;
      case "moov":
        return <MoovMoneyLogo className={className} />;
      case "wave":
        return <WaveLogo className={className} />;
    }
  };

  const handleSubmitPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (sending || !activeTier) return;

    const cleanName = payerName.trim();
    const cleanContact = payerContact.trim();
    const cleanEmail = payerEmail.trim();

    if (cleanName.length < 2) {
      setError("Indique ton prénom et ton nom (2 caractères minimum).");
      return;
    }

    if (method === "momo_ci") {
      if (!isPhone(cleanContact)) {
        setError("Saisis un numéro Mobile Money Côte d'Ivoire valide (ex. +225 07 ...).");
        return;
      }
    } else if (!isEmail(cleanContact) && !isPhone(cleanContact)) {
      setError("Indique une adresse e-mail valide (ou numéro WhatsApp) pour le suivi.");
      return;
    }

    if (!consent) {
      setError("Coche la case de validation avant d'envoyer ta confirmation.");
      return;
    }

    const payRef = `MDP-${makeRef().replace("MD-", "")}`;
    const methodLabel =
      method === "momo_ci"
        ? `Mobile Money CI (${activeOperator.name})`
        : method === "paypal"
          ? "PayPal"
          : "Google Pay";

    const thanksState = {
      ref: payRef,
      name: cleanName,
      channel: "admin" as const,
      message: `Paiement ${methodLabel} — ${activeTier.name} (${formattedEur} / ${formattedFcfa})`,
    };

    if (websiteTrap || Date.now() - mountTimeRef.current < 1500) {
      navigate("/merci", { state: thanksState });
      return;
    }

    const RATE_LIMIT_KEY = "md_lead_rl_v1";
    const now = Date.now();
    const windowMs = 15 * 60 * 1000;
    try {
      const raw = localStorage.getItem(RATE_LIMIT_KEY);
      const timestamps = (raw ? (JSON.parse(raw) as number[]) : []).filter(
        (ts) => typeof ts === "number" && now - ts < windowMs
      );
      if (timestamps.length >= 3) {
        setError(
          "Plusieurs envois ont déjà été enregistrés récemment. Patiente quelques minutes."
        );
        return;
      }
      localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify([...timestamps, now]));
    } catch {
      // Ignore storage error
    }

    setSending(true);
    setError("");
    try {
      const details = [
        `Moyen de paiement : ${methodLabel}`,
        `Formule réglée : ${activeTier.name} (${formattedEur} · ${formattedFcfa})`,
        txRef.trim() ? `ID / Réf transaction : ${txRef.trim()}` : "Demande de lien / confirmation directe",
        cleanEmail ? `E-mail reçu : ${cleanEmail}` : "",
        notes.trim() ? `Précisions : ${notes.trim()}` : "",
      ]
        .filter(Boolean)
        .join(" | ");

      await submitLead({
        ref: payRef,
        name: cleanName,
        contact: cleanContact,
        offer: `${activeTier.name} (${formattedEur})`,
        instagram: "",
        message: details,
        siteType: `Paiement · ${methodLabel}`,
        category: "Règlement formule",
        productCount: "",
        assets: [methodLabel, formattedEur, formattedFcfa].filter(Boolean),
        budget: `${formattedEur} (${formattedFcfa})`,
        deadline: txRef.trim() ? "Paiement envoyé" : "Lien / instruction demandé",
        channel: "admin",
      });

      navigate("/merci", { state: thanksState });
    } catch {
      setError(
        "Impossible d'enregistrer ta confirmation pour le moment. Vérifie ta connexion et réessaie."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6 bg-[#F6F5F2] min-h-[100dvh]">
      <div className="max-w-[1140px] mx-auto">
        <div className="mb-8">
          <Link
            to="/#offres"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B6B72] hover:text-[#0E0E10] transition-colors mb-4"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Retour aux formules</span>
          </Link>

          <p className="text-sm font-medium text-[#3B5BFF] mb-2">{payment.eyebrow}</p>
          <h1 className="text-[clamp(1.9rem,4vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#0E0E10] mb-3 max-w-3xl">
            {payment.title}
          </h1>
          <p className="text-base text-[#6B6B72] leading-relaxed max-w-2xl mb-6">
            {payment.subtitle}
          </p>

          {/* Barre officielle des moyens acceptés */}
          <div className="flex flex-wrap items-center gap-2.5">
            <GooglePayLogo className="h-8 w-auto" />
            <PayPalLogo className="h-8 w-auto" />
            <OrangeMoneyLogo className="h-8 w-auto" />
            <MtnMomoLogo className="h-8 w-auto" />
            <MoovMoneyLogo className="h-8 w-auto" />
            <WaveLogo className="h-8 w-auto" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Colonne gauche : sélection de la formule & récap montant */}
          <aside className="lg:col-span-5 space-y-4">
            <div className="card-solid p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#0E0E10]">1. Choisis ta formule</h2>
                <span className="text-xs font-medium text-[#6B6B72]">EUR &amp; FCFA</span>
              </div>

              <div className="space-y-2.5">
                {pricedTiers.map((t) => {
                  const selected = t.id === activeTier?.id;
                  const parsed = parseOfferPrice(t.price);
                  const eurVal =
                    t.id === "maquette" && selected ? maquetteLevel : parsed?.amount ?? 0;
                  const fcfaVal = Math.round(eurVal * XOF_RATE);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedOfferId(t.id)}
                      aria-pressed={selected}
                      className={`btn-touch w-full text-left rounded-2xl border p-4 transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                        selected
                          ? "border-[#3B5BFF] bg-[#3B5BFF]/[0.06]"
                          : "border-black/10 bg-[#F6F5F2]/60 hover:border-black/25"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#0E0E10] truncate">
                            {t.name}
                          </span>
                          {t.featured && (
                            <span className="text-[11px] font-semibold text-[#3B5BFF]">
                              · Populaire
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6B6B72] mt-0.5 truncate">{t.delivery}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="tabular-nums text-base font-semibold text-[#0E0E10]">
                          {t.id === "maquette" ? `${eurVal} €` : t.price}
                        </p>
                        {fcfaVal > 0 && (
                          <p className="tabular-nums text-[11px] font-medium text-[#6B6B72]">
                            {fcfaVal.toLocaleString("fr-FR")} FCFA
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeTier?.id === "maquette" && (
                <div className="rounded-2xl bg-[#F6F5F2] border border-black/8 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-[#0E0E10]">
                    Niveau de la maquette (5 € à 8 €)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {([5, 8] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setMaquetteLevel(lvl)}
                        className={`rounded-xl py-2 px-3 text-xs font-semibold border transition-colors cursor-pointer ${
                          maquetteLevel === lvl
                            ? "bg-[#0E0E10] text-white border-[#0E0E10]"
                            : "bg-white text-[#0E0E10] border-black/10 hover:border-black/25"
                        }`}
                      >
                        {lvl} € ({Math.round(lvl * XOF_RATE).toLocaleString("fr-FR")} FCFA)
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Total récapitulatif */}
              {activeTier && (
                <div className="pt-4 border-t border-black/8 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[#6B6B72]">Total à régler (EUR)</span>
                    <span className="tabular-nums text-2xl font-semibold tracking-[-0.02em] text-[#0E0E10]">
                      {formattedEur}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[#6B6B72]">
                      Équivalent Côte d&apos;Ivoire
                    </span>
                    <span className="tabular-nums text-base font-semibold text-[#3B5BFF]">
                      {formattedFcfa}
                    </span>
                  </div>
                  {localEquivalent && (
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-[#6B6B72]">Ta devise locale</span>
                      <span className="tabular-nums text-xs font-medium text-[#0E0E10]">
                        {localEquivalent}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="card-solid p-4 sm:p-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0E0E10]">Projet Sur Mesure ?</p>
                <p className="text-xs text-[#6B6B72] mt-0.5">
                  Pour un devis personnalisé avant paiement.
                </p>
              </div>
              <Link
                to="/commencer?offre=sur-mesure"
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#F6F5F2] hover:bg-[#0E0E10] text-[#0E0E10] hover:text-white border border-black/10 text-xs font-semibold px-3.5 py-2 transition-colors"
              >
                <span>Demander un devis</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </aside>

          {/* Colonne droite : Choix du moyen de paiement + action & confirmation */}
          <div className="lg:col-span-7 space-y-5">
            <section className="card-solid p-5 sm:p-7 space-y-6">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[#0E0E10]">
                  2. Choisis ton moyen de paiement
                </h2>
                <p className="text-xs sm:text-sm text-[#6B6B72] mt-1">
                  Sélectionne Mobile Money Côte d&apos;Ivoire, PayPal ou Google Pay ci-dessous.
                </p>
              </div>

              {/* 3 Onglets moyens de paiement */}
              <div
                role="tablist"
                aria-label="Moyens de paiement"
                className="grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={method === "momo_ci"}
                  onClick={() => {
                    setMethod("momo_ci");
                    setError("");
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer space-y-2 ${
                    method === "momo_ci"
                      ? "border-[#3B5BFF] bg-[#3B5BFF]/[0.05]"
                      : "border-black/10 bg-[#F6F5F2]/50 hover:border-black/25"
                  }`}
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <OrangeMoneyLogo className="h-5 w-auto" />
                    <MtnMomoLogo className="h-5 w-auto" />
                    <WaveLogo className="h-5 w-auto" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#0E0E10]">
                      Mobile Money Côte d&apos;Ivoire
                    </p>
                    <p className="text-[11px] text-[#6B6B72]">Orange · MTN · Moov · Wave</p>
                  </div>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={method === "paypal"}
                  onClick={() => {
                    setMethod("paypal");
                    setError("");
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer space-y-2 ${
                    method === "paypal"
                      ? "border-[#3B5BFF] bg-[#3B5BFF]/[0.05]"
                      : "border-black/10 bg-[#F6F5F2]/50 hover:border-black/25"
                  }`}
                >
                  <PayPalLogo className="h-7 w-auto" />
                  <div>
                    <p className="text-xs font-semibold text-[#0E0E10]">PayPal</p>
                    <p className="text-[11px] text-[#6B6B72]">Compte PayPal ou carte</p>
                  </div>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={method === "google_pay"}
                  onClick={() => {
                    setMethod("google_pay");
                    setError("");
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer space-y-2 ${
                    method === "google_pay"
                      ? "border-[#3B5BFF] bg-[#3B5BFF]/[0.05]"
                      : "border-black/10 bg-[#F6F5F2]/50 hover:border-black/25"
                  }`}
                >
                  <GooglePayLogo className="h-7 w-auto" />
                  <div>
                    <p className="text-xs font-semibold text-[#0E0E10]">Google Pay</p>
                    <p className="text-[11px] text-[#6B6B72]">Visa · Mastercard · Wallet</p>
                  </div>
                </button>
              </div>

              {/* Détails spécifiques au moyen sélectionné */}
              {method === "momo_ci" && (
                <div className="rounded-2xl bg-[#F6F5F2] border border-black/8 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0E0E10]">
                      Choisis ton réseau en Côte d&apos;Ivoire :
                    </p>
                    <span className="tabular-nums text-xs font-semibold text-[#3B5BFF]">
                      Montant : {formattedFcfa}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {CI_OPERATORS.map((op) => {
                      const active = ciOperator === op.id;
                      return (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => setCiOperator(op.id)}
                          aria-pressed={active}
                          className={`rounded-xl border p-2.5 bg-white flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                            active
                              ? "border-[#0E0E10] ring-2 ring-[#3B5BFF]/25"
                              : "border-black/10 opacity-85 hover:opacity-100"
                          }`}
                        >
                          {renderOperatorLogo(op.id, "h-7 w-auto")}
                          <span className="text-[11px] font-medium text-[#0E0E10]">
                            {op.name.replace(" CI", "")}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {activeMerchantNumber ? (
                    <div className="rounded-xl bg-white border border-black/8 p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-xs text-[#6B6B72]">
                            Numéro {activeOperator.name} ({payment.accountHolderName || "Mike Digital"})
                          </p>
                          <p className="tabular-nums text-lg font-semibold text-[#0E0E10] mt-0.5">
                            {activeMerchantNumber}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleCopyNumber}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] hover:bg-black/8 text-[#0E0E10] text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer"
                          >
                            {copiedNumber ? (
                              <>
                                <Check size={14} className="text-emerald-600" />
                                <span>Copié !</span>
                              </>
                            ) : (
                              <>
                                <Copy size={14} />
                                <span>Copier le numéro</span>
                              </>
                            )}
                          </button>

                          {activeOperator.ussdTel && (
                            <a
                              href={activeOperator.ussdTel}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-xs font-semibold px-3.5 py-2 transition-colors"
                            >
                              <Phone size={13} aria-hidden="true" />
                              <span>Composer {activeOperator.ussdCode}</span>
                            </a>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-[#6B6B72] leading-relaxed">
                        {activeOperator.hint} Transfère exactement{" "}
                        <strong className="text-[#0E0E10] tabular-nums">{formattedFcfa}</strong>{" "}
                        puis confirme ton transfert ci-dessous avec l&apos;ID de transaction.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-white border border-black/8 p-4 text-xs text-[#6B6B72] leading-relaxed">
                      <p className="font-semibold text-[#0E0E10] mb-1">
                        {activeOperator.name} — {formattedFcfa}
                      </p>
                      Indique ton numéro Mobile Money ci-dessous : Mike Digital t&apos;envoie
                      immédiatement le numéro de dépôt {activeOperator.name} ou la demande de
                      paiement de <strong className="text-[#0E0E10]">{formattedFcfa}</strong>.
                    </div>
                  )}
                </div>
              )}

              {method === "paypal" && (
                <div className="rounded-2xl bg-[#F6F5F2] border border-black/8 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <PayPalLogo className="h-8 w-auto" />
                    <span className="tabular-nums text-sm font-semibold text-[#003087]">
                      {formattedEur} EUR
                    </span>
                  </div>

                  {paypalCheckoutUrl ? (
                    <div className="space-y-3">
                      <a
                        href={paypalCheckoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-touch w-full rounded-full bg-[#003087] hover:bg-[#002366] text-white text-sm font-semibold py-3.5 px-6 flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>Payer {formattedEur} sur PayPal</span>
                        <ExternalLink size={15} aria-hidden="true" />
                      </a>
                      <p className="text-xs text-[#6B6B72] leading-relaxed">
                        Une page officielle PayPal s&apos;ouvre pour régler{" "}
                        <strong className="text-[#0E0E10]">{formattedEur}</strong> par compte
                        PayPal ou carte bancaire. Pense à valider tes coordonnées ci-dessous juste
                        après pour déclencher la livraison.
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-[#6B6B72] leading-relaxed">
                      Renseigne ton nom et ton adresse e-mail PayPal ci-dessous pour recevoir
                      immédiatement ton lien de paiement officiel PayPal de{" "}
                      <strong className="text-[#0E0E10]">{formattedEur}</strong>.
                    </p>
                  )}
                </div>
              )}

              {method === "google_pay" && (
                <div className="rounded-2xl bg-[#F6F5F2] border border-black/8 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <GooglePayLogo className="h-8 w-auto" />
                    <span className="tabular-nums text-sm font-semibold text-[#0E0E10]">
                      {formattedEur} EUR
                    </span>
                  </div>

                  {googlePayCheckoutUrl ? (
                    <div className="space-y-3">
                      <a
                        href={googlePayCheckoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-touch w-full rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-sm font-semibold py-3.5 px-6 flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>Régler {formattedEur} avec Google Pay</span>
                        <ExternalLink size={15} aria-hidden="true" />
                      </a>
                      <p className="text-xs text-[#6B6B72] leading-relaxed">
                        Tu es redirigé vers la page de paiement sécurisée compatible Google Pay,
                        Visa et Mastercard. Confirme ensuite ton nom ci-dessous pour lancer ton
                        projet.
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-[#6B6B72] leading-relaxed">
                      Indique ton nom et ton e-mail Google ci-dessous : tu reçois ton lien de
                      règlement sécurisé compatible Google Pay / carte bancaire pour{" "}
                      <strong className="text-[#0E0E10]">{formattedEur}</strong>.
                    </p>
                  )}
                </div>
              )}

              {/* Formulaire de confirmation & traçabilité Firestore */}
              <form onSubmit={handleSubmitPayment} className="space-y-4 pt-2 border-t border-black/8">
                <h3 className="text-sm font-semibold text-[#0E0E10]">
                  3. Confirme tes informations pour valider la commande
                </h3>

                {/* Honeypot anti-spam */}
                <div className="hidden" aria-hidden="true">
                  <label>
                    Site web
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={websiteTrap}
                      onChange={(e) => setWebsiteTrap(e.target.value)}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#0E0E10]">Prénom et nom *</span>
                    <input
                      type="text"
                      required
                      value={payerName}
                      onChange={(e) => {
                        setPayerName(e.target.value);
                        setError("");
                      }}
                      placeholder="Ex. Kouassi Jean"
                      className="w-full min-h-[46px] rounded-xl bg-[#F6F5F2] border border-black/10 px-3.5 py-2.5 text-sm text-[#0E0E10] placeholder:text-[#6B6B72]/70 focus:outline-none focus:border-[#3B5BFF]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#0E0E10]">
                      {method === "momo_ci"
                        ? "Ton numéro Mobile Money CI *"
                        : method === "paypal"
                          ? "Ton e-mail PayPal (ou WhatsApp) *"
                          : "Ton e-mail Google / reçu *"}
                    </span>
                    <input
                      type="text"
                      required
                      value={payerContact}
                      onChange={(e) => {
                        setPayerContact(e.target.value);
                        setError("");
                      }}
                      placeholder={
                        method === "momo_ci" ? "Ex. +225 07 00 00 00 00" : "nom@exemple.com"
                      }
                      className="w-full min-h-[46px] rounded-xl bg-[#F6F5F2] border border-black/10 px-3.5 py-2.5 text-sm text-[#0E0E10] placeholder:text-[#6B6B72]/70 focus:outline-none focus:border-[#3B5BFF]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#0E0E10]">
                      ID / Référence de transaction (si déjà payé)
                    </span>
                    <input
                      type="text"
                      value={txRef}
                      onChange={(e) => setTxRef(e.target.value)}
                      placeholder="Ex. MP241120.1432.A09123"
                      className="w-full min-h-[46px] rounded-xl bg-[#F6F5F2] border border-black/10 px-3.5 py-2.5 text-sm text-[#0E0E10] placeholder:text-[#6B6B72]/70 focus:outline-none focus:border-[#3B5BFF]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#0E0E10]">
                      {method === "momo_ci"
                        ? "E-mail pour le reçu (optionnel)"
                        : "Téléphone WhatsApp (optionnel)"}
                    </span>
                    <input
                      type="text"
                      value={payerEmail}
                      onChange={(e) => setPayerEmail(e.target.value)}
                      placeholder={
                        method === "momo_ci" ? "client@exemple.com" : "+225 07 ... / +33 6 ..."
                      }
                      className="w-full min-h-[46px] rounded-xl bg-[#F6F5F2] border border-black/10 px-3.5 py-2.5 text-sm text-[#0E0E10] placeholder:text-[#6B6B72]/70 focus:outline-none focus:border-[#3B5BFF]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#0E0E10]">
                    Nom de ta boutique / précision (optionnel)
                  </span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex. Boutique Éclat Abidjan — thème mode"
                    className="w-full min-h-[46px] rounded-xl bg-[#F6F5F2] border border-black/10 px-3.5 py-2.5 text-sm text-[#0E0E10] placeholder:text-[#6B6B72]/70 focus:outline-none focus:border-[#3B5BFF]"
                  />
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      setError("");
                    }}
                    className="mt-0.5 h-4 w-4 accent-[#3B5BFF] shrink-0"
                  />
                  <span className="text-xs text-[#6B6B72] leading-relaxed">
                    J&apos;accepte que mes coordonnées servent uniquement à vérifier mon règlement et
                    démarrer ma formule ({activeTier?.name ?? "Mike Digital"}).
                  </span>
                </label>

                {error && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-red-700">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="btn-touch w-full rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] disabled:opacity-60 text-white text-sm font-semibold py-3.5 px-6 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {sending ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Validation en cours...</span>
                    </>
                  ) : (
                    <>
                      <Lock size={15} aria-hidden="true" />
                      <span>
                        {txRef.trim()
                          ? `Confirmer mon paiement (${formattedEur})`
                          : method === "momo_ci"
                            ? `Valider et payer via ${activeOperator.name.replace(" CI", "")}`
                            : `Valider ma commande (${formattedEur})`}
                      </span>
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B6B72]">
                  <ShieldCheck size={14} className="text-[#3B5BFF]" aria-hidden="true" />
                  <span>Données chiffrées · Validation humaine et démarrage sous 24 h</span>
                </p>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

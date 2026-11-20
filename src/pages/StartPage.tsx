import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  PenLine,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { DEFAULT_PAYMENT_SETTINGS, type OfferTier } from "../data/siteContent";
import { useSiteConfig } from "../context/SiteConfigContext";
import { formatLocalConvertedPrice, parseOfferPrice, useVisitorCurrency } from "../lib/currency";
import { submitLead } from "../lib/firebase";
import { isSafeExternalUrl } from "../lib/logoUtils";
import {
  ASSETS,
  BUDGETS,
  CATEGORIES,
  DEADLINES,
  EMPTY_DRAFT,
  PRODUCT_COUNTS,
  SITE_TYPES,
  STEP_COUNT,
  budgetForOfferId,
  buildLeadMessage,
  canContinue,
  categoryLabel,
  clearDraft,
  labelOf,
  loadDraft,
  makeRef,
  saveDraft,
  siteTypeForOfferId,
  siteTypeLabel,
  type Option,
  type WizardData,
} from "../lib/wizard";
import {
  GooglePayLogo,
  MoovMoneyLogo,
  MtnMomoLogo,
  OrangeMoneyLogo,
  PayPalLogo,
  WaveLogo,
} from "../components/PaymentLogos";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const XOF_RATE = 655.957;

type PaymentMethod = "momo_ci" | "paypal" | "google_pay";
type CiOperatorId = "wave" | "orange" | "mtn" | "moov";

interface CiOperatorInfo {
  id: CiOperatorId;
  name: string;
  ussdCode: string;
  ussdTel: string;
  hint: string;
}

const CI_OPERATORS: CiOperatorInfo[] = [
  {
    id: "wave",
    name: "Wave",
    ussdCode: "App Wave",
    ussdTel: "",
    hint: "Ouvre ton application Wave et transfère le montant exact.",
  },
  {
    id: "orange",
    name: "Orange Money",
    ussdCode: "#144#",
    ussdTel: "tel:*144%23",
    hint: "Compose #144# ou ouvre ton app Orange Money.",
  },
  {
    id: "mtn",
    name: "MTN MoMo",
    ussdCode: "*133#",
    ussdTel: "tel:*133%23",
    hint: "Compose *133# ou ouvre ton app MTN MoMo.",
  },
  {
    id: "moov",
    name: "Moov Money",
    ussdCode: "*155#",
    ussdTel: "tel:*155%23",
    hint: "Compose *155# ou ouvre ton app Moov Money.",
  },
];

const STEPS = [
  {
    title: "Avantages inclus dans ta formule",
    hint: "Vérifie tout ce qui est compris avec ton choix avant de remplir les infos de ton business.",
  },
  {
    title: "Quel est ton type de business ?",
    hint: "Ça nous permet d’adapter le design, les textes et la structure à ton activité.",
  },
  {
    title: "Nom du business et détails du projet",
    hint: "Donne le nom de ta boutique ou marque et explique simplement ce que tu proposes.",
  },
  {
    title: "Délai souhaité et budget",
    hint: "Pour organiser le lancement selon ton rythme.",
  },
  {
    title: "Tes coordonnées",
    hint: "Pour t’envoyer ton site, les maquettes et le reçu de commande.",
  },
  {
    title: "Récapitulatif et paiement final",
    hint: "Relis tes informations puis confirme ton règlement par le moyen de ton choix.",
  },
];

const ERRORS = [
  "Choisis une formule pour continuer (ou précise ton besoin sous « Autre »).",
  "Choisis ton activité et ton type de site pour continuer.",
  "Indique le nom de ton business (2 caractères min.) et décris ton projet (10 caractères min.).",
  "Choisis un budget et un délai.",
  "Indique ton nom et un e-mail ou un numéro WhatsApp valide.",
  "Vérifie tes informations et coche la case de validation avant de confirmer.",
];

const listVariants = { center: { transition: { staggerChildren: 0.04 } } };
const itemVariants = { enter: { opacity: 0, y: 12 }, center: { opacity: 1, y: 0 } };
const itemStatic = { enter: { opacity: 1, y: 0 }, center: { opacity: 1, y: 0 } };

const inputCls =
  "w-full min-h-[48px] rounded-2xl bg-[#F6F5F2] border border-black/10 px-4 py-3 text-base text-[#0E0E10] placeholder:text-[#6B6B72]/70 focus:outline-none focus:border-[#3B5BFF]";

function buildPayPalCheckoutUrl(handleOrEmail: string, amountEur: number, itemName: string): string {
  const clean = handleOrEmail.trim();
  if (!clean) return "";

  if (/^https?:\/\//i.test(clean)) {
    if (!isSafeExternalUrl(clean)) return "";
    if (/paypal\.me/i.test(clean)) {
      return `${clean.replace(/\/+$/, "")}/${amountEur}EUR`;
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

function init(params: URLSearchParams, tiers: OfferTier[]) {
  const draft = loadDraft();
  let data: WizardData = draft ? draft.data : { ...EMPTY_DRAFT };
  let step = draft ? draft.step : 0;

  const typeParam = params.get("type");
  const offreParam = params.get("offre");
  const tier = tiers.find((t) => t.id === offreParam);

  if (typeParam === "autre" || offreParam === "autre") {
    data = {
      ...data,
      siteType: "autre",
      offerId: "autre",
      budget: "discuss",
    };
    step = 0;
  } else if (tier) {
    data = {
      ...data,
      offerId: tier.id,
      siteType: siteTypeForOfferId(tier.id),
      budget: budgetForOfferId(tier.id),
    };
    // Toujours commencer par montrer les avantages de la formule choisie
    step = 0;
  } else if (!data.offerId) {
    const defaultTier = tiers.find((t) => t.featured) ?? tiers[0];
    if (defaultTier) {
      data = {
        ...data,
        offerId: defaultTier.id,
        siteType: siteTypeForOfferId(defaultTier.id),
        budget: budgetForOfferId(defaultTier.id),
      };
    }
  }

  const cat = params.get("categorie");
  if (cat && CATEGORIES.some((c) => c.id === cat)) {
    data = { ...data, category: cat };
  }

  return { data, step: Math.min(Math.max(step, 0), STEP_COUNT - 1) };
}

function Choice(props: {
  selected: boolean;
  onClick: () => void;
  label: string;
  hint?: string;
  meta?: string;
  badge?: string;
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
      className={`btn-touch relative w-full text-left rounded-2xl border p-4 flex items-start gap-3.5 cursor-pointer transition-colors ${
        props.selected
          ? "border-[#3B5BFF] bg-[#3B5BFF]/[0.06]"
          : "border-black/10 bg-white hover:border-black/25"
      }`}
    >
      {Icon && (
        <span
          className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
            props.selected ? "bg-[#3B5BFF] text-white" : "bg-[#F6F5F2] text-[#0E0E10]"
          }`}
        >
          <Icon size={20} aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1 pr-7">
        <span className="flex items-center gap-2">
          <span className="text-[15px] font-semibold text-[#0E0E10]">{props.label}</span>
          {props.badge && (
            <span className="text-[11px] font-semibold text-[#3B5BFF]">{props.badge}</span>
          )}
        </span>
        {props.hint && (
          <span className="block text-[13px] text-[#6B6B72] mt-0.5">{props.hint}</span>
        )}
        {props.meta && (
          <span className="block text-[13px] font-semibold text-[#0E0E10] mt-1.5 tabular-nums">
            {props.meta}
          </span>
        )}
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

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`btn-touch rounded-full border px-4 py-2.5 text-[14px] font-medium cursor-pointer transition-colors active:scale-[0.97] ${
        selected
          ? "bg-[#0E0E10] border-[#0E0E10] text-white"
          : "bg-white border-black/12 text-[#0E0E10] hover:border-black/30"
      }`}
    >
      {children}
    </button>
  );
}

export default function StartPage() {
  const { content } = useSiteConfig();
  const tiers = content.offers.tiers;
  const payment = content.payment ?? DEFAULT_PAYMENT_SETTINGS;
  const showLocal = content.offers.showLocalCurrency !== false;
  const { currency, ratesFromEur } = useVisitorCurrency();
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
  const [showAllFormulas, setShowAllFormulas] = useState(() => !params.get("offre"));

  // Options de paiement à la dernière étape
  const [maquetteLevel, setMaquetteLevel] = useState<5 | 8>(5);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("momo_ci");
  const [ciOperator, setCiOperator] = useState<CiOperatorId>("wave");
  const [txRef, setTxRef] = useState("");
  const [copiedNumber, setCopiedNumber] = useState(false);

  const autoRef = useRef<number | undefined>(undefined);
  const mountTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    saveDraft(data, step);
  }, [data, step]);

  useEffect(() => () => window.clearTimeout(autoRef.current), []);

  const shift = reduce ? 0 : 32;
  const stepVariants = {
    enter: (d: number) => ({ opacity: 0, x: d * shift }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: d * -shift }),
  };

  const tier = tiers.find((t) => t.id === data.offerId);
  const parsedTierPrice = tier ? parseOfferPrice(tier.price) : null;
  const isPaidOffer = data.offerId !== "autre" && parsedTierPrice !== null;

  const amountEur = useMemo(() => {
    if (!isPaidOffer || !parsedTierPrice) return 0;
    if (tier?.id === "maquette") return maquetteLevel;
    return parsedTierPrice.amount;
  }, [isPaidOffer, parsedTierPrice, tier?.id, maquetteLevel]);

  const amountFcfa = Math.round(amountEur * XOF_RATE);
  const formattedEur = `${amountEur.toLocaleString("fr-FR")} €`;
  const formattedFcfa = `${amountFcfa.toLocaleString("fr-FR")} FCFA`;
  const localEquivalent =
    amountEur > 0 && showLocal && currency !== "EUR" && currency !== "XOF" && currency !== "XAF"
      ? formatLocalConvertedPrice(`${amountEur} €`, currency, ratesFromEur)
      : null;

  const operatorNumberMap: Record<CiOperatorId, string> = {
    wave: payment.waveNumber?.trim() || "",
    orange: payment.orangeMoneyNumber?.trim() || "",
    mtn: payment.mtnMoneyNumber?.trim() || "",
    moov: payment.moovMoneyNumber?.trim() || "",
  };
  const activeOperator = CI_OPERATORS.find((o) => o.id === ciOperator) ?? CI_OPERATORS[0];
  const activeMerchantNumber = operatorNumberMap[ciOperator];

  const paypalCheckoutUrl =
    isPaidOffer && tier
      ? buildPayPalCheckoutUrl(
          payment.paypalHandleOrEmail || "",
          amountEur,
          `Mike Digital — ${tier.name}`
        )
      : "";

  const googlePayCheckoutUrl = isSafeExternalUrl(payment.googlePayUrl)
    ? payment.googlePayUrl.trim()
    : "";

  const set = <K extends keyof WizardData>(key: K, value: WizardData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const selectFormula = (id: string) => {
    setData((d) => ({
      ...d,
      offerId: id,
      siteType: siteTypeForOfferId(id),
      budget: budgetForOfferId(id),
    }));
  };

  const goTo = (i: number) => {
    setTouched(false);
    setDir(i < step ? -1 : 1);
    setStep(i);
  };

  const next = () => {
    setTouched(true);
    if (!canContinue(step, data)) return;
    setTouched(false);
    setDir(1);
    setStep((s) => Math.min(s + 1, STEP_COUNT - 1));
  };

  const back = () => {
    setTouched(false);
    setDir(-1);
    setStep((s) => Math.max(s - 1, 0));
  };

  const pickCategory = (id: string) => {
    set("category", id);
    if (id !== "autre" && data.siteType && data.siteType !== "autre") {
      window.clearTimeout(autoRef.current);
      autoRef.current = window.setTimeout(() => {
        setDir(1);
        setTouched(false);
        setStep((s) => (s === 1 ? 2 : s));
      }, reduce ? 0 : 260);
    }
  };

  const toggleAsset = (id: string) =>
    setData((d) => {
      if (id === "none") return { ...d, assets: d.assets.includes("none") ? [] : ["none"] };
      const base = d.assets.filter((a) => a !== "none");
      return {
        ...d,
        assets: base.includes(id) ? base.filter((a) => a !== id) : [...base, id],
      };
    });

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

  const renderOperatorLogo = (id: CiOperatorId, className = "h-6 w-auto") => {
    switch (id) {
      case "wave":
        return <WaveLogo className={className} />;
      case "orange":
        return <OrangeMoneyLogo className={className} />;
      case "mtn":
        return <MtnMomoLogo className={className} />;
      case "moov":
        return <MoovMoneyLogo className={className} />;
    }
  };

  const resolvedOfferLabel =
    data.offerId === "autre"
      ? data.offerOther.trim()
        ? `Autre : ${data.offerOther.trim()}`
        : "Autre (besoin personnalisé)"
      : tier
        ? tier.id === "maquette"
          ? `${tier.name} (${formattedEur})`
          : `${tier.name} (${tier.price})`
        : data.offerId;

  const submit = async () => {
    setTouched(true);
    if (!canContinue(STEP_COUNT - 1, data) || sending) return;

    const ref = makeRef();
    const offerLabel = resolvedOfferLabel;
    const methodLabel = !isPaidOffer
      ? "Sur devis"
      : paymentMethod === "momo_ci"
        ? `Mobile Money CI (${activeOperator.name})`
        : paymentMethod === "paypal"
          ? "PayPal"
          : "Google Pay";

    const paymentSummary = isPaidOffer
      ? `${methodLabel} · ${formattedEur} (${formattedFcfa})${
          txRef.trim() ? ` · Réf: ${txRef.trim()}` : " · Confirmation demandée"
        }`
      : "Sur devis (validation avant règlement)";

    const message = buildLeadMessage(data, ref, offerLabel, paymentSummary);
    const state = {
      ref,
      name: data.name.trim(),
      channel: "admin" as const,
      message,
      paymentMethod: isPaidOffer ? methodLabel : undefined,
      amountLabel: isPaidOffer ? `${formattedEur} (${formattedFcfa})` : undefined,
    };

    if (data.website || Date.now() - mountTimeRef.current < 1500) {
      navigate("/merci", { state });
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
          "Tu as déjà envoyé plusieurs demandes récemment. Patiente quelques minutes avant d’en envoyer une nouvelle."
        );
        return;
      }
      localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify([...timestamps, now]));
    } catch {
      // Ignore storage availability error
    }

    setSending(true);
    setError("");
    try {
      const paymentAssets = isPaidOffer
        ? [methodLabel, formattedEur, txRef.trim() ? `Réf: ${txRef.trim()}` : "Paiement final"]
        : [];
      const userAssets = data.assets.map((a) => labelOf(ASSETS, a));
      const combinedAssets = [...paymentAssets, ...userAssets].slice(0, 8);

      const fullDescription = [
        `Business : ${data.businessName.trim()}`,
        data.description.trim(),
        isPaidOffer ? `Paiement choisi : ${paymentSummary}` : "Demande sur devis",
      ]
        .filter(Boolean)
        .join("\n\n");

      const leadPayload = {
        ref,
        name: data.name,
        contact: data.contact,
        offer: offerLabel,
        instagram: data.instagram,
        message: fullDescription,
        siteType: `${siteTypeLabel(data)} — ${data.businessName.trim()}`,
        category: categoryLabel(data),
        productCount: data.productCount ? labelOf(PRODUCT_COUNTS, data.productCount) : "",
        assets: combinedAssets,
        budget: isPaidOffer ? `${formattedEur} (${formattedFcfa})` : labelOf(BUDGETS, data.budget),
        deadline: labelOf(DEADLINES, data.deadline),
        channel: "admin" as const,
      };

      await submitLead(leadPayload);
      clearDraft();
      navigate("/merci", { state });
    } catch {
      setError(
        "L’envoi n’a pas abouti pour le moment. Vérifie ta connexion et réessaie dans quelques secondes."
      );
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
    { label: "Formule choisie", value: resolvedOfferLabel || "—", step: 0 },
    {
      label: "Type de business",
      value: `${categoryLabel(data) || "—"} · ${siteTypeLabel(data) || "—"}`,
      step: 1,
    },
    { label: "Nom du business", value: data.businessName.trim() || "—", step: 2 },
    { label: "Projet", value: data.description.trim() || "—", step: 2 },
    { label: "Délai souhaité", value: labelOf(DEADLINES, data.deadline) || "—", step: 3 },
    { label: "Tes coordonnées", value: `${data.name.trim()} · ${data.contact.trim()}`, step: 4 },
  ];

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-6">
            {tier && data.offerId !== "autre" && (
              <div className="rounded-2xl bg-[#F6F5F2] border border-[#3B5BFF]/25 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-black/8">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-semibold text-[#0E0E10]">{tier.name}</h2>
                      {tier.featured && (
                        <span className="text-xs font-semibold text-[#3B5BFF]">· Populaire</span>
                      )}
                    </div>
                    <p className="text-sm text-[#6B6B72] mt-1">{tier.subtitle}</p>
                    <p className="text-xs font-medium text-[#6B6B72] mt-2">{tier.delivery}</p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="tabular-nums text-3xl font-semibold tracking-[-0.02em] text-[#0E0E10]">
                      {tier.id === "maquette" ? formattedEur : tier.price}
                    </p>
                    {isPaidOffer && (
                      <p className="tabular-nums text-sm font-semibold text-[#3B5BFF] mt-0.5">
                        {formattedFcfa}
                      </p>
                    )}
                    {localEquivalent && (
                      <p className="tabular-nums text-xs text-[#6B6B72] mt-0.5">
                        ≈ {localEquivalent}
                      </p>
                    )}
                  </div>
                </div>

                {tier.id === "maquette" && (
                  <div className="rounded-xl bg-white border border-black/8 p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-[#0E0E10]">
                      Niveau de maquette souhaité (5 € à 8 €)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {([5, 8] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setMaquetteLevel(lvl)}
                          className={`btn-touch rounded-xl py-2.5 px-3.5 text-xs font-semibold border transition-colors cursor-pointer ${
                            maquetteLevel === lvl
                              ? "bg-[#0E0E10] text-white border-[#0E0E10]"
                              : "bg-[#F6F5F2] text-[#0E0E10] border-black/10 hover:border-black/25"
                          }`}
                        >
                          {lvl === 5 ? "Maquette essentielle · 5 €" : "Maquette complète · 8 €"} (
                          {Math.round(lvl * XOF_RATE).toLocaleString("fr-FR")} FCFA)
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs font-semibold text-[#0E0E10] mb-3">
                    Tous les avantages inclus avec ton paiement :
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {tier.features.map((feat, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#0E0E10] bg-white rounded-xl border border-black/6 px-3.5 py-2.5"
                      >
                        <Check
                          size={16}
                          className="shrink-0 mt-0.5 text-[#3B5BFF]"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {content.offers.supportPlan && (
                  <div className="rounded-xl bg-white border border-black/8 px-4 py-3 text-xs text-[#6B6B72] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span>
                      <strong className="text-[#0E0E10]">
                        {content.offers.supportPlan.title} :
                      </strong>{" "}
                      {content.offers.supportPlan.description}
                    </span>
                    <span className="shrink-0 font-semibold text-[#0E0E10] tabular-nums">
                      {content.offers.supportPlan.price}
                    </span>
                  </div>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6B72]">
                  <span>Paiement accepté à la dernière étape après création de ta demande :</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <WaveLogo className="h-4 w-auto" />
                    <OrangeMoneyLogo className="h-4 w-auto" />
                    <MtnMomoLogo className="h-4 w-auto" />
                    <MoovMoneyLogo className="h-4 w-auto" />
                    <PayPalLogo className="h-4 w-auto" />
                    <GooglePayLogo className="h-4 w-auto" />
                  </div>
                </div>
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={() => setShowAllFormulas((v) => !v)}
                className="text-xs font-semibold text-[#3B5BFF] hover:underline cursor-pointer"
              >
                {showAllFormulas
                  ? "Masquer les autres formules"
                  : "Changer de formule ou comparer les offres"}
              </button>

              {(showAllFormulas || data.offerId === "autre") && (
                <motion.div
                  variants={listVariants}
                  initial="enter"
                  animate="center"
                  className="grid gap-3 mt-3"
                >
                  {tiers.map((t) => {
                    const local = showLocal
                      ? formatLocalConvertedPrice(t.price, currency, ratesFromEur)
                      : null;
                    const metaText = local
                      ? `${t.price} (${local}) · ${t.delivery}`
                      : `${t.price} · ${t.delivery}`;
                    return (
                      <Choice
                        key={t.id}
                        label={t.name}
                        hint={t.subtitle}
                        meta={metaText}
                        badge={t.featured ? "Populaire" : undefined}
                        selected={data.offerId === t.id}
                        onClick={() => selectFormula(t.id)}
                      />
                    );
                  })}
                  <Choice
                    icon={PenLine}
                    label="Autre besoin / Formule personnalisée"
                    hint="Aucune de ces formules ne correspond exactement ? Explique ce que tu veux."
                    meta="Sur mesure · Devis adapté à ton budget"
                    selected={data.offerId === "autre"}
                    onClick={() => selectFormula("autre")}
                  />
                </motion.div>
              )}
            </div>

            {data.offerId === "autre" && (
              <div>
                <label htmlFor="wz-offer-other" className="block text-xs font-medium mb-2">
                  Précise la formule ou les fonctionnalités souhaitées *
                </label>
                <input
                  id="wz-offer-other"
                  type="text"
                  maxLength={160}
                  value={data.offerOther}
                  onChange={(e) => set("offerOther", e.target.value)}
                  placeholder="Ex. Refonte d'un site existant, prise de RDV + paiement d'acompte…"
                  className={inputCls}
                />
              </div>
            )}
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#0E0E10] mb-3">
                Dans quel secteur est ton business ? *
              </p>
              <motion.div
                variants={listVariants}
                initial="enter"
                animate="center"
                className="grid gap-3 sm:grid-cols-2"
              >
                {CATEGORIES.map((o) => (
                  <Choice
                    key={o.id}
                    icon={o.icon}
                    label={o.label}
                    selected={data.category === o.id}
                    onClick={() => pickCategory(o.id)}
                  />
                ))}
              </motion.div>
            </div>

            {data.category === "autre" && (
              <div>
                <label htmlFor="wz-other" className="block text-xs font-medium mb-2">
                  Précise ton activité *
                </label>
                <input
                  id="wz-other"
                  type="text"
                  maxLength={60}
                  value={data.categoryOther}
                  onChange={(e) => set("categoryOther", e.target.value)}
                  placeholder="Ex. Restaurant, agence de voyage, salon de coiffure…"
                  className={inputCls}
                />
              </div>
            )}

            <div className="pt-2 border-t border-black/8">
              <p className="text-xs font-semibold text-[#0E0E10] mb-3">
                Type de site souhaité
              </p>
              <div className="flex flex-wrap gap-2">
                {SITE_TYPES.map((o) => (
                  <Chip
                    key={o.id}
                    selected={data.siteType === o.id}
                    onClick={() => set("siteType", o.id)}
                  >
                    {o.label}
                  </Chip>
                ))}
              </div>
              {data.siteType === "autre" && (
                <div className="mt-3">
                  <label htmlFor="wz-site-type-other" className="block text-xs font-medium mb-2">
                    Précise le type de site ou projet *
                  </label>
                  <input
                    id="wz-site-type-other"
                    type="text"
                    maxLength={160}
                    value={data.siteTypeOther}
                    onChange={(e) => set("siteTypeOther", e.target.value)}
                    placeholder="Ex. Site de réservation, catalogue sans paiement…"
                    className={inputCls}
                  />
                </div>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="wz-business-name" className="block text-xs font-semibold mb-2">
                Nom de ton business / marque / boutique *
              </label>
              <input
                id="wz-business-name"
                type="text"
                maxLength={120}
                value={data.businessName}
                onChange={(e) => set("businessName", e.target.value)}
                placeholder="Ex. Maison Éclat Abidjan, Atelier Kofi…"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="wz-desc" className="block text-xs font-semibold mb-2">
                Décris ton projet et ce que tu veux sur ton site *
              </label>
              <textarea
                id="wz-desc"
                rows={4}
                maxLength={1000}
                value={data.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Ex. Je vends des vêtements et cosmétiques sur Abidjan, je veux présenter environ 25 articles et encaisser directement."
                className={`${inputCls} resize-y min-h-[120px]`}
              />
              <p className="mt-1.5 text-xs text-[#6B6B72] text-right tabular-nums">
                {data.description.length}/1000
              </p>
            </div>

            {data.siteType !== "vitrine" && (
              <div>
                <p className="text-xs font-semibold mb-3">
                  {data.siteType === "autre"
                    ? "Combien de produits ou pages environ ? (optionnel)"
                    : "Combien de produits environ ?"}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {PRODUCT_COUNTS.map((o) => (
                    <Chip
                      key={o.id}
                      selected={data.productCount === o.id}
                      onClick={() => set("productCount", o.id)}
                    >
                      {o.label}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold mb-3">
                Qu’as-tu déjà ? (plusieurs choix possibles)
              </p>
              <div className="flex flex-wrap gap-2.5">
                {ASSETS.map((o) => (
                  <Chip
                    key={o.id}
                    selected={data.assets.includes(o.id)}
                    onClick={() => toggleAsset(o.id)}
                  >
                    {o.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-7">
            <div>
              <p className="text-sm font-semibold mb-3">Ton délai souhaité *</p>
              <div className="flex flex-wrap gap-2.5">
                {DEADLINES.map((o) => (
                  <Chip
                    key={o.id}
                    selected={data.deadline === o.id}
                    onClick={() => set("deadline", o.id)}
                  >
                    {o.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold mb-3">Budget correspondant</p>
              <div className="flex flex-wrap gap-2.5">
                {BUDGETS.map((o) => (
                  <Chip
                    key={o.id}
                    selected={data.budget === o.id}
                    onClick={() => set("budget", o.id)}
                  >
                    {o.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-5 relative">
            <div>
              <label htmlFor="wz-name" className="block text-xs font-semibold mb-2">
                Ton prénom et nom *
              </label>
              <input
                id="wz-name"
                type="text"
                autoComplete="name"
                maxLength={120}
                value={data.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Ex. Kouassi Jean / Awa Diallo"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="wz-contact" className="block text-xs font-semibold mb-2">
                Ton numéro WhatsApp / Mobile Money ou e-mail *
              </label>
              <input
                id="wz-contact"
                type="text"
                inputMode="email"
                autoComplete="email"
                maxLength={160}
                value={data.contact}
                onChange={(e) => set("contact", e.target.value)}
                placeholder="+225 07 00 00 00 00 ou awa@boutique.com"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="wz-insta" className="block text-xs font-semibold mb-2">
                Ton @ Instagram / TikTok (optionnel)
              </label>
              <input
                id="wz-insta"
                type="text"
                maxLength={100}
                value={data.instagram}
                onChange={(e) => set("instagram", e.target.value)}
                placeholder="@maboutique"
                className={inputCls}
              />
            </div>
            {/* Piège anti-robot invisible pour les humains */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={data.website}
              onChange={(e) => set("website", e.target.value)}
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            {/* Récapitulatif de la demande */}
            <dl className="divide-y divide-black/8 rounded-2xl border border-black/8 bg-[#F6F5F2]/60">
              {rows.map((r) => (
                <div key={r.label} className="flex items-start justify-between gap-4 px-4 py-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-[#6B6B72]">{r.label}</dt>
                    <dd className="text-[14px] text-[#0E0E10] break-words font-medium">
                      {r.value}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo(r.step)}
                    className="btn-touch shrink-0 text-xs font-semibold text-[#3B5BFF] cursor-pointer"
                  >
                    Modifier
                  </button>
                </div>
              ))}
            </dl>

            {/* Section Paiement Final */}
            {isPaidOffer ? (
              <div className="rounded-2xl border border-[#3B5BFF]/25 bg-[#F6F5F2] p-4 sm:p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-black/8">
                  <div>
                    <h2 className="text-base font-semibold text-[#0E0E10]">
                      Finaliser le paiement
                    </h2>
                    <p className="text-xs text-[#6B6B72]">
                      Choisis Wave, Orange Money, MTN MoMo, Moov Money, PayPal ou Google Pay.
                    </p>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <p className="tabular-nums text-xl font-semibold text-[#0E0E10]">
                      {formattedEur}
                    </p>
                    <p className="tabular-nums text-sm font-semibold text-[#3B5BFF]">
                      {formattedFcfa}
                    </p>
                  </div>
                </div>

                {/* Choix du mode de paiement */}
                <div
                  role="tablist"
                  aria-label="Moyens de paiement"
                  className="grid grid-cols-1 lg:grid-cols-3 gap-2.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={paymentMethod === "momo_ci"}
                    onClick={() => {
                      setPaymentMethod("momo_ci");
                      setError("");
                    }}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer space-y-2 ${
                      paymentMethod === "momo_ci"
                        ? "border-[#3B5BFF] bg-white"
                        : "border-black/10 bg-white/60 hover:border-black/25"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <WaveLogo className="h-4 w-auto" />
                      <OrangeMoneyLogo className="h-4 w-auto" />
                      <MtnMomoLogo className="h-4 w-auto" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#0E0E10]">
                        Mobile Money Côte d&apos;Ivoire
                      </p>
                      <p className="text-[11px] text-[#6B6B72]">Wave · Orange · MTN · Moov</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={paymentMethod === "paypal"}
                    onClick={() => {
                      setPaymentMethod("paypal");
                      setError("");
                    }}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer space-y-2 ${
                      paymentMethod === "paypal"
                        ? "border-[#3B5BFF] bg-white"
                        : "border-black/10 bg-white/60 hover:border-black/25"
                    }`}
                  >
                    <PayPalLogo className="h-5 w-auto" />
                    <div>
                      <p className="text-xs font-semibold text-[#0E0E10]">PayPal</p>
                      <p className="text-[11px] text-[#6B6B72]">Compte PayPal ou carte</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={paymentMethod === "google_pay"}
                    onClick={() => {
                      setPaymentMethod("google_pay");
                      setError("");
                    }}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer space-y-2 ${
                      paymentMethod === "google_pay"
                        ? "border-[#3B5BFF] bg-white"
                        : "border-black/10 bg-white/60 hover:border-black/25"
                    }`}
                  >
                    <GooglePayLogo className="h-5 w-auto" />
                    <div>
                      <p className="text-xs font-semibold text-[#0E0E10]">Google Pay</p>
                      <p className="text-[11px] text-[#6B6B72]">Visa · Mastercard · Wallet</p>
                    </div>
                  </button>
                </div>

                {/* Mobile Money Côte d'Ivoire */}
                {paymentMethod === "momo_ci" && (
                  <div className="rounded-xl bg-white border border-black/8 p-4 space-y-4">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                      {CI_OPERATORS.map((op) => {
                        const active = ciOperator === op.id;
                        return (
                          <button
                            key={op.id}
                            type="button"
                            onClick={() => setCiOperator(op.id)}
                            aria-pressed={active}
                            className={`rounded-xl border p-2.5 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                              active
                                ? "border-[#3B5BFF] bg-[#3B5BFF]/[0.05] ring-2 ring-[#3B5BFF]/20"
                                : "border-black/10 bg-[#F6F5F2]/50 hover:border-black/25"
                            }`}
                          >
                            {renderOperatorLogo(op.id, "h-5 w-auto")}
                            <span className="text-[11px] font-semibold text-[#0E0E10]">
                              {op.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {activeMerchantNumber ? (
                      <div className="rounded-xl bg-[#F6F5F2] border border-black/8 p-3.5 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div>
                            <p className="text-xs text-[#6B6B72]">
                              Numéro {activeOperator.name} (
                              {payment.accountHolderName || "Mike Digital"})
                            </p>
                            <p className="tabular-nums text-base font-semibold text-[#0E0E10] mt-0.5">
                              {activeMerchantNumber}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handleCopyNumber}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-black/5 border border-black/10 text-[#0E0E10] text-xs font-semibold px-3 py-1.5 cursor-pointer"
                            >
                              {copiedNumber ? (
                                <>
                                  <Check size={13} className="text-emerald-600" />
                                  <span>Copié !</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={13} />
                                  <span>Copier</span>
                                </>
                              )}
                            </button>

                            {activeOperator.ussdTel && (
                              <a
                                href={activeOperator.ussdTel}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-xs font-semibold px-3 py-1.5 transition-colors"
                              >
                                <Phone size={12} aria-hidden="true" />
                                <span>Composer {activeOperator.ussdCode}</span>
                              </a>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-[#6B6B72] leading-relaxed">
                          {activeOperator.hint} Envoie exactement{" "}
                          <strong className="text-[#0E0E10] tabular-nums">{formattedFcfa}</strong>{" "}
                          puis saisis la référence ci-dessous (ou valide pour recevoir les
                          instructions).
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B6B72] leading-relaxed">
                        En validant ci-dessous avec <strong className="text-[#0E0E10]">{activeOperator.name}</strong>,
                        Mike Digital reçoit ta demande et t&apos;envoie immédiatement le lien/numéro
                        de paiement de{" "}
                        <strong className="text-[#0E0E10] tabular-nums">{formattedFcfa}</strong>.
                      </p>
                    )}

                    <div>
                      <label htmlFor="wz-txref" className="block text-xs font-medium mb-1.5">
                        ID / Référence de transaction (si tu as déjà transféré)
                      </label>
                      <input
                        id="wz-txref"
                        type="text"
                        maxLength={80}
                        value={txRef}
                        onChange={(e) => setTxRef(e.target.value)}
                        placeholder="Ex. MP241120.1432.A09123 (optionnel)"
                        className="w-full min-h-[44px] rounded-xl bg-[#F6F5F2] border border-black/10 px-3.5 py-2 text-sm text-[#0E0E10] placeholder:text-[#6B6B72]/70 focus:outline-none focus:border-[#3B5BFF]"
                      />
                    </div>
                  </div>
                )}

                {/* PayPal */}
                {paymentMethod === "paypal" && (
                  <div className="rounded-xl bg-white border border-black/8 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <PayPalLogo className="h-6 w-auto" />
                      <span className="tabular-nums text-sm font-semibold text-[#003087]">
                        {formattedEur} EUR
                      </span>
                    </div>
                    {paypalCheckoutUrl ? (
                      <>
                        <a
                          href={paypalCheckoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-touch w-full rounded-full bg-[#003087] hover:bg-[#002366] text-white text-xs sm:text-sm font-semibold py-3 px-5 flex items-center justify-center gap-2 transition-colors"
                        >
                          <span>Payer {formattedEur} sur PayPal</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                        <p className="text-xs text-[#6B6B72]">
                          Une fois le paiement effectué sur PayPal, valide ta commande ci-dessous
                          pour lancer la création de {data.businessName.trim() || "ton site"}.
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-[#6B6B72]">
                        Valide ta commande ci-dessous pour recevoir immédiatement ton lien de
                        paiement officiel PayPal ({formattedEur}).
                      </p>
                    )}
                  </div>
                )}

                {/* Google Pay */}
                {paymentMethod === "google_pay" && (
                  <div className="rounded-xl bg-white border border-black/8 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <GooglePayLogo className="h-6 w-auto" />
                      <span className="tabular-nums text-sm font-semibold text-[#0E0E10]">
                        {formattedEur} EUR
                      </span>
                    </div>
                    {googlePayCheckoutUrl ? (
                      <>
                        <a
                          href={googlePayCheckoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-touch w-full rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-xs sm:text-sm font-semibold py-3 px-5 flex items-center justify-center gap-2 transition-colors"
                        >
                          <span>Payer {formattedEur} avec Google Pay</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                        <p className="text-xs text-[#6B6B72]">
                          Après ton règlement sur la page sécurisée, clique sur le bouton ci-dessous
                          pour confirmer ton projet.
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-[#6B6B72]">
                        Valide ta commande ci-dessous pour recevoir ton lien de paiement sécurisé
                        Google Pay / carte bancaire ({formattedEur}).
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-black/10 bg-[#F6F5F2] p-4 sm:p-5 space-y-3">
                <p className="text-sm font-semibold text-[#0E0E10]">
                  Devis personnalisé gratuit — paiement après validation
                </p>
                <p className="text-xs text-[#6B6B72] leading-relaxed">
                  Tu recevras ta proposition chiffrée sous 24 h. Tu pourras ensuite régler par Wave,
                  Orange Money, MTN MoMo, Moov Money, PayPal ou Google Pay.
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <WaveLogo className="h-4 w-auto" />
                  <OrangeMoneyLogo className="h-4 w-auto" />
                  <MtnMomoLogo className="h-4 w-auto" />
                  <MoovMoneyLogo className="h-4 w-auto" />
                  <PayPalLogo className="h-4 w-auto" />
                  <GooglePayLogo className="h-4 w-auto" />
                </div>
              </div>
            )}

            <label className="flex items-start gap-3 text-sm text-[#0E0E10] cursor-pointer">
              <input
                type="checkbox"
                checked={data.consent}
                onChange={(e) => set("consent", e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#3B5BFF]"
              />
              <span>
                J’accepte que Mike Digital utilise ces informations pour traiter ma commande et
                créer mon site.{" "}
                <Link to="/confidentialite" target="_blank" rel="noopener" className="underline">
                  Politique de confidentialité
                </Link>
              </span>
            </label>
          </div>
        );
    }
  };

  const isLast = step === STEP_COUNT - 1;

  return (
    <div className="pt-28 pb-10 sm:pt-32 sm:pb-20 px-4 sm:px-6">
      <div className="max-w-[820px] mx-auto">
        <div className="flex items-center justify-between mb-5">
          <Link
            to="/#offres"
            className="btn-touch inline-flex items-center gap-1.5 text-sm text-[#6B6B72] hover:text-[#0E0E10] transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Retour aux formules
          </Link>
          <p className="text-sm text-[#6B6B72] tabular-nums" aria-live="polite">
            Étape {step + 1} sur {STEP_COUNT}
          </p>
        </div>

        <div
          className="h-1.5 rounded-full bg-black/8 overflow-hidden mb-6"
          role="progressbar"
          aria-label="Progression"
          aria-valuemin={1}
          aria-valuemax={STEP_COUNT}
          aria-valuenow={step + 1}
        >
          <motion.div
            className="h-full w-full origin-left rounded-full bg-[#3B5BFF]"
            initial={false}
            animate={{ scaleX: (step + 1) / STEP_COUNT }}
            transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
          />
        </div>

        <form onSubmit={onSubmit} noValidate>
          <div className="card-solid p-5 sm:p-8 overflow-hidden">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={step}
                custom={dir}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
              >
                <h1 className="text-[clamp(1.5rem,3.4vw,2.1rem)] font-semibold leading-[1.1] mb-2">
                  {STEPS[step].title}
                </h1>
                <p className="text-[15px] text-[#6B6B72] mb-6">{STEPS[step].hint}</p>
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>

          <div
            className="sticky bottom-0 z-30 -mx-4 mt-5 px-4 pt-3 bg-[#F6F5F2] border-t border-black/8 sm:static sm:mx-0 sm:px-0 sm:bg-transparent sm:border-0"
            style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
          >
            {touched && !canContinue(step, data) && (
              <p role="alert" className="mb-3 flex items-center gap-1.5 text-xs text-red-600">
                <AlertCircle size={14} aria-hidden="true" /> <span>{ERRORS[step]}</span>
              </p>
            )}
            {error && (
              <div
                role="alert"
                className="mb-3 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                <p>{error}</p>
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={back}
                disabled={step === 0}
                className="btn-touch rounded-full px-5 text-sm font-medium text-[#0E0E10] cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
              >
                Retour
              </button>
              <button
                type="submit"
                disabled={sending}
                className="btn-touch inline-flex items-center justify-center gap-2.5 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] disabled:opacity-60 text-white text-[15px] font-semibold px-7 py-3.5 transition-colors cursor-pointer active:scale-[0.98]"
              >
                {sending ? (
                  <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                ) : isLast ? (
                  isPaidOffer ? (
                    <Lock size={16} aria-hidden="true" />
                  ) : (
                    <Send size={16} aria-hidden="true" />
                  )
                ) : null}
                <span>
                  {sending
                    ? "Validation…"
                    : isLast
                      ? isPaidOffer
                        ? paymentMethod === "momo_ci"
                          ? `Confirmer & payer (${activeOperator.name} · ${formattedEur})`
                          : `Confirmer & payer (${formattedEur})`
                        : "Envoyer ma demande"
                      : "Continuer"}
                </span>
                {!isLast && !sending && <ArrowRight size={17} aria-hidden="true" />}
              </button>
            </div>
            {isLast && (
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#6B6B72]">
                <ShieldCheck size={13} className="text-[#3B5BFF]" aria-hidden="true" />
                <span>Données sécurisées · Démarrage rapide de ton projet sous 24 h</span>
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

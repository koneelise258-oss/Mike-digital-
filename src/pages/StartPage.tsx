import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Loader2, PenLine, Send } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { submitLead } from "../lib/firebase";
import type { OfferTier } from "../data/siteContent";
import {
  ASSETS,
  BUDGETS,
  CATEGORIES,
  CHANNELS,
  DEADLINES,
  EMPTY_DRAFT,
  PRODUCT_COUNTS,
  SITE_TYPES,
  STEP_COUNT,
  buildLeadMessage,
  canContinue,
  categoryLabel,
  clearDraft,
  labelOf,
  loadDraft,
  mailtoUrl,
  makeRef,
  saveDraft,
  siteTypeLabel,
  whatsappUrl,
  type Channel,
  type Option,
  type WizardData,
} from "../lib/wizard";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STEPS = [
  { title: "Quel type de site veux-tu ?", hint: "Choisis ce qui ressemble le plus à ton besoin." },
  { title: "Que vends-tu ?", hint: "Ça nous aide à te proposer le bon design." },
  {
    title: "Raconte-nous ton projet",
    hint: "Quelques phrases suffisent. Pas besoin d’être précis.",
  },
  {
    title: "Quelle formule te convient ?",
    hint: "Tu pourras en changer après notre échange.",
  },
  { title: "Budget et délai", hint: "Pour qu’on te propose quelque chose de réaliste." },
  { title: "Comment te joindre ?", hint: "Pour t’envoyer ta proposition." },
  { title: "Tout est bon ?", hint: "Vérifie ta demande avant de l’envoyer." },
];

const ERRORS = [
  "Choisis une option pour continuer (et précise ton besoin si tu as choisi « Autre »).",
  "Choisis ton activité (et précise-la si tu as coché « Autre »).",
  "Décris ton projet en une phrase au moins (10 caractères).",
  "Choisis une formule pour continuer (ou décris ton besoin sous « Autre »).",
  "Choisis un budget et un délai.",
  "Indique ton nom et un e-mail ou un numéro WhatsApp valide.",
  "Vérifie les étapes précédentes et coche la case pour envoyer ta demande.",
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
  const typeParam = params.get("type");
  const offreParam = params.get("offre");
  const tier = tiers.find((t) => t.id === offreParam);
  if (typeParam === "autre" || offreParam === "autre") {
    data = {
      ...data,
      siteType: typeParam === "autre" || !data.siteType ? "autre" : data.siteType,
      offerId: offreParam === "autre" ? "autre" : data.offerId || "autre",
    };
    step = 0;
  } else if (tier) {
    data = { ...data, siteType: tier.id, offerId: tier.id };
    if (step < 1) step = 1;
  }
  const cat = params.get("categorie");
  if (cat && CATEGORIES.some((c) => c.id === cat)) data = { ...data, category: cat };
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
      className={`btn-touch relative w-full text-left rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5 cursor-pointer transition-colors ${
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

  useEffect(() => {
    saveDraft(data, step);
  }, [data, step]);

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

  const autoAdvance = (from: number) => {
    window.clearTimeout(autoRef.current);
    autoRef.current = window.setTimeout(() => {
      setDir(1);
      setTouched(false);
      setStep((s) => (s === from ? s + 1 : s));
    }, reduce ? 0 : 280);
  };

  const pickType = (id: string) => {
    setData((d) => ({ ...d, siteType: id, offerId: id === "unsure" ? "ecommerce" : id }));
    if (id !== "autre") autoAdvance(0);
  };

  const pickCategory = (id: string) => {
    set("category", id);
    if (id !== "autre") autoAdvance(1);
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

  const channelOptions = CHANNELS.filter(
    (c) =>
      c.id === "admin" ||
      (c.id === "whatsapp" && Boolean(footer.whatsapp)) ||
      (c.id === "email" && Boolean(footer.email))
  );
  const channel: Channel = channelOptions.some((c) => c.id === data.channel)
    ? data.channel
    : "admin";

  const resolvedOfferLabel =
    data.offerId === "autre"
      ? data.offerOther.trim()
        ? `Autre : ${data.offerOther.trim()}`
        : "Autre (besoin personnalisé)"
      : tier
        ? `${tier.name} (${tier.price})`
        : data.offerId;

  const submit = async () => {
    setTouched(true);
    if (!canContinue(STEP_COUNT - 1, data) || sending) return;

    const ref = makeRef();
    const offerLabel = resolvedOfferLabel;
    const message = buildLeadMessage(data, ref, offerLabel);
    const state = { ref, name: data.name.trim(), channel, message };

    if (data.website) {
      navigate("/merci", { state });
      return;
    }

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
        siteType: siteTypeLabel(data),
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
      setError(
        "L’envoi n’a pas abouti. Vérifie ta connexion et réessaie, ou envoie ta demande directement :"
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
    { label: "Type de site", value: siteTypeLabel(data) || "—", step: 0 },
    { label: "Activité", value: categoryLabel(data) || "—", step: 1 },
    { label: "Projet", value: data.description.trim() || "—", step: 2 },
    {
      label: "Formule",
      value:
        data.offerId === "autre"
          ? resolvedOfferLabel
          : tier
            ? `${tier.name} · ${tier.price}`
            : "—",
      step: 3,
    },
    { label: "Budget", value: labelOf(BUDGETS, data.budget) || "—", step: 4 },
    { label: "Délai", value: labelOf(DEADLINES, data.deadline) || "—", step: 4 },
    { label: "Contact", value: `${data.name.trim()} · ${data.contact.trim()}`, step: 5 },
  ];

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-4">
            <motion.div variants={listVariants} initial="enter" animate="center" className="grid gap-3">
              {SITE_TYPES.map((o) => (
                <Choice
                  key={o.id}
                  icon={o.icon}
                  label={o.label}
                  hint={o.hint}
                  selected={data.siteType === o.id}
                  onClick={() => pickType(o.id)}
                />
              ))}
            </motion.div>
            {data.siteType === "autre" && (
              <div>
                <label htmlFor="wz-site-type-other" className="block text-xs font-medium mb-2">
                  Décris le type de site ou projet que tu recherches
                </label>
                <input
                  id="wz-site-type-other"
                  type="text"
                  maxLength={160}
                  value={data.siteTypeOther}
                  onChange={(e) => set("siteTypeOther", e.target.value)}
                  placeholder="Ex. Site de prise de rendez-vous, galerie photo, catalogue sans paiement…"
                  className={inputCls}
                />
              </div>
            )}
          </div>
        );
      case 1:
        return (
          <div className="space-y-4">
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
            {data.category === "autre" && (
              <div>
                <label htmlFor="wz-other" className="block text-xs font-medium mb-2">
                  Précise ton activité
                </label>
                <input
                  id="wz-other"
                  type="text"
                  maxLength={60}
                  value={data.categoryOther}
                  onChange={(e) => set("categoryOther", e.target.value)}
                  placeholder="Ex. Fleuriste, librairie…"
                  className={inputCls}
                />
              </div>
            )}
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="wz-desc" className="block text-xs font-medium mb-2">
                Ton projet en quelques phrases
              </label>
              <textarea
                id="wz-desc"
                rows={4}
                maxLength={1000}
                value={data.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Ex. Je vends des vêtements et des cosmétiques, environ 25 produits, sur Instagram et WhatsApp."
                className={`${inputCls} resize-y min-h-[120px]`}
              />
              <p className="mt-1.5 text-xs text-[#6B6B72] text-right tabular-nums">
                {data.description.length}/1000
              </p>
            </div>
            {data.siteType !== "vitrine" && (
              <div>
                <p className="text-xs font-medium mb-3">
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
              <p className="text-xs font-medium mb-3">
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
          <div className="space-y-4">
            <motion.div variants={listVariants} initial="enter" animate="center" className="grid gap-3">
              {tiers.map((t) => (
                <Choice
                  key={t.id}
                  label={t.name}
                  hint={t.subtitle}
                  meta={`${t.price} · ${t.delivery}`}
                  badge={t.featured ? "Populaire" : undefined}
                  selected={data.offerId === t.id}
                  onClick={() => set("offerId", t.id)}
                />
              ))}
              <Choice
                icon={PenLine}
                label="Autre besoin / Formule personnalisée"
                hint="Aucune de ces formules ne correspond exactement ? Explique ce que tu veux."
                meta="Sur mesure · Adapté à ton budget"
                selected={data.offerId === "autre"}
                onClick={() => set("offerId", "autre")}
              />
            </motion.div>
            {data.offerId === "autre" && (
              <div>
                <label htmlFor="wz-offer-other" className="block text-xs font-medium mb-2">
                  Précise la formule ou les fonctionnalités souhaitées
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
      case 4:
        return (
          <div className="space-y-7">
            <div>
              <p className="text-sm font-semibold mb-3">Ton budget</p>
              <div className="flex flex-wrap gap-2.5">
                {BUDGETS.map((o) => (
                  <Chip key={o.id} selected={data.budget === o.id} onClick={() => set("budget", o.id)}>
                    {o.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold mb-3">Ton délai</p>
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
          </div>
        );
      case 5:
        return (
          <div className="space-y-5 relative">
            <div>
              <label htmlFor="wz-name" className="block text-xs font-medium mb-2">
                Ton prénom et nom
              </label>
              <input
                id="wz-name"
                type="text"
                autoComplete="name"
                maxLength={120}
                value={data.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Ex. Awa Diallo"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="wz-contact" className="block text-xs font-medium mb-2">
                Ton e-mail ou numéro WhatsApp
              </label>
              <input
                id="wz-contact"
                type="text"
                inputMode="email"
                autoComplete="email"
                maxLength={160}
                value={data.contact}
                onChange={(e) => set("contact", e.target.value)}
                placeholder="awa@boutique.com ou +33 6 …"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="wz-insta" className="block text-xs font-medium mb-2">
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
            {/* Piège anti-robot : invisible pour les humains */}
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
            <dl className="divide-y divide-black/8 rounded-2xl border border-black/8 bg-[#F6F5F2]/60">
              {rows.map((r) => (
                <div key={r.label} className="flex items-start justify-between gap-4 px-4 py-3">
                  <div className="min-w-0">
                    <dt className="text-xs text-[#6B6B72]">{r.label}</dt>
                    <dd className="text-[15px] text-[#0E0E10] break-words">{r.value}</dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => goTo(r.step)}
                    className="btn-touch shrink-0 text-sm font-medium text-[#3B5BFF] cursor-pointer"
                  >
                    Modifier
                  </button>
                </div>
              ))}
            </dl>
            <div>
              <p className="text-sm font-semibold mb-3">
                Comment veux-tu nous envoyer ta demande ?
              </p>
              <motion.div variants={listVariants} initial="enter" animate="center" className="grid gap-3">
                {channelOptions.map((c) => (
                  <Choice
                    key={c.id}
                    icon={c.icon}
                    label={c.label}
                    hint={c.hint}
                    selected={channel === c.id}
                    onClick={() => set("channel", c.id)}
                  />
                ))}
              </motion.div>
            </div>
            <label className="flex items-start gap-3 text-sm text-[#0E0E10] cursor-pointer">
              <input
                type="checkbox"
                checked={data.consent}
                onChange={(e) => set("consent", e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#3B5BFF]"
              />
              <span>
                J’accepte que Mike Digital utilise ces informations pour répondre à ma demande.{" "}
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
      <div className="max-w-[720px] mx-auto">
        <div className="flex items-center justify-between mb-5">
          <Link
            to="/"
            className="btn-touch inline-flex items-center gap-1.5 text-sm text-[#6B6B72] hover:text-[#0E0E10] transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Retour au site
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
                <div className="mt-2 flex flex-wrap gap-2">
                  {footer.whatsapp && (
                    <a
                      href={whatsappUrl(footer.whatsapp, fallbackMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-touch inline-flex items-center rounded-full bg-[#0E0E10] px-4 text-white text-sm font-medium"
                    >
                      WhatsApp
                    </a>
                  )}
                  {footer.email && (
                    <a
                      href={mailtoUrl(footer.email, "Nouvelle demande de site", fallbackMessage)}
                      className="btn-touch inline-flex items-center rounded-full bg-[#0E0E10] px-4 text-white text-sm font-medium"
                    >
                      E-mail
                    </a>
                  )}
                </div>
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
                  <Send size={17} aria-hidden="true" />
                ) : null}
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

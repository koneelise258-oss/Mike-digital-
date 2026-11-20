import {
  Briefcase,
  Gem,
  Heart,
  Lightbulb,
  Mail,
  MessageCircle,
  Palette,
  PenLine,
  Send,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export interface Option {
  id: string;
  label: string;
  hint?: string;
  icon?: LucideIcon;
}

export type Channel = "admin" | "whatsapp" | "email";
export const STEP_COUNT = 6;

export const SITE_TYPES: Option[] = [
  {
    id: "maquette",
    label: "Une maquette de site (5 € à 8 €)",
    hint: "Recevoir d’abord l’aperçu visuel de mon futur site.",
    icon: Palette,
  },
  {
    id: "ecommerce",
    label: "Une boutique en ligne",
    hint: "Catalogue, panier et paiement en ligne.",
    icon: ShoppingBag,
  },
  {
    id: "vitrine",
    label: "Un site vitrine",
    hint: "Présenter ton activité et recevoir des demandes.",
    icon: Store,
  },
  {
    id: "sur-mesure",
    label: "Un projet complet avec accompagnement",
    hint: "Vitrine pro ou boutique avec mises à jour et suivi.",
    icon: Sparkles,
  },
  {
    id: "unsure",
    label: "Je ne sais pas encore",
    hint: "On te conseille la bonne formule.",
    icon: Lightbulb,
  },
  {
    id: "autre",
    label: "Autre type de site ou projet",
    hint: "Une idée précise ou un besoin qui sort du cadre ? Décris-le librement.",
    icon: PenLine,
  },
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
  { id: "maquette", label: "5 € à 8 € (Maquette)" },
  { id: "50-150", label: "50 € (Site vitrine)" },
  { id: "150-250", label: "200 € (Boutique e-commerce)" },
  { id: "300-400", label: "400 € (Site Pro & gestion)" },
  { id: "discuss", label: "Sur devis / à définir" },
];

export const DEADLINES: Option[] = [
  { id: "asap", label: "Dès que possible" },
  { id: "2-weeks", label: "Sous 2 semaines" },
  { id: "1-month", label: "Dans le mois" },
  { id: "flexible", label: "Pas pressé(e)" },
];

export const CHANNELS: (Option & { id: Channel })[] = [
  {
    id: "admin",
    label: "Envoyer ma demande à Mike Digital",
    hint: "Recommandé : ta demande arrive tout de suite.",
    icon: Send,
  },
  {
    id: "whatsapp",
    label: "L’envoyer aussi par WhatsApp",
    hint: "On ouvre WhatsApp avec ton message déjà prêt.",
    icon: MessageCircle,
  },
  {
    id: "email",
    label: "L’envoyer aussi par e-mail",
    hint: "On ouvre ton e-mail avec ton message déjà prêt.",
    icon: Mail,
  },
];

export interface WizardData {
  siteType: string;
  siteTypeOther: string;
  category: string;
  categoryOther: string;
  businessName: string;
  description: string;
  productCount: string;
  assets: string[];
  offerId: string;
  offerOther: string;
  budget: string;
  deadline: string;
  name: string;
  contact: string;
  instagram: string;
  channel: Channel;
  consent: boolean;
  website: string;
}

export const EMPTY_DRAFT: WizardData = {
  siteType: "",
  siteTypeOther: "",
  category: "",
  categoryOther: "",
  businessName: "",
  description: "",
  productCount: "",
  assets: [],
  offerId: "",
  offerOther: "",
  budget: "",
  deadline: "",
  name: "",
  contact: "",
  instagram: "",
  channel: "admin",
  consent: false,
  website: "",
};

export const labelOf = (list: Option[], id: string) =>
  list.find((o) => o.id === id)?.label ?? id;

export const siteTypeLabel = (d: WizardData) =>
  d.siteType === "autre"
    ? d.siteTypeOther.trim()
      ? `Autre : ${d.siteTypeOther.trim()}`
      : "Autre projet"
    : labelOf(SITE_TYPES, d.siteType);

export const categoryLabel = (d: WizardData) =>
  d.category === "autre" ? `Autre : ${d.categoryOther.trim()}` : labelOf(CATEGORIES, d.category);

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const isPhone = (v: string) => /^[+\d\s().-]{7,}$/.test(v.trim());

export function budgetForOfferId(offerId: string): string {
  switch (offerId) {
    case "maquette":
      return "maquette";
    case "vitrine":
    case "descriptive":
      return "50-150";
    case "ecommerce":
      return "150-250";
    case "pro":
      return "300-400";
    default:
      return "discuss";
  }
}

export function siteTypeForOfferId(offerId: string): string {
  switch (offerId) {
    case "maquette":
      return "maquette";
    case "vitrine":
    case "descriptive":
      return "vitrine";
    case "ecommerce":
      return "ecommerce";
    case "pro":
    case "sur-mesure":
      return "sur-mesure";
    case "autre":
      return "autre";
    default:
      return "ecommerce";
  }
}

export function canContinue(step: number, d: WizardData): boolean {
  switch (step) {
    case 0:
      return Boolean(d.offerId) && (d.offerId !== "autre" || d.offerOther.trim().length >= 3);
    case 1:
      return (
        Boolean(d.category) &&
        (d.category !== "autre" || d.categoryOther.trim().length >= 2) &&
        Boolean(d.siteType) &&
        (d.siteType !== "autre" || d.siteTypeOther.trim().length >= 3)
      );
    case 2:
      return d.businessName.trim().length >= 2 && d.description.trim().length >= 10;
    case 3:
      return Boolean(d.budget && d.deadline);
    case 4:
      return d.name.trim().length >= 2 && (isEmail(d.contact) || isPhone(d.contact));
    case 5:
      return (
        d.consent &&
        canContinue(0, d) &&
        canContinue(1, d) &&
        canContinue(2, d) &&
        canContinue(3, d) &&
        canContinue(4, d)
      );
    default:
      return false;
  }
}

const KEY = "md_wizard_v2";

export function loadDraft(): { data: WizardData; step: number } | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    return {
      data: { ...EMPTY_DRAFT, ...p.data, consent: false, website: "" },
      step: Math.min(Math.max(Number(p.step) || 0, 0), STEP_COUNT - 1),
    };
  } catch {
    return null;
  }
}

export function saveDraft(data: WizardData, step: number) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ data: { ...data, consent: false, website: "" }, step })
    );
  } catch {
    // Stockage indisponible : on continue sans brouillon
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Rien
  }
}

export function makeRef(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "MD-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export function buildLeadMessage(
  d: WizardData,
  ref: string,
  offerLabel: string,
  paymentSummary?: string
): string {
  return [
    `Bonjour Mike Digital, voici ma demande (réf. ${ref}) :`,
    `• Formule : ${offerLabel}`,
    `• Nom du business : ${d.businessName.trim()}`,
    `• Type de business : ${categoryLabel(d)}`,
    `• Type de site : ${siteTypeLabel(d)}`,
    `• Budget : ${labelOf(BUDGETS, d.budget)}`,
    `• Délai souhaité : ${labelOf(DEADLINES, d.deadline)}`,
    d.productCount ? `• Nombre de produits : ${labelOf(PRODUCT_COUNTS, d.productCount)}` : "",
    d.assets.length
      ? `• J’ai déjà : ${d.assets.map((a) => labelOf(ASSETS, a)).join(", ")}`
      : "",
    `• Projet : ${d.description.trim()}`,
    d.instagram.trim() ? `• Instagram / TikTok : ${d.instagram.trim()}` : "",
    `• Nom : ${d.name.trim()}`,
    `• Contact : ${d.contact.trim()}`,
    paymentSummary ? `• Paiement : ${paymentSummary}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export const whatsappUrl = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export const mailtoUrl = (email: string, subject: string, body: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

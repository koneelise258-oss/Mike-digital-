export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
}

export interface HeroStatItem {
  value: number;
  prefix: string;
  suffix: string;
  label: string;
}

export interface HeroPreviewProduct {
  name: string;
  price: string;
  tag: string;
}

export interface ProblemComparison {
  beforeTitle: string;
  beforeItems: string[];
  afterTitle: string;
  afterItems: string[];
}

export interface FlowStep {
  id: string;
  num: string;
  title: string;
  description: string;
}

export interface FlowPhoneProduct {
  name: string;
  meta: string;
  price: string;
}

export interface OfferTier {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  delivery: string;
  features: string[];
  cta: string;
  featured?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  sector: string;
  category: "ecommerce" | "vitrine" | "sur-mesure";
  delivery: string;
  result: string;
  description: string;
  liveUrl: string;
  imageUrl: string;
  tone: string;
  previewHeadline?: string;
  previewBlocks?: string[];
}

export interface TestimonialItem {
  id: string;
  author: string;
  role: string;
  project: string;
  rating: number;
  quote: string;
}

export interface LogoStyleConfig {
  radius: number;
  padding: number;
  bg: string;
}

export interface SiteEditorContent {
  logoStyle?: LogoStyleConfig;
  nav: {
    links: NavLinkItem[];
    cta: string;
  };
  hero: {
    kicker: string;
    titleLines: [string, string, string];
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    stats: HeroStatItem[];
    previewCard: {
      storeName: string;
      status: string;
      products: [HeroPreviewProduct, HeroPreviewProduct];
      cartTotal: string;
      checkoutLabel: string;
    };
  };
  marquee: {
    label: string;
    sectors: string[];
  };
  problemSolution: {
    eyebrow: string;
    title: string;
    subtitle: string;
    comparison: ProblemComparison;
  };
  flow: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: [FlowStep, FlowStep, FlowStep];
    phoneProducts: [FlowPhoneProduct, FlowPhoneProduct, FlowPhoneProduct];
  };
  offers: {
    eyebrow: string;
    title: string;
    subtitle: string;
    showLocalCurrency?: boolean;
    supportPlan?: {
      title: string;
      price: string;
      description: string;
    };
    tiers: OfferTier[];
  };
  portfolio: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: PortfolioItem[];
  };
  testimonials: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: TestimonialItem[];
  };
  faq: {
    eyebrow: string;
    title: string;
    items: FaqItem[];
  };
  finalCta: {
    eyebrow: string;
    title: string;
    subtitle: string;
    fields: {
      name: string;
      namePlaceholder: string;
      contact: string;
      contactPlaceholder: string;
      offer: string;
      instagram: string;
      instagramPlaceholder: string;
      message: string;
      messagePlaceholder: string;
    };
    submit: string;
    errors: {
      name: string;
      contact: string;
      message: string;
    };
    successTitle: string;
    successBody: string;
    resetCta: string;
    directNote: string;
  };
  footer: {
    tagline: string;
    email: string;
    whatsapp: string;
    copyright: string;
  };
}

export interface SiteConfigData {
  brand: string;
  logoDataUrl: string;
  logoMode: "logo_with_text" | "logo_only";
  logoHeight: number;
  content: SiteEditorContent;
}

export const DEFAULT_SUPPORT_PLAN = {
  title: "Option Accompagnement & Maintenance mensuelle",
  price: "30 € à 50 € / mois",
  description:
    "Selon la taille du site : mises à jour régulières, modifications de textes ou produits, sauvegardes et suivi technique continu. Inclus au démarrage dans la formule à 450 €.",
};

export const DEFAULT_OFFER_TIERS: OfferTier[] = [
  {
    id: "maquette",
    name: "Maquette du Site",
    subtitle: "De 5 € à 10 € selon le projet. Pour voir le rendu exact de ton futur site avant de te lancer.",
    price: "5 €",
    delivery: "Livré en 24 à 48 h",
    features: [
      "Maquette visuelle complète de la page principale",
      "Aperçu réaliste sur téléphone et ordinateur",
      "Choix des couleurs, textes et disposition",
      "Tu gères la suite toi-même (sans développement inclus)",
    ],
    cta: "Commander la maquette",
    featured: false,
  },
  {
    id: "vitrine",
    name: "Site Vitrine Essentiel",
    subtitle: "Pour particuliers et petites activités : un site vitrine en ligne avec demandes envoyées sur WhatsApp.",
    price: "50 €",
    delivery: "Livré en 3 à 5 jours",
    features: [
      "Site vitrine clair adapté mobile et ordinateur",
      "Boutons directs & demandes envoyées sur WhatsApp",
      "Mise en ligne incluse : tu récupères ton site prêt",
      "Sans accompagnement ni gestion continue après livraison",
    ],
    cta: "Choisir Vitrine 50 €",
    featured: false,
  },
  {
    id: "ecommerce",
    name: "Boutique E-commerce",
    subtitle: "Vends et encaisse directement par carte ou Mobile Money. Livrée clé en main : tu gères ensuite en autonomie.",
    price: "200 €",
    delivery: "Livré en 7 à 10 jours",
    features: [
      "Catalogue produits complet + panier fluide",
      "Paiement en ligne sécurisé intégré sur le site",
      "Lien prêt pour Instagram, TikTok & WhatsApp",
      "Livrée clé en main (option suivi 30 à 50 €/mois)",
    ],
    cta: "Lancer ma boutique",
    featured: true,
  },
  {
    id: "sur-mesure",
    name: "Formule Intégrale Pro",
    subtitle: "La formule la plus complète (vitrine pro ou e-commerce avancé) avec mises à jour et accompagnement inclus.",
    price: "450 €",
    delivery: "Livré en 10 à 14 jours",
    features: [
      "Site vitrine pro ou boutique e-commerce sur mesure",
      "Mises à jour, sécurité et ajustements inclus",
      "Accompagnement dédié (puis 30 à 50 €/mois selon le site)",
      "Support prioritaire et évolutions prioritaires",
    ],
    cta: "Choisir l'Intégrale 450 €",
    featured: false,
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  brand: "Mike Digital",
  logoDataUrl: "",
  logoMode: "logo_with_text",
  logoHeight: 32,
  content: {
    logoStyle: {
      radius: 0,
      padding: 0,
      bg: "",
    },
    nav: {
      links: [
        { id: "probleme", label: "Pourquoi nous", href: "#probleme" },
        { id: "methode", label: "Comment ça marche", href: "#methode" },
        { id: "offres", label: "Offres", href: "#offres" },
        { id: "portfolio", label: "Nos créations", href: "/nos-creations" },
        { id: "modeles", label: "Modèles", href: "/modeles" },
        { id: "faq", label: "FAQ", href: "#faq" },
      ],
      cta: "Lancer ma boutique",
    },
    hero: {
      kicker: "Sites vitrines & e-commerce pour commerçants",
      titleLines: [
        "Arrête de vendre",
        "uniquement en DM.",
        "Encaisse sur ton site.",
      ],
      subtitle:
        "Nous créons ta boutique en ligne ou ton site vitrine clé en main : catalogue clair, panier fluide et paiement sécurisé. Tes clients commandent seuls, même quand tu dors.",
      primaryCta: "Créer mon site maintenant",
      secondaryCta: "Voir comment ça marche",
      stats: [
        { value: 50, prefix: "+", suffix: "", label: "boutiques livrées" },
        { value: 7, prefix: "", suffix: " jours", label: "de livraison moyenne" },
        { value: 0, prefix: "", suffix: "%", label: "commission cachée" },
      ],
      previewCard: {
        storeName: "Maison Awa · Boutique officielle",
        status: "Paiement en ligne actif",
        products: [
          { name: "Robe Lin Écru", price: "45 €", tag: "En stock" },
          { name: "Sac Cuir Camel", price: "89 €", tag: "Best-seller" },
        ],
        cartTotal: "134 €",
        checkoutLabel: "Payer par carte / Mobile Money",
      },
    },
    marquee: {
      label: "Déjà adopté par des commerçants indépendants",
      sectors: [
        "Mode & Prêt-à-porter",
        "Beauté & Cosmétiques",
        "Food & Traiteurs",
        "Artisanat & Décoration",
        "Bijoux & Accessoires",
        "Bien-être & Soins",
      ],
    },
    problemSolution: {
      eyebrow: "Le déclic",
      title: "Vendre sur Instagram ou WhatsApp te coûte du temps et des ventes.",
      subtitle:
        "Les messages sans réponse, les prix demandés dix fois par jour et les commandes oubliées freinent ton chiffre d'affaires. Passe à un outil conçu pour vendre.",
      comparison: {
        beforeTitle: "Aujourd'hui sur les réseaux sociaux",
        beforeItems: [
          "Tu réponds « C'est combien ? » 40 fois par jour en DM",
          "Les clients hésitent avant d'envoyer un virement manuel",
          "Tes anciens posts enterrent tes meilleurs produits",
          "Impossible de suivre tes commandes proprement",
        ],
        afterTitle: "Demain avec ta boutique Mike Digital",
        afterItems: [
          "Un lien unique dans ta bio avec tous tes prix et photos",
          "Paiement en ligne immédiat par carte, Apple Pay ou Mobile Money",
          "Notification automatique dès qu'une commande tombe",
          "Une image professionnelle qui rassure dès la première seconde",
        ],
      },
    },
    flow: {
      eyebrow: "Démonstration",
      title: "De ton catalogue à ton premier paiement",
      subtitle:
        "Un parcours pensé pour que tes clients achètent en moins de 60 secondes depuis leur téléphone.",
      steps: [
        {
          id: "step1",
          num: "01",
          title: "Ajoute tes produits",
          description:
            "Photos nettes, prix affichés, variantes de tailles ou couleurs : ta vitrine est claire dès l'ouverture.",
        },
        {
          id: "step2",
          num: "02",
          title: "Ton client choisit",
          description:
            "Il parcourt ton catalogue depuis ton lien Instagram ou TikTok, ajoute ses articles et voit le total en direct.",
        },
        {
          id: "step3",
          num: "03",
          title: "Il paie en ligne",
          description:
            "Un clic sur Payer, le règlement est validé et tu reçois instantanément la notification de commande.",
        },
      ],
      phoneProducts: [
        { name: "Robe Lin Écru", meta: "Taille M · En stock", price: "45 €" },
        { name: "Sac Cuir Camel", meta: "Édition atelier", price: "89 €" },
        { name: "Baume Karité Pur", meta: "150 ml · Naturel", price: "15 €" },
      ],
    },
    offers: {
      eyebrow: "Offres transparentes",
      title: "Quatre formules claires, de la maquette au site tout-inclus.",
      subtitle:
        "Commence petit avec une maquette dès 5 €, lance ton site en autonomie ou passe à la formule intégrale avec mises à jour et accompagnement continu.",
      showLocalCurrency: true,
      supportPlan: DEFAULT_SUPPORT_PLAN,
      tiers: DEFAULT_OFFER_TIERS,
    },
    portfolio: {
      eyebrow: "Nos créations",
      title: "Des sites pensés pour rassurer et déclencher la commande.",
      subtitle:
        "Découvre les boutiques en ligne et sites vitrines réalisés pour nos clients commerçants et indépendants.",
      items: [],
    },
    testimonials: {
      eyebrow: "Avis clients",
      title: "Ce que disent les commerçants accompagnés.",
      subtitle:
        "Des retours simples de vendeurs qui sont passés des messages privés à leur propre site.",
      items: [],
    },
    faq: {
      eyebrow: "Questions fréquentes",
      title: "Tes questions, nos réponses directes.",
      items: [
        {
          id: "technique",
          question: "Je n'y connais rien en informatique, est-ce que je saurai gérer mon site ?",
          answer:
            "Oui. Nous configurons tout de A à Z et nous te remettons une interface ultra simple pour ajouter un produit, changer un prix ou marquer une commande comme expédiée depuis ton téléphone. Une vidéo explicative personnalisée est incluse.",
        },
        {
          id: "paiement",
          question: "Quels moyens de paiement mes clients peuvent-ils utiliser ?",
          answer:
            "Carte bancaire (Visa, Mastercard), Apple Pay, Google Pay et, selon ta zone géographique, les solutions de paiement mobile locales. L'argent arrive directement sur ton compte.",
        },
        {
          id: "delai",
          question: "En combien de temps ma boutique est-elle en ligne ?",
          answer:
            "Un site vitrine est livré en 5 à 7 jours et une boutique e-commerce en 7 à 10 jours dès que nous avons tes photos, tes prix et ton texte de présentation.",
        },
        {
          id: "reseaux",
          question: "Est-ce que je garde mes comptes Instagram, TikTok et WhatsApp ?",
          answer:
            "Bien sûr ! Ton site ne remplace pas tes réseaux sociaux, il les rentabilise : tu continues à publier comme avant, et tu mets le lien de ta boutique en bio pour que les curieux achètent sans te faire perdre de temps en DM.",
        },
        {
          id: "abonnement",
          question: "Y a-t-il des frais cachés après la livraison ?",
          answer:
            "Aucun frais caché. Le prix annoncé couvre la création complète. Tu ne paies ensuite que l'hébergement/nom de domaine annuel (environ 20 à 35 €/an selon l'option choisie) à ton propre nom.",
        },
        {
          id: "demande-suite",
          question: "Que se passe-t-il après avoir envoyé ma demande ?",
          answer:
            "Tu reçois une confirmation avec ta référence. Mike Digital étudie ton projet et te répond sous 24 h ouvrées avec une proposition claire (formule, prix, délai). Tu décides ensuite, sans engagement.",
        },
        {
          id: "demande-duree",
          question: "Combien de temps prend la demande ?",
          answer:
            "Environ 3 minutes. Tes réponses sont gardées sur ton appareil : tu peux fermer la page et reprendre plus tard.",
        },
        {
          id: "donnees-protegees",
          question: "Mes informations sont-elles protégées ?",
          answer:
            "Elles servent uniquement à répondre à ta demande. Les détails sont dans notre politique de confidentialité.",
        },
      ],
    },
    finalCta: {
      eyebrow: "Prêt à encaisser en ligne ?",
      title: "Dis-nous ce que tu vends, on s'occupe du reste.",
      subtitle:
        "Réponds à quelques questions simples (environ 3 minutes). Tu reçois une proposition claire sous 24 h, sans engagement.",
      fields: {
        name: "Ton prénom et nom",
        namePlaceholder: "Ex. Awa Diallo",
        contact: "Ton e-mail ou numéro WhatsApp",
        contactPlaceholder: "awa@boutique.com ou +33 6 ...",
        offer: "Formule souhaitée",
        instagram: "Ton @ Instagram / TikTok (optionnel)",
        instagramPlaceholder: "@maboutique",
        message: "Que vends-tu aujourd'hui ?",
        messagePlaceholder: "Ex. Des vêtements / cosmétiques, environ 25 produits...",
      },
      submit: "Démarrer mon projet",
      errors: {
        name: "Merci d'indiquer ton nom (2 caractères minimum).",
        contact: "Merci de saisir un e-mail ou un numéro WhatsApp valide.",
        message: "Dis-nous en une phrase ce que tu vends (10 caractères minimum).",
      },
      successTitle: "Demande bien reçue !",
      successBody:
        "Merci ! Mike Digital étudie ton activité et te contacte sous 24 heures ouvrées avec une maquette d'idée et un planning précis.",
      resetCta: "Envoyer une autre demande",
      directNote: "Gratuit · Sans engagement · Réponse sous 24 h",
    },
    footer: {
      tagline: "Sites vitrines & boutiques en ligne pour commerçants indépendants.",
      email: "contact@mikedigital.com",
      whatsapp: "",
      copyright: "© Mike Digital — Tous droits réservés.",
    },
  },
};

export function mergeSiteConfig(partial: Partial<SiteConfigData> | null | undefined): SiteConfigData {
  if (!partial) return structuredClone(DEFAULT_SITE_CONFIG);
  const base = structuredClone(DEFAULT_SITE_CONFIG);
  const c = partial.content;

  return {
    brand: typeof partial.brand === "string" && partial.brand.trim() ? partial.brand : base.brand,
    logoDataUrl: typeof partial.logoDataUrl === "string" ? partial.logoDataUrl : base.logoDataUrl,
    logoMode:
      partial.logoMode === "logo_only" || partial.logoMode === "logo_with_text"
        ? partial.logoMode
        : base.logoMode,
    logoHeight:
      typeof partial.logoHeight === "number" && partial.logoHeight >= 20 && partial.logoHeight <= 56
        ? partial.logoHeight
        : base.logoHeight,
    content: c
      ? {
          logoStyle: {
            radius:
              typeof c.logoStyle?.radius === "number" && c.logoStyle.radius >= 0
                ? c.logoStyle.radius
                : base.content.logoStyle!.radius,
            padding:
              typeof c.logoStyle?.padding === "number" && c.logoStyle.padding >= 0
                ? Math.min(12, c.logoStyle.padding)
                : base.content.logoStyle!.padding,
            bg: typeof c.logoStyle?.bg === "string" ? c.logoStyle.bg : base.content.logoStyle!.bg,
          },
          nav: { ...base.content.nav, ...(c.nav ?? {}) },
          hero: {
            ...base.content.hero,
            ...(c.hero ?? {}),
            previewCard: {
              ...base.content.hero.previewCard,
              ...(c.hero?.previewCard ?? {}),
            },
          },
          marquee: { ...base.content.marquee, ...(c.marquee ?? {}) },
          problemSolution: {
            ...base.content.problemSolution,
            ...(c.problemSolution ?? {}),
            comparison: {
              ...base.content.problemSolution.comparison,
              ...(c.problemSolution?.comparison ?? {}),
            },
          },
          flow: { ...base.content.flow, ...(c.flow ?? {}) },
          offers: {
            ...base.content.offers,
            ...(c.offers ?? {}),
            showLocalCurrency:
              typeof c.offers?.showLocalCurrency === "boolean"
                ? c.offers.showLocalCurrency
                : true,
            supportPlan: {
              ...base.content.offers.supportPlan!,
              ...(c.offers?.supportPlan ?? {}),
            },
            tiers: Array.isArray(c.offers?.tiers) && c.offers.tiers.length > 0
              ? c.offers.tiers
              : base.content.offers.tiers,
          },
          portfolio: {
            ...base.content.portfolio,
            ...(c.portfolio ?? {}),
            items: Array.isArray(c.portfolio?.items)
              ? c.portfolio.items
              : base.content.portfolio.items,
          },
          testimonials: {
            ...base.content.testimonials,
            ...(c.testimonials ?? {}),
            items: Array.isArray(c.testimonials?.items)
              ? c.testimonials.items
              : base.content.testimonials.items,
          },
          faq: { ...base.content.faq, ...(c.faq ?? {}) },
          finalCta: {
            ...base.content.finalCta,
            ...(c.finalCta ?? {}),
            fields: {
              ...base.content.finalCta.fields,
              ...(c.finalCta?.fields ?? {}),
            },
            errors: {
              ...base.content.finalCta.errors,
              ...(c.finalCta?.errors ?? {}),
            },
          },
          footer: { ...base.content.footer, ...(c.footer ?? {}) },
        }
      : base.content,
  };
}

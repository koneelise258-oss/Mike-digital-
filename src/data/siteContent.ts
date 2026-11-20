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
  nature?: "site-web" | "projet-numerique" | "solution-innovation" | "en-developpement";
  status?: "En ligne" | "Livré" | "En développement" | "Solution active";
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
  payment?: {
    eyebrow: string;
    title: string;
    subtitle: string;
    accountHolderName: string;
    paypalHandleOrEmail: string;
    googlePayUrl: string;
    googlePayMerchantId: string;
    orangeMoneyNumber: string;
    mtnMoneyNumber: string;
    moovMoneyNumber: string;
    waveNumber: string;
  };
  aboutLegal?: {
    aboutTitle: string;
    historyHeading: string;
    historyBody: string;
    philosophyHeading: string;
    philosophyBody: string;
    methodHeading: string;
    methodBody: string;
    ambitionsHeading: string;
    ambitionsBody: string;
    branchesOverviewHeading: string;
    branchesOverviewBody: string;
    innovationHeading: string;
    innovationBody: string;
    founderWordHeading: string;
    founderWordBody: string;
    promiseHeading: string;
    promiseBody: string;
    companyName: string;
    ownerName: string;
    ownerRole: string;
    legalStatus: string;
    address: string;
    phone: string;
    registration: string;
    hostDetails: string;
    retentionPeriod: string;
    cgvPaymentTerms: string;
    cgvLiability: string;
    branches: {
      id: string;
      name: string;
      domain: string;
      status: string;
      description: string;
      services: string[];
      ctaLabel: string;
      ctaHref: string;
    }[];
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
    "Selon la taille du site : mises à jour régulières, modifications de textes ou produits, sauvegardes et suivi technique continu.",
};

export const DEFAULT_PAYMENT_SETTINGS = {
  eyebrow: "Paiement sécurisé",
  title: "Règle ta formule simplement en ligne.",
  subtitle:
    "Choisis ta formule et utilise le moyen le plus pratique pour toi : Google Pay, PayPal ou Mobile Money Côte d'Ivoire (Orange Money, MTN MoMo, Moov Money, Wave).",
  accountHolderName: "Mike Digital",
  paypalHandleOrEmail: "",
  googlePayUrl: "",
  googlePayMerchantId: "",
  orangeMoneyNumber: "",
  mtnMoneyNumber: "",
  moovMoneyNumber: "",
  waveNumber: "",
};

export const DEFAULT_ABOUT_LEGAL = {
  aboutTitle: "MIKE — Une entreprise structurée pour bâtir durablement",
  historyHeading: "Notre histoire et notre vision",
  historyBody:
    "MIKE est une entreprise fondée et dirigée par Koné Massapi Béni Israël Élisé avec une conviction claire : construire une maison mère solide capable de développer, sous une identité commune exigeante, des activités utiles, modernes et accessibles. Dès l'origine, MIKE a été pensée non pas comme une entité isolée sur un seul métier, mais comme une structure principale appelée à porter plusieurs pôles d'expertise complémentaires.",
  philosophyHeading: "Notre identité et notre philosophie",
  philosophyBody:
    "Chez MIKE, chaque projet repose sur la clarté, la rigueur d'exécution et le respect de l'utilisateur final. Nous privilégions les solutions concrètes, compréhensibles et durables plutôt que les effets de mode. L'identité MIKE incarne l'engagement qualité et la vision d'ensemble ; chaque branche opérationnelle en traduit les standards sur son terrain.",
  methodHeading: "Notre mission",
  methodBody:
    "Concevoir et déployer des services et des outils fiables qui apportent une valeur réelle aux entrepreneurs, aux organisations et aux particuliers. Chaque initiative portée par MIKE vise à simplifier le quotidien, renforcer la crédibilité professionnelle et soutenir la croissance de ceux qui nous font confiance.",
  ambitionsHeading: "Nos ambitions",
  ambitionsBody:
    "À moyen et long terme, MIKE ambitionne de consolider ses activités actuelles — à commencer par MIKE Digital — tout en structurant progressivement de nouvelles branches opérationnelles répondant à des besoins identifiés. Notre objectif est de bâtir un groupe multi-branches reconnu pour son sérieux, son utilité et sa capacité d'évolution.",
  branchesOverviewHeading: "Une organisation autour de plusieurs branches",
  branchesOverviewBody:
    "MIKE constitue la marque principale et assure l'orientation stratégique, la gouvernance et la cohérence globale. Ses différentes branches développent chacune des activités et des services ciblés sous l'identité MIKE. Aujourd'hui, MIKE Digital porte le pôle consacré aux services numériques et à la création de sites web, au sein d'une architecture prête à accueillir d'autres branches spécialisées.",
  innovationHeading: "Innovation et entrepreneuriat",
  innovationBody:
    "Nous abordons l'entrepreneuriat avec pragmatisme : écouter le terrain, concevoir des solutions sobres et performantes, itérer avec méthode et garantir une vraie autonomie à nos partenaires et clients. L'innovation chez MIKE se mesure à l'impact concret et à la facilité d'adoption.",
  founderWordHeading: "Mot du fondateur — Koné Massapi Béni Israël Élisé",
  founderWordBody:
    "« Lorsque j'ai fondé MIKE, mon objectif n'était pas de créer une simple structure de circonstance, mais de poser les bases d'une entreprise capable d'évoluer avec son temps. Chaque branche qui se développe sous le nom MIKE partage la même exigence : faire les choses proprement, respecter chaque engagement et construire des projets dont nous pouvons être fiers dans la durée. »\n— Koné Massapi Béni Israël Élisé, Fondateur et dirigeant de MIKE",
  promiseHeading: "Ce que garantit MIKE",
  promiseBody:
    "Un interlocuteur attentif, une transparence totale sur les engagements, et des réalisations pensées pour durer.",
  companyName: "MIKE",
  ownerName: "Koné Massapi Béni Israël Élisé",
  ownerRole: "Fondateur et dirigeant",
  legalStatus: "",
  address: "",
  phone: "",
  registration: "",
  hostDetails: "",
  retentionPeriod: "24 mois",
  cgvPaymentTerms:
    "Les modalités de règlement des prestations proposées via la branche MIKE Digital sont précisées avant toute commande selon la formule choisie (de 5 € à 400 € ou sur devis) via les moyens disponibles sur le site.",
  cgvLiability:
    "MIKE et ses branches s'engagent à exécuter les prestations convenues conformément au périmètre validé avec le client. Tout différend fait l'objet d'une recherche préalable de solution amiable avant toute action devant les juridictions compétentes de Côte d'Ivoire.",
  branches: [
    {
      id: "mike-digital",
      name: "MIKE Digital",
      domain: "Services numériques & création web",
      status: "Branche active",
      description:
        "Branche spécialisée de MIKE dédiée à la conception de maquettes, sites vitrines, boutiques e-commerce et expériences digitales rapides, adaptées aux téléphones et ordinateurs.",
      services: [
        "Maquettes et conception d'interfaces web & mobiles",
        "Sites vitrines professionnels et sur mesure",
        "Boutiques e-commerce avec catalogue et parcours de commande",
        "Accompagnement technique, maintenance et mises à jour",
      ],
      ctaLabel: "Découvrir les formules MIKE Digital",
      ctaHref: "/#offres",
    },
  ],
};

export const DEFAULT_OFFER_TIERS: OfferTier[] = [
  {
    id: "maquette",
    name: "Maquette du Site",
    subtitle:
      "De 5 € à 8 € selon le projet. Pour voir le rendu exact de ton futur site avant de te lancer.",
    price: "5 €",
    delivery: "Livré en 24 à 48 h",
    features: [
      "Maquette visuelle complète de la page principale",
      "Aperçu fidèle sur téléphone et ordinateur",
      "Proposition de couleurs, textes et disposition",
      "Tu récupères le visuel et gères la suite librement",
    ],
    cta: "Commander la maquette",
    featured: false,
  },
  {
    id: "vitrine",
    name: "Site Vitrine",
    subtitle:
      "Site vitrine simple et clair pour particuliers et petites activités, relié à WhatsApp.",
    price: "50 €",
    delivery: "Livré en 3 à 5 jours",
    features: [
      "Site vitrine professionnel adapté mobile et ordinateur",
      "Présentation de ton activité, services et coordonnées",
      "Demandes clients envoyées directement sur WhatsApp",
      "Mise en ligne incluse (sans accompagnement continu)",
    ],
    cta: "Choisir Vitrine 50 €",
    featured: false,
  },
  {
    id: "ecommerce",
    name: "Boutique E-commerce",
    subtitle:
      "Vends en ligne comme un pro : catalogue, panier fluide et paiement direct intégré.",
    price: "200 €",
    delivery: "Livré en 7 à 10 jours",
    features: [
      "Catalogue produits complet + panier fluide",
      "Paiement en ligne sécurisé (carte / Mobile Money)",
      "Espace autonome pour gérer produits et commandes",
      "Lien prêt pour Instagram, TikTok & WhatsApp",
    ],
    cta: "Lancer ma boutique",
    featured: true,
  },
  {
    id: "pro",
    name: "Site Pro & Gestion",
    subtitle:
      "Site vitrine pro ou boutique avancée avec gestion, accompagnement et mises à jour incluses.",
    price: "400 €",
    delivery: "Livré en 10 à 14 jours",
    features: [
      "Site vitrine pro ou e-commerce complet clé en main",
      "Tableau de gestion simple (contenus, produits, commandes)",
      "Accompagnement personnalisé et formation prise en main",
      "Mises à jour, sécurité et support inclus (suivi 30–50 €/mois en option)",
    ],
    cta: "Choisir Pro 400 €",
    featured: false,
  },
  {
    id: "sur-mesure",
    name: "Projet Sur Mesure",
    subtitle:
      "Pour un grand catalogue, des réservations complexes ou des besoins techniques spécifiques.",
    price: "Sur devis",
    delivery: "Délai selon le projet",
    features: [
      "Architecture, design et fonctionnalités 100 % sur mesure",
      "Intégrations avancées (réservation, multi-boutiques, API)",
      "Accompagnement dédié et maintenance continue évolutive",
      "Devis détaillé et planning précis sous 24 h",
    ],
    cta: "Demander un devis",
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
        storeName: "MIKE Digital · Studio UI & Motion",
        status: "Branche numérique de l'entreprise MIKE",
        products: [
          { name: "Interface Web & Mobile", price: "60 FPS", tag: "Fluide" },
          { name: "Design & Expérience", price: "< 1 sec", tag: "Sur mesure" },
        ],
        cartTotal: "MIKE · Branche MIKE Digital",
        checkoutLabel: "Voir nos créations",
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
      title: "Cinq formules claires, de la maquette au projet sur mesure.",
      subtitle:
        "De la maquette dès 5 € au site pro avec gestion, accompagnement et mises à jour incluses, ou sur devis selon ton projet.",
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
      tagline:
        "MIKE — Entreprise fondée et dirigée par Koné Massapi Béni Israël Élisé. Branche numérique : MIKE Digital.",
      email: "contact@mikedigital.com",
      whatsapp: "",
      copyright: "© MIKE — Tous droits réservés.",
    },
    payment: DEFAULT_PAYMENT_SETTINGS,
    aboutLegal: DEFAULT_ABOUT_LEGAL,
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
          hero: (() => {
            const rawPreview = c.hero?.previewCard;
            const isLegacyStorePreview =
              !rawPreview ||
              /boutique officielle|maison awa/i.test(rawPreview.storeName ?? "") ||
              /payer par carte/i.test(rawPreview.checkoutLabel ?? "");
            return {
              ...base.content.hero,
              ...(c.hero ?? {}),
              previewCard: isLegacyStorePreview
                ? base.content.hero.previewCard
                : {
                    ...base.content.hero.previewCard,
                    ...rawPreview,
                  },
            };
          })(),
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
          offers: (() => {
            const rawTiers = c.offers?.tiers;
            const norm = (v: unknown) => String(v ?? "").replace(/\s+/g, "").toLowerCase();
            const isLegacyThreeTiers =
              Array.isArray(rawTiers) &&
              rawTiers.length === 3 &&
              rawTiers[0]?.id === "vitrine" &&
              norm(rawTiers[0]?.price) === "50€" &&
              rawTiers[1]?.id === "ecommerce" &&
              norm(rawTiers[1]?.price) === "150€" &&
              rawTiers[2]?.id === "sur-mesure" &&
              norm(rawTiers[2]?.price) === "surdevis";
            const hasSavedTiers = Array.isArray(rawTiers) && rawTiers.length > 0 && !isLegacyThreeTiers;

            return {
              ...base.content.offers,
              ...(c.offers ?? {}),
              title: isLegacyThreeTiers
                ? base.content.offers.title
                : (c.offers?.title ?? base.content.offers.title),
              subtitle: isLegacyThreeTiers
                ? base.content.offers.subtitle
                : (c.offers?.subtitle ?? base.content.offers.subtitle),
              showLocalCurrency:
                typeof c.offers?.showLocalCurrency === "boolean"
                  ? c.offers.showLocalCurrency
                  : true,
              supportPlan: {
                ...base.content.offers.supportPlan!,
                ...(c.offers?.supportPlan ?? {}),
              },
              tiers: hasSavedTiers ? rawTiers : base.content.offers.tiers,
            };
          })(),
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
          footer: (() => {
            const rawFooter = c.footer;
            const hasLegacyFooter =
              !rawFooter ||
              /entreprise mike/i.test(rawFooter.tagline ?? "") ||
              /entreprise mike/i.test(rawFooter.copyright ?? "") ||
              /©\s*mike digital/i.test(rawFooter.copyright ?? "");
            const nextTagline = hasLegacyFooter
              ? base.content.footer.tagline
              : (rawFooter.tagline ?? base.content.footer.tagline).replace(
                  /Koné Massapy/gi,
                  "Koné Massapi Béni Israël Élisé"
                );
            return {
              ...base.content.footer,
              ...(rawFooter ?? {}),
              tagline: nextTagline,
              copyright: hasLegacyFooter ? base.content.footer.copyright : rawFooter.copyright,
            };
          })(),
          payment: { ...base.content.payment!, ...(c.payment ?? {}) },
          aboutLegal: (() => {
            const rawAL = c.aboutLegal;
            const isLegacyAL =
              !rawAL ||
              /entreprise mike/i.test(rawAL.companyName ?? "") ||
              rawAL.ownerName === "Mike";
            if (isLegacyAL) {
              return base.content.aboutLegal!;
            }
            const fixFounder = (val: string | undefined, fallback: string) =>
              (val ?? fallback).replace(/Koné Massapy/gi, "Koné Massapi Béni Israël Élisé");
            return {
              ...base.content.aboutLegal!,
              ...rawAL,
              ownerName: fixFounder(rawAL.ownerName, base.content.aboutLegal!.ownerName),
              historyBody: fixFounder(rawAL.historyBody, base.content.aboutLegal!.historyBody),
              founderWordHeading: fixFounder(
                rawAL.founderWordHeading,
                base.content.aboutLegal!.founderWordHeading
              ),
              founderWordBody: fixFounder(
                rawAL.founderWordBody,
                base.content.aboutLegal!.founderWordBody
              ),
              branches:
                Array.isArray(rawAL.branches) && rawAL.branches.length > 0
                  ? rawAL.branches
                  : base.content.aboutLegal!.branches,
            };
          })(),
        }
      : base.content,
  };
}

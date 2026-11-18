import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

export type LegalKind = "mentions" | "privacy" | "cgv";

export default function LegalPage({ kind }: { kind: LegalKind }) {
  const { brand, content } = useSiteConfig();
  const { email } = content.footer;
  const tiers = content.offers.tiers;

  const docs: Record<
    LegalKind,
    { title: string; subtitle: string; sections: { heading: string; body: string }[] }
  > = {
    mentions: {
      title: "Mentions légales",
      subtitle: "Informations obligatoires relatives à l’éditeur et à l’hébergement du site.",
      sections: [
        {
          heading: "Éditeur du site",
          body: `${brand} — Responsable de l’entreprise : [À COMPLÉTER : prénom et nom]. Statut juridique : [À COMPLÉTER : ex. Auto-entrepreneur / SASU]. Adresse professionnelle : [À COMPLÉTER]. Numéro d’immatriculation (SIRET / SIREN) : [À COMPLÉTER]. E-mail de contact : ${email || "[À COMPLÉTER]"}.`,
        },
        {
          heading: "Responsable de la publication",
          body: `[À COMPLÉTER : prénom et nom du responsable de publication], joignable à l’adresse ${email || "[À COMPLÉTER]"}.`,
        },
        {
          heading: "Hébergement",
          body: "L’application et la base de données sont hébergées sur l’infrastructure Google Cloud / Firebase (Google LLC / Google Ireland Limited — [À COMPLÉTER : adresse et région d’hébergement retenue]).",
        },
        {
          heading: "Propriété intellectuelle",
          body: `L’ensemble des textes, visuels, maquettes de démonstration et éléments graphiques présents sur ce site sont la propriété de ${brand} ou de ses partenaires, sauf mention contraire. Toute reproduction sans autorisation écrite préalable est interdite.`,
        },
      ],
    },
    privacy: {
      title: "Politique de confidentialité",
      subtitle: "Comment tes données sont recueillies et protégées lors de ta demande.",
      sections: [
        {
          heading: "Données collectées",
          body: "Lorsque tu utilises le parcours « Commencer mon site », nous recueillons uniquement les informations nécessaires à l’étude de ton projet : prénom et nom, e-mail ou numéro WhatsApp, compte Instagram/TikTok (optionnel), type de site, activité, description du projet, formule souhaitée, budget et délai.",
        },
        {
          heading: "Finalité et base légale",
          body: `Ces informations servent exclusivement à analyser ta demande et à t’envoyer une proposition commerciale personnalisée sous 24 heures ouvrées. Le traitement repose sur ton consentement explicite donné avant l’envoi du formulaire.`,
        },
        {
          heading: "Durée de conservation",
          body: "Les données transmises sont conservées pendant une durée maximale de [À COMPLÉTER : ex. 12 ou 36 mois] à compter du dernier échange, sauf demande de suppression antérieure de ta part.",
        },
        {
          heading: "Destinataires et sous-traitants",
          body: `Tes données sont accessibles uniquement à ${brand} et stockées de manière sécurisée chez Google Firebase (sous-traitant technique). Elles ne sont jamais vendues ni cédées à des tiers.`,
        },
        {
          heading: "Brouillon enregistré sur ton appareil",
          body: "Afin de t’éviter de perdre tes réponses en cours de route, le formulaire enregistre un brouillon localement dans ton navigateur (localStorage). Ce brouillon est effacé automatiquement dès l’envoi de ta demande.",
        },
        {
          heading: "Tes droits",
          body: `Conformément à la réglementation en vigueur (RGPD), tu disposes d’un droit d’accès, de rectification, de portabilité et de suppression de tes données. Pour l’exercer, écris à : ${email || "[À COMPLÉTER]"}.`,
        },
      ],
    },
    cgv: {
      title: "Conditions générales de vente (CGV)",
      subtitle: "Cadre applicable aux prestations de création de sites vitrines et e-commerce.",
      sections: [
        {
          heading: "Objet",
          body: `Les présentes conditions encadrent les prestations de création de sites vitrines, boutiques en ligne et accompagnements sur mesure réalisées par ${brand} pour des clients professionnels ou commerçants indépendants.`,
        },
        {
          heading: "Formules et tarifs",
          body: `Les formules indicatives affichées sur le site sont : ${tiers.map((t) => `${t.name} (${t.price})`).join(" ; ")}. Chaque projet fait l’objet d’un devis détaillé précisant le périmètre exact et le prix ferme avant le démarrage.`,
        },
        {
          heading: "Délais de réalisation",
          body: "Les délais annoncés (en moyenne 5 à 10 jours ouvrés selon la formule) courent à compter de la validation du devis, du règlement de l’acompte et de la réception complète de tes éléments (textes, photos, logo, accès nécessaires).",
        },
        {
          heading: "Modalités de paiement",
          body: "[À COMPLÉTER : ex. Acompte de 50 % à la commande, solde de 50 % à la validation avant mise en ligne ; moyens de paiement acceptés et pénalités de retard applicables.]",
        },
        {
          heading: "Livraison, validation et propriété",
          body: "Une version de prévisualisation est présentée avant la mise en ligne. Après validation et paiement complet du solde, le client devient propriétaire du site livré et des accès configurés à son nom.",
        },
        {
          heading: "Responsabilité et litiges",
          body: "[À COMPLÉTER : limites de responsabilité, droit applicable et tribunal compétent ou procédure de médiation.]",
        },
      ],
    },
  };

  const current = docs[kind];

  return (
    <div className="pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-[720px] mx-auto space-y-8">
        <div>
          <h1 className="text-[clamp(1.85rem,4.2vw,2.8rem)] font-semibold leading-[1.06] mb-3">
            {current.title}
          </h1>
          <p className="text-base text-[#6B6B72]">{current.subtitle}</p>
        </div>

        <div className="card-solid p-6 sm:p-9 space-y-6">
          {current.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg font-semibold text-[#0E0E10]">{sec.heading}</h2>
              <p className="text-[15px] text-[#6B6B72] leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="pt-2">
          <Link
            to="/commencer"
            className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-[15px] font-semibold px-7 py-3.5 transition-colors active:scale-[0.98]"
          >
            <span>Démarrer mon projet</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

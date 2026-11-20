import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { DEFAULT_ABOUT_LEGAL } from "../data/siteContent";

export type LegalKind = "mentions" | "privacy" | "cgu" | "cgv";

function fieldOrPending(value: string | undefined, label: string): string {
  const clean = value?.trim();
  return clean ? clean : `[À compléter : ${label}]`;
}

export default function LegalPage({ kind }: { kind: LegalKind }) {
  const { content } = useSiteConfig();
  const { email, whatsapp } = content.footer;
  const tiers = content.offers.tiers;
  const aboutLegal = { ...DEFAULT_ABOUT_LEGAL, ...(content.aboutLegal ?? {}) };

  const companyName = aboutLegal.companyName || "MIKE";
  const founderName = aboutLegal.ownerName || "Koné Massapi Béni Israël Élisé";
  const founderRole = aboutLegal.ownerRole || "Fondateur et dirigeant";

  const emailDisplay = fieldOrPending(email, "adresse e-mail de contact");
  const phoneDisplay = fieldOrPending(aboutLegal.phone || whatsapp, "numéro de téléphone officiel");
  const addressDisplay = fieldOrPending(aboutLegal.address, "adresse du siège social");
  const legalStatusDisplay = fieldOrPending(aboutLegal.legalStatus, "forme juridique de l'entreprise");
  const registrationDisplay = fieldOrPending(
    aboutLegal.registration,
    "numéro RCCM / immatriculation et N° Compte Contribuable"
  );
  const hostDisplay = fieldOrPending(
    aboutLegal.hostDetails,
    "nom, raison sociale et adresse de l'hébergeur"
  );

  const docs: Record<
    LegalKind,
    { title: string; subtitle: string; sections: { heading: string; body: string }[] }
  > = {
    mentions: {
      title: "Mentions légales",
      subtitle:
        "Informations légales relatives à l'éditeur du site et au cadre réglementaire applicable en Côte d'Ivoire.",
      sections: [
        {
          heading: "Identification de l'éditeur",
          body: `Le présent site est édité par l'entreprise ${companyName}, entreprise principale regroupant plusieurs branches d'activités spécialisées, dont sa branche numérique MIKE Digital.`,
        },
        {
          heading: "Nom commercial et marque",
          body: `Nom commercial principal : ${companyName}. Branche opérationnelle numérique : MIKE Digital.`,
        },
        {
          heading: "Fondateur et dirigeant",
          body: `${founderName} (${founderRole} de ${companyName}).`,
        },
        {
          heading: "Statut juridique et immatriculation",
          body: `Forme juridique : ${legalStatusDisplay}.\nImmatriculation (RCCM / Compte Contribuable) : ${registrationDisplay}.`,
        },
        {
          heading: "Coordonnées de l'entreprise",
          body: `Siège social : ${addressDisplay}.\nE-mail : ${emailDisplay}.\nTéléphone : ${phoneDisplay}.`,
        },
        {
          heading: "Responsable de publication",
          body: `${founderName}, en qualité de ${founderRole} de ${companyName}, joignable via ${emailDisplay}.`,
        },
        {
          heading: "Hébergement du site",
          body: `Hébergeur du site web : ${hostDisplay}.\nPrécision technique : l'application s'appuie également sur les services Google Firebase pour l'authentification administrateur et le stockage de la configuration et des demandes soumises via le site.`,
        },
        {
          heading: "Propriété intellectuelle",
          body: `Conformément à la législation applicable en Côte d'Ivoire (notamment la Loi n° 2016-555 du 26 juillet 2016 relative au droit d'auteur et aux droits voisins et les accords de l'OAPI), l'ensemble des contenus présents sur ce site — marques, textes, architectures, interfaces, éléments graphiques et codes — relève de la propriété exclusive de ${companyName} ou de ses partenaires. Toute reproduction, représentation ou exploitation sans autorisation écrite préalable est interdite.`,
        },
        {
          heading: "Responsabilité",
          body: `${companyName} veille à la fiabilité des informations diffusées sur le site mais ne peut garantir l'absence d'erreur matérielle ou d'interruption technique temporaire liée au réseau ou à des prestataires tiers. L'utilisateur demeure responsable de l'usage qu'il fait des informations consultées.`,
        },
        {
          heading: "Conditions d'utilisation",
          body: `La navigation et l'utilisation des formulaires du site impliquent l'acceptation pleine et entière des Conditions générales d'utilisation consultables sur la page dédiée (/cgu).`,
        },
        {
          heading: "Informations relatives aux contenus publiés",
          body: `Les textes institutionnels, descriptions de branches, présentations de services de la branche MIKE Digital et publications associées sont fournis à titre informatif et évolutif. Seules les réalisations effectivement validées apparaissent dans la rubrique Nos créations.`,
        },
      ],
    },
    privacy: {
      title: "Politique de confidentialité",
      subtitle:
        "Cadre de protection des données personnelles conforme à la Loi n° 2013-450 du 19 juin 2013 en Côte d'Ivoire.",
      sections: [
        {
          heading: "Protection des données personnelles",
          body: `${companyName} accorde une attention rigoureuse à la protection des données à caractère personnel recueillies via son site, dans le respect de la réglementation ivoirienne en vigueur, notamment la Loi n° 2013-450 du 19 juin 2013 relative à la protection des données à caractère personnel.`,
        },
        {
          heading: "Données collectées",
          body: `Lors de l'envoi d'une demande de projet (parcours « Commencer » ou page de règlement), le site collecte uniquement les informations saisies volontairement par l'utilisateur : prénom et nom, e-mail ou numéro de téléphone/WhatsApp, identifiant social optionnel, type d'activité, description du besoin, formule envisagée, budget indicatif et délai souhaité.`,
        },
        {
          heading: "Finalités de collecte",
          body: `Les données collectées servent exclusivement à analyser la demande du visiteur, établir un contact de suivi et préparer une proposition adaptée au sein de ${companyName} et de la branche concernée (telle que MIKE Digital).`,
        },
        {
          heading: "Utilisation des données",
          body: `Les informations fournies sont traitées uniquement pour la gestion des échanges commerciaux et institutionnels sollicités par l'utilisateur. Elles ne font l'objet d'aucune prospection automatisée non sollicitée ni de profilage publicitaire.`,
        },
        {
          heading: "Conservation",
          body: `Les demandes transmises sont conservées pour une durée maximale de ${aboutLegal.retentionPeriod || "24 mois"} à compter du dernier échange actif, sauf obligation légale différente ou demande de suppression anticipée de l'utilisateur.`,
        },
        {
          heading: "Sécurité",
          body: `Les échanges entre le navigateur et le site transitent par protocole chiffré HTTPS. L'accès aux demandes stockées dans la base Firebase Firestore est restreint par des règles d'accès serveur réservant la consultation, la modification et la suppression à l'administrateur authentifié. Aucune certification externe non vérifiée n'est revendiquée.`,
        },
        {
          heading: "Partage avec des tiers",
          body: `Les données ne sont ni vendues, ni louées, ni cédées à des tiers commerciaux. Elles sont uniquement hébergées sur l'infrastructure technique Google Firebase nécessaire au fonctionnement de l'application, et ne sont transmises vers des services externes (tels que WhatsApp ou PayPal) que lorsque l'utilisateur déclenche volontairement une action vers ces plateformes.`,
        },
        {
          heading: "Cookies et technologies similaires",
          body: `Le site utilise le stockage local du navigateur (localStorage) exclusivement pour conserver temporairement le brouillon d'un formulaire en cours afin d'éviter la perte de saisie (effacé automatiquement après envoi). L'authentification de l'espace d'administration repose sur les mécanismes de session Firebase. Aucun cookie publicitaire ni traceur marketing tiers n'est déployé.`,
        },
        {
          heading: "Droits des utilisateurs",
          body: `Conformément à la Loi n° 2013-450 relative à la protection des données à caractère personnel, toute personne concernée dispose d'un droit d'accès, de rectification, de mise à jour, d'opposition et de suppression des données la concernant.`,
        },
        {
          heading: "Procédure de contact",
          body: `Pour exercer tes droits ou poser toute question relative à tes données personnelles, adresse ta demande à ${companyName} via l'adresse : ${emailDisplay} (ou consulte la rubrique /contact).`,
        },
      ],
    },
    cgu: {
      title: "Conditions générales d'utilisation",
      subtitle:
        "Règles encadrant l'accès et l'utilisation du site institutionnel de MIKE et de ses services en ligne.",
      sections: [
        {
          heading: "Objet du site",
          body: `Les présentes Conditions générales d'utilisation (CGU) ont pour objet de définir les modalités d'accès et d'utilisation du site officiel de ${companyName}, entreprise principale fondée et dirigée par ${founderName}, ainsi que la présentation de ses branches opérationnelles dont MIKE Digital.`,
        },
        {
          heading: "Accès aux services",
          body: `Le site est accessible librement à tout utilisateur disposant d'un accès Internet. ${companyName} s'efforce d'assurer une disponibilité continue mais se réserve la possibilité d'interrompre temporairement l'accès pour maintenance, mise à jour ou évolution technique sans préavis.`,
        },
        {
          heading: "Utilisation autorisée",
          body: `L'utilisateur s'engage à naviguer sur le site de bonne foi et à fournir des informations exactes lorsqu'il soumet une demande via les formulaires. Sont notamment interdits : toute tentative d'intrusion, d'extraction automatisée massive, de perturbation du service ou d'usurpation de l'identité de ${companyName} ou de ses branches.`,
        },
        {
          heading: "Propriété intellectuelle",
          body: `Tous les éléments du site (textes, identité visuelle, dénominations ${companyName} et MIKE Digital, structure, composants et médias) sont protégés au titre de la propriété intellectuelle. Toute réutilisation non autorisée est prohibée.`,
        },
        {
          heading: "Responsabilités",
          body: `${companyName} met en œuvre des moyens raisonnables pour diffuser des contenus exacts et actualisés. Toutefois, sa responsabilité ne saurait être engagée en cas de dommage indirect, d'indisponibilité temporaire du réseau ou de dysfonctionnement imputable à l'équipement de l'utilisateur.`,
        },
        {
          heading: "Liens externes",
          body: `Le site peut comporter des liens vers des plateformes externes (messagerie, prestataires de paiement ou sites de réalisations). ${companyName} n'exerce aucun contrôle sur le contenu ou les pratiques de ces sites tiers et décline toute responsabilité à leur égard.`,
        },
        {
          heading: "Modification des conditions",
          body: `${companyName} se réserve le droit d'adapter ou de mettre à jour les présentes CGU à tout moment afin de refléter l'évolution de ses activités, de ses branches ou du cadre légal applicable. La version publiée en ligne prévaut.`,
        },
        {
          heading: "Droit applicable et règlement des litiges",
          body: `Les présentes Conditions générales d'utilisation sont régies par le droit en vigueur en Côte d'Ivoire. En cas de différend relatif à leur interprétation ou à leur exécution, les parties s'engagent à rechercher prioritairement un règlement amiable avant toute saisine des juridictions ivoiriennes compétentes.`,
        },
      ],
    },
    cgv: {
      title: "Conditions générales de vente (CGV)",
      subtitle: "Cadre commercial applicable aux prestations de la branche MIKE Digital.",
      sections: [
        {
          heading: "Objet",
          body: `Les présentes conditions encadrent les prestations numériques (maquettes, sites vitrines, boutiques en ligne et maintenance) réalisées sous l'entreprise ${companyName} par sa branche spécialisée MIKE Digital.`,
        },
        {
          heading: "Formules et tarifs",
          body: `Les formules indicatives affichées sur le site sont : ${tiers.map((t) => `${t.name} (${t.price})`).join(" ; ")}. Chaque demande donne lieu à une confirmation écrite du périmètre avant démarrage.`,
        },
        {
          heading: "Délais de réalisation",
          body: `Les délais annoncés (de 24 h à 14 jours selon la formule retenue) courent à compter de la validation du projet et de la réception complète des éléments transmis par le client.`,
        },
        {
          heading: "Modalités de paiement",
          body: aboutLegal.cgvPaymentTerms,
        },
        {
          heading: "Livraison et validation",
          body: `Une prévisualisation est soumise au client avant mise en ligne finale. Après validation et règlement complet, le client dispose des livrables et accès convenus.`,
        },
        {
          heading: "Responsabilité et litiges",
          body: aboutLegal.cgvLiability,
        },
      ],
    },
  };

  const current = docs[kind];

  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-28 px-4 sm:px-6 bg-[#F6F5F2]">
      <div className="max-w-[780px] mx-auto space-y-8">
        <header>
          <p className="text-sm font-medium text-[#3B5BFF] mb-2">
            {companyName} · Fondateur : {founderName}
          </p>
          <h1 className="text-[clamp(1.85rem,4.2vw,2.85rem)] font-semibold leading-[1.06] text-[#0E0E10] mb-3">
            {current.title}
          </h1>
          <p className="text-base text-[#6B6B72]">{current.subtitle}</p>
        </header>

        <div className="card-solid p-6 sm:p-9 space-y-6">
          {current.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2 pb-4 border-b border-black/6 last:border-b-0 last:pb-0">
              <h2 className="text-lg font-semibold text-[#0E0E10]">{sec.heading}</h2>
              <p className="text-[15px] text-[#6B6B72] leading-relaxed whitespace-pre-line">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <nav
          aria-label="Autres documents juridiques"
          className="flex flex-wrap items-center gap-2.5 text-xs font-medium"
        >
          <Link
            to="/mentions-legales"
            className={`rounded-full px-4 py-2 border transition-colors ${
              kind === "mentions"
                ? "bg-[#0E0E10] text-white border-[#0E0E10]"
                : "bg-white text-[#6B6B72] border-black/10 hover:text-[#0E0E10]"
            }`}
          >
            Mentions légales
          </Link>
          <Link
            to="/confidentialite"
            className={`rounded-full px-4 py-2 border transition-colors ${
              kind === "privacy"
                ? "bg-[#0E0E10] text-white border-[#0E0E10]"
                : "bg-white text-[#6B6B72] border-black/10 hover:text-[#0E0E10]"
            }`}
          >
            Confidentialité
          </Link>
          <Link
            to="/cgu"
            className={`rounded-full px-4 py-2 border transition-colors ${
              kind === "cgu"
                ? "bg-[#0E0E10] text-white border-[#0E0E10]"
                : "bg-white text-[#6B6B72] border-black/10 hover:text-[#0E0E10]"
            }`}
          >
            Conditions d’utilisation (CGU)
          </Link>
          <Link
            to="/cgv"
            className={`rounded-full px-4 py-2 border transition-colors ${
              kind === "cgv"
                ? "bg-[#0E0E10] text-white border-[#0E0E10]"
                : "bg-white text-[#6B6B72] border-black/10 hover:text-[#0E0E10]"
            }`}
          >
            CGV
          </Link>
        </nav>

        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            to="/contact"
            className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-[15px] font-semibold px-7 py-3.5 transition-colors active:scale-[0.98]"
          >
            <span>Contacter {companyName}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

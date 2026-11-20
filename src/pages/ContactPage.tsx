import { Link } from "react-router-dom";
import { ArrowRight, Building2, Layers, Mail, MapPin, MessageCircle, Phone, User } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { DEFAULT_ABOUT_LEGAL } from "../data/siteContent";
import { whatsappUrl } from "../lib/wizard";
import { Reveal } from "../components/Reveal";

export default function ContactPage() {
  const { content } = useSiteConfig();
  const { email, whatsapp } = content.footer;
  const aboutLegal = { ...DEFAULT_ABOUT_LEGAL, ...(content.aboutLegal ?? {}) };

  const hasEmail = Boolean(email?.trim());
  const hasWhatsapp = Boolean(whatsapp?.trim());
  const hasPhone = Boolean(aboutLegal.phone?.trim());
  const hasAddress = Boolean(aboutLegal.address?.trim());

  return (
    <div className="pt-28 pb-20 sm:pt-36 sm:pb-28 px-4 sm:px-6 bg-[#F6F5F2]">
      <div className="max-w-[980px] mx-auto space-y-10">
        <header className="max-w-3xl space-y-4">
          <p className="text-sm font-medium text-[#3B5BFF]">
            Contact & Informations institutionnelles
          </p>
          <h1 className="text-[clamp(2rem,4.4vw,3.2rem)] font-semibold leading-[1.06] text-[#0E0E10]">
            Entrer en contact avec {aboutLegal.companyName}
          </h1>
          <p className="text-base sm:text-lg text-[#6B6B72] leading-relaxed">
            Retrouve ci-dessous les coordonnées officielles de l’entreprise{" "}
            {aboutLegal.companyName}, sa direction et l’orientation vers sa branche numérique{" "}
            MIKE Digital.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Informations institutionnelles */}
          <Reveal className="lg:col-span-5">
            <section className="card-solid p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-black/8">
                <div className="w-10 h-10 rounded-xl bg-[#0E0E10] text-white flex items-center justify-center shrink-0">
                  <Building2 size={18} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#3B5BFF]">Identité de l’entreprise</p>
                  <h2 className="text-lg font-semibold text-[#0E0E10]">{aboutLegal.companyName}</h2>
                </div>
              </div>

              <dl className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <User size={16} className="text-[#3B5BFF] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#6B6B72]">{aboutLegal.ownerRole}</dt>
                    <dd className="font-semibold text-[#0E0E10]">{aboutLegal.ownerName}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Layers size={16} className="text-[#3B5BFF] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#6B6B72]">Branche opérationnelle active</dt>
                    <dd className="font-medium text-[#0E0E10]">
                      MIKE Digital — Services numériques & création de sites web
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={16} className="text-[#3B5BFF] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#6B6B72]">Siège / localisation</dt>
                    <dd className="text-[#0E0E10]">
                      {hasAddress ? (
                        <span className="font-medium">{aboutLegal.address}</span>
                      ) : (
                        <span className="text-[#6B6B72] italic">
                          Adresse précise à compléter dans l’espace administrateur
                        </span>
                      )}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="pt-4 border-t border-black/6 flex flex-wrap gap-3 text-xs font-medium">
                <Link to="/a-propos" className="text-[#3B5BFF] hover:underline">
                  À propos de {aboutLegal.companyName}
                </Link>
                <span className="text-black/20" aria-hidden="true">
                  ·
                </span>
                <Link to="/nos-branches" className="text-[#3B5BFF] hover:underline">
                  Organisation & branches
                </Link>
                <span className="text-black/20" aria-hidden="true">
                  ·
                </span>
                <Link to="/mentions-legales" className="text-[#3B5BFF] hover:underline">
                  Mentions légales
                </Link>
              </div>
            </section>
          </Reveal>

          {/* Canaux de contact réels */}
          <Reveal delay={80} className="lg:col-span-7 space-y-5">
            <section className="card-solid p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-[#0E0E10]">Coordonnées de contact</h2>
                <p className="text-sm text-[#6B6B72] mt-1">
                  Seules les coordonnées réellement configurées pour l’entreprise sont affichées
                  ci-dessous.
                </p>
              </div>

              <div className="space-y-3.5">
                {/* E-mail */}
                <div className="rounded-2xl bg-[#F6F5F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <Mail size={18} className="text-[#3B5BFF] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs text-[#6B6B72]">Adresse e-mail</p>
                      {hasEmail ? (
                        <p className="text-sm font-semibold text-[#0E0E10] truncate">{email}</p>
                      ) : (
                        <p className="text-sm text-[#6B6B72] italic">
                          Adresse e-mail à renseigner dans l’administration
                        </p>
                      )}
                    </div>
                  </div>
                  {hasEmail && (
                    <a
                      href={`mailto:${email}`}
                      className="btn-touch shrink-0 inline-flex items-center justify-center rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-xs font-semibold px-4 py-2 transition-colors"
                    >
                      Envoyer un e-mail
                    </a>
                  )}
                </div>

                {/* Téléphone institutionnel */}
                <div className="rounded-2xl bg-[#F6F5F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <Phone size={18} className="text-[#3B5BFF] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs text-[#6B6B72]">Téléphone</p>
                      {hasPhone ? (
                        <p className="text-sm font-semibold text-[#0E0E10]">{aboutLegal.phone}</p>
                      ) : (
                        <p className="text-sm text-[#6B6B72] italic">
                          Numéro de téléphone à compléter dans l’espace administrateur
                        </p>
                      )}
                    </div>
                  </div>
                  {hasPhone && (
                    <a
                      href={`tel:${aboutLegal.phone.replace(/[^\d+]/g, "")}`}
                      className="btn-touch shrink-0 inline-flex items-center justify-center rounded-full bg-white border border-black/12 hover:border-black/25 text-[#0E0E10] text-xs font-semibold px-4 py-2 transition-colors"
                    >
                      Appeler
                    </a>
                  )}
                </div>

                {/* WhatsApp */}
                <div className="rounded-2xl bg-[#F6F5F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <MessageCircle
                      size={18}
                      className="text-[#3B5BFF] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-[#6B6B72]">Messagerie directe WhatsApp</p>
                      {hasWhatsapp ? (
                        <p className="text-sm font-semibold text-[#0E0E10]">+{whatsapp.replace(/\D/g, "")}</p>
                      ) : (
                        <p className="text-sm text-[#6B6B72] italic">
                          Numéro WhatsApp non renseigné pour le moment
                        </p>
                      )}
                    </div>
                  </div>
                  {hasWhatsapp && (
                    <a
                      href={whatsappUrl(
                        whatsapp,
                        `Bonjour ${aboutLegal.companyName}, je souhaite obtenir des informations.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-touch shrink-0 inline-flex items-center justify-center rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-xs font-semibold px-4 py-2 transition-colors"
                    >
                      Écrire sur WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </section>

            <section className="card-solid p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[#0E0E10]">
                  Un projet numérique avec MIKE Digital ?
                </h2>
                <p className="text-sm text-[#6B6B72] mt-1">
                  Utilise le parcours structuré pour décrire ton besoin et recevoir un retour sous
                  24 heures ouvrées.
                </p>
              </div>
              <Link
                to="/commencer"
                className="btn-touch shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-sm font-semibold px-6 py-3 transition-colors"
              >
                <span>Démarrer un projet</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </section>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

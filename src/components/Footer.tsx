import { useEffect, useRef } from "react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { DEFAULT_ABOUT_LEGAL } from "../data/siteContent";
import { BrandMark } from "./BrandMark";

interface FooterProps {
  onNavigate: (href: string) => void;
}

const INSTITUTIONAL_LINKS = [
  { label: "À propos de MIKE", href: "/a-propos" },
  { label: "Nos branches", href: "/nos-branches" },
  { label: "Nos créations", href: "/nos-creations" },
  { label: "Contact", href: "/contact" },
];

const LEGAL_LINKS = [
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "Politique de confidentialité", href: "/confidentialite" },
  { label: "Conditions d'utilisation", href: "/cgu" },
  { label: "CGV", href: "/cgv" },
  { label: "Modèles", href: "/modeles" },
];

export function Footer({ onNavigate }: FooterProps) {
  const config = useSiteConfig();
  const { nav, footer } = config.content;
  const aboutLegal = { ...DEFAULT_ABOUT_LEGAL, ...(config.content.aboutLegal ?? {}) };
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  const handleCopyrightTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onNavigate("/gestion-md");
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2000);
  };

  return (
    <footer className="border-t border-black/8 bg-[#F6F5F2] py-12 safe-bottom">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Identité MIKE */}
          <div className="md:col-span-5 space-y-2.5">
            <a
              href="/#accueil"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("#accueil");
              }}
              className="inline-flex items-center text-base text-[#0E0E10]"
            >
              <BrandMark config={config} />
            </a>
            <p className="text-xs sm:text-[13px] text-[#6B6B72] leading-relaxed max-w-sm">
              {footer.tagline}
            </p>
            <p className="text-xs text-[#6B6B72]">
              {aboutLegal.ownerRole} :{" "}
              <span className="font-medium text-[#0E0E10]">{aboutLegal.ownerName}</span>
            </p>
          </div>

          {/* Rubriques institutionnelles */}
          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0E0E10]">
              {aboutLegal.companyName}
            </p>
            <nav aria-label="Rubriques institutionnelles" className="flex flex-col gap-2">
              {INSTITUTIONAL_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(l.href);
                  }}
                  className="text-sm text-[#6B6B72] hover:text-[#0E0E10] transition-colors w-fit"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Branche MIKE Digital & navigation */}
          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0E0E10]">
              Branche MIKE Digital
            </p>
            <nav aria-label="Navigation pied de page" className="grid grid-cols-2 gap-x-4 gap-y-2">
              {nav.links.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.href);
                  }}
                  className="text-sm text-[#6B6B72] hover:text-[#0E0E10] transition-colors w-fit"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Barre inférieure : Liens légaux + coordonnées + copyright */}
        <div className="pt-6 border-t border-black/6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <nav aria-label="Informations légales" className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(l.href);
                }}
                className="text-xs text-[#6B6B72] hover:text-[#0E0E10] transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B6B72]">
            {footer.email && (
              <>
                <a
                  href={`mailto:${footer.email}`}
                  className="hover:text-[#0E0E10] transition-colors"
                >
                  {footer.email}
                </a>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span onClick={handleCopyrightTap} className="select-none">
              {footer.copyright}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

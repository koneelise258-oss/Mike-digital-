import { useSiteConfig } from "../context/SiteConfigContext";
import { BrandMark } from "./BrandMark";

interface FooterProps {
  onNavigate: (href: string) => void;
}

const MORE_LINKS = [
  { label: "Nos créations", href: "/nos-creations" },
  { label: "Modèles", href: "/modeles" },
  { label: "À propos", href: "/a-propos" },
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "Confidentialité", href: "/confidentialite" },
  { label: "CGV", href: "/cgv" },
];

export function Footer({ onNavigate }: FooterProps) {
  const config = useSiteConfig();
  const { nav, footer } = config.content;

  return (
    <footer className="border-t border-black/8 bg-[#F6F5F2] py-10 safe-bottom">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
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
            <p className="text-xs text-[#6B6B72] mt-1.5">{footer.tagline}</p>
          </div>

          <nav aria-label="Navigation pied de page" className="flex flex-wrap gap-x-6 gap-y-2">
            {nav.links.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.href);
                }}
                className="text-sm text-[#6B6B72] hover:text-[#0E0E10] transition-colors"
              >
                {link.label}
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
            <span>{footer.copyright}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate("/admin")}
              className="font-medium text-[#0E0E10] hover:text-[#3B5BFF] transition-colors cursor-pointer"
            >
              Espace Admin
            </button>
          </div>
        </div>

        <nav
          aria-label="Informations"
          className="pt-4 border-t border-black/6 flex flex-wrap gap-x-5 gap-y-2"
        >
          {MORE_LINKS.map((l) => (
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
      </div>
    </footer>
  );
}

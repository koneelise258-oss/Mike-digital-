import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { BrandMark } from "./BrandMark";

interface NavbarProps {
  onNavigate: (href: string) => void;
}

export function Navbar({ onNavigate }: NavbarProps) {
  const config = useSiteConfig();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { nav } = config.content;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <>
      {/* (1) Navbar flottante en verre (masquée quand le menu mobile est ouvert pour respecter max 2 glass sur mobile) */}
      {!mobileOpen && (
        <header className="fixed inset-x-0 top-0 z-50 safe-top px-3 sm:px-6 flex justify-center pointer-events-none">
          <div
            className={`glass glass--lens pointer-events-auto w-full max-w-[1120px] flex items-center justify-between gap-4 md:gap-8 transition-[padding] duration-200 ease-out ${
              scrolled ? "px-4 py-2 sm:px-5 sm:py-2" : "px-4 py-2.5 sm:px-6 sm:py-3"
            }`}
            style={{ "--r": "999px" } as React.CSSProperties}
          >
            {/* Brand + Logo dynamique */}
            <a
              href="/#accueil"
              onClick={(e) => handleLinkClick(e, "#accueil")}
              className="text-[15px] text-[#0E0E10] whitespace-nowrap shrink-0 pl-1"
            >
              <BrandMark config={config} />
            </a>

            {/* Links (Desktop/Tablet) */}
            <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-3.5 lg:gap-7">
              {nav.links.map((link) => {
                const isActive = !link.href.startsWith("#") && pathname === link.href;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`text-[13px] lg:text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 py-2 ${
                      isActive ? "text-[#3B5BFF]" : "text-[#6B6B72] hover:text-[#0E0E10]"
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            {/* Primary CTA (solide à l'intérieur de la navbar pour éviter tout glass imbriqué) + Mobile Burger */}
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="/commencer"
                onClick={(e) => handleLinkClick(e, "/commencer")}
                className="btn-touch hidden sm:inline-flex items-center justify-center rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white text-[13px] lg:text-[13.5px] font-medium px-4 lg:px-5 py-2.5 transition-colors whitespace-nowrap shrink-0"
              >
                {nav.cta}
              </a>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Ouvrir le menu"
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                className="btn-touch md:hidden inline-flex items-center justify-center rounded-full bg-[#0E0E10] text-white p-2.5 cursor-pointer"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* (5) Menu mobile en verre */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#0E0E10]/30"
        >
          <div
            className="glass w-full max-w-md p-6 flex flex-col justify-between min-h-[78dvh]"
            style={{ "--r": "28px" } as React.CSSProperties}
          >
            <div className="flex items-center justify-between">
              <span className="text-base text-[#0E0E10]">
                <BrandMark config={config} />
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
                className="btn-touch inline-flex items-center justify-center rounded-full bg-[#0E0E10] text-white p-2.5 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex flex-col gap-2 my-8">
              {nav.links.map((link) => {
                const isActive = !link.href.startsWith("#") && pathname === link.href;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`btn-touch flex items-center px-3 py-3 rounded-2xl text-2xl font-medium tracking-[-0.03em] hover:bg-white/60 transition-colors ${
                      isActive ? "text-[#3B5BFF] bg-white/55" : "text-[#0E0E10]"
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <a
              href="/commencer"
              onClick={(e) => handleLinkClick(e, "/commencer")}
              className="btn-touch w-full inline-flex items-center justify-center rounded-full bg-[#3B5BFF] text-white text-base font-medium py-3.5 px-6"
            >
              {nav.cta}
            </a>
          </div>
        </div>
      )}
    </>
  );
}

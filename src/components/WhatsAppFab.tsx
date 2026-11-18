import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { whatsappUrl } from "../lib/wizard";

export function WhatsAppFab() {
  const number = useSiteConfig().content.footer.whatsapp;
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!number || pathname === "/commencer" || pathname === "/merci") return null;

  return (
    <a
      href={whatsappUrl(number, "Bonjour Mike Digital, j’ai une question sur vos sites.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Nous écrire sur WhatsApp"
      className={`fixed z-40 right-4 sm:right-6 w-14 h-14 rounded-full bg-[#0E0E10] text-white flex items-center justify-center shadow-lg transition-[opacity,transform] duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
      }`}
      style={{ bottom: "max(16px, env(safe-area-inset-bottom))" }}
    >
      <MessageCircle size={24} aria-hidden="true" />
    </a>
  );
}

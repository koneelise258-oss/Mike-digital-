import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Mail, MessageCircle } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { mailtoUrl, whatsappUrl, type Channel } from "../lib/wizard";

interface ThanksState {
  ref: string;
  name: string;
  channel: Channel;
  message: string;
}

export default function ThanksPage() {
  const location = useLocation();
  const state = location.state as ThanksState | null;
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { footer } = useSiteConfig().content;

  useEffect(() => {
    if (!state) navigate("/commencer", { replace: true });
  }, [state, navigate]);

  if (!state) return null;

  const firstName = state.name.split(" ")[0];
  const d = (s: number) => (reduce ? 0 : s);

  return (
    <div className="pt-28 pb-16 sm:pt-36 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-[640px] mx-auto card-solid p-7 sm:p-12 text-center">
        <motion.svg viewBox="0 0 52 52" className="mx-auto mb-6 w-16 h-16" aria-hidden="true">
          <motion.circle
            cx="26"
            cy="26"
            r="24"
            fill="none"
            stroke="#3B5BFF"
            strokeWidth="2.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: d(0.6) }}
          />
          <motion.path
            d="M15 27l8 8 14-16"
            fill="none"
            stroke="#3B5BFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: d(0.4), delay: d(0.5) }}
          />
        </motion.svg>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: d(0.5), delay: d(0.8) }}
        >
          <h1 className="text-[clamp(1.7rem,4vw,2.4rem)] font-semibold leading-[1.1] mb-3">
            Merci {firstName}, ta demande est bien reçue !
          </h1>
          <p className="text-base text-[#6B6B72] leading-relaxed mb-2">
            Mike Digital étudie ton projet et te répond sous 24 h ouvrées avec une proposition
            claire : formule, prix et délai.
          </p>
          <p className="text-sm text-[#6B6B72] mb-8">
            Ta référence :{" "}
            <span className="font-semibold text-[#0E0E10] tabular-nums">{state.ref}</span>
          </p>

          {state.channel === "whatsapp" && footer.whatsapp && (
            <div className="mb-6">
              <a
                href={whatsappUrl(footer.whatsapp, state.message)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-touch inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0E0E10] text-white text-[15px] font-semibold px-7 py-3.5"
              >
                <MessageCircle size={18} aria-hidden="true" /> Envoyer aussi sur WhatsApp
              </a>
              <p className="mt-2 text-xs text-[#6B6B72]">
                Ton message est déjà prêt : il te reste à appuyer sur « Envoyer ».
              </p>
            </div>
          )}

          {state.channel === "email" && footer.email && (
            <div className="mb-6">
              <a
                href={mailtoUrl(footer.email, `Demande de site ${state.ref}`, state.message)}
                className="btn-touch inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0E0E10] text-white text-[15px] font-semibold px-7 py-3.5"
              >
                <Mail size={18} aria-hidden="true" /> Envoyer aussi par e-mail
              </a>
              <p className="mt-2 text-xs text-[#6B6B72]">
                Ton message est déjà prêt : il te reste à appuyer sur « Envoyer ».
              </p>
            </div>
          )}

          <ol className="text-left max-w-sm mx-auto mb-8 space-y-3 text-[15px] text-[#0E0E10]">
            <li className="flex gap-3">
              <span className="font-semibold text-[#3B5BFF] tabular-nums">1</span> On lit ta demande.
            </li>
            <li className="flex gap-3">
              <span className="font-semibold text-[#3B5BFF] tabular-nums">2</span> Tu reçois ta
              proposition sous 24 h ouvrées.
            </li>
            <li className="flex gap-3">
              <span className="font-semibold text-[#3B5BFF] tabular-nums">3</span> Tu valides, on
              démarre.
            </li>
          </ol>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="btn-touch inline-flex items-center rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-sm font-semibold px-6 transition-colors"
            >
              Retour à l’accueil
            </Link>
            <Link
              to="/modeles"
              className="btn-touch inline-flex items-center rounded-full border border-black/12 text-sm font-medium px-6 hover:border-black/30 transition-colors"
            >
              Voir des modèles
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

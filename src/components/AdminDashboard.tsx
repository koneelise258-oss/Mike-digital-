import { useEffect, useMemo, useRef, useState } from "react";
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Crop,
  ExternalLink,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  LayoutGrid,
  LogOut,
  Mail,
  MessageCircle,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import {
  DEFAULT_ABOUT_LEGAL,
  DEFAULT_OFFER_TIERS,
  DEFAULT_PAYMENT_SETTINGS,
  DEFAULT_SITE_CONFIG,
  type LogoStyleConfig,
  type SiteConfigData,
} from "../data/siteContent";
import {
  auth,
  deleteLead,
  googleProvider,
  PRIMARY_ADMIN_EMAIL,
  saveSiteConfig,
  subscribeLeads,
  updateLeadStatus,
  type LeadRecord,
} from "../lib/firebase";
import { processLogoFile, processPortfolioImage } from "../lib/logoUtils";
import { isEmail, isPhone, mailtoUrl, whatsappUrl } from "../lib/wizard";
import { BrandMark } from "./BrandMark";
import { CreationPreviewCard } from "./CreationPreviewCard";
import { LogoCropEditor } from "./LogoCropEditor";
import {
  GooglePayLogo,
  MoovMoneyLogo,
  MtnMomoLogo,
  OrangeMoneyLogo,
  PayPalLogo,
  WaveLogo,
} from "./PaymentLogos";

type AdminTab =
  | "brand"
  | "hero"
  | "marquee_problem"
  | "flow"
  | "offers"
  | "payment"
  | "portfolio"
  | "faq"
  | "about_legal"
  | "contact_footer"
  | "leads";

interface AdminDashboardProps {
  config: SiteConfigData;
  onBackToSite: () => void;
}

const TAB_ITEMS: { id: AdminTab; label: string; icon: typeof ImageIcon }[] = [
  { id: "brand", label: "Identité & Logo", icon: ImageIcon },
  { id: "hero", label: "Hero & Aperçu", icon: Sparkles },
  { id: "marquee_problem", label: "Secteurs & Comparatif", icon: LayoutGrid },
  { id: "flow", label: "Démo Motion", icon: Play },
  { id: "offers", label: "Offres & Tarifs", icon: Tag },
  { id: "payment", label: "Paiements", icon: CreditCard },
  { id: "portfolio", label: "Nos créations & Avis", icon: Briefcase },
  { id: "faq", label: "FAQ", icon: HelpCircle },
  { id: "about_legal", label: "À propos & Légal", icon: Building2 },
  { id: "contact_footer", label: "Contact & Pied de page", icon: Mail },
  { id: "leads", label: "Demandes reçues", icon: Inbox },
];

export function AdminDashboard({ config, onBackToSite }: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("brand");
  const [draft, setDraft] = useState<SiteConfigData>(() => structuredClone(config));
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [logoLoading, setLogoLoading] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [isCroppingLogo, setIsCroppingLogo] = useState(false);
  const [logoSourceUrl, setLogoSourceUrl] = useState("");
  const [portfolioImageError, setPortfolioImageError] = useState("");
  const [confirmClearCreations, setConfirmClearCreations] = useState(false);
  const [confirmClearReviews, setConfirmClearReviews] = useState(false);
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(true);
  const [leadsError, setLeadsError] = useState("");
  const [leadFilter, setLeadFilter] = useState<"all" | "new" | "contacted" | "archived">("all");
  const [leadSearch, setLeadSearch] = useState("");
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);

  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.emailVerified === true &&
    user?.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();

  const isInIframe = useMemo(() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  const formatAuthError = (err: unknown): string => {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code ?? "")
        : "";
    const host = typeof window !== "undefined" ? window.location.hostname : "";

    if (code === "auth/unauthorized-domain") {
      return `Domaine non autorisé (${host}). Dans Firebase Console → Authentication → Paramètres → Domaines autorisés, ajoute « ${host} ».`;
    }
    if (code === "auth/popup-blocked") {
      return "Le navigateur a bloqué le popup Google. Autorise les popups pour ce site ou utilise la connexion par redirection ci-dessous.";
    }
    if (code === "auth/operation-not-supported-in-this-environment") {
      return "Ce navigateur bloque les popups dans ce contexte. Essaie la connexion par redirection ou ouvre le site dans Chrome/Safari.";
    }
    if (code === "auth/network-request-failed") {
      return "Erreur réseau lors de la connexion Google. Vérifie ta connexion Internet.";
    }
    return code
      ? `Connexion Google impossible (${code}). Vérifie que les popups et cookies tiers sont autorisés.`
      : "Connexion Google impossible. Vérifie que les popups sont autorisés.";
  };

  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code ?? "")
          : "";
      if (code && code !== "auth/popup-closed-by-user") {
        setAuthError(formatAuthError(err));
      }
    });

    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isDirty) {
      setDraft(structuredClone(config));
    }
  }, [config, isDirty]);

  useEffect(() => {
    if (!isAuthorizedAdmin) {
      setLeads([]);
      setLeadsLoading(false);
      return;
    }
    setLeadsLoading(true);
    setLeadsError("");
    const unsub = subscribeLeads(
      (rows) => {
        setLeads(rows);
        setLeadsLoading(false);
      },
      () => {
        setLeadsError("Impossible de charger les demandes reçues.");
        setLeadsLoading(false);
      }
    );
    return () => unsub();
  }, [isAuthorizedAdmin]);

  const updateDraft = (updater: (prev: SiteConfigData) => SiteConfigData) => {
    setDraft((prev) => updater(prev));
    setIsDirty(true);
    setSaveMessage(null);
    setConfirmReset(false);
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code ?? "")
          : "";
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setAuthError(formatAuthError(err));
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleRedirectSignIn = async () => {
    setSigningIn(true);
    setAuthError("");
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      setAuthError(formatAuthError(err));
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSave = async () => {
    if (!user || !isAuthorizedAdmin) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      await saveSiteConfig(draft, user.uid);
      setIsDirty(false);
      setSaveMessage({
        type: "success",
        text: "Modifications enregistrées et publiées en direct.",
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes("taille maximale")
          ? err.message
          : "Erreur lors de l'enregistrement. Vérifie tes droits ou la taille des champs.";
      setSaveMessage({
        type: "error",
        text: msg,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefaults = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setDraft(structuredClone(DEFAULT_SITE_CONFIG));
    setIsDirty(true);
    setConfirmReset(false);
    setSaveMessage({
      type: "success",
      text: "Contenu par défaut chargé dans l'éditeur. Clique sur Enregistrer pour publier.",
    });
  };

  const handleLogoFile = async (file: File | undefined) => {
    if (!file) return;
    setLogoLoading(true);
    setLogoError("");
    try {
      const dataUrl = await processLogoFile(file);
      setLogoSourceUrl(dataUrl);
      setIsCroppingLogo(false);
      updateDraft((prev) => ({
        ...prev,
        logoDataUrl: dataUrl,
      }));
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : "Erreur lors du traitement du logo.");
    } finally {
      setLogoLoading(false);
    }
  };

  const logoStyle: LogoStyleConfig = draft.content.logoStyle ?? {
    radius: 0,
    padding: 0,
    bg: "",
  };

  const updateLogoStyle = (patch: Partial<LogoStyleConfig>) => {
    updateDraft((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        logoStyle: {
          ...(prev.content.logoStyle ?? { radius: 0, padding: 0, bg: "" }),
          ...patch,
        },
      },
    }));
  };

  const handlePortfolioImageFile = async (idx: number, file: File | undefined) => {
    if (!file) return;
    setPortfolioImageError("");
    try {
      const dataUrl = await processPortfolioImage(file);
      updateDraft((p) => {
        const items = [...p.content.portfolio.items];
        items[idx] = { ...items[idx], imageUrl: dataUrl };
        return {
          ...p,
          content: {
            ...p.content,
            portfolio: { ...p.content.portfolio, items },
          },
        };
      });
    } catch (err) {
      setPortfolioImageError(
        err instanceof Error ? err.message : "Impossible d'importer la capture."
      );
    }
  };

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (leadFilter !== "all" && lead.status !== leadFilter) return false;
      const q = leadSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        lead.ref.toLowerCase().includes(q) ||
        lead.name.toLowerCase().includes(q) ||
        lead.contact.toLowerCase().includes(q) ||
        lead.offer.toLowerCase().includes(q) ||
        lead.category.toLowerCase().includes(q) ||
        lead.instagram.toLowerCase().includes(q) ||
        lead.message.toLowerCase().includes(q)
      );
    });
  }, [leads, leadFilter, leadSearch]);

  const newLeadsCount = useMemo(
    () => leads.filter((l) => l.status === "new").length,
    [leads]
  );

  const activeTabLabel = TAB_ITEMS.find((t) => t.id === activeTab)?.label ?? "";

  if (authLoading) {
    return (
      <div className="min-h-[100dvh] bg-[#F6F5F2] flex items-center justify-center p-6">
        <div className="bg-white border border-black/8 rounded-3xl px-8 py-7 text-center max-w-sm w-full">
          <div className="w-8 h-8 rounded-full border-2 border-[#3B5BFF] border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-sm font-medium text-[#0E0E10]">Vérification de la session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[100dvh] bg-[#F6F5F2] flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white border border-black/8 rounded-3xl p-7 sm:p-10 max-w-md w-full shadow-[0_12px_36px_rgba(14,14,16,0.06)]">
          <div className="mb-6">
            <BrandMark config={config} textClassName="text-lg text-[#0E0E10]" />
          </div>
          <p className="text-xs font-medium text-[#3B5BFF] mb-2">Espace Administrateur</p>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#0E0E10] mb-2">
            Connecte-toi pour modifier le site
          </h1>
          <p className="text-sm text-[#6B6B72] leading-relaxed mb-6">
            Accès strictement réservé au propriétaire autorisé pour gérer le site et les demandes
            clients.
          </p>

          {authError && (
            <div className="mb-5 rounded-2xl bg-red-50 border border-red-200 p-3.5 space-y-2 text-xs text-red-700">
              <div className="flex items-start gap-2.5">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
              {authError.includes("Domaine non autorisé") && (
                <a
                  href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold underline text-red-800 pl-6"
                >
                  <span>Ouvrir Firebase Domaines autorisés</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="btn-touch w-full rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] disabled:opacity-60 text-white text-sm font-semibold px-6 py-3.5 flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <span>{signingIn ? "Connexion en cours..." : "Continuer avec Google"}</span>
            </button>

            {!isInIframe && (
              <button
                type="button"
                onClick={handleGoogleRedirectSignIn}
                disabled={signingIn}
                className="btn-touch w-full rounded-full border border-black/12 bg-white hover:border-black/25 disabled:opacity-60 text-[#0E0E10] text-xs font-medium px-6 py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Le popup bloque ? Se connecter par redirection Google</span>
              </button>
            )}

            <button
              type="button"
              onClick={onBackToSite}
              className="btn-touch w-full rounded-full bg-[#F6F5F2] hover:bg-black/8 text-[#0E0E10] text-sm font-medium px-6 py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft size={16} />
              <span>Retour au site public</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-[100dvh] bg-[#F6F5F2] flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white border border-black/8 rounded-3xl p-7 sm:p-10 max-w-md w-full">
          <p className="text-xs font-medium text-red-600 mb-2">Accès refusé</p>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#0E0E10] mb-2">
            Compte non autorisé
          </h1>
          <p className="text-sm text-[#6B6B72] leading-relaxed mb-6">
            Tu es connecté avec{" "}
            <span className="font-medium text-[#0E0E10]">{user.email ?? "un compte inconnu"}</span>
            . Seul le compte administrateur vérifié peut modifier ce site.
          </p>
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="btn-touch w-full rounded-full bg-[#0E0E10] text-white text-sm font-semibold px-6 py-3 flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut size={16} />
              <span>Changer de compte Google</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="btn-touch w-full rounded-full bg-[#F6F5F2] text-[#0E0E10] text-sm font-medium px-6 py-3 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft size={16} />
              <span>Retour au site public</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#F6F5F2] text-[#0E0E10] flex flex-col lg:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-black/8 p-5 sticky top-0 h-[100dvh]">
        <div className="pb-5 mb-5 border-b border-black/6">
          <BrandMark config={draft} textClassName="text-[15px] text-[#0E0E10]" />
          <p className="text-[11px] text-[#6B6B72] mt-2 truncate">{user.email}</p>
        </div>

        <nav aria-label="Sections de l'administration" className="flex-1 space-y-1 overflow-y-auto">
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#3B5BFF] text-white"
                    : "text-[#6B6B72] hover:bg-[#F6F5F2] hover:text-[#0E0E10]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon size={16} className="shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === "leads" && newLeadsCount > 0 && (
                  <span
                    className={`tabular-nums text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      active ? "bg-white/20 text-white" : "bg-[#3B5BFF]/12 text-[#3B5BFF]"
                    }`}
                  >
                    {newLeadsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-black/6 space-y-2">
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#0E0E10] hover:bg-[#F6F5F2] transition-colors cursor-pointer"
          >
            <ExternalLink size={15} />
            <span>Voir le site</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#6B6B72] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut size={15} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-black/8 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-[1060px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onBackToSite}
                className="lg:hidden btn-touch inline-flex items-center justify-center rounded-xl bg-[#F6F5F2] px-3 py-2 text-xs font-medium text-[#0E0E10] cursor-pointer"
              >
                <ArrowLeft size={15} className="mr-1.5" />
                Site
              </button>
              <div className="min-w-0">
                <p className="text-[11px] text-[#6B6B72] truncate">
                  {draft.brand} / Espace Admin / {activeTabLabel}
                </p>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#0E0E10] truncate">
                    {activeTabLabel}
                  </h1>
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      isDirty
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {isDirty ? "Non publié" : "Synchronisé"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeTab !== "leads" && (
                <>
                  <button
                    type="button"
                    onClick={handleResetToDefaults}
                    className={`btn-touch inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      confirmReset
                        ? "bg-amber-100 text-amber-900 border border-amber-300"
                        : "bg-[#F6F5F2] text-[#0E0E10] hover:bg-black/8"
                    }`}
                  >
                    <RotateCcw size={14} />
                    <span>{confirmReset ? "Confirmer la réinitialisation ?" : "Réinitialiser"}</span>
                  </button>
                  {confirmReset && (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-xs text-[#6B6B72] hover:text-[#0E0E10] px-2 py-1 cursor-pointer"
                    >
                      Annuler
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="btn-touch inline-flex items-center gap-2 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
                  >
                    <Save size={15} />
                    <span>{saving ? "Publication..." : "Enregistrer et publier"}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                className="lg:hidden btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] px-3 py-2 text-xs font-medium text-[#6B6B72] cursor-pointer"
                aria-label="Déconnexion"
              >
                <LogOut size={14} />
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Navigation Tabs */}
          <div className="lg:hidden mt-3 -mx-4 px-4 flex items-center gap-2 overflow-x-auto pb-1">
            {TAB_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0E0E10] text-white"
                      : "bg-[#F6F5F2] text-[#6B6B72] hover:text-[#0E0E10]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === "leads" && newLeadsCount > 0 && (
                    <span className="tabular-nums px-1.5 py-0.2 rounded-full bg-[#3B5BFF] text-white text-[10px]">
                      {newLeadsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="max-w-[1060px] mx-auto space-y-6">
            {saveMessage && (
              <div
                role="status"
                className={`rounded-2xl border p-4 flex items-center justify-between gap-3 text-sm ${
                  saveMessage.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-red-50 border-red-200 text-red-900"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {saveMessage.type === "success" ? (
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle size={18} className="text-red-600 shrink-0" />
                  )}
                  <span>{saveMessage.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSaveMessage(null)}
                  className="text-xs underline cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            )}

            {/* TAB 1: BRAND & LOGO */}
            {activeTab === "brand" && (
              <div className="space-y-6">
                {/* Live Navbar Preview */}
                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6">
                  <p className="text-xs font-medium text-[#6B6B72] mb-3">
                    Aperçu en direct de la barre de navigation
                  </p>
                  <div className="rounded-full bg-[#F6F5F2] border border-black/8 px-5 py-3 flex items-center justify-between gap-4 overflow-x-auto">
                    <div className="shrink-0">
                      <BrandMark config={draft} textClassName="text-[15px] text-[#0E0E10]" />
                    </div>
                    <div className="hidden sm:flex items-center gap-5 text-xs font-medium text-[#6B6B72]">
                      {draft.content.nav.links.map((l) => (
                        <span key={l.id} className="whitespace-nowrap">
                          {l.label}
                        </span>
                      ))}
                    </div>
                    <span className="shrink-0 rounded-full bg-[#0E0E10] text-white text-xs font-medium px-4 py-2 whitespace-nowrap">
                      {draft.content.nav.cta}
                    </span>
                  </div>
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Logo Upload & Config */}
                  <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-5">
                    <div>
                      <h2 className="text-base font-semibold text-[#0E0E10]">Logo du site (Qualité HD)</h2>
                      <p className="text-xs text-[#6B6B72] mt-1">
                        Importe ton logo (PNG, JPG, WebP ou SVG). Ta qualité HD d&apos;origine est
                        conservée sans compression destructive (jusqu&apos;à ~700 Ko).
                      </p>
                    </div>

                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingLogo(true);
                      }}
                      onDragLeave={() => setIsDraggingLogo(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDraggingLogo(false);
                        handleLogoFile(e.dataTransfer.files[0]);
                      }}
                      className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                        isDraggingLogo
                          ? "border-[#3B5BFF] bg-[#3B5BFF]/5"
                          : "border-black/15 bg-[#F6F5F2]"
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="sr-only"
                        onChange={(e) => handleLogoFile(e.target.files?.[0])}
                      />

                      {draft.logoDataUrl ? (
                        <div className="flex flex-col items-center gap-4">
                          <div
                            className="p-4 rounded-xl border border-black/8 flex items-center justify-center"
                            style={{
                              backgroundImage:
                                "linear-gradient(45deg, #eceae4 25%, transparent 25%), linear-gradient(-45deg, #eceae4 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eceae4 75%), linear-gradient(-45deg, transparent 75%, #eceae4 75%)",
                              backgroundSize: "14px 14px",
                              backgroundPosition: "0 0, 0 7px, 7px -7px, -7px 0",
                              backgroundColor: "#ffffff",
                            }}
                          >
                            <BrandMark
                              config={{ ...draft, logoMode: "logo_only" }}
                              textClassName="text-[15px] text-[#0E0E10]"
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setIsCroppingLogo((v) => !v)}
                              className={`btn-touch inline-flex items-center gap-1.5 rounded-full text-xs font-medium px-4 py-2 cursor-pointer border transition-colors ${
                                isCroppingLogo
                                  ? "bg-[#3B5BFF] text-white border-[#3B5BFF]"
                                  : "bg-white border-[#3B5BFF]/30 text-[#3B5BFF] hover:bg-[#3B5BFF]/8"
                              }`}
                            >
                              <Crop size={14} />
                              <span>{isCroppingLogo ? "Fermer le recadrage" : "Recadrer / Pivoter"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={logoLoading}
                              className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] text-white text-xs font-medium px-4 py-2 cursor-pointer"
                            >
                              <Upload size={14} />
                              <span>Remplacer</span>
                            </button>
                            {logoSourceUrl && logoSourceUrl !== draft.logoDataUrl && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateDraft((prev) => ({
                                    ...prev,
                                    logoDataUrl: logoSourceUrl,
                                  }));
                                  setIsCroppingLogo(false);
                                }}
                                className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-white border border-black/12 text-[#0E0E10] text-xs font-medium px-3.5 py-2 cursor-pointer"
                              >
                                <RotateCcw size={13} />
                                <span>Image d'origine</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setIsCroppingLogo(false);
                                setLogoSourceUrl("");
                                updateDraft((prev) => ({ ...prev, logoDataUrl: "" }));
                              }}
                              className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-white border border-black/12 text-red-600 text-xs font-medium px-4 py-2 cursor-pointer"
                            >
                              <Trash2 size={14} />
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-white border border-black/8 flex items-center justify-center text-[#3B5BFF]">
                            <Upload size={19} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#0E0E10]">
                              Glisse ton fichier ici
                            </p>
                            <p className="text-xs text-[#6B6B72] mt-0.5">
                              PNG, JPG, WebP ou SVG en HD (fond transparent conseillé)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={logoLoading}
                            className="btn-touch rounded-full bg-[#3B5BFF] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
                          >
                            {logoLoading ? "Importation HD..." : "Choisir un fichier"}
                          </button>
                        </div>
                      )}
                    </div>

                    {isCroppingLogo && draft.logoDataUrl && (
                      <LogoCropEditor
                        sourceUrl={logoSourceUrl || draft.logoDataUrl}
                        borderRadiusPx={logoStyle.radius}
                        onApply={(croppedDataUrl) => {
                          if (!logoSourceUrl) {
                            setLogoSourceUrl(draft.logoDataUrl);
                          }
                          updateDraft((prev) => ({ ...prev, logoDataUrl: croppedDataUrl }));
                          setIsCroppingLogo(false);
                        }}
                        onCancel={() => setIsCroppingLogo(false)}
                      />
                    )}

                    {logoError && (
                      <p className="text-xs text-red-600 flex items-center gap-1.5">
                        <AlertCircle size={14} />
                        <span>{logoError}</span>
                      </p>
                    )}

                    <div className="space-y-4 pt-2">
                      <div>
                        <label className="block text-xs font-medium text-[#0E0E10] mb-2">
                          Mode d'affichage du logo
                        </label>
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({ ...p, logoMode: "logo_with_text" }))
                            }
                            className={`py-2.5 px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                              draft.logoMode === "logo_with_text"
                                ? "border-[#3B5BFF] bg-[#3B5BFF]/8 text-[#3B5BFF]"
                                : "border-black/10 text-[#6B6B72]"
                            }`}
                          >
                            Logo + Nom de marque
                          </button>
                          <button
                            type="button"
                            onClick={() => updateDraft((p) => ({ ...p, logoMode: "logo_only" }))}
                            className={`py-2.5 px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                              draft.logoMode === "logo_only"
                                ? "border-[#3B5BFF] bg-[#3B5BFF]/8 text-[#3B5BFF]"
                                : "border-black/10 text-[#6B6B72]"
                            }`}
                          >
                            Logo seul
                          </button>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="logo-height-slider"
                            className="text-xs font-medium text-[#0E0E10]"
                          >
                            Hauteur du logo
                          </label>
                          <span className="tabular-nums text-xs font-semibold text-[#3B5BFF]">
                            {draft.logoHeight} px
                          </span>
                        </div>
                        <input
                          id="logo-height-slider"
                          type="range"
                          min={20}
                          max={56}
                          value={draft.logoHeight}
                          onChange={(e) =>
                            updateDraft((p) => ({ ...p, logoHeight: Number(e.target.value) }))
                          }
                          className="w-full accent-[#3B5BFF] cursor-pointer"
                        />
                      </div>

                      {/* Arrondi des bords */}
                      <div className="pt-2 border-t border-black/6 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="logo-radius-slider"
                            className="text-xs font-medium text-[#0E0E10]"
                          >
                            Arrondi des bords
                          </label>
                          <span className="tabular-nums text-xs font-semibold text-[#3B5BFF]">
                            {logoStyle.radius >= 999 ? "Rond / Pilule" : `${logoStyle.radius} px`}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            { label: "Carré", value: 0 },
                            { label: "Doux", value: 8 },
                            { label: "Arrondi", value: 16 },
                            { label: "Rond", value: 999 },
                          ].map((preset) => {
                            const active =
                              preset.value === 999
                                ? logoStyle.radius >= 999
                                : logoStyle.radius === preset.value;
                            return (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => updateLogoStyle({ radius: preset.value })}
                                className={`py-2 px-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                                  active
                                    ? "border-[#3B5BFF] bg-[#3B5BFF]/8 text-[#3B5BFF]"
                                    : "border-black/10 text-[#6B6B72] hover:text-[#0E0E10]"
                                }`}
                              >
                                {preset.label}
                              </button>
                            );
                          })}
                        </div>
                        <input
                          id="logo-radius-slider"
                          type="range"
                          min={0}
                          max={28}
                          value={logoStyle.radius >= 999 ? 28 : logoStyle.radius}
                          onChange={(e) => updateLogoStyle({ radius: Number(e.target.value) })}
                          className="w-full accent-[#3B5BFF] cursor-pointer"
                        />
                      </div>

                      {/* Fond & Marge intérieure */}
                      <div className="pt-2 border-t border-black/6 space-y-3">
                        <div>
                          <span className="block text-xs font-medium text-[#0E0E10] mb-2">
                            Fond du cadre
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            {[
                              { label: "Transparent", value: "" },
                              { label: "Blanc", value: "#FFFFFF" },
                              { label: "Noir", value: "#0E0E10" },
                            ].map((preset) => {
                              const active =
                                (logoStyle.bg || "").toUpperCase() === preset.value.toUpperCase();
                              return (
                                <button
                                  key={preset.label}
                                  type="button"
                                  onClick={() => updateLogoStyle({ bg: preset.value })}
                                  className={`py-1.5 px-3 rounded-full border text-xs font-medium cursor-pointer transition-colors ${
                                    active
                                      ? "border-[#3B5BFF] bg-[#3B5BFF]/8 text-[#3B5BFF]"
                                      : "border-black/10 text-[#6B6B72] hover:text-[#0E0E10]"
                                  }`}
                                >
                                  {preset.label}
                                </button>
                              );
                            })}
                            <label className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-2.5 py-1 text-xs font-medium text-[#6B6B72] cursor-pointer">
                              <input
                                type="color"
                                value={logoStyle.bg || "#FFFFFF"}
                                onChange={(e) => updateLogoStyle({ bg: e.target.value })}
                                className="w-4 h-4 rounded-full border-0 bg-transparent p-0 cursor-pointer"
                              />
                              <span>Couleur</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="logo-padding-slider"
                              className="text-xs font-medium text-[#0E0E10]"
                            >
                              Marge intérieure
                            </label>
                            <span className="tabular-nums text-xs font-semibold text-[#3B5BFF]">
                              {logoStyle.padding} px
                            </span>
                          </div>
                          <input
                            id="logo-padding-slider"
                            type="range"
                            min={0}
                            max={10}
                            value={logoStyle.padding}
                            onChange={(e) => updateLogoStyle({ padding: Number(e.target.value) })}
                            className="w-full accent-[#3B5BFF] cursor-pointer"
                          />
                        </div>

                        {(logoStyle.radius !== 0 || logoStyle.padding !== 0 || logoStyle.bg !== "") && (
                          <button
                            type="button"
                            onClick={() => updateLogoStyle({ radius: 0, padding: 0, bg: "" })}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6B72] hover:text-[#0E0E10] cursor-pointer"
                          >
                            <RotateCcw size={12} />
                            <span>Réinitialiser le style du logo</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </section>

                  {/* Brand Name & Navigation */}
                  <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-5">
                    <h2 className="text-base font-semibold text-[#0E0E10]">
                      Marque & Menu de navigation
                    </h2>

                    <FieldInput
                      label="Nom de la marque"
                      value={draft.brand}
                      onChange={(val) => updateDraft((p) => ({ ...p, brand: val }))}
                    />

                    <FieldInput
                      label="Bouton d'action dans la navbar"
                      value={draft.content.nav.cta}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: { ...p.content, nav: { ...p.content.nav, cta: val } },
                        }))
                      }
                    />

                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#0E0E10]">Liens du menu</span>
                        <div className="flex items-center gap-3">
                          {!draft.content.nav.links.some(
                            (l) => l.href === "/nos-creations" || l.href === "/portfolio"
                          ) && (
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((p) => ({
                                  ...p,
                                  content: {
                                    ...p.content,
                                    nav: {
                                      ...p.content.nav,
                                      links: [
                                        ...p.content.nav.links,
                                        {
                                          id: "portfolio",
                                          label: "Nos créations",
                                          href: "/nos-creations",
                                        },
                                      ],
                                    },
                                  },
                                }))
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-[#3B5BFF]/10 px-3 py-1 text-xs font-semibold text-[#3B5BFF] cursor-pointer"
                            >
                              <Plus size={13} /> Onglet Nos créations
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                content: {
                                  ...p.content,
                                  nav: {
                                    ...p.content.nav,
                                    links: [
                                      ...p.content.nav.links,
                                      {
                                        id: `link_${Date.now()}`,
                                        label: "Nouveau lien",
                                        href: "#offres",
                                      },
                                    ],
                                  },
                                },
                              }))
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#3B5BFF] cursor-pointer"
                          >
                            <Plus size={14} /> Ajouter
                          </button>
                        </div>
                      </div>

                      {draft.content.nav.links.map((link, idx) => (
                        <div key={link.id} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={link.label}
                            onChange={(e) =>
                              updateDraft((p) => {
                                const links = [...p.content.nav.links];
                                links[idx] = { ...links[idx], label: e.target.value };
                                return {
                                  ...p,
                                  content: { ...p.content, nav: { ...p.content.nav, links } },
                                };
                              })
                            }
                            placeholder="Libellé"
                            className="col-span-6 rounded-xl bg-[#F6F5F2] border border-black/10 px-3 py-2 text-sm"
                          />
                          <input
                            type="text"
                            value={link.href}
                            onChange={(e) =>
                              updateDraft((p) => {
                                const links = [...p.content.nav.links];
                                links[idx] = { ...links[idx], href: e.target.value };
                                return {
                                  ...p,
                                  content: { ...p.content, nav: { ...p.content.nav, links } },
                                };
                              })
                            }
                            placeholder="#section"
                            className="col-span-5 rounded-xl bg-[#F6F5F2] border border-black/10 px-3 py-2 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                content: {
                                  ...p.content,
                                  nav: {
                                    ...p.content.nav,
                                    links: p.content.nav.links.filter((_, i) => i !== idx),
                                  },
                                },
                              }))
                            }
                            aria-label="Supprimer ce lien"
                            className="col-span-1 flex items-center justify-center text-[#6B6B72] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* TAB 2: HERO & PREVIEW CARD */}
            {activeTab === "hero" && (
              <div className="space-y-6">
                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">Textes principaux du Hero</h2>

                  <FieldInput
                    label="Accroche supérieure (kicker)"
                    value={draft.content.hero.kicker}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, hero: { ...p.content.hero, kicker: val } },
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[0, 1, 2].map((i) => (
                      <FieldInput
                        key={i}
                        label={`Ligne ${i + 1} du grand titre`}
                        value={draft.content.hero.titleLines[i]}
                        onChange={(val) =>
                          updateDraft((p) => {
                            const titleLines: [string, string, string] = [
                              ...p.content.hero.titleLines,
                            ];
                            titleLines[i] = val;
                            return {
                              ...p,
                              content: { ...p.content, hero: { ...p.content.hero, titleLines } },
                            };
                          })
                        }
                      />
                    ))}
                  </div>

                  <FieldTextarea
                    label="Sous-titre descriptif"
                    value={draft.content.hero.subtitle}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, hero: { ...p.content.hero, subtitle: val } },
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="Bouton principal (verre)"
                      value={draft.content.hero.primaryCta}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: { ...p.content, hero: { ...p.content.hero, primaryCta: val } },
                        }))
                      }
                    />
                    <FieldInput
                      label="Bouton secondaire"
                      value={draft.content.hero.secondaryCta}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            hero: { ...p.content.hero, secondaryCta: val },
                          },
                        }))
                      }
                    />
                  </div>
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">3 Compteurs clés</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {draft.content.hero.stats.map((stat, idx) => (
                      <div key={idx} className="rounded-xl bg-[#F6F5F2] p-4 space-y-2.5">
                        <p className="text-xs font-semibold text-[#0E0E10]">Compteur {idx + 1}</p>
                        <div className="grid grid-cols-3 gap-2">
                          <FieldInput
                            label="Préfixe"
                            value={stat.prefix}
                            onChange={(val) =>
                              updateDraft((p) => {
                                const stats = [...p.content.hero.stats];
                                stats[idx] = { ...stats[idx], prefix: val };
                                return {
                                  ...p,
                                  content: { ...p.content, hero: { ...p.content.hero, stats } },
                                };
                              })
                            }
                          />
                          <div>
                            <label className="block text-[11px] font-medium text-[#6B6B72] mb-1">
                              Nombre
                            </label>
                            <input
                              type="number"
                              value={stat.value}
                              onChange={(e) =>
                                updateDraft((p) => {
                                  const stats = [...p.content.hero.stats];
                                  stats[idx] = { ...stats[idx], value: Number(e.target.value) || 0 };
                                  return {
                                    ...p,
                                    content: { ...p.content, hero: { ...p.content.hero, stats } },
                                  };
                                })
                              }
                              className="w-full rounded-xl bg-white border border-black/10 px-3 py-2 text-sm tabular-nums"
                            />
                          </div>
                          <FieldInput
                            label="Suffixe"
                            value={stat.suffix}
                            onChange={(val) =>
                              updateDraft((p) => {
                                const stats = [...p.content.hero.stats];
                                stats[idx] = { ...stats[idx], suffix: val };
                                return {
                                  ...p,
                                  content: { ...p.content, hero: { ...p.content.hero, stats } },
                                };
                              })
                            }
                          />
                        </div>
                        <FieldInput
                          label="Libellé"
                          value={stat.label}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const stats = [...p.content.hero.stats];
                              stats[idx] = { ...stats[idx], label: val };
                              return {
                                ...p,
                                content: { ...p.content, hero: { ...p.content.hero, stats } },
                              };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">
                    Vitrine Motion Design du Hero (aperçu de droite)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="Titre du studio digital"
                      value={draft.content.hero.previewCard.storeName}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            hero: {
                              ...p.content.hero,
                              previewCard: { ...p.content.hero.previewCard, storeName: val },
                            },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Sous-titre / statut motion"
                      value={draft.content.hero.previewCard.status}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            hero: {
                              ...p.content.hero,
                              previewCard: { ...p.content.hero.previewCard, status: val },
                            },
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[0, 1].map((idx) => (
                      <div key={idx} className="rounded-xl bg-[#F6F5F2] p-4 space-y-2.5">
                        <p className="text-xs font-semibold">Module digital {idx + 1}</p>
                        <FieldInput
                          label="Titre du module"
                          value={draft.content.hero.previewCard.products[idx].name}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const products: [
                                typeof p.content.hero.previewCard.products[0],
                                typeof p.content.hero.previewCard.products[1],
                              ] = [...p.content.hero.previewCard.products] as [
                                typeof p.content.hero.previewCard.products[0],
                                typeof p.content.hero.previewCard.products[1],
                              ];
                              products[idx] = { ...products[idx], name: val };
                              return {
                                ...p,
                                content: {
                                  ...p.content,
                                  hero: {
                                    ...p.content.hero,
                                    previewCard: { ...p.content.hero.previewCard, products },
                                  },
                                },
                              };
                            })
                          }
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <FieldInput
                            label="Badge"
                            value={draft.content.hero.previewCard.products[idx].tag}
                            onChange={(val) =>
                              updateDraft((p) => {
                                const products = [...p.content.hero.previewCard.products] as [
                                  typeof p.content.hero.previewCard.products[0],
                                  typeof p.content.hero.previewCard.products[1],
                                ];
                                products[idx] = { ...products[idx], tag: val };
                                return {
                                  ...p,
                                  content: {
                                    ...p.content,
                                    hero: {
                                      ...p.content.hero,
                                      previewCard: { ...p.content.hero.previewCard, products },
                                    },
                                  },
                                };
                              })
                            }
                          />
                          <FieldInput
                            label="Indicateur (ex. 60 FPS)"
                            value={draft.content.hero.previewCard.products[idx].price}
                            onChange={(val) =>
                              updateDraft((p) => {
                                const products = [...p.content.hero.previewCard.products] as [
                                  typeof p.content.hero.previewCard.products[0],
                                  typeof p.content.hero.previewCard.products[1],
                                ];
                                products[idx] = { ...products[idx], price: val };
                                return {
                                  ...p,
                                  content: {
                                    ...p.content,
                                    hero: {
                                      ...p.content.hero,
                                      previewCard: { ...p.content.hero.previewCard, products },
                                    },
                                  },
                                };
                              })
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="Signature / Entreprise affichée"
                      value={draft.content.hero.previewCard.cartTotal}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            hero: {
                              ...p.content.hero,
                              previewCard: { ...p.content.hero.previewCard, cartTotal: val },
                            },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Libellé du bouton d'action"
                      value={draft.content.hero.previewCard.checkoutLabel}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            hero: {
                              ...p.content.hero,
                              previewCard: { ...p.content.hero.previewCard, checkoutLabel: val },
                            },
                          },
                        }))
                      }
                    />
                  </div>
                </section>
              </div>
            )}

            {/* TAB 3: MARQUEE & PROBLEM/SOLUTION */}
            {activeTab === "marquee_problem" && (
              <div className="space-y-6">
                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">Bandeau secteurs</h2>
                  <FieldInput
                    label="Texte au-dessus du bandeau"
                    value={draft.content.marquee.label}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, marquee: { ...p.content.marquee, label: val } },
                      }))
                    }
                  />
                  <StringListEditor
                    label="Secteurs affichés"
                    items={draft.content.marquee.sectors}
                    onChange={(sectors) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, marquee: { ...p.content.marquee, sectors } },
                      }))
                    }
                    addLabel="Ajouter un secteur"
                  />
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">
                    Section Problème / Solution
                  </h2>
                  <FieldInput
                    label="Sur-titre"
                    value={draft.content.problemSolution.eyebrow}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          problemSolution: { ...p.content.problemSolution, eyebrow: val },
                        },
                      }))
                    }
                  />
                  <FieldInput
                    label="Titre"
                    value={draft.content.problemSolution.title}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          problemSolution: { ...p.content.problemSolution, title: val },
                        },
                      }))
                    }
                  />
                  <FieldTextarea
                    label="Sous-titre"
                    value={draft.content.problemSolution.subtitle}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          problemSolution: { ...p.content.problemSolution, subtitle: val },
                        },
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                    <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                      <FieldInput
                        label="Titre colonne Avant"
                        value={draft.content.problemSolution.comparison.beforeTitle}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              problemSolution: {
                                ...p.content.problemSolution,
                                comparison: {
                                  ...p.content.problemSolution.comparison,
                                  beforeTitle: val,
                                },
                              },
                            },
                          }))
                        }
                      />
                      <StringListEditor
                        label="Points Avant"
                        items={draft.content.problemSolution.comparison.beforeItems}
                        onChange={(beforeItems) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              problemSolution: {
                                ...p.content.problemSolution,
                                comparison: {
                                  ...p.content.problemSolution.comparison,
                                  beforeItems,
                                },
                              },
                            },
                          }))
                        }
                        addLabel="Ajouter un point"
                      />
                    </div>

                    <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                      <FieldInput
                        label="Titre colonne Après"
                        value={draft.content.problemSolution.comparison.afterTitle}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              problemSolution: {
                                ...p.content.problemSolution,
                                comparison: {
                                  ...p.content.problemSolution.comparison,
                                  afterTitle: val,
                                },
                              },
                            },
                          }))
                        }
                      />
                      <StringListEditor
                        label="Points Après"
                        items={draft.content.problemSolution.comparison.afterItems}
                        onChange={(afterItems) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              problemSolution: {
                                ...p.content.problemSolution,
                                comparison: {
                                  ...p.content.problemSolution.comparison,
                                  afterItems,
                                },
                              },
                            },
                          }))
                        }
                        addLabel="Ajouter un point"
                      />
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 4: MOTION FLOW SECTION */}
            {activeTab === "flow" && (
              <div className="space-y-6">
                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">
                    En-tête de la section Motion
                  </h2>
                  <FieldInput
                    label="Sur-titre"
                    value={draft.content.flow.eyebrow}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, flow: { ...p.content.flow, eyebrow: val } },
                      }))
                    }
                  />
                  <FieldInput
                    label="Titre"
                    value={draft.content.flow.title}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, flow: { ...p.content.flow, title: val } },
                      }))
                    }
                  />
                  <FieldTextarea
                    label="Sous-titre"
                    value={draft.content.flow.subtitle}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, flow: { ...p.content.flow, subtitle: val } },
                      }))
                    }
                  />
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">3 Étapes animées</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {draft.content.flow.steps.map((step, idx) => (
                      <div key={step.id} className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <FieldInput
                          label="Numéro"
                          value={step.num}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const steps = [...p.content.flow.steps] as typeof p.content.flow.steps;
                              steps[idx] = { ...steps[idx], num: val };
                              return {
                                ...p,
                                content: { ...p.content, flow: { ...p.content.flow, steps } },
                              };
                            })
                          }
                        />
                        <FieldInput
                          label="Titre de l'étape"
                          value={step.title}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const steps = [...p.content.flow.steps] as typeof p.content.flow.steps;
                              steps[idx] = { ...steps[idx], title: val };
                              return {
                                ...p,
                                content: { ...p.content, flow: { ...p.content.flow, steps } },
                              };
                            })
                          }
                        />
                        <FieldTextarea
                          label="Description"
                          value={step.description}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const steps = [...p.content.flow.steps] as typeof p.content.flow.steps;
                              steps[idx] = { ...steps[idx], description: val };
                              return {
                                ...p,
                                content: { ...p.content, flow: { ...p.content.flow, steps } },
                              };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">
                    Produits dans le mockup téléphone
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {draft.content.flow.phoneProducts.map((prod, idx) => (
                      <div key={idx} className="rounded-xl bg-[#F6F5F2] p-4 space-y-2.5">
                        <p className="text-xs font-semibold">Article {idx + 1}</p>
                        <FieldInput
                          label="Nom"
                          value={prod.name}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const phoneProducts = [
                                ...p.content.flow.phoneProducts,
                              ] as typeof p.content.flow.phoneProducts;
                              phoneProducts[idx] = { ...phoneProducts[idx], name: val };
                              return {
                                ...p,
                                content: {
                                  ...p.content,
                                  flow: { ...p.content.flow, phoneProducts },
                                },
                              };
                            })
                          }
                        />
                        <FieldInput
                          label="Sous-texte"
                          value={prod.meta}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const phoneProducts = [
                                ...p.content.flow.phoneProducts,
                              ] as typeof p.content.flow.phoneProducts;
                              phoneProducts[idx] = { ...phoneProducts[idx], meta: val };
                              return {
                                ...p,
                                content: {
                                  ...p.content,
                                  flow: { ...p.content.flow, phoneProducts },
                                },
                              };
                            })
                          }
                        />
                        <FieldInput
                          label="Prix"
                          value={prod.price}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const phoneProducts = [
                                ...p.content.flow.phoneProducts,
                              ] as typeof p.content.flow.phoneProducts;
                              phoneProducts[idx] = { ...phoneProducts[idx], price: val };
                              return {
                                ...p,
                                content: {
                                  ...p.content,
                                  flow: { ...p.content.flow, phoneProducts },
                                },
                              };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 5: OFFERS & PRICING */}
            {activeTab === "offers" && (
              <div className="space-y-6">
                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">En-tête des offres</h2>
                  <FieldInput
                    label="Sur-titre"
                    value={draft.content.offers.eyebrow}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, offers: { ...p.content.offers, eyebrow: val } },
                      }))
                    }
                  />
                  <FieldInput
                    label="Titre"
                    value={draft.content.offers.title}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, offers: { ...p.content.offers, title: val } },
                      }))
                    }
                  />
                  <FieldTextarea
                    label="Sous-titre"
                    value={draft.content.offers.subtitle}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: { ...p.content, offers: { ...p.content.offers, subtitle: val } },
                      }))
                    }
                  />

                  <label className="flex items-start gap-3 pt-2 border-t border-black/6 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.content.offers.showLocalCurrency !== false}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            offers: {
                              ...p.content.offers,
                              showLocalCurrency: e.target.checked,
                            },
                          },
                        }))
                      }
                      className="mt-0.5 h-4 w-4 accent-[#3B5BFF] shrink-0"
                    />
                    <span className="text-xs text-[#0E0E10] leading-relaxed">
                      <span className="font-semibold block">
                        Afficher automatiquement le prix converti dans la monnaie du pays du visiteur
                      </span>
                      <span className="text-[#6B6B72]">
                        Le tarif principal reste tel qu'il est saisi (ex. 5 €, 50 €, 200 €, 400 €), et
                        l'équivalent local (ex. FCFA, $ USD, CAD…) s'affiche en dessous selon le pays.
                      </span>
                    </span>
                  </label>
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-[#0E0E10]">
                      Formules affichées ({draft.content.offers.tiers.length})
                    </h2>
                    <p className="text-xs text-[#6B6B72]">
                      Ajoute, réorganise, supprime ou modifie chaque formule et ses avantages.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            offers: {
                              ...p.content.offers,
                              title: DEFAULT_SITE_CONFIG.content.offers.title,
                              subtitle: DEFAULT_SITE_CONFIG.content.offers.subtitle,
                              showLocalCurrency: true,
                              tiers: structuredClone(DEFAULT_OFFER_TIERS),
                            },
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] hover:bg-black/8 text-[#0E0E10] text-xs font-medium px-3.5 py-2 transition-colors cursor-pointer"
                    >
                      <RotateCcw size={13} />
                      <span>Charger les 5 formules (5 € · 50 € · 200 € · 400 € · Sur devis)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            offers: {
                              ...p.content.offers,
                              tiers: [
                                ...p.content.offers.tiers,
                                {
                                  id: `formule_${Date.now()}`,
                                  name: "Nouvelle formule",
                                  subtitle: "Description courte de la formule.",
                                  price: "120 €",
                                  delivery: "Livré en 5 à 7 jours",
                                  features: [
                                    "Avantage principal inclus",
                                    "Adapté mobile et ordinateur",
                                  ],
                                  cta: "Choisir cette formule",
                                  featured: false,
                                },
                              ],
                            },
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Ajouter une formule</span>
                    </button>
                  </div>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {draft.content.offers.tiers.map((tier, idx) => (
                    <section
                      key={tier.id}
                      className="bg-white border border-black/8 rounded-2xl p-5 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[#0E0E10]">
                            Formule {idx + 1}
                          </span>
                          <button
                            type="button"
                            disabled={idx === 0}
                            aria-label="Monter la formule"
                            onClick={() =>
                              updateDraft((p) => {
                                if (idx === 0) return p;
                                const tiers = [...p.content.offers.tiers];
                                [tiers[idx - 1], tiers[idx]] = [tiers[idx], tiers[idx - 1]];
                                return {
                                  ...p,
                                  content: { ...p.content, offers: { ...p.content.offers, tiers } },
                                };
                              })
                            }
                            className="p-1 rounded-full bg-[#F6F5F2] text-[#6B6B72] hover:text-[#0E0E10] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === draft.content.offers.tiers.length - 1}
                            aria-label="Descendre la formule"
                            onClick={() =>
                              updateDraft((p) => {
                                const tiers = [...p.content.offers.tiers];
                                if (idx >= tiers.length - 1) return p;
                                [tiers[idx], tiers[idx + 1]] = [tiers[idx + 1], tiers[idx]];
                                return {
                                  ...p,
                                  content: { ...p.content, offers: { ...p.content.offers, tiers } },
                                };
                              })
                            }
                            className="p-1 rounded-full bg-[#F6F5F2] text-[#6B6B72] hover:text-[#0E0E10] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown size={12} />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                content: {
                                  ...p.content,
                                  offers: {
                                    ...p.content.offers,
                                    tiers: p.content.offers.tiers.map((t, i) => ({
                                      ...t,
                                      featured: i === idx ? !t.featured : false,
                                    })),
                                  },
                                },
                              }))
                            }
                            className={`text-[11px] font-medium px-2.5 py-1 rounded-full cursor-pointer ${
                              tier.featured
                                ? "bg-[#3B5BFF] text-white"
                                : "bg-[#F6F5F2] text-[#6B6B72] hover:text-[#0E0E10]"
                            }`}
                          >
                            {tier.featured ? "Mise en avant (Verre)" : "Mettre en avant"}
                          </button>

                          {draft.content.offers.tiers.length > 1 && (
                            <button
                              type="button"
                              aria-label="Supprimer cette formule"
                              onClick={() =>
                                updateDraft((p) => ({
                                  ...p,
                                  content: {
                                    ...p.content,
                                    offers: {
                                      ...p.content.offers,
                                      tiers: p.content.offers.tiers.filter((_, i) => i !== idx),
                                    },
                                  },
                                }))
                              }
                              className="p-1.5 rounded-full text-[#6B6B72] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>

                      <FieldInput
                        label="Nom de l'offre"
                        value={tier.name}
                        onChange={(val) =>
                          updateDraft((p) => {
                            const tiers = [...p.content.offers.tiers];
                            tiers[idx] = { ...tiers[idx], name: val };
                            return {
                              ...p,
                              content: { ...p.content, offers: { ...p.content.offers, tiers } },
                            };
                          })
                        }
                      />

                      <FieldTextarea
                        label="Description courte"
                        value={tier.subtitle}
                        onChange={(val) =>
                          updateDraft((p) => {
                            const tiers = [...p.content.offers.tiers];
                            tiers[idx] = { ...tiers[idx], subtitle: val };
                            return {
                              ...p,
                              content: { ...p.content, offers: { ...p.content.offers, tiers } },
                            };
                          })
                        }
                      />

                      <div className="grid grid-cols-2 gap-2.5">
                        <FieldInput
                          label="Prix (ex. 5 €, 50 €, 200 €, 400 € ou Sur devis)"
                          value={tier.price}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const tiers = [...p.content.offers.tiers];
                              tiers[idx] = { ...tiers[idx], price: val };
                              return {
                                ...p,
                                content: { ...p.content, offers: { ...p.content.offers, tiers } },
                              };
                            })
                          }
                        />
                        <FieldInput
                          label="Délai"
                          value={tier.delivery}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const tiers = [...p.content.offers.tiers];
                              tiers[idx] = { ...tiers[idx], delivery: val };
                              return {
                                ...p,
                                content: { ...p.content, offers: { ...p.content.offers, tiers } },
                              };
                            })
                          }
                        />
                      </div>

                      <FieldInput
                        label="Texte du bouton"
                        value={tier.cta}
                        onChange={(val) =>
                          updateDraft((p) => {
                            const tiers = [...p.content.offers.tiers];
                            tiers[idx] = { ...tiers[idx], cta: val };
                            return {
                              ...p,
                              content: { ...p.content, offers: { ...p.content.offers, tiers } },
                            };
                          })
                        }
                      />

                      <StringListEditor
                        label="Avantages inclus"
                        items={tier.features}
                        onChange={(features) =>
                          updateDraft((p) => {
                            const tiers = [...p.content.offers.tiers];
                            tiers[idx] = { ...tiers[idx], features };
                            return {
                              ...p,
                              content: { ...p.content, offers: { ...p.content.offers, tiers } },
                            };
                          })
                        }
                        addLabel="Ajouter un avantage"
                      />
                    </section>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5B: NOS CRÉATIONS & AVIS */}
            {activeTab === "portfolio" && (
              <div className="space-y-6">
                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">
                    En-tête de la page Nos créations (/nos-creations)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="Sur-titre"
                      value={draft.content.portfolio.eyebrow}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            portfolio: { ...p.content.portfolio, eyebrow: val },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Titre principal"
                      value={draft.content.portfolio.title}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            portfolio: { ...p.content.portfolio, title: val },
                          },
                        }))
                      }
                    />
                  </div>
                  <FieldTextarea
                    label="Sous-titre descriptif"
                    value={draft.content.portfolio.subtitle}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          portfolio: { ...p.content.portfolio, subtitle: val },
                        },
                      }))
                    }
                  />
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-[#0E0E10]">
                        Sites créés ({draft.content.portfolio.items.length})
                      </h2>
                      <p className="text-xs text-[#6B6B72] mt-0.5">
                        Ajoute tes vrais sites avec leur prévisuel personnalisable en direct
                        (capture d’écran, lien image ou maquette sur mesure).
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {draft.content.portfolio.items.length > 0 && (
                        confirmClearCreations ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                updateDraft((p) => ({
                                  ...p,
                                  content: {
                                    ...p.content,
                                    portfolio: { ...p.content.portfolio, items: [] },
                                  },
                                }));
                                setConfirmClearCreations(false);
                              }}
                              className="rounded-full bg-red-600 text-white text-xs font-semibold px-3.5 py-2 cursor-pointer"
                            >
                              Confirmer tout supprimer
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClearCreations(false)}
                              className="text-xs text-[#6B6B72] px-2 py-1 cursor-pointer"
                            >
                              Annuler
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmClearCreations(true)}
                            className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] hover:bg-red-50 text-[#6B6B72] hover:text-red-600 text-xs font-medium px-3.5 py-2 transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                            <span>Tout vider</span>
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              portfolio: {
                                ...p.content.portfolio,
                                items: [
                                  ...p.content.portfolio.items,
                                  {
                                    id: `site_${Date.now()}`,
                                    title: "",
                                    sector: "",
                                    category: "ecommerce",
                                    delivery: "",
                                    result: "",
                                    description: "",
                                    liveUrl: "",
                                    imageUrl: "",
                                    tone: "#E9E1D6",
                                    previewHeadline: "",
                                    previewBlocks: ["Accueil", "Catalogue", "Commande"],
                                  },
                                ],
                              },
                            },
                          }))
                        }
                        className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                      >
                        <Plus size={14} />
                        <span>Ajouter un site</span>
                      </button>
                    </div>
                  </div>

                  {portfolioImageError && (
                    <p className="text-xs text-red-600 flex items-center gap-1.5">
                      <AlertCircle size={14} />
                      <span>{portfolioImageError}</span>
                    </p>
                  )}

                  {draft.content.portfolio.items.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-black/15 bg-[#F6F5F2] p-8 text-center space-y-3">
                      <p className="text-sm font-medium text-[#0E0E10]">
                        Aucun site ajouté pour l’instant
                      </p>
                      <p className="text-xs text-[#6B6B72] max-w-md mx-auto">
                        Clique sur « Ajouter un site » pour créer ta première fiche avec son
                        prévisuel en direct, puis clique sur « Enregistrer et publier ».
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {draft.content.portfolio.items.map((item, idx) => {
                        const blocks = item.previewBlocks ?? ["Accueil", "Catalogue", "Commande"];
                        return (
                          <div
                            key={item.id}
                            className="rounded-2xl border border-black/8 bg-[#F6F5F2] p-4 sm:p-5 space-y-4"
                          >
                            <div className="flex items-center justify-between gap-3 pb-3 border-b border-black/8">
                              <span className="text-xs font-semibold text-[#0E0E10]">
                                Site {idx + 1} {item.title ? `· ${item.title}` : ""}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft((p) => ({
                                    ...p,
                                    content: {
                                      ...p.content,
                                      portfolio: {
                                        ...p.content.portfolio,
                                        items: p.content.portfolio.items.filter((_, i) => i !== idx),
                                      },
                                    },
                                  }))
                                }
                                className="inline-flex items-center gap-1 text-xs text-[#6B6B72] hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 size={14} />
                                <span>Supprimer</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                              {/* Prévisuel modifiable en direct */}
                              <div className="lg:col-span-5 space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-semibold text-[#3B5BFF]">
                                    Prévisuel en direct
                                  </span>
                                  <span className="text-[11px] text-[#6B6B72]">
                                    {item.imageUrl ? "Capture personnalisée" : "Maquette modifiable"}
                                  </span>
                                </div>

                                <div className="rounded-2xl bg-white border border-black/8 p-3.5 space-y-3 shadow-[0_6px_18px_rgba(14,14,16,0.04)]">
                                  <CreationPreviewCard item={item} />
                                  <div className="space-y-1 px-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-semibold text-[#3B5BFF]">
                                        {item.category === "ecommerce"
                                          ? "Boutique en ligne"
                                          : item.category === "vitrine"
                                            ? "Site vitrine"
                                            : "Sur-mesure"}
                                      </span>
                                      {item.delivery && (
                                        <span className="text-[11px] text-[#6B6B72]">
                                          {item.delivery}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-sm font-semibold text-[#0E0E10] truncate">
                                      {item.title || "Nom du site"}
                                    </p>
                                    {item.description && (
                                      <p className="text-xs text-[#6B6B72] line-clamp-2">
                                        {item.description}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {/* Outils du prévisuel */}
                                <div className="rounded-xl bg-white border border-black/8 p-3.5 space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <label className="inline-flex items-center gap-1.5 rounded-full bg-[#0E0E10] hover:bg-[#3B5BFF] text-white px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer">
                                      <Upload size={13} />
                                      <span>
                                        {item.imageUrl
                                          ? "Changer la capture"
                                          : "Importer une capture"}
                                      </span>
                                      <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="sr-only"
                                        onChange={(e) =>
                                          handlePortfolioImageFile(idx, e.target.files?.[0])
                                        }
                                      />
                                    </label>
                                    {item.imageUrl && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateDraft((p) => {
                                            const items = [...p.content.portfolio.items];
                                            items[idx] = { ...items[idx], imageUrl: "" };
                                            return {
                                              ...p,
                                              content: {
                                                ...p.content,
                                                portfolio: { ...p.content.portfolio, items },
                                              },
                                            };
                                          })
                                        }
                                        className="text-xs text-red-600 hover:underline cursor-pointer"
                                      >
                                        Revenir à la maquette
                                      </button>
                                    )}
                                  </div>

                                  <FieldInput
                                    label="Ou lien direct d'une image (https://...)"
                                    value={item.imageUrl.startsWith("data:") ? "" : item.imageUrl}
                                    onChange={(val) =>
                                      updateDraft((p) => {
                                        const items = [...p.content.portfolio.items];
                                        items[idx] = { ...items[idx], imageUrl: val };
                                        return {
                                          ...p,
                                          content: {
                                            ...p.content,
                                            portfolio: { ...p.content.portfolio, items },
                                          },
                                        };
                                      })
                                    }
                                  />

                                  {!item.imageUrl && (
                                    <div className="space-y-3 pt-2 border-t border-black/6">
                                      <FieldInput
                                        label="Titre affiché dans la maquette"
                                        value={item.previewHeadline ?? ""}
                                        onChange={(val) =>
                                          updateDraft((p) => {
                                            const items = [...p.content.portfolio.items];
                                            items[idx] = { ...items[idx], previewHeadline: val };
                                            return {
                                              ...p,
                                              content: {
                                                ...p.content,
                                                portfolio: { ...p.content.portfolio, items },
                                              },
                                            };
                                          })
                                        }
                                      />
                                      <div>
                                        <span className="block text-[11px] font-medium text-[#6B6B72] mb-1.5">
                                          3 vignettes de la maquette
                                        </span>
                                        <div className="grid grid-cols-3 gap-2">
                                          {[0, 1, 2].map((bIdx) => (
                                            <input
                                              key={bIdx}
                                              type="text"
                                              value={blocks[bIdx] ?? ""}
                                              onChange={(e) =>
                                                updateDraft((p) => {
                                                  const items = [...p.content.portfolio.items];
                                                  const nextBlocks = [
                                                    blocks[0] ?? "Accueil",
                                                    blocks[1] ?? "Catalogue",
                                                    blocks[2] ?? "Commande",
                                                  ];
                                                  nextBlocks[bIdx] = e.target.value;
                                                  items[idx] = {
                                                    ...items[idx],
                                                    previewBlocks: nextBlocks,
                                                  };
                                                  return {
                                                    ...p,
                                                    content: {
                                                      ...p.content,
                                                      portfolio: {
                                                        ...p.content.portfolio,
                                                        items,
                                                      },
                                                    },
                                                  };
                                                })
                                              }
                                              placeholder={`Bloc ${bIdx + 1}`}
                                              className="w-full rounded-xl bg-[#F6F5F2] border border-black/10 px-2.5 py-2 text-xs text-[#0E0E10] focus:outline-none focus:border-[#3B5BFF]"
                                            />
                                          ))}
                                        </div>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-[11px] font-medium text-[#6B6B72]">
                                          Couleur :
                                        </span>
                                        {["#E9E1D6", "#F1E4E0", "#EFE6D2", "#E6E8EE", "#E6EEEA"].map(
                                          (swatch) => (
                                            <button
                                              key={swatch}
                                              type="button"
                                              aria-label={`Choisir la couleur ${swatch}`}
                                              onClick={() =>
                                                updateDraft((p) => {
                                                  const items = [...p.content.portfolio.items];
                                                  items[idx] = { ...items[idx], tone: swatch };
                                                  return {
                                                    ...p,
                                                    content: {
                                                      ...p.content,
                                                      portfolio: {
                                                        ...p.content.portfolio,
                                                        items,
                                                      },
                                                    },
                                                  };
                                                })
                                              }
                                              className={`w-6 h-6 rounded-full border cursor-pointer ${
                                                item.tone === swatch
                                                  ? "ring-2 ring-[#3B5BFF] border-white"
                                                  : "border-black/15"
                                              }`}
                                              style={{ background: swatch }}
                                            />
                                          )
                                        )}
                                        <input
                                          type="color"
                                          aria-label="Choisir une couleur personnalisée"
                                          value={item.tone?.startsWith("#") ? item.tone : "#E9E1D6"}
                                          onChange={(e) =>
                                            updateDraft((p) => {
                                              const items = [...p.content.portfolio.items];
                                              items[idx] = { ...items[idx], tone: e.target.value };
                                              return {
                                                ...p,
                                                content: {
                                                  ...p.content,
                                                  portfolio: { ...p.content.portfolio, items },
                                                },
                                              };
                                            })
                                          }
                                          className="w-7 h-7 rounded-full border border-black/15 bg-white p-0.5 cursor-pointer"
                                        />
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Champs texte du site */}
                              <div className="lg:col-span-7 space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <FieldInput
                                    label="Nom du site / client"
                                    value={item.title}
                                    onChange={(val) =>
                                      updateDraft((p) => {
                                        const items = [...p.content.portfolio.items];
                                        items[idx] = { ...items[idx], title: val };
                                        return {
                                          ...p,
                                          content: {
                                            ...p.content,
                                            portfolio: { ...p.content.portfolio, items },
                                          },
                                        };
                                      })
                                    }
                                  />
                                  <FieldInput
                                    label="Secteur d'activité"
                                    value={item.sector}
                                    onChange={(val) =>
                                      updateDraft((p) => {
                                        const items = [...p.content.portfolio.items];
                                        items[idx] = { ...items[idx], sector: val };
                                        return {
                                          ...p,
                                          content: {
                                            ...p.content,
                                            portfolio: { ...p.content.portfolio, items },
                                          },
                                        };
                                      })
                                    }
                                  />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                  <div>
                                    <label className="block text-[11px] font-medium text-[#6B6B72] mb-1">
                                      Catégorie (axe MIKE)
                                    </label>
                                    <select
                                      value={
                                        item.nature ??
                                        (item.category === "sur-mesure"
                                          ? "projet-numerique"
                                          : "site-web")
                                      }
                                      onChange={(e) => {
                                        const nature = e.target.value as NonNullable<
                                          typeof item.nature
                                        >;
                                        updateDraft((p) => {
                                          const items = [...p.content.portfolio.items];
                                          items[idx] = { ...items[idx], nature };
                                          return {
                                            ...p,
                                            content: {
                                              ...p.content,
                                              portfolio: { ...p.content.portfolio, items },
                                            },
                                          };
                                        });
                                      }}
                                      className="w-full rounded-xl bg-white border border-black/10 px-3 py-2.5 text-sm text-[#0E0E10] focus:outline-none focus:border-[#3B5BFF]"
                                    >
                                      <option value="site-web">Site web réalisé</option>
                                      <option value="projet-numerique">Projet numérique</option>
                                      <option value="solution-innovation">
                                        Solution & innovation
                                      </option>
                                      <option value="en-developpement">
                                        Projet en développement
                                      </option>
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-medium text-[#6B6B72] mb-1">
                                      Statut
                                    </label>
                                    <select
                                      value={item.status ?? "En ligne"}
                                      onChange={(e) => {
                                        const status = e.target.value as NonNullable<
                                          typeof item.status
                                        >;
                                        updateDraft((p) => {
                                          const items = [...p.content.portfolio.items];
                                          items[idx] = { ...items[idx], status };
                                          return {
                                            ...p,
                                            content: {
                                              ...p.content,
                                              portfolio: { ...p.content.portfolio, items },
                                            },
                                          };
                                        });
                                      }}
                                      className="w-full rounded-xl bg-white border border-black/10 px-3 py-2.5 text-sm text-[#0E0E10] focus:outline-none focus:border-[#3B5BFF]"
                                    >
                                      <option value="En ligne">En ligne</option>
                                      <option value="Livré">Livré</option>
                                      <option value="Solution active">Solution active</option>
                                      <option value="En développement">En développement</option>
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-medium text-[#6B6B72] mb-1">
                                      Type de site
                                    </label>
                                    <select
                                      value={item.category}
                                      onChange={(e) => {
                                        const category = e.target.value as
                                          | "ecommerce"
                                          | "vitrine"
                                          | "sur-mesure";
                                        updateDraft((p) => {
                                          const items = [...p.content.portfolio.items];
                                          items[idx] = { ...items[idx], category };
                                          return {
                                            ...p,
                                            content: {
                                              ...p.content,
                                              portfolio: { ...p.content.portfolio, items },
                                            },
                                          };
                                        });
                                      }}
                                      className="w-full rounded-xl bg-white border border-black/10 px-3 py-2.5 text-sm text-[#0E0E10] focus:outline-none focus:border-[#3B5BFF]"
                                    >
                                      <option value="ecommerce">Boutique en ligne</option>
                                      <option value="vitrine">Site vitrine</option>
                                      <option value="sur-mesure">Sur-mesure</option>
                                    </select>
                                  </div>
                                  <FieldInput
                                    label="Délai de réalisation"
                                    value={item.delivery}
                                    onChange={(val) =>
                                      updateDraft((p) => {
                                        const items = [...p.content.portfolio.items];
                                        items[idx] = { ...items[idx], delivery: val };
                                        return {
                                          ...p,
                                          content: {
                                            ...p.content,
                                            portfolio: { ...p.content.portfolio, items },
                                          },
                                        };
                                      })
                                    }
                                  />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <FieldInput
                                    label="Point fort / résultat"
                                    value={item.result}
                                    onChange={(val) =>
                                      updateDraft((p) => {
                                        const items = [...p.content.portfolio.items];
                                        items[idx] = { ...items[idx], result: val };
                                        return {
                                          ...p,
                                          content: {
                                            ...p.content,
                                            portfolio: { ...p.content.portfolio, items },
                                          },
                                        };
                                      })
                                    }
                                  />
                                  <FieldInput
                                    label="Lien du site (https://..., optionnel)"
                                    value={item.liveUrl}
                                    onChange={(val) =>
                                      updateDraft((p) => {
                                        const items = [...p.content.portfolio.items];
                                        items[idx] = { ...items[idx], liveUrl: val };
                                        return {
                                          ...p,
                                          content: {
                                            ...p.content,
                                            portfolio: { ...p.content.portfolio, items },
                                          },
                                        };
                                      })
                                    }
                                  />
                                </div>

                                <FieldTextarea
                                  label="Description courte"
                                  value={item.description}
                                  onChange={(val) =>
                                    updateDraft((p) => {
                                      const items = [...p.content.portfolio.items];
                                      items[idx] = { ...items[idx], description: val };
                                      return {
                                        ...p,
                                        content: {
                                          ...p.content,
                                          portfolio: { ...p.content.portfolio, items },
                                        },
                                      };
                                    })
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">En-tête des Avis clients</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="Sur-titre"
                      value={draft.content.testimonials.eyebrow}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            testimonials: { ...p.content.testimonials, eyebrow: val },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Titre"
                      value={draft.content.testimonials.title}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            testimonials: { ...p.content.testimonials, title: val },
                          },
                        }))
                      }
                    />
                  </div>
                  <FieldTextarea
                    label="Sous-titre"
                    value={draft.content.testimonials.subtitle}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          testimonials: { ...p.content.testimonials, subtitle: val },
                        },
                      }))
                    }
                  />
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-[#0E0E10]">
                        Avis clients ({draft.content.testimonials.items.length})
                      </h2>
                      <p className="text-xs text-[#6B6B72] mt-0.5">
                        Ajoute uniquement des retours réels de tes clients (affichés sur l’accueil
                        et dans Nos créations).
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {draft.content.testimonials.items.length > 0 && (
                        confirmClearReviews ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                updateDraft((p) => ({
                                  ...p,
                                  content: {
                                    ...p.content,
                                    testimonials: { ...p.content.testimonials, items: [] },
                                  },
                                }));
                                setConfirmClearReviews(false);
                              }}
                              className="rounded-full bg-red-600 text-white text-xs font-semibold px-3.5 py-2 cursor-pointer"
                            >
                              Confirmer tout supprimer
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClearReviews(false)}
                              className="text-xs text-[#6B6B72] px-2 py-1 cursor-pointer"
                            >
                              Annuler
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmClearReviews(true)}
                            className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] hover:bg-red-50 text-[#6B6B72] hover:text-red-600 text-xs font-medium px-3.5 py-2 transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                            <span>Tout vider</span>
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              testimonials: {
                                ...p.content.testimonials,
                                items: [
                                  ...p.content.testimonials.items,
                                  {
                                    id: `avis_${Date.now()}`,
                                    author: "",
                                    role: "",
                                    project: "Boutique en ligne",
                                    rating: 5,
                                    quote: "",
                                  },
                                ],
                              },
                            },
                          }))
                        }
                        className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                      >
                        <Plus size={14} />
                        <span>Ajouter un avis</span>
                      </button>
                    </div>
                  </div>

                  {draft.content.testimonials.items.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-black/15 bg-[#F6F5F2] p-8 text-center space-y-2">
                      <p className="text-sm font-medium text-[#0E0E10]">
                        Aucun avis client publié pour le moment
                      </p>
                      <p className="text-xs text-[#6B6B72] max-w-md mx-auto">
                        La section Avis clients reste masquée sur le site tant que tu n’as pas ajouté
                        de vrais retours clients ici.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {draft.content.testimonials.items.map((avis, idx) => (
                        <div key={avis.id} className="rounded-2xl border border-black/8 bg-[#F6F5F2] p-4 sm:p-5 space-y-4">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs font-semibold text-[#0E0E10]">
                              Avis {idx + 1} {avis.author ? `· ${avis.author}` : ""}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((p) => ({
                                  ...p,
                                  content: {
                                    ...p.content,
                                    testimonials: {
                                      ...p.content.testimonials,
                                      items: p.content.testimonials.items.filter(
                                        (_, i) => i !== idx
                                      ),
                                    },
                                  },
                                }))
                              }
                              className="inline-flex items-center gap-1 text-xs text-[#6B6B72] hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 size={14} />
                              <span>Supprimer</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                            {/* Prévisuel de l'avis */}
                            <div className="lg:col-span-5 rounded-2xl bg-white border border-black/8 p-4 space-y-3">
                              <span className="text-[11px] font-semibold text-[#3B5BFF]">
                                Prévisuel de l’avis
                              </span>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    size={14}
                                    className={
                                      s <= avis.rating
                                        ? "fill-[#3B5BFF] text-[#3B5BFF]"
                                        : "text-black/15"
                                    }
                                  />
                                ))}
                              </div>
                              <p className="text-xs leading-relaxed text-[#0E0E10]">
                                « {avis.quote || "Ton avis client apparaîtra ici…"} »
                              </p>
                              <div className="pt-2 border-t border-black/6 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#0E0E10] truncate">
                                    {avis.author || "Nom du client"}
                                  </p>
                                  <p className="text-[11px] text-[#6B6B72] truncate">
                                    {avis.role || "Activité"}
                                  </p>
                                </div>
                                {avis.project && (
                                  <span className="shrink-0 text-[10px] font-medium text-[#3B5BFF] bg-[#3B5BFF]/8 px-2 py-0.5 rounded-full">
                                    {avis.project}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="lg:col-span-7 space-y-3">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <FieldInput
                                  label="Prénom / Nom"
                                  value={avis.author}
                                  onChange={(val) =>
                                    updateDraft((p) => {
                                      const items = [...p.content.testimonials.items];
                                      items[idx] = { ...items[idx], author: val };
                                      return {
                                        ...p,
                                        content: {
                                          ...p.content,
                                          testimonials: { ...p.content.testimonials, items },
                                        },
                                      };
                                    })
                                  }
                                />
                                <FieldInput
                                  label="Activité / Boutique"
                                  value={avis.role}
                                  onChange={(val) =>
                                    updateDraft((p) => {
                                      const items = [...p.content.testimonials.items];
                                      items[idx] = { ...items[idx], role: val };
                                      return {
                                        ...p,
                                        content: {
                                          ...p.content,
                                          testimonials: { ...p.content.testimonials, items },
                                        },
                                      };
                                    })
                                  }
                                />
                                <FieldInput
                                  label="Type de site réalisé"
                                  value={avis.project}
                                  onChange={(val) =>
                                    updateDraft((p) => {
                                      const items = [...p.content.testimonials.items];
                                      items[idx] = { ...items[idx], project: val };
                                      return {
                                        ...p,
                                        content: {
                                          ...p.content,
                                          testimonials: { ...p.content.testimonials, items },
                                        },
                                      };
                                    })
                                  }
                                />
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-medium text-[#6B6B72]">
                                  Note :
                                </span>
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    aria-label={`${star} étoiles`}
                                    onClick={() =>
                                      updateDraft((p) => {
                                        const items = [...p.content.testimonials.items];
                                        items[idx] = { ...items[idx], rating: star };
                                        return {
                                          ...p,
                                          content: {
                                            ...p.content,
                                            testimonials: { ...p.content.testimonials, items },
                                          },
                                        };
                                      })
                                    }
                                    className="p-1 cursor-pointer"
                                  >
                                    <Star
                                      size={16}
                                      className={
                                        star <= avis.rating
                                          ? "fill-[#3B5BFF] text-[#3B5BFF]"
                                          : "text-black/20"
                                      }
                                    />
                                  </button>
                                ))}
                              </div>

                              <FieldTextarea
                                label="Témoignage"
                                value={avis.quote}
                                onChange={(val) =>
                                  updateDraft((p) => {
                                    const items = [...p.content.testimonials.items];
                                    items[idx] = { ...items[idx], quote: val };
                                    return {
                                      ...p,
                                      content: {
                                        ...p.content,
                                        testimonials: { ...p.content.testimonials, items },
                                      },
                                    };
                                  })
                                }
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 6: FAQ */}
            {activeTab === "faq" && (
              <div className="space-y-6">
                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">En-tête de la FAQ</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="Sur-titre"
                      value={draft.content.faq.eyebrow}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: { ...p.content, faq: { ...p.content.faq, eyebrow: val } },
                        }))
                      }
                    />
                    <FieldInput
                      label="Titre"
                      value={draft.content.faq.title}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: { ...p.content, faq: { ...p.content.faq, title: val } },
                        }))
                      }
                    />
                  </div>
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#0E0E10]">
                      Questions & Réponses ({draft.content.faq.items.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            faq: {
                              ...p.content.faq,
                              items: [
                                ...p.content.faq.items,
                                {
                                  id: `faq_${Date.now()}`,
                                  question: "Nouvelle question ?",
                                  answer: "Réponse claire et rassurante.",
                                },
                              ],
                            },
                          },
                        }))
                      }
                      className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Ajouter une question</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draft.content.faq.items.map((item, idx) => (
                      <div key={item.id} className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#0E0E10]">
                            Question {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((p) => ({
                                ...p,
                                content: {
                                  ...p.content,
                                  faq: {
                                    ...p.content.faq,
                                    items: p.content.faq.items.filter((_, i) => i !== idx),
                                  },
                                },
                              }))
                            }
                            className="inline-flex items-center gap-1 text-xs text-[#6B6B72] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 size={14} />
                            <span>Supprimer</span>
                          </button>
                        </div>

                        <FieldInput
                          label="Question"
                          value={item.question}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const items = [...p.content.faq.items];
                              items[idx] = { ...items[idx], question: val };
                              return {
                                ...p,
                                content: { ...p.content, faq: { ...p.content.faq, items } },
                              };
                            })
                          }
                        />
                        <FieldTextarea
                          label="Réponse"
                          value={item.answer}
                          onChange={(val) =>
                            updateDraft((p) => {
                              const items = [...p.content.faq.items];
                              items[idx] = { ...items[idx], answer: val };
                              return {
                                ...p,
                                content: { ...p.content, faq: { ...p.content.faq, items } },
                              };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 7: CONTACT & FOOTER */}
            {activeTab === "contact_footer" && (
              <div className="space-y-6">
                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">
                    Formulaire de contact final
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="Sur-titre"
                      value={draft.content.finalCta.eyebrow}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            finalCta: { ...p.content.finalCta, eyebrow: val },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Titre"
                      value={draft.content.finalCta.title}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            finalCta: { ...p.content.finalCta, title: val },
                          },
                        }))
                      }
                    />
                  </div>
                  <FieldTextarea
                    label="Sous-titre"
                    value={draft.content.finalCta.subtitle}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          finalCta: { ...p.content.finalCta, subtitle: val },
                        },
                      }))
                    }
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="Bouton d'envoi"
                      value={draft.content.finalCta.submit}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            finalCta: { ...p.content.finalCta, submit: val },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Note de réassurance"
                      value={draft.content.finalCta.directNote}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            finalCta: { ...p.content.finalCta, directNote: val },
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <FieldInput
                      label="Titre après envoi"
                      value={draft.content.finalCta.successTitle}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            finalCta: { ...p.content.finalCta, successTitle: val },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Bouton nouvelle demande"
                      value={draft.content.finalCta.resetCta}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            finalCta: { ...p.content.finalCta, resetCta: val },
                          },
                        }))
                      }
                    />
                  </div>
                  <FieldTextarea
                    label="Message de confirmation"
                    value={draft.content.finalCta.successBody}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          finalCta: { ...p.content.finalCta, successBody: val },
                        },
                      }))
                    }
                  />

                  <div className="pt-3 border-t border-black/6 space-y-3">
                    <p className="text-xs font-semibold text-[#0E0E10]">
                      Libellés & placeholders des champs du formulaire
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <FieldInput
                        label="Libellé champ Nom"
                        value={draft.content.finalCta.fields.name}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                fields: { ...p.content.finalCta.fields, name: val },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Exemple champ Nom"
                        value={draft.content.finalCta.fields.namePlaceholder}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                fields: { ...p.content.finalCta.fields, namePlaceholder: val },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Libellé champ Contact"
                        value={draft.content.finalCta.fields.contact}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                fields: { ...p.content.finalCta.fields, contact: val },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Exemple champ Contact"
                        value={draft.content.finalCta.fields.contactPlaceholder}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                fields: { ...p.content.finalCta.fields, contactPlaceholder: val },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Libellé sélecteur d'offre"
                        value={draft.content.finalCta.fields.offer}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                fields: { ...p.content.finalCta.fields, offer: val },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Libellé champ Réseaux"
                        value={draft.content.finalCta.fields.instagram}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                fields: { ...p.content.finalCta.fields, instagram: val },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Exemple champ Réseaux"
                        value={draft.content.finalCta.fields.instagramPlaceholder}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                fields: {
                                  ...p.content.finalCta.fields,
                                  instagramPlaceholder: val,
                                },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Libellé champ Message"
                        value={draft.content.finalCta.fields.message}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                fields: { ...p.content.finalCta.fields, message: val },
                              },
                            },
                          }))
                        }
                      />
                    </div>
                    <FieldInput
                      label="Exemple champ Message"
                      value={draft.content.finalCta.fields.messagePlaceholder}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            finalCta: {
                              ...p.content.finalCta,
                              fields: { ...p.content.finalCta.fields, messagePlaceholder: val },
                            },
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="pt-3 border-t border-black/6 space-y-3">
                    <p className="text-xs font-semibold text-[#0E0E10]">
                      Messages d'erreur du formulaire
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <FieldInput
                        label="Erreur Nom"
                        value={draft.content.finalCta.errors.name}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                errors: { ...p.content.finalCta.errors, name: val },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Erreur Contact"
                        value={draft.content.finalCta.errors.contact}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                errors: { ...p.content.finalCta.errors, contact: val },
                              },
                            },
                          }))
                        }
                      />
                      <FieldInput
                        label="Erreur Message"
                        value={draft.content.finalCta.errors.message}
                        onChange={(val) =>
                          updateDraft((p) => ({
                            ...p,
                            content: {
                              ...p.content,
                              finalCta: {
                                ...p.content.finalCta,
                                errors: { ...p.content.finalCta.errors, message: val },
                              },
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                </section>

                <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-semibold text-[#0E0E10]">Pied de page (Footer)</h2>
                  <FieldInput
                    label="Phrase sous la marque"
                    value={draft.content.footer.tagline}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          footer: { ...p.content.footer, tagline: val },
                        },
                      }))
                    }
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FieldInput
                      label="E-mail de contact"
                      value={draft.content.footer.email}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            footer: { ...p.content.footer, email: val },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Bouton flottant WhatsApp public (sans +, ex. 33612345678 — laisser vide pour ne rien montrer aux visiteurs)"
                      value={draft.content.footer.whatsapp}
                      onChange={(val) =>
                        updateDraft((p) => ({
                          ...p,
                          content: {
                            ...p.content,
                            footer: { ...p.content.footer, whatsapp: val },
                          },
                        }))
                      }
                    />
                  </div>
                  <FieldInput
                    label="Mention copyright"
                    value={draft.content.footer.copyright}
                    onChange={(val) =>
                      updateDraft((p) => ({
                        ...p,
                        content: {
                          ...p.content,
                          footer: { ...p.content.footer, copyright: val },
                        },
                      }))
                    }
                  />
                </section>
              </div>
            )}

            {/* TAB ABOUT & LEGAL & BRANCHES */}
            {activeTab === "about_legal" && (() => {
              const aboutLegal = {
                ...DEFAULT_ABOUT_LEGAL,
                ...(draft.content.aboutLegal ?? {}),
                branches:
                  draft.content.aboutLegal?.branches &&
                  draft.content.aboutLegal.branches.length > 0
                    ? draft.content.aboutLegal.branches
                    : DEFAULT_ABOUT_LEGAL.branches,
              };
              const patchAboutLegal = (patch: Partial<typeof DEFAULT_ABOUT_LEGAL>) =>
                updateDraft((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    aboutLegal: {
                      ...DEFAULT_ABOUT_LEGAL,
                      ...(p.content.aboutLegal ?? {}),
                      ...patch,
                    },
                  },
                }));

              return (
                <div className="space-y-6">
                  {/* Bloc 1 : Identité institutionnelle & Coordonnées légales */}
                  <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold text-[#0E0E10]">
                          Entreprise, Contact & Mentions légales
                        </h2>
                        <p className="text-xs text-[#6B6B72] mt-0.5">
                          Complète ici les informations légales officielles (RCCM, siège, téléphone,
                          hébergeur). Les champs vides restent clairement signalés comme « à
                          compléter » sans inventer de fausses données.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href="/contact"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#F6F5F2] border border-black/10 px-3 py-1 text-xs font-medium text-[#0E0E10]"
                        >
                          <span>/contact</span>
                          <ExternalLink size={12} />
                        </a>
                        <a
                          href="/mentions-legales"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#F6F5F2] border border-black/10 px-3 py-1 text-xs font-medium text-[#0E0E10]"
                        >
                          <span>Mentions</span>
                          <ExternalLink size={12} />
                        </a>
                        <a
                          href="/confidentialite"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#F6F5F2] border border-black/10 px-3 py-1 text-xs font-medium text-[#0E0E10]"
                        >
                          <span>Confidentialité</span>
                          <ExternalLink size={12} />
                        </a>
                        <a
                          href="/cgu"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#F6F5F2] border border-black/10 px-3 py-1 text-xs font-medium text-[#0E0E10]"
                        >
                          <span>CGU</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FieldInput
                        label="Nom de l'entreprise principale"
                        value={aboutLegal.companyName}
                        onChange={(val) => patchAboutLegal({ companyName: val })}
                      />
                      <FieldInput
                        label="Fondateur"
                        value={aboutLegal.ownerName}
                        onChange={(val) => patchAboutLegal({ ownerName: val })}
                      />
                      <FieldInput
                        label="Fonction du fondateur"
                        value={aboutLegal.ownerRole}
                        onChange={(val) => patchAboutLegal({ ownerRole: val })}
                      />
                      <FieldInput
                        label="Forme juridique (ex. Entreprise individuelle / SARL)"
                        value={aboutLegal.legalStatus}
                        onChange={(val) => patchAboutLegal({ legalStatus: val })}
                      />
                      <FieldInput
                        label="Numéro RCCM / Compte Contribuable (à compléter)"
                        value={aboutLegal.registration}
                        onChange={(val) => patchAboutLegal({ registration: val })}
                      />
                      <FieldInput
                        label="Téléphone officiel (à compléter)"
                        value={aboutLegal.phone}
                        onChange={(val) => patchAboutLegal({ phone: val })}
                      />
                      <FieldInput
                        label="Adresse du siège social (à compléter)"
                        value={aboutLegal.address}
                        onChange={(val) => patchAboutLegal({ address: val })}
                      />
                      <FieldInput
                        label="Durée de conservation des données"
                        value={aboutLegal.retentionPeriod}
                        onChange={(val) => patchAboutLegal({ retentionPeriod: val })}
                      />
                    </div>

                    <FieldInput
                      label="Hébergeur du site web (nom, raison sociale et adresse — à compléter)"
                      value={aboutLegal.hostDetails}
                      onChange={(val) => patchAboutLegal({ hostDetails: val })}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FieldTextarea
                        label="CGV — Modalités de paiement"
                        value={aboutLegal.cgvPaymentTerms}
                        onChange={(val) => patchAboutLegal({ cgvPaymentTerms: val })}
                      />
                      <FieldTextarea
                        label="CGV — Responsabilité et litiges"
                        value={aboutLegal.cgvLiability}
                        onChange={(val) => patchAboutLegal({ cgvLiability: val })}
                      />
                    </div>
                  </section>

                  {/* Bloc 2 : Nos branches (architecture évolutive) */}
                  <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold text-[#0E0E10]">
                          Nos branches (/nos-branches)
                        </h2>
                        <p className="text-xs text-[#6B6B72] mt-0.5">
                          Gère les branches opérationnelles de {aboutLegal.companyName} et ajoutes-en
                          de nouvelles lorsque de nouvelles activités sont officiellement lancées.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href="/nos-branches"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#F6F5F2] border border-black/10 px-3 py-1.5 text-xs font-medium text-[#0E0E10]"
                        >
                          <span>Voir /nos-branches</span>
                          <ExternalLink size={12} />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            patchAboutLegal({
                              branches: [
                                ...aboutLegal.branches,
                                {
                                  id: `branche_${Date.now()}`,
                                  name: "Nouvelle branche MIKE",
                                  domain: "Domaine d'activité",
                                  status: "Branche active",
                                  description: "Description de la branche et de sa mission.",
                                  services: ["Service principal"],
                                  ctaLabel: "Contacter MIKE",
                                  ctaHref: "/contact",
                                },
                              ],
                            })
                          }
                          className="btn-touch inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                        >
                          <Plus size={14} />
                          <span>Ajouter une branche</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {aboutLegal.branches.map((branch, bIdx) => (
                        <div key={branch.id} className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs font-semibold text-[#0E0E10]">
                              Branche {bIdx + 1} · {branch.name || "Sans nom"}
                            </span>
                            {aboutLegal.branches.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  patchAboutLegal({
                                    branches: aboutLegal.branches.filter((_, i) => i !== bIdx),
                                  })
                                }
                                className="inline-flex items-center gap-1 text-xs text-[#6B6B72] hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 size={14} />
                                <span>Supprimer</span>
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <FieldInput
                              label="Nom de la branche"
                              value={branch.name}
                              onChange={(val) => {
                                const next = [...aboutLegal.branches];
                                next[bIdx] = { ...next[bIdx], name: val };
                                patchAboutLegal({ branches: next });
                              }}
                            />
                            <FieldInput
                              label="Domaine d'activité"
                              value={branch.domain}
                              onChange={(val) => {
                                const next = [...aboutLegal.branches];
                                next[bIdx] = { ...next[bIdx], domain: val };
                                patchAboutLegal({ branches: next });
                              }}
                            />
                            <FieldInput
                              label="Statut"
                              value={branch.status}
                              onChange={(val) => {
                                const next = [...aboutLegal.branches];
                                next[bIdx] = { ...next[bIdx], status: val };
                                patchAboutLegal({ branches: next });
                              }}
                            />
                          </div>

                          <FieldTextarea
                            label="Description de la branche"
                            value={branch.description}
                            onChange={(val) => {
                              const next = [...aboutLegal.branches];
                              next[bIdx] = { ...next[bIdx], description: val };
                              patchAboutLegal({ branches: next });
                            }}
                          />

                          <StringListEditor
                            label="Domaines d'intervention"
                            items={branch.services}
                            onChange={(services) => {
                              const next = [...aboutLegal.branches];
                              next[bIdx] = { ...next[bIdx], services };
                              patchAboutLegal({ branches: next });
                            }}
                            addLabel="Ajouter un domaine"
                          />
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Bloc 3 : Page À propos de MIKE (/a-propos) */}
                  <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold text-[#0E0E10]">
                          Page À propos de MIKE (/a-propos)
                        </h2>
                        <p className="text-xs text-[#6B6B72] mt-0.5">
                          Tous les chapitres institutionnels de MIKE et le mot du fondateur Koné
                          Massapi Béni Israël Élisé.
                        </p>
                      </div>
                      <a
                        href="/a-propos"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] border border-black/10 px-3.5 py-1.5 text-xs font-medium text-[#0E0E10] hover:border-black/25 transition-colors"
                      >
                        <span>Voir /a-propos</span>
                        <ExternalLink size={13} />
                      </a>
                    </div>

                    <FieldInput
                      label="Titre principal (/a-propos)"
                      value={aboutLegal.aboutTitle}
                      onChange={(val) => patchAboutLegal({ aboutTitle: val })}
                    />

                    <div className="grid grid-cols-1 gap-4 pt-1">
                      <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <FieldInput
                          label="Titre — Histoire et vision"
                          value={aboutLegal.historyHeading}
                          onChange={(val) => patchAboutLegal({ historyHeading: val })}
                        />
                        <FieldTextarea
                          label="Texte — Histoire et vision"
                          value={aboutLegal.historyBody}
                          onChange={(val) => patchAboutLegal({ historyBody: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <FieldInput
                          label="Titre — Identité et philosophie"
                          value={aboutLegal.philosophyHeading}
                          onChange={(val) => patchAboutLegal({ philosophyHeading: val })}
                        />
                        <FieldTextarea
                          label="Texte — Identité et philosophie"
                          value={aboutLegal.philosophyBody}
                          onChange={(val) => patchAboutLegal({ philosophyBody: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <FieldInput
                          label="Titre — Notre mission"
                          value={aboutLegal.methodHeading}
                          onChange={(val) => patchAboutLegal({ methodHeading: val })}
                        />
                        <FieldTextarea
                          label="Texte — Notre mission"
                          value={aboutLegal.methodBody}
                          onChange={(val) => patchAboutLegal({ methodBody: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <FieldInput
                          label="Titre — Nos ambitions"
                          value={aboutLegal.ambitionsHeading}
                          onChange={(val) => patchAboutLegal({ ambitionsHeading: val })}
                        />
                        <FieldTextarea
                          label="Texte — Nos ambitions"
                          value={aboutLegal.ambitionsBody}
                          onChange={(val) => patchAboutLegal({ ambitionsBody: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <FieldInput
                          label="Titre — Organisation en branches"
                          value={aboutLegal.branchesOverviewHeading}
                          onChange={(val) => patchAboutLegal({ branchesOverviewHeading: val })}
                        />
                        <FieldTextarea
                          label="Texte — Organisation en branches"
                          value={aboutLegal.branchesOverviewBody}
                          onChange={(val) => patchAboutLegal({ branchesOverviewBody: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <FieldInput
                          label="Titre — Innovation et entrepreneuriat"
                          value={aboutLegal.innovationHeading}
                          onChange={(val) => patchAboutLegal({ innovationHeading: val })}
                        />
                        <FieldTextarea
                          label="Texte — Innovation et entrepreneuriat"
                          value={aboutLegal.innovationBody}
                          onChange={(val) => patchAboutLegal({ innovationBody: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2] p-4 space-y-3">
                        <FieldInput
                          label="Titre — Mot du fondateur (Koné Massapi Béni Israël Élisé)"
                          value={aboutLegal.founderWordHeading}
                          onChange={(val) => patchAboutLegal({ founderWordHeading: val })}
                        />
                        <FieldTextarea
                          label="Texte — Mot du fondateur"
                          value={aboutLegal.founderWordBody}
                          onChange={(val) => patchAboutLegal({ founderWordBody: val })}
                        />
                      </div>
                    </div>
                  </section>
                </div>
              );
            })()}

            {/* TAB PAYMENT: GOOGLE PAY, PAYPAL & MOBILE MONEY CI */}
            {activeTab === "payment" && (() => {
              const payment = draft.content.payment ?? DEFAULT_PAYMENT_SETTINGS;
              const patchPayment = (
                patch: Partial<typeof DEFAULT_PAYMENT_SETTINGS>,
              ) =>
                updateDraft((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    payment: {
                      ...(p.content.payment ?? DEFAULT_PAYMENT_SETTINGS),
                      ...patch,
                    },
                  },
                }));

              return (
                <div className="space-y-6">
                  <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-semibold">
                          Page dédiée au paiement (/paiement)
                        </h2>
                        <p className="text-xs text-[#6B6B72] mt-0.5">
                          Configure ici tes coordonnées d’encaissement. Laisse un champ vide si tu ne souhaites pas activer un opérateur pour le moment.
                        </p>
                      </div>
                      <a
                        href="/paiement"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F2] border border-black/10 px-3.5 py-1.5 text-xs font-medium text-[#0E0E10] hover:border-black/25 transition-colors"
                      >
                        <span>Voir /paiement</span>
                        <ExternalLink size={13} />
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FieldInput
                        label="Sur-titre (eyebrow)"
                        value={payment.eyebrow}
                        onChange={(val) => patchPayment({ eyebrow: val })}
                      />
                      <FieldInput
                        label="Nom du bénéficiaire affiché (Mobile Money CI)"
                        value={payment.accountHolderName}
                        onChange={(val) => patchPayment({ accountHolderName: val })}
                      />
                    </div>

                    <FieldInput
                      label="Titre principal"
                      value={payment.title}
                      onChange={(val) => patchPayment({ title: val })}
                    />

                    <FieldTextarea
                      label="Sous-titre d’introduction"
                      value={payment.subtitle}
                      onChange={(val) => patchPayment({ subtitle: val })}
                    />
                  </section>

                  <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-5">
                    <div>
                      <h3 className="text-sm font-semibold">
                        Mobile Money Côte d’Ivoire (FCFA / XOF)
                      </h3>
                      <p className="text-xs text-[#6B6B72] mt-0.5">
                        Les montants en euros sont convertis automatiquement au taux officiel (1 € = 655,957 FCFA) sur la page de paiement.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-xl bg-[#F6F5F2]/70 border border-black/6 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <OrangeMoneyLogo className="h-6 w-auto" />
                          <span className="text-[11px] font-medium text-[#6B6B72]">
                            Orange Money CI
                          </span>
                        </div>
                        <FieldInput
                          label="Numéro Orange Money (ex. +225 07 00 00 00 00)"
                          value={payment.orangeMoneyNumber}
                          onChange={(val) => patchPayment({ orangeMoneyNumber: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2]/70 border border-black/6 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <MtnMomoLogo className="h-6 w-auto" />
                          <span className="text-[11px] font-medium text-[#6B6B72]">
                            MTN MoMo CI
                          </span>
                        </div>
                        <FieldInput
                          label="Numéro MTN MoMo (ex. +225 05 00 00 00 00)"
                          value={payment.mtnMoneyNumber}
                          onChange={(val) => patchPayment({ mtnMoneyNumber: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2]/70 border border-black/6 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <MoovMoneyLogo className="h-6 w-auto" />
                          <span className="text-[11px] font-medium text-[#6B6B72]">
                            Moov Money CI
                          </span>
                        </div>
                        <FieldInput
                          label="Numéro Moov Money (ex. +225 01 00 00 00 00)"
                          value={payment.moovMoneyNumber}
                          onChange={(val) => patchPayment({ moovMoneyNumber: val })}
                        />
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2]/70 border border-black/6 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <WaveLogo className="h-6 w-auto" />
                          <span className="text-[11px] font-medium text-[#6B6B72]">
                            Wave Côte d’Ivoire
                          </span>
                        </div>
                        <FieldInput
                          label="Numéro Wave CI (ex. +225 07 00 00 00 00)"
                          value={payment.waveNumber}
                          onChange={(val) => patchPayment({ waveNumber: val })}
                        />
                      </div>
                    </div>
                  </section>

                  <section className="bg-white border border-black/8 rounded-2xl p-5 sm:p-6 space-y-5">
                    <h3 className="text-sm font-semibold">
                      PayPal & Google Pay (EUR)
                    </h3>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="rounded-xl bg-[#F6F5F2]/70 border border-black/6 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <PayPalLogo className="h-6 w-auto" />
                          <span className="text-[11px] font-medium text-[#6B6B72]">
                            PayPal Express / PayPal.me
                          </span>
                        </div>
                        <FieldInput
                          label="Identifiant PayPal.me (ex. mikedigital) ou E-mail PayPal"
                          value={payment.paypalHandleOrEmail}
                          onChange={(val) => patchPayment({ paypalHandleOrEmail: val })}
                        />
                        <p className="text-[11px] text-[#6B6B72] leading-relaxed">
                          Un lien pré-rempli avec le montant exact de la formule (5 €, 8 €, 50 €, 200 €, 400 €) est généré automatiquement.
                        </p>
                      </div>

                      <div className="rounded-xl bg-[#F6F5F2]/70 border border-black/6 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <GooglePayLogo className="h-6 w-auto" />
                          <span className="text-[11px] font-medium text-[#6B6B72]">
                            Google Pay Checkout
                          </span>
                        </div>
                        <FieldInput
                          label="Lien de paiement HTTPS compatible Google Pay (Stripe / SumUp / Paystack)"
                          value={payment.googlePayUrl}
                          onChange={(val) => patchPayment({ googlePayUrl: val })}
                        />
                        <FieldInput
                          label="ID Marchand Google Pay (optionnel)"
                          value={payment.googlePayMerchantId}
                          onChange={(val) => patchPayment({ googlePayMerchantId: val })}
                        />
                      </div>
                    </div>
                  </section>
                </div>
              );
            })()}

            {/* TAB 8: LEADS INBOX */}
            {activeTab === "leads" && (
              <div className="space-y-5">
                <section className="bg-white border border-black/8 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: "all", label: `Toutes (${leads.length})` },
                        {
                          id: "new",
                          label: `Nouvelles (${leads.filter((l) => l.status === "new").length})`,
                        },
                        {
                          id: "contacted",
                          label: `Contactées (${
                            leads.filter((l) => l.status === "contacted").length
                          })`,
                        },
                        {
                          id: "archived",
                          label: `Archivées (${
                            leads.filter((l) => l.status === "archived").length
                          })`,
                        },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setLeadFilter(f.id)}
                        className={`tabular-nums rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          leadFilter === f.id
                            ? "bg-[#0E0E10] text-white"
                            : "bg-[#F6F5F2] text-[#6B6B72] hover:text-[#0E0E10]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B6B72]"
                    />
                    <input
                      type="search"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="Rechercher un prospect..."
                      className="w-full rounded-full bg-[#F6F5F2] border border-black/10 pl-9 pr-4 py-2 text-xs text-[#0E0E10] placeholder:text-[#6B6B72] focus:outline-none focus:border-[#3B5BFF]"
                    />
                  </div>
                </section>

                {leadsLoading ? (
                  <div className="bg-white border border-black/8 rounded-2xl p-10 text-center text-sm text-[#6B6B72]">
                    Chargement des demandes...
                  </div>
                ) : leadsError ? (
                  <div className="bg-white border border-red-200 rounded-2xl p-6 text-sm text-red-700 flex items-center gap-2.5">
                    <AlertCircle size={18} />
                    <span>{leadsError}</span>
                  </div>
                ) : filteredLeads.length === 0 ? (
                  <div className="bg-white border border-black/8 rounded-2xl p-10 text-center space-y-2">
                    <FileText size={24} className="mx-auto text-[#6B6B72]" />
                    <p className="text-sm font-medium text-[#0E0E10]">Aucune demande trouvée</p>
                    <p className="text-xs text-[#6B6B72]">
                      Les messages envoyés depuis le formulaire du site apparaîtront ici en temps
                      réel.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {filteredLeads.map((lead) => {
                      const createdText = lead.createdAt?.toDate
                        ? lead.createdAt.toDate().toLocaleString("fr-FR", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "À l'instant";

                      const replyHref = isPhone(lead.contact)
                        ? whatsappUrl(
                            lead.contact,
                            `Bonjour ${lead.name.split(" ")[0]}, merci pour ta demande${lead.ref ? ` (${lead.ref})` : ""} chez Mike Digital !`
                          )
                        : isEmail(lead.contact)
                          ? mailtoUrl(
                              lead.contact,
                              `Ta demande Mike Digital${lead.ref ? ` · ${lead.ref}` : ""}`,
                              `Bonjour ${lead.name.split(" ")[0]},\n\nMerci pour ta demande.`
                            )
                          : "";

                      return (
                        <article
                          key={lead.id}
                          className="bg-white border border-black/8 rounded-2xl p-5 flex flex-col gap-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-semibold text-[#0E0E10]">
                                  {lead.name}
                                </h3>
                                {lead.ref && (
                                  <span className="tabular-nums text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F6F5F2] border border-black/8 text-[#0E0E10]">
                                    {lead.ref}
                                  </span>
                                )}
                                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#3B5BFF]/10 text-[#3B5BFF]">
                                  {lead.offer}
                                </span>
                                {lead.channel !== "admin" && (
                                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#0E0E10] text-white">
                                    {lead.channel === "whatsapp" ? "WhatsApp" : "E-mail"}
                                  </span>
                                )}
                                <span
                                  className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                                    lead.status === "new"
                                      ? "bg-amber-100 text-amber-800"
                                      : lead.status === "contacted"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-black/8 text-[#6B6B72]"
                                  }`}
                                >
                                  {lead.status === "new"
                                    ? "Nouvelle"
                                    : lead.status === "contacted"
                                      ? "Contactée"
                                      : "Archivée"}
                                </span>
                              </div>
                              <p className="text-xs text-[#6B6B72] mt-1">
                                <span className="font-medium text-[#0E0E10]">{lead.contact}</span>
                                {lead.instagram ? ` · ${lead.instagram}` : ""}
                              </p>
                            </div>

                            <span className="tabular-nums text-xs text-[#6B6B72]">
                              {createdText}
                            </span>
                          </div>

                          {(lead.siteType ||
                            lead.category ||
                            lead.budget ||
                            lead.deadline ||
                            lead.productCount ||
                            lead.assets.length > 0) && (
                            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 rounded-xl bg-[#F6F5F2]/70 border border-black/6 p-3 text-xs">
                              {lead.siteType && (
                                <div>
                                  <dt className="text-[#6B6B72]">Type de site</dt>
                                  <dd className="font-medium text-[#0E0E10]">{lead.siteType}</dd>
                                </div>
                              )}
                              {lead.category && (
                                <div>
                                  <dt className="text-[#6B6B72]">Activité</dt>
                                  <dd className="font-medium text-[#0E0E10]">{lead.category}</dd>
                                </div>
                              )}
                              {lead.budget && (
                                <div>
                                  <dt className="text-[#6B6B72]">Budget</dt>
                                  <dd className="font-medium text-[#0E0E10]">{lead.budget}</dd>
                                </div>
                              )}
                              {lead.deadline && (
                                <div>
                                  <dt className="text-[#6B6B72]">Délai</dt>
                                  <dd className="font-medium text-[#0E0E10]">{lead.deadline}</dd>
                                </div>
                              )}
                              {lead.productCount && (
                                <div>
                                  <dt className="text-[#6B6B72]">Produits</dt>
                                  <dd className="font-medium text-[#0E0E10]">
                                    {lead.productCount}
                                  </dd>
                                </div>
                              )}
                              {lead.assets.length > 0 && (
                                <div className="col-span-2 sm:col-span-3">
                                  <dt className="text-[#6B6B72]">Éléments déjà prêts</dt>
                                  <dd className="font-medium text-[#0E0E10]">
                                    {lead.assets.join(", ")}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          )}

                          <p className="text-sm text-[#0E0E10] bg-[#F6F5F2] rounded-xl p-3.5 leading-relaxed">
                            {lead.message}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                              {replyHref && (
                                <a
                                  href={replyHref}
                                  target={isPhone(lead.contact) ? "_blank" : undefined}
                                  rel={isPhone(lead.contact) ? "noopener noreferrer" : undefined}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3B5BFF] hover:bg-[#2c4ae6] text-white px-3.5 py-1.5 text-xs font-semibold transition-colors"
                                >
                                  {isPhone(lead.contact) ? (
                                    <MessageCircle size={13} aria-hidden="true" />
                                  ) : (
                                    <Mail size={13} aria-hidden="true" />
                                  )}
                                  <span>Répondre</span>
                                </a>
                              )}
                              {(
                                [
                                  { value: "new", label: "Nouvelle" },
                                  { value: "contacted", label: "Contactée" },
                                  { value: "archived", label: "Archivée" },
                                ] as const
                              ).map((st) => (
                                <button
                                  key={st.value}
                                  type="button"
                                  onClick={() => updateLeadStatus(lead.id, st.value)}
                                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                    lead.status === st.value
                                      ? "bg-[#0E0E10] text-white"
                                      : "bg-[#F6F5F2] text-[#6B6B72] hover:text-[#0E0E10]"
                                  }`}
                                >
                                  {lead.status === st.value && <Check size={12} />}
                                  <span>{st.label}</span>
                                </button>
                              ))}
                            </div>

                            {confirmDeleteLeadId === lead.id ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await deleteLead(lead.id);
                                    setConfirmDeleteLeadId(null);
                                  }}
                                  className="rounded-full bg-red-600 text-white text-xs font-semibold px-3.5 py-1.5 cursor-pointer"
                                >
                                  Confirmer la suppression
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteLeadId(null)}
                                  className="text-xs text-[#6B6B72] hover:text-[#0E0E10] px-2 py-1 cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteLeadId(lead.id)}
                                className="inline-flex items-center gap-1 text-xs text-[#6B6B72] hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 size={14} />
                                <span>Supprimer</span>
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-[#6B6B72] mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-[#F6F5F2] border border-black/10 px-3.5 py-2.5 text-sm text-[#0E0E10] focus:outline-none focus:border-[#3B5BFF]"
      />
    </div>
  );
}

function FieldTextarea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-[#6B6B72] mb-1">{label}</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl bg-[#F6F5F2] border border-black/10 px-3.5 py-2.5 text-sm text-[#0E0E10] focus:outline-none focus:border-[#3B5BFF] resize-y"
      />
    </div>
  );
}

function StringListEditor({
  label,
  items,
  onChange,
  addLabel,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  addLabel: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-[#6B6B72]">{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#3B5BFF] cursor-pointer"
        >
          <Plus size={13} />
          <span>{addLabel}</span>
        </button>
      </div>

      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <input
            type="text"
            value={item}
            onChange={(e) => {
              const next = [...items];
              next[idx] = e.target.value;
              onChange(next);
            }}
            className="flex-1 rounded-xl bg-white border border-black/10 px-3 py-2 text-sm text-[#0E0E10] focus:outline-none focus:border-[#3B5BFF]"
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            aria-label="Supprimer cet élément"
            className="p-2 text-[#6B6B72] hover:text-red-600 cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

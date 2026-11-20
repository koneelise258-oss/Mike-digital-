import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import { mergeSiteConfig, type SiteConfigData } from "../data/siteContent";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const PRIMARY_ADMIN_EMAIL = "koneelise258@gmail.com";

function sanitizeControlChars(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, "").trim();
}

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

export function subscribeSiteConfig(
  onUpdate: (config: SiteConfigData) => void,
  onError?: (err: Error) => void
): () => void {
  const path = "site_config/main";
  const ref = doc(db, "site_config", "main");
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onUpdate(mergeSiteConfig(snap.data() as Partial<SiteConfigData>));
      } else {
        onUpdate(mergeSiteConfig(null));
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

export async function saveSiteConfig(config: SiteConfigData, uid: string): Promise<void> {
  const path = "site_config/main";
  const ref = doc(db, "site_config", "main");

  const rawLogo = config.logoDataUrl.trim().slice(0, 700000);
  const safeLogo =
    !rawLogo || /^data:image\/(png|jpeg|jpg|webp|svg\+xml);/i.test(rawLogo) ? rawLogo : "";

  const sanitized: SiteConfigData = {
    brand: sanitizeControlChars(config.brand).slice(0, 80) || "Mike Digital",
    logoDataUrl: safeLogo,
    logoMode: config.logoMode === "logo_only" ? "logo_only" : "logo_with_text",
    logoHeight: Math.min(56, Math.max(20, Math.round(config.logoHeight || 32))),
    content: config.content,
  };

  const serializedSize = new TextEncoder().encode(JSON.stringify(sanitized)).length;
  if (serializedSize > 900000) {
    throw new Error(
      "Le contenu dépasse la taille maximale autorisée (environ 900 Ko). Allège certaines captures d'écran."
    );
  }

  try {
    await setDoc(ref, {
      ...sanitized,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export type LeadChannel = "admin" | "whatsapp" | "email";

export interface LeadRecord {
  id: string;
  ref: string;
  name: string;
  contact: string;
  offer: string;
  instagram: string;
  message: string;
  siteType: string;
  category: string;
  productCount: string;
  assets: string[];
  budget: string;
  deadline: string;
  channel: LeadChannel;
  status: "new" | "contacted" | "archived";
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LeadInput {
  ref: string;
  name: string;
  contact: string;
  offer: string;
  instagram: string;
  message: string;
  siteType: string;
  category: string;
  productCount: string;
  assets: string[];
  budget: string;
  deadline: string;
  channel: LeadChannel;
}

export async function submitLead(input: LeadInput): Promise<void> {
  const leadId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `leads/${leadId}`;
  const ref = doc(db, "leads", leadId);

  const safeAssets = input.assets
    .map((a) => sanitizeControlChars(String(a)).slice(0, 40))
    .filter(Boolean)
    .slice(0, 8);

  try {
    await setDoc(ref, {
      ref: sanitizeControlChars(input.ref).slice(0, 20),
      name: sanitizeControlChars(input.name).slice(0, 120),
      contact: sanitizeControlChars(input.contact).slice(0, 160),
      offer: sanitizeControlChars(input.offer).slice(0, 200),
      instagram: sanitizeControlChars(input.instagram).slice(0, 100),
      message: sanitizeControlChars(input.message).slice(0, 2000),
      siteType: sanitizeControlChars(input.siteType).slice(0, 200),
      category: sanitizeControlChars(input.category).slice(0, 100),
      productCount: sanitizeControlChars(input.productCount).slice(0, 60),
      assets: safeAssets,
      budget: sanitizeControlChars(input.budget).slice(0, 60),
      deadline: sanitizeControlChars(input.deadline).slice(0, 60),
      channel: input.channel,
      status: "new",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeLeads(
  onUpdate: (leads: LeadRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = "leads";
  const q = query(collection(db, "leads"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: LeadRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ref: String(data.ref ?? ""),
          name: String(data.name ?? ""),
          contact: String(data.contact ?? ""),
          offer: String(data.offer ?? ""),
          instagram: String(data.instagram ?? ""),
          message: String(data.message ?? ""),
          siteType: String(data.siteType ?? ""),
          category: String(data.category ?? ""),
          productCount: String(data.productCount ?? ""),
          assets: Array.isArray(data.assets) ? data.assets.map(String) : [],
          budget: String(data.budget ?? ""),
          deadline: String(data.deadline ?? ""),
          channel:
            data.channel === "whatsapp" || data.channel === "email" ? data.channel : "admin",
          status:
            data.status === "contacted" || data.status === "archived" ? data.status : "new",
          createdAt: data.createdAt ?? null,
          updatedAt: data.updatedAt ?? null,
        };
      });
      onUpdate(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        if (onError && e instanceof Error) onError(e);
      }
    }
  );
}

export async function updateLeadStatus(
  leadId: string,
  status: "new" | "contacted" | "archived"
): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await updateDoc(doc(db, "leads", leadId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLead(leadId: string): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await deleteDoc(doc(db, "leads", leadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

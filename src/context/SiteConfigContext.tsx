import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_SITE_CONFIG, mergeSiteConfig, type SiteConfigData } from "../data/siteContent";
import { subscribeSiteConfig } from "../lib/firebase";

const SiteConfigContext = createContext<SiteConfigData>(DEFAULT_SITE_CONFIG);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfigData>(() => mergeSiteConfig(null));

  useEffect(() => {
    const unsubscribe = subscribeSiteConfig(setConfig, (err) => {
      console.error(err);
    });
    return unsubscribe;
  }, []);

  return <SiteConfigContext.Provider value={config}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig(): SiteConfigData {
  return useContext(SiteConfigContext);
}

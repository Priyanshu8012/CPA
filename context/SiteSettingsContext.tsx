"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface SiteSettings {
  company_name: string;
  phone: string;
  email: string;
  gstin: string;
  address: string;
  about_headline: string;
  about_description: string;
  app_version: string;
  app_title: string;
  app_subtitle: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  company_name: "Chitranshu Pharmaceuticals Agency",
  phone: "+918299770727",
  email: "info@chitranshupharma.com",
  gstin: "09ABWPY2330C3ZA",
  address: "Nathupur Bhullanpur P.A.C Varanasi",
  about_headline: "Trusted pharmaceutical distribution for Varanasi & Purvanchal",
  about_description:
    "Chitranshu Pharmaceuticals Agency is a licensed wholesale house serving chemists, medical stores, hospitals, and clinics. We partner with leading manufacturers and run a disciplined supply chain so authentic tablets, capsules, liquids, injectables, and topical formulations reach your counter on time — with full GST documentation.",
  app_version: "v1.0.0",
  app_title: "Download CPA App for Wholesale Ordering",
  app_subtitle:
    "Fast bulk medicine ordering with live Strip & Box wholesale pricing directly for registered pharmacy counters in Varanasi & Purvanchal.",
};

const SiteSettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { settings?: Partial<SiteSettings> } | null) => {
        if (!active || !data?.settings) return;
        setSettings((prev) => ({ ...prev, ...data.settings }));
      })
      .catch(() => {
        // Keep default settings if DB is offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): SiteSettings {
  return useContext(SiteSettingsContext);
}

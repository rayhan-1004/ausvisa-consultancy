"use client";

import * as React from "react";
import { siteSettings as defaultSiteSettings } from "@/config/site-settings";
import type { LiveSiteSettings } from "@/lib/site-settings-server";

const fallbackSettings: LiveSiteSettings = {
  ...defaultSiteSettings,
  facebookUrl: null,
  linkedinUrl: null,
  youtubeUrl: null,
  instagramUrl: null,
  bkashNumber: "01700-000001 (DEMO Merchant)",
  nagadNumber: "01700-000002 (DEMO Merchant)",
  bankDetails:
    "DEMO Bank PLC | A/C Name: AusVisa Consultancy | A/C No: 0000-0000-0000 | Branch: Gulshan, Dhaka",
};

const SiteSettingsContext = React.createContext<LiveSiteSettings>(fallbackSettings);

export function SiteSettingsProvider({
  settings,
  children,
}: {
  settings: LiveSiteSettings;
  children: React.ReactNode;
}) {
  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): LiveSiteSettings {
  return React.useContext(SiteSettingsContext);
}

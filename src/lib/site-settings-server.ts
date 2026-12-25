import { prisma } from "@/lib/prisma";
import {
  siteSettings as defaultSiteSettings,
  type SiteSettingsConfig,
} from "@/config/site-settings";

export interface LiveSiteSettings extends SiteSettingsConfig {
  facebookUrl: string | null;
  linkedinUrl: string | null;
  youtubeUrl: string | null;
  instagramUrl: string | null;
  bkashNumber: string;
  nagadNumber: string;
  bankDetails: string;
}

const DEFAULT_BKASH = "01700-000001 (DEMO Merchant)";
const DEFAULT_NAGAD = "01700-000002 (DEMO Merchant)";
const DEFAULT_BANK =
  "DEMO Bank PLC | A/C Name: AusVisa Consultancy | A/C No: 0000-0000-0000 | Branch: Gulshan, Dhaka";

/**
 * Loads live agency settings from PostgreSQL `SiteSetting`, falling back
 * gracefully to `src/config/site-settings.ts` if DB is unavailable.
 */
export async function getLiveSiteSettings(): Promise<LiveSiteSettings> {
  try {
    const db = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });
    if (db) {
      const cleanWhatsapp = db.whatsappNumber.replace(/\D/g, "") || defaultSiteSettings.whatsappNumber;
      return {
        ...defaultSiteSettings,
        agencyName: db.agencyName || defaultSiteSettings.agencyName,
        tagline: db.tagline || defaultSiteSettings.tagline,
        phone: db.phone || defaultSiteSettings.phone,
        phoneHref: `tel:${(db.phone || defaultSiteSettings.phone).replace(/[^+\d]/g, "")}`,
        whatsappNumber: cleanWhatsapp,
        whatsappDisplay: db.phone || defaultSiteSettings.phone,
        email: db.email || defaultSiteSettings.email,
        address: db.address || defaultSiteSettings.address,
        officeHours: db.officeHours || defaultSiteSettings.officeHours,
        disclaimerEn: db.disclaimerEn || defaultSiteSettings.disclaimerEn,
        disclaimerBn: db.disclaimerBn || defaultSiteSettings.disclaimerBn,
        facebookUrl: db.facebookUrl ?? null,
        linkedinUrl: db.linkedinUrl ?? null,
        youtubeUrl: db.youtubeUrl ?? null,
        instagramUrl: db.instagramUrl ?? null,
        bkashNumber: db.bkashNumber || DEFAULT_BKASH,
        nagadNumber: db.nagadNumber || DEFAULT_NAGAD,
        bankDetails: db.bankDetails || DEFAULT_BANK,
      };
    }
  } catch {
    // Fallback to static config
  }

  return {
    ...defaultSiteSettings,
    facebookUrl: null,
    linkedinUrl: null,
    youtubeUrl: null,
    instagramUrl: null,
    bkashNumber: DEFAULT_BKASH,
    nagadNumber: DEFAULT_NAGAD,
    bankDetails: DEFAULT_BANK,
  };
}

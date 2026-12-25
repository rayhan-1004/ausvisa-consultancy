import type { Metadata } from "next";
import {
  Noto_Sans_Bengali,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { siteSettings } from "@/config/site-settings";
import { getLiveSiteSettings } from "@/lib/site-settings-server";
import { getCurrentSession, getDashboardPathForRole } from "@/lib/auth";
import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { SiteSettingsProvider } from "@/components/settings/SiteSettingsProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { MarketingScripts } from "@/components/analytics/MarketingScripts";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
  "http://localhost:3000";

const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: `${siteSettings.agencyName} | ${siteSettings.tagline}`,
  description:
    "Independent private Australian visa advisory for Student (500), Visitor (600), Skilled (189/190/491), Employer-Sponsored (482/186), Partner (309/100), Graduate (485), and Parent visa pathways.",
  ...(isDemoMode
    ? {
        robots: {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
          },
        },
      }
    : {}),
  openGraph: {
    siteName: siteSettings.agencyName,
    title: `${siteSettings.agencyName} | ${siteSettings.tagline}`,
    description:
      "Independent private Australian visa advisory with structured document checklists, transparent fee separation, and bilingual English & Bangla support.",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, liveSettings] = await Promise.all([
    getCurrentSession(),
    getLiveSiteSettings(),
  ]);
  const sessionUser = session
    ? {
        fullName: session.fullName,
        role: session.role,
        portalPath: getDashboardPathForRole(session.role),
      }
    : null;

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} ${notoBengali.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory-50 text-ink-900">
        <SiteSettingsProvider settings={liveSettings}>
          <LanguageProvider>
            <DemoBanner />
            <SiteHeader sessionUser={sessionUser} />
            <main className="flex flex-1 flex-col">{children}</main>
            <SiteFooter />
            <FloatingWhatsApp />
          </LanguageProvider>
        </SiteSettingsProvider>
        <MarketingScripts />
      </body>
    </html>
  );
}

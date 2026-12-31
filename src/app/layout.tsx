import type { Metadata } from "next";
import { Anek_Bangla, Anek_Latin } from "next/font/google";
import { siteSettings } from "@/config/site-settings";
import { getLiveSiteSettings } from "@/lib/site-settings-server";
import { getCurrentSession, getDashboardPathForRole } from "@/lib/auth";
import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { SiteSettingsProvider } from "@/components/settings/SiteSettingsProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { MarketingScripts } from "@/components/analytics/MarketingScripts";
import "./globals.css";

// Anek is one type family drawn across scripts, so English and Bangla pages
// share the same proportions and weight.
const anekLatin = Anek_Latin({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-latin",
  display: "swap",
});

const anekBangla = Anek_Bangla({
  subsets: ["bengali"],
  axes: ["wdth"],
  variable: "--font-bangla",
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
      className={`${anekLatin.variable} ${anekBangla.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivory-50 text-ink-900">
        <SiteSettingsProvider settings={liveSettings}>
          <LanguageProvider>
            <ScrollProgress />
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

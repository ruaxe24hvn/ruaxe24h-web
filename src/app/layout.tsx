import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { Suspense } from "react";
import FloatingActions from "@/components/layout/FloatingActions";
import PublicChrome from "@/components/layout/PublicChrome";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { getPageSectionsMap, getSiteSettings } from "@/lib/queries";
import {
  resolveAppleIconHref,
  resolveFaviconHref,
  resolveOgImageHref,
  resolveSiteTitle,
  resolveSiteTitleTemplate,
} from "@/lib/site-meta";
import type { PageSectionRow, SiteSettings } from "@/types/database";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");

export const viewport: Viewport = { themeColor: "#08243E", width: "device-width", initialScale: 1 };

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();
  const title = resolveSiteTitle(settings);
  const titleTemplate = resolveSiteTitleTemplate(settings);
  const faviconHref = resolveFaviconHref(settings);
  const appleIconHref = resolveAppleIconHref(settings);
  const ogImageHref = resolveOgImageHref(settings);

  return {
    metadataBase: new URL(RESOLVED_SITE_URL),
    title: { default: title, template: titleTemplate },
    description: settings.site_description,
    applicationName: fullName,
    keywords: ["rửa xe tự phục vụ", "máy rửa xe thanh toán QR", "BlinkPay", "thiết bị rửa xe", "EZ Wash", "Rửa xe 24h"],
    alternates: { canonical: "/" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: RESOLVED_SITE_URL,
      siteName: fullName,
      title,
      description: settings.site_description,
      images: [{ url: ogImageHref, width: 1200, height: 630, alt: fullName }],
    },
    icons: { icon: faviconHref, shortcut: faviconHref, apple: appleIconHref },
  };
}

function buildJsonLd(s: SiteSettings): string {
  const fullName = `${s.brand_name} ${s.brand_tagline}`.trim();
  const sameAs = [s.facebook_url, s.youtube_url, s.tiktok_url].filter((u): u is string => Boolean(u?.trim()));
  const postalAddress = {
    "@type": "PostalAddress", streetAddress: s.street,
    addressLocality: s.ward, addressRegion: s.city, addressCountry: "VN",
  };
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization", "@id": `${RESOLVED_SITE_URL}/#organization`,
        name: s.legal_name, alternateName: fullName, url: RESOLVED_SITE_URL,
        logo: `${RESOLVED_SITE_URL}${BRAND.logo}`, taxID: s.tax_id,
        email: s.email, telephone: s.phone_e164, address: postalAddress,
        ...(sameAs.length > 0 ? { sameAs } : {}),
        contactPoint: {
          "@type": "ContactPoint", telephone: s.phone_e164, email: s.email,
          contactType: "customer service", areaServed: "VN", availableLanguage: ["vi"],
        },
      },
      {
        "@type": "LocalBusiness", "@id": `${RESOLVED_SITE_URL}/#localbusiness`,
        name: fullName, image: `${RESOLVED_SITE_URL}${BRAND.logo}`, url: RESOLVED_SITE_URL,
        telephone: s.phone_e164, email: s.email, address: postalAddress, hasMap: s.maps_url,
        parentOrganization: { "@id": `${RESOLVED_SITE_URL}/#organization` },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "08:00", closes: "17:30",
        },
      },
    ],
  }).replace(/</g, "\\u003c");
}

function sectionVisibility(sec?: PageSectionRow): { hidden: boolean; cls: string } {
  const showDesktop = sec?.show_desktop ?? true;
  const showMobile = sec?.show_mobile ?? true;
  if (!showDesktop && !showMobile) return { hidden: true, cls: "" };
  const cls = showDesktop && showMobile ? "" : showDesktop ? "hidden lg:block" : "lg:hidden";
  return { hidden: false, cls };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [settings, globalSections] = await Promise.all([
    getSiteSettings(),
    getPageSectionsMap("global"),
  ]);

  const jsonLd = buildJsonLd(settings);
  const headerVis = sectionVisibility(globalSections.global_header);
  const footerVis = sectionVisibility(globalSections.global_footer);
  const floatingVis = sectionVisibility(globalSections.global_floating);
  const headerNode = (
    <Suspense fallback={<div className="h-16 bg-navy lg:h-20" />}>
      <PublicChrome>
        <SiteHeader />
      </PublicChrome>
    </Suspense>
  );

  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-surface font-sans text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cta focus:px-4 focus:py-2 focus:font-bold focus:text-navy"
        >
          Bỏ qua đến nội dung chính
        </a>
        {headerVis.hidden ? null : headerVis.cls ? <div className={headerVis.cls}>{headerNode}</div> : headerNode}
        <main id="main" className="flex-1">{children}</main>
        <Suspense fallback={null}>
          <PublicChrome>
            {footerVis.hidden ? null : footerVis.cls ? <div className={footerVis.cls}><SiteFooter /></div> : <SiteFooter />}
            {floatingVis.hidden ? null : floatingVis.cls ? <div className={floatingVis.cls}><FloatingActions /></div> : <FloatingActions />}
          </PublicChrome>
        </Suspense>
      </body>
    </html>
  );
}

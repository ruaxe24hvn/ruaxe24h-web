import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import FloatingActions from "@/components/layout/FloatingActions";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { BRAND, NAP, SITE_URL } from "@/lib/default-data";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const title = `${BRAND.fullName} | Thiết bị rửa xe tự phục vụ thanh toán QR`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${BRAND.fullName}` },
  description: BRAND.description,
  applicationName: BRAND.fullName,
  keywords: [
    "rửa xe tự phục vụ",
    "máy rửa xe thanh toán QR",
    "BlinkPay",
    "thiết bị rửa xe",
    "EZ Wash",
    "Rửa xe 24h",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: BRAND.fullName,
    title,
    description: BRAND.description,
    images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: BRAND.fullName }],
  },
  icons: { icon: "/favicon.ico", apple: BRAND.logo },
};

export const viewport: Viewport = {
  themeColor: "#08243E",
  width: "device-width",
  initialScale: 1,
};

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: NAP.street,
  addressLocality: NAP.ward,
  addressRegion: NAP.city,
  addressCountry: "VN",
};

// JSON-LD tĩnh, hoist ở cấp module.
const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: NAP.legalName,
      alternateName: BRAND.fullName,
      url: SITE_URL,
      logo: `${SITE_URL}${BRAND.logo}`,
      taxID: NAP.taxId,
      email: NAP.email,
      telephone: NAP.phoneE164,
      address: postalAddress,
      contactPoint: {
        "@type": "ContactPoint",
        telephone: NAP.phoneE164,
        email: NAP.email,
        contactType: "customer service",
        areaServed: "VN",
        availableLanguage: ["vi"],
      },
    },
    {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#localbusiness`,
      name: BRAND.fullName,
      image: `${SITE_URL}${BRAND.logo}`,
      url: SITE_URL,
      telephone: NAP.phoneE164,
      email: NAP.email,
      address: postalAddress,
      hasMap: NAP.mapsUrl,
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "08:00",
        closes: "17:30",
      },
    },
  ],
}).replace(/</g, "\\u003c");

export default function RootLayout({ children }: LayoutProps<"/">) {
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
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <FloatingActions />
      </body>
    </html>
  );
}

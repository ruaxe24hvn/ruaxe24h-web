import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import ContactDepartments from "@/components/contact/ContactDepartments";
import ContactInfoCards from "@/components/contact/ContactInfoCards";
import ContactOfficeMap from "@/components/contact/ContactOfficeMap";
import ContactRegionalReps from "@/components/contact/ContactRegionalReps";
import SectionGate from "@/components/layout/SectionGate";
import LeadBanner from "@/components/shared/LeadBanner";
import { resolveDepartments, resolveRegionalReps } from "@/lib/contact-helpers";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { pickSection, safeJsonLd } from "@/lib/page-helpers";
import { getPageSectionsMap, getSiteSettings } from "@/lib/queries";
import { resolveMediaUrl } from "@/lib/site-meta";
import { getPublishedStudioPage } from "@/lib/studio/get-published-page";
import StudioRenderer from "@/lib/studio/StudioRenderer";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Liên hệ tư vấn & lắp đặt thiết bị rửa xe tự phục vụ";
const PAGE_DESC =
  "Liên hệ Công ty TNHH EZ Wash (Rửa xe 24h) qua Hotline/Zalo 0818.050.721 hoặc email info@ezwash.vn. 4 bộ phận hỗ trợ và 3 đại diện khu vực toàn quốc.";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, studioPage] = await Promise.all([
    getSiteSettings(),
    getPublishedStudioPage("/lien-he"),
  ]);
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();

  if (studioPage) {
    const title = studioPage.seo_title?.trim() || PAGE_TITLE;
    const description = studioPage.seo_description?.trim() || PAGE_DESC;
    const ogImg = studioPage.og_image?.trim()
      ? resolveMediaUrl(studioPage.og_image, BRAND.logo, "f_auto,q_auto,w_1200,h_630,c_fill")
      : BRAND.logo;
    return {
      title,
      description,
      alternates: { canonical: `${RESOLVED_SITE_URL}/lien-he` },
      robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        url: `${RESOLVED_SITE_URL}/lien-he`,
        siteName: fullName,
        title: `${title} | ${fullName}`,
        description,
        images: [{ url: ogImg, width: 1200, height: 630, alt: title }],
      },
    };
  }

  return {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    alternates: { canonical: "/lien-he" },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/lien-he`,
      siteName: fullName,
      title: `${PAGE_TITLE} | ${fullName}`,
      description: PAGE_DESC,
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: PAGE_TITLE }],
    },
  };
}

export default async function LienHePage() {
  "use cache";
  cacheLife("hours");

  const [studioPage, settings] = await Promise.all([
    getPublishedStudioPage("/lien-he"),
    getSiteSettings(),
  ]);

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
          { "@type": "ListItem", position: 2, name: "Liên hệ", item: `${RESOLVED_SITE_URL}/lien-he` },
        ],
      },
      {
        "@type": "ContactPage",
        "@id": `${RESOLVED_SITE_URL}/lien-he#contactpage`,
        url: `${RESOLVED_SITE_URL}/lien-he`,
        name: studioPage?.seo_title?.trim() || PAGE_TITLE,
        description: studioPage?.seo_description?.trim() || PAGE_DESC,
        mainEntity: {
          "@type": "Organization",
          name: settings.legal_name,
          telephone: settings.phone_e164,
          email: settings.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: settings.street,
            addressLocality: settings.ward,
            addressRegion: settings.city,
            addressCountry: "VN",
          },
        },
      },
    ],
  });

  if (studioPage) {
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <StudioRenderer
          blocks={studioPage.published_blocks}
          pageSlug="/lien-he"
          systemData={{ settings }}
        />
      </>
    );
  }

  const sections = await getPageSectionsMap("contact");
  const departments = resolveDepartments(settings);
  const regionalReps = resolveRegionalReps(settings);
  const deptNames = departments.map((d) => d.name);

  const sec = (name: string) => pickSection(sections, "contact", name);
  const infoSec = sec("info_cards");
  const deptSec = sec("departments");
  const repsSec = sec("regional_reps");
  const mapSec = sec("office_map");
  const formSec = sec("contact_form");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <SectionGate id="thong-tin-lien-he" showDesktop={infoSec?.show_desktop} showMobile={infoSec?.show_mobile}>
        <ContactInfoCards settings={settings} />
      </SectionGate>

      <SectionGate id="bo-phan-ho-tro" showDesktop={deptSec?.show_desktop} showMobile={deptSec?.show_mobile}>
        <ContactDepartments departments={departments} />
      </SectionGate>

      <SectionGate id="dai-dien-khu-vuc" showDesktop={repsSec?.show_desktop} showMobile={repsSec?.show_mobile}>
        <ContactRegionalReps reps={regionalReps} />
      </SectionGate>

      <SectionGate id="ban-do-van-phong" showDesktop={mapSec?.show_desktop} showMobile={mapSec?.show_mobile}>
        <ContactOfficeMap settings={settings} />
      </SectionGate>

      <SectionGate id="form-lien-he" showDesktop={formSec?.show_desktop} showMobile={formSec?.show_mobile}>
        <LeadBanner
          eyebrow="Gửi yêu cầu trực tuyến"
          title="ĐỂ LẠI THÔNG TIN — ĐỘI NGŨ PHẢN HỒI NGAY"
          description="Chọn bộ phận cần trao đổi và mô tả nhu cầu của bạn. Chúng tôi tiếp nhận yêu cầu trực tiếp và phản hồi trong giờ làm việc, hỗ trợ kỹ thuật 24/7."
          leadType="contact"
          sourcePage="/lien-he"
          phoneDisplay={settings.phone_display}
          email={settings.email}
          officeHours={settings.office_hours}
          supportHours={settings.support_hours}
          departments={deptNames}
          submitLabel="Gửi thông tin liên hệ"
        />
      </SectionGate>
    </>
  );
}

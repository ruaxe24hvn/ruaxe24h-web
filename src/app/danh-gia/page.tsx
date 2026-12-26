import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import SectionGate from "@/components/layout/SectionGate";
import ReviewsFeaturedStations from "@/components/reviews/ReviewsFeaturedStations";
import ReviewsGoogleMapsCta from "@/components/reviews/ReviewsGoogleMapsCta";
import ReviewsHero from "@/components/reviews/ReviewsHero";
import ReviewsListSection from "@/components/reviews/ReviewsListSection";
import ReviewsSocialChannels from "@/components/reviews/ReviewsSocialChannels";
import ReviewsVideosSection from "@/components/reviews/ReviewsVideosSection";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { pickSection, safeJsonLd } from "@/lib/page-helpers";
import { getPageSectionsMap, getReviews, getSiteSettings, getStations, getVideos } from "@/lib/queries";
import { resolveMediaUrl } from "@/lib/site-meta";
import { getPublishedStudioPage } from "@/lib/studio/get-published-page";
import StudioRenderer from "@/lib/studio/StudioRenderer";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Đánh giá khách hàng & Điểm rửa xe vận hành thực tế";
const PAGE_DESC =
  "Phản hồi thực tế từ các chủ điểm rửa xe tự phục vụ sử dụng hệ thống thanh toán QR BlinkPay, điểm tiêu biểu và đánh giá Google Maps.";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, studioPage] = await Promise.all([
    getSiteSettings(),
    getPublishedStudioPage("/danh-gia"),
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
      alternates: { canonical: `${RESOLVED_SITE_URL}/danh-gia` },
      robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        url: `${RESOLVED_SITE_URL}/danh-gia`,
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
    alternates: { canonical: "/danh-gia" },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/danh-gia`,
      siteName: fullName,
      title: `${PAGE_TITLE} | ${fullName}`,
      description: PAGE_DESC,
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: PAGE_TITLE }],
    },
  };
}

export default async function DanhGiaPage() {
  "use cache";
  cacheLife("hours");

  const [studioPage, settings, stations, reviews, videos] = await Promise.all([
    getPublishedStudioPage("/danh-gia"),
    getSiteSettings(),
    getStations(),
    getReviews(),
    getVideos(),
  ]);

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
      { "@type": "ListItem", position: 2, name: "Đánh giá", item: `${RESOLVED_SITE_URL}/danh-gia` },
    ],
  });

  if (studioPage) {
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <StudioRenderer
          blocks={studioPage.published_blocks}
          pageSlug="/danh-gia"
          systemData={{ settings, stations, reviews, videos }}
        />
      </>
    );
  }

  const sections = await getPageSectionsMap("reviews");
  const sec = (name: string) => pickSection(sections, "reviews", name);
  const heroSec = sec("hero");
  const stationsSec = sec("featured_stations");
  const socialSec = sec("social_channels");
  const reviewsSec = sec("all_reviews");
  const videosSec = sec("videos");
  const mapsSec = sec("google_maps");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <SectionGate id="hero-danh-gia" showDesktop={heroSec?.show_desktop} showMobile={heroSec?.show_mobile}>
        <ReviewsHero settings={settings} reviews={reviews} stationsCount={stations.length} />
      </SectionGate>

      <SectionGate id="diem-tieu-bieu" showDesktop={stationsSec?.show_desktop} showMobile={stationsSec?.show_mobile}>
        <ReviewsFeaturedStations stations={stations} />
      </SectionGate>

      <SectionGate id="kenh-ket-noi" showDesktop={socialSec?.show_desktop} showMobile={socialSec?.show_mobile}>
        <ReviewsSocialChannels settings={settings} />
      </SectionGate>

      <SectionGate id="tat-ca-danh-gia" showDesktop={reviewsSec?.show_desktop} showMobile={reviewsSec?.show_mobile}>
        <ReviewsListSection reviews={reviews} />
      </SectionGate>

      {videos.length > 0 ? (
        <SectionGate id="video-thuc-te" showDesktop={videosSec?.show_desktop} showMobile={videosSec?.show_mobile}>
          <ReviewsVideosSection videos={videos} />
        </SectionGate>
      ) : null}

      <SectionGate id="google-maps" showDesktop={mapsSec?.show_desktop} showMobile={mapsSec?.show_mobile}>
        <ReviewsGoogleMapsCta settings={settings} />
      </SectionGate>
    </>
  );
}

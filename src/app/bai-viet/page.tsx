import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import BlogHero from "@/components/blog/BlogHero";
import BlogPostGrid from "@/components/blog/BlogPostGrid";
import BlogRoadmap from "@/components/blog/BlogRoadmap";
import BlogTopics from "@/components/blog/BlogTopics";
import SectionGate from "@/components/layout/SectionGate";
import { resolveBlogTopics } from "@/lib/blog-helpers";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { pickSection, safeJsonLd } from "@/lib/page-helpers";
import { getPageSectionsMap, getPosts, getRoadmapPosts, getSiteSettings } from "@/lib/queries";
import { resolveMediaUrl } from "@/lib/site-meta";
import { getPublishedStudioPage } from "@/lib/studio/get-published-page";
import type { StudioBlock } from "@/lib/studio/schema";
import StudioRenderer from "@/lib/studio/StudioRenderer";
import type { PageSectionsMap, Post, SiteSettings } from "@/types/database";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Bài viết & Cẩm nang vận hành điểm rửa xe tự phục vụ";
const PAGE_DESC =
  "Kiến thức thực tế về đầu tư điểm rửa xe tự phục vụ 24/7, lắp đặt thanh toán QR BlinkPay, tối ưu chi phí và quản lý doanh thu từ xa.";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, studioPage] = await Promise.all([
    getSiteSettings(),
    getPublishedStudioPage("/bai-viet"),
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
      alternates: { canonical: `${RESOLVED_SITE_URL}/bai-viet` },
      robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
      openGraph: {
        type: "website",
        locale: "vi_VN",
        url: `${RESOLVED_SITE_URL}/bai-viet`,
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
    alternates: { canonical: "/bai-viet" },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/bai-viet`,
      siteName: fullName,
      title: `${PAGE_TITLE} | ${fullName}`,
      description: PAGE_DESC,
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: PAGE_TITLE }],
    },
  };
}

async function fetchBlogData() {
  "use cache";
  cacheLife("hours");
  const [studioPage, settings, posts, roadmapPosts] = await Promise.all([
    getPublishedStudioPage("/bai-viet"),
    getSiteSettings(),
    getPosts(),
    getRoadmapPosts(),
  ]);
  const sections: PageSectionsMap = studioPage ? {} : await getPageSectionsMap("blog");
  return { studioPage, settings, sections, posts, roadmapPosts };
}

async function BlogStudioTopicRenderer({
  searchParams,
  blocks,
  settings,
  posts,
  roadmapPosts,
}: {
  searchParams: PageProps<"/bai-viet">["searchParams"];
  blocks: readonly StudioBlock[];
  settings: SiteSettings;
  posts: readonly Post[];
  roadmapPosts: readonly Post[];
}) {
  const sp = await searchParams;
  const activeBlogTopic = typeof sp.topic === "string" ? sp.topic.trim() : "";
  return (
    <StudioRenderer
      blocks={blocks}
      pageSlug="/bai-viet"
      systemData={{ settings, posts, roadmapPosts, activeBlogTopic }}
    />
  );
}

async function BlogTopicFilteredSections({
  searchParams,
  posts,
  sections,
  roadmapSlot,
}: {
  searchParams: PageProps<"/bai-viet">["searchParams"];
  posts: readonly Post[];
  sections: PageSectionsMap;
  roadmapSlot: React.ReactNode;
}) {
  const sp = await searchParams;
  const activeTopic = typeof sp.topic === "string" ? sp.topic.trim() : "";
  const topics = resolveBlogTopics(posts);
  const topicsSec = pickSection(sections, "blog", "topics");
  const latestSec = pickSection(sections, "blog", "latest_posts");

  return (
    <>
      <SectionGate id="chu-de" showDesktop={topicsSec?.show_desktop} showMobile={topicsSec?.show_mobile}>
        <BlogTopics topics={topics} activeTopic={activeTopic} />
      </SectionGate>

      {roadmapSlot}

      <SectionGate id="danh-sach-bai-viet" showDesktop={latestSec?.show_desktop} showMobile={latestSec?.show_mobile}>
        <BlogPostGrid posts={posts} topics={topics} activeTopic={activeTopic} />
      </SectionGate>
    </>
  );
}

export default async function BaiVietPage({ searchParams }: PageProps<"/bai-viet">) {
  const { studioPage, settings, sections, posts, roadmapPosts } = await fetchBlogData();
  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
      { "@type": "ListItem", position: 2, name: "Bài viết", item: `${RESOLVED_SITE_URL}/bai-viet` },
    ],
  });

  if (studioPage) {
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <Suspense
          fallback={
            <StudioRenderer
              blocks={studioPage.published_blocks}
              pageSlug="/bai-viet"
              systemData={{ settings, posts, roadmapPosts, activeBlogTopic: "" }}
            />
          }
        >
          <BlogStudioTopicRenderer
            searchParams={searchParams}
            blocks={studioPage.published_blocks}
            settings={settings}
            posts={posts}
            roadmapPosts={roadmapPosts}
          />
        </Suspense>
      </>
    );
  }

  const topics = resolveBlogTopics(posts);
  const activeTopicCount = topics.filter((t) => t.count > 0).length || topics.length;
  const roadmapSource = roadmapPosts.length > 0 ? roadmapPosts : posts;

  const heroSec = pickSection(sections, "blog", "hero");
  const roadmapSec = pickSection(sections, "blog", "roadmap");

  const roadmapSlot = (
    <SectionGate id="lo-trinh-doc" showDesktop={roadmapSec?.show_desktop} showMobile={roadmapSec?.show_mobile}>
      <BlogRoadmap posts={roadmapSource} />
    </SectionGate>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <SectionGate id="hero-bai-viet" showDesktop={heroSec?.show_desktop} showMobile={heroSec?.show_mobile}>
        <BlogHero posts={posts} topicsCount={activeTopicCount} />
      </SectionGate>

      <Suspense
        fallback={
          <>
            <BlogTopics topics={topics} activeTopic="" />
            {roadmapSlot}
            <BlogPostGrid posts={posts} topics={topics} activeTopic="" />
          </>
        }
      >
        <BlogTopicFilteredSections
          searchParams={searchParams}
          posts={posts}
          sections={sections}
          roadmapSlot={roadmapSlot}
        />
      </Suspense>
    </>
  );
}

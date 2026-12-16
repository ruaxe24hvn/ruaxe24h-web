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
import type { PageSectionsMap, Post } from "@/types/database";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");
const PAGE_TITLE = "Bài viết & Cẩm nang vận hành điểm rửa xe tự phục vụ";
const PAGE_DESC =
  "Kiến thức thực tế về đầu tư điểm rửa xe tự phục vụ 24/7, lắp đặt thanh toán QR BlinkPay, tối ưu chi phí và quản lý doanh thu từ xa.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();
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
  const [sections, posts, roadmapPosts] = await Promise.all([
    getPageSectionsMap("blog"),
    getPosts(),
    getRoadmapPosts(),
  ]);
  return { sections, posts, roadmapPosts };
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
  const { sections, posts, roadmapPosts } = await fetchBlogData();
  const topics = resolveBlogTopics(posts);
  const activeTopicCount = topics.filter((t) => t.count > 0).length || topics.length;
  const roadmapSource = roadmapPosts.length > 0 ? roadmapPosts : posts;

  const heroSec = pickSection(sections, "blog", "hero");
  const roadmapSec = pickSection(sections, "blog", "roadmap");
  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
      { "@type": "ListItem", position: 2, name: "Bài viết", item: `${RESOLVED_SITE_URL}/bai-viet` },
    ],
  });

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

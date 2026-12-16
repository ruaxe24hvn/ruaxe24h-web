import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ArticleDetailView from "@/components/blog/ArticleDetailView";
import { getPostTopicSlug } from "@/lib/blog-helpers";
import { BRAND, SITE_URL } from "@/lib/default-data";
import { safeJsonLd } from "@/lib/page-helpers";
import { getPostBySlug, getPosts, getSiteSettings } from "@/lib/queries";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");

export async function generateMetadata({ params }: PageProps<"/bai-viet/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPostBySlug(slug), getSiteSettings()]);
  if (!post) return { title: "Không tìm thấy bài viết" };

  const fullName = `${settings.brand_name} ${settings.brand_tagline}`.trim();
  const desc = post.excerpt || settings.site_description;
  return {
    title: post.title,
    description: desc,
    alternates: { canonical: `/bai-viet/${post.slug}` },
    openGraph: {
      type: "article",
      locale: "vi_VN",
      url: `${RESOLVED_SITE_URL}/bai-viet/${post.slug}`,
      siteName: fullName,
      title: `${post.title} | ${fullName}`,
      description: desc,
      ...(post.published_at ? { publishedTime: post.published_at } : {}),
      authors: [post.author || fullName],
      images: [{ url: BRAND.logo, width: 1200, height: 1200, alt: post.title }],
    },
  };
}

async function ArticleDetailContent({ slug }: { slug: string }) {
  "use cache";
  cacheLife("hours");

  const [post, allPosts, settings] = await Promise.all([
    getPostBySlug(slug),
    getPosts(),
    getSiteSettings(),
  ]);
  if (!post) notFound();

  const currentTopic = getPostTopicSlug(post);
  const related = allPosts
    .filter((p) => p.slug !== post.slug)
    .toSorted((a, b) => Number(getPostTopicSlug(b) === currentTopic) - Number(getPostTopicSlug(a) === currentTopic))
    .slice(0, 3);

  const jsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: RESOLVED_SITE_URL },
          { "@type": "ListItem", position: 2, name: "Bài viết", item: `${RESOLVED_SITE_URL}/bai-viet` },
          { "@type": "ListItem", position: 3, name: post.title, item: `${RESOLVED_SITE_URL}/bai-viet/${post.slug}` },
        ],
      },
      {
        "@type": "Article",
        headline: post.title,
        description: post.excerpt || settings.site_description,
        image: `${RESOLVED_SITE_URL}${BRAND.logo}`,
        datePublished: post.published_at || post.created_at || undefined,
        dateModified: post.updated_at || post.published_at || undefined,
        author: { "@type": "Organization", name: post.author || settings.legal_name },
        publisher: {
          "@type": "Organization",
          name: settings.legal_name,
          logo: { "@type": "ImageObject", url: `${RESOLVED_SITE_URL}${BRAND.logo}` },
        },
        mainEntityOfPage: `${RESOLVED_SITE_URL}/bai-viet/${post.slug}`,
      },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ArticleDetailView post={post} related={related} settings={settings} />
    </>
  );
}

async function ArticleDetailLoader({ params }: Pick<PageProps<"/bai-viet/[slug]">, "params">) {
  const { slug } = await params;
  return <ArticleDetailContent slug={slug} />;
}

export default function ArticleDetailPage({ params }: PageProps<"/bai-viet/[slug]">) {
  return (
    <Suspense fallback={<div className="container-site py-20 text-center text-sm text-muted">Đang tải bài viết...</div>}>
      <ArticleDetailLoader params={params} />
    </Suspense>
  );
}

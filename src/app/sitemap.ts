import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { SITE_URL } from "@/lib/default-data";
import { getPosts, getProducts } from "@/lib/queries";
import { getPublishedIndexableStudioPages } from "@/lib/studio/get-published-page";
import { STUDIO_PAGES_TAG } from "@/lib/studio/schema";

const RESOLVED_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_URL).replace(/\/$/, "");

const STATIC_ROUTES: ReadonlyArray<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/san-pham", changeFrequency: "weekly", priority: 0.9 },
  { path: "/cua-hang", changeFrequency: "weekly", priority: 0.9 },
  { path: "/bai-viet", changeFrequency: "weekly", priority: 0.9 },
  { path: "/danh-gia", changeFrequency: "monthly", priority: 0.8 },
  { path: "/lien-he", changeFrequency: "monthly", priority: 0.8 },
  { path: "/chinh-sach-bao-mat", changeFrequency: "yearly", priority: 0.5 },
  { path: "/chinh-sach-bao-hanh", changeFrequency: "yearly", priority: 0.5 },
];

function toDate(value: string | null | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "posts", STUDIO_PAGES_TAG);

  const [products, posts, studioPages] = await Promise.all([
    getProducts(),
    getPosts(),
    getPublishedIndexableStudioPages(),
  ]);
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: path === "/" ? RESOLVED_SITE_URL : `${RESOLVED_SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  const studioEntries: MetadataRoute.Sitemap = studioPages.map((page) => ({
    url:
      page.slug === "/"
        ? RESOLVED_SITE_URL
        : `${RESOLVED_SITE_URL}/${encodeURIComponent(page.slug.replace(/^\/+/, ""))}`,
    lastModified: toDate(page.updated_at ?? page.published_at, now),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const productEntries: MetadataRoute.Sitemap = products
    .filter((product) => Boolean(product.slug?.trim()))
    .map((product) => ({
      url: `${RESOLVED_SITE_URL}/cua-hang/${encodeURIComponent(product.slug.trim())}`,
      lastModified: toDate(product.updated_at ?? product.created_at, now),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const postEntries: MetadataRoute.Sitemap = posts
    .filter((post) => Boolean(post.slug?.trim()))
    .map((post) => ({
      url: `${RESOLVED_SITE_URL}/bai-viet/${encodeURIComponent(post.slug.trim())}`,
      lastModified: toDate(post.updated_at ?? post.published_at ?? post.created_at, now),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  const seen = new Set<string>();
  return [...staticEntries, ...studioEntries, ...productEntries, ...postEntries].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}

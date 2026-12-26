import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import {
  safeParseStudioBlocks,
  STUDIO_PAGE_TAG,
  STUDIO_PAGES_TAG,
  type StudioBlock,
  type StudioPageRecord,
  type StudioPageStatus,
  type StudioPageType,
} from "@/lib/studio/schema";
import { createSupabasePublic } from "@/lib/supabase/server";

export type PublishedStudioPage = Omit<StudioPageRecord, "published_blocks"> & {
  published_blocks: StudioBlock[];
};

export interface PublishedStudioSitemapItem {
  slug: string;
  updated_at: string | null;
  published_at: string | null;
}

function normalizeLookupSlug(rawSlug: string): string {
  const trimmed = rawSlug.trim().toLowerCase();
  if (!trimmed || trimmed === "/") return "/";
  const stripped = trimmed.replace(/^\/+|\/+$/g, "");
  return stripped ? `/${stripped}` : "/";
}

function mapPublishedRow(row: Record<string, unknown>): PublishedStudioPage | null {
  const blocks = safeParseStudioBlocks(row.published_blocks);
  if (blocks.length === 0) return null;

  return {
    id: String(row.id ?? ""),
    slug: String(row.slug ?? "/"),
    title: String(row.title ?? ""),
    page_type: (row.page_type === "system" ? "system" : "custom") as StudioPageType,
    seo_title: typeof row.seo_title === "string" ? row.seo_title : null,
    seo_description: typeof row.seo_description === "string" ? row.seo_description : null,
    og_image: typeof row.og_image === "string" ? row.og_image : null,
    is_indexable: row.is_indexable !== false,
    status: (row.status === "published" ? "published" : "draft") as StudioPageStatus,
    draft_blocks: safeParseStudioBlocks(row.draft_blocks),
    published_blocks: blocks,
    updated_at: typeof row.updated_at === "string" ? row.updated_at : new Date().toISOString(),
    published_at: typeof row.published_at === "string" ? row.published_at : null,
  };
}

async function fetchPublishedStudioPage(slug: string): Promise<PublishedStudioPage | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(STUDIO_PAGES_TAG, STUDIO_PAGE_TAG(slug));

  const sb = createSupabasePublic();
  if (!sb) return null;

  try {
    const { data, error } = await sb
      .from("studio_pages")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error || !data) return null;
    return mapPublishedRow(data as Record<string, unknown>);
  } catch {
    return null;
  }
}

/**
 * Đọc trang Studio đã xuất bản theo slug (tương thích `"use cache"` / `cacheLife`).
 * Trả về `null` nếu chưa xuất bản, mảng block rỗng hoặc lỗi DB để rơi về code gốc an toàn.
 */
export const getPublishedStudioPage = cache((rawSlug: string): Promise<PublishedStudioPage | null> => {
  return fetchPublishedStudioPage(normalizeLookupSlug(rawSlug));
});

async function fetchPublishedIndexableStudioPages(): Promise<PublishedStudioSitemapItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(STUDIO_PAGES_TAG);

  const sb = createSupabasePublic();
  if (!sb) return [];

  try {
    const { data, error } = await sb
      .from("studio_pages")
      .select("slug, updated_at, published_at, published_blocks")
      .eq("status", "published")
      .eq("is_indexable", true);

    if (error || !data) return [];

    return (data as Record<string, unknown>[])
      .filter((row) => {
        const slug = typeof row.slug === "string" ? row.slug.trim() : "";
        if (!slug) return false;
        return safeParseStudioBlocks(row.published_blocks).length > 0;
      })
      .map((row) => ({
        slug: normalizeLookupSlug(String(row.slug)),
        updated_at: typeof row.updated_at === "string" ? row.updated_at : null,
        published_at: typeof row.published_at === "string" ? row.published_at : null,
      }));
  } catch {
    return [];
  }
}

/** Lấy danh sách trang Studio đã xuất bản & cho phép index để tự động bổ sung vào `/sitemap.xml`. */
export const getPublishedIndexableStudioPages = cache(fetchPublishedIndexableStudioPages);

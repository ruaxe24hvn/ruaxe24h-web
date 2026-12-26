import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import StudioWorkspace from "@/components/admin/studio/StudioWorkspace";
import { hasServiceRoleKey, requireAdmin } from "@/lib/admin-auth";
import {
  getFaqs,
  getPageSectionsMap,
  getPosts,
  getProducts,
  getReviews,
  getRoadmapPosts,
  getSiteSettings,
  getStations,
  getVideos,
} from "@/lib/queries";
import {
  buildStudioLoadBanner,
  type StudioDbErrorBanner,
} from "@/lib/studio/db-errors";
import { getDefaultSystemSlides } from "@/lib/studio/registry";
import {
  safeParseStudioBlocks,
  type StudioPageRecord,
  type StudioPageStatus,
  type StudioPageType,
} from "@/lib/studio/schema";
import {
  DEFAULT_SYSTEM_PAGE_SEEDS,
  mergeWithSystemPageSeeds,
} from "@/lib/studio/system-pages";
import { isSystemPageSlug } from "@/lib/studio/system-sections";
import { validateSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "EZ Wash Studio",
};

function hydrateSystemSlides(record: StudioPageRecord): StudioPageRecord {
  if (
    record.page_type === "system" &&
    record.draft_blocks.length === 0 &&
    isSystemPageSlug(record.slug)
  ) {
    return {
      ...record,
      draft_blocks: getDefaultSystemSlides(record.slug),
    };
  }
  return record;
}

function mapStudioPageRow(row: Record<string, unknown>): StudioPageRecord {
  const record: StudioPageRecord = {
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
    published_blocks:
      row.published_blocks === null || row.published_blocks === undefined
        ? null
        : safeParseStudioBlocks(row.published_blocks),
    updated_at: typeof row.updated_at === "string" ? row.updated_at : "2026-12-27T00:00:00.000Z",
    published_at: typeof row.published_at === "string" ? row.published_at : null,
  };
  return hydrateSystemSlides(record);
}

function resolveInitialPageId(
  pages: readonly StudioPageRecord[],
  rawSlug?: string,
  rawPage?: string,
): string {
  const candidates: string[] = [];
  if (rawSlug?.trim()) {
    candidates.push(rawSlug.trim().toLowerCase());
  }
  const pageAlias = rawPage?.trim().toLowerCase();
  if (pageAlias === "home") candidates.push("/");
  if (pageAlias === "product" || pageAlias === "san-pham") candidates.push("/san-pham");
  if (pageAlias === "shop" || pageAlias === "cua-hang") candidates.push("/cua-hang");
  if (pageAlias === "blog" || pageAlias === "bai-viet") candidates.push("/bai-viet");
  if (pageAlias === "reviews" || pageAlias === "danh-gia") candidates.push("/danh-gia");
  if (pageAlias === "contact" || pageAlias === "lien-he") candidates.push("/lien-he");
  if (pageAlias === "warranty" || pageAlias === "chinh-sach-bao-hanh") {
    candidates.push("/chinh-sach-bao-hanh");
  }
  if (pageAlias === "privacy" || pageAlias === "chinh-sach-bao-mat") {
    candidates.push("/chinh-sach-bao-mat");
  }

  for (const slug of candidates) {
    const matched = pages.find((p) => p.slug.toLowerCase() === slug);
    if (matched) return matched.id;
  }

  return pages[0]?.id ?? "";
}

async function StudioLoader({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; slug?: string | string[] }>;
}) {
  await connection();
  const [
    params,
    auth,
    settings,
    homeSections,
    stations,
    products,
    homeFaqs,
    productFaqs,
    shopFaqs,
    posts,
    roadmapPosts,
    reviews,
    videos,
  ] = await Promise.all([
    searchParams,
    requireAdmin("manage_site"),
    getSiteSettings(),
    getPageSectionsMap("home"),
    getStations(),
    getProducts(),
    getFaqs("home"),
    getFaqs("product"),
    getFaqs("shop"),
    getPosts(),
    getRoadmapPosts(),
    getReviews(),
    getVideos(),
  ]);

  const hasServiceRole = hasServiceRoleKey();
  let pages: StudioPageRecord[] = [...DEFAULT_SYSTEM_PAGE_SEEDS];
  let dbBanner: StudioDbErrorBanner | null = null;
  let isFallbackMode = false;
  const revisionCounts: Record<string, number> = {};

  if (!auth.ok) {
    isFallbackMode = true;
    const envCheck = validateSupabaseEnv();
    dbBanner = {
      kind: "error",
      title: !envCheck.valid
        ? "Chưa cấu hình kết nối Supabase trên máy chủ"
        : "Không có quyền truy cập EZ Wash Studio",
      message: !envCheck.valid && envCheck.errorMessage ? envCheck.errorMessage : auth.message,
      missingServiceRoleKey: !hasServiceRole,
    };
  } else {
    const supabase = auth.supabase;
    try {
      const [pagesRes, revisionsRes] = await Promise.all([
        supabase
          .from("studio_pages")
          .select("*")
          .order("page_type", { ascending: false })
          .order("updated_at", { ascending: false }),
        supabase.from("studio_page_revisions").select("page_id"),
      ]);

      if (pagesRes.error) {
        isFallbackMode = true;
        dbBanner = buildStudioLoadBanner(pagesRes.error, "bảng studio_pages", hasServiceRole);
      } else if (pagesRes.data && pagesRes.data.length > 0) {
        const dbPages = (pagesRes.data as Record<string, unknown>[]).map(mapStudioPageRow);
        pages = mergeWithSystemPageSeeds(dbPages);
      } else {
        pages = [...DEFAULT_SYSTEM_PAGE_SEEDS];
        isFallbackMode = !hasServiceRole;
        if (!revisionsRes.error && !hasServiceRole) {
          dbBanner = {
            kind: "error",
            title: "Thiếu SUPABASE_SERVICE_ROLE_KEY hoặc RLS đang ẩn trang nháp",
            message:
              "Truy vấn studio_pages trả về 0 dòng khi máy chủ chưa khai báo SUPABASE_SERVICE_ROLE_KEY (chế độ anon key không đọc được trang draft do RLS). Hãy cấu hình SUPABASE_SERVICE_ROLE_KEY trên máy chủ hoặc đăng nhập tài khoản quản trị.",
            missingServiceRoleKey: true,
          };
        }
      }

      if (revisionsRes.error) {
        if (!dbBanner) {
          dbBanner = buildStudioLoadBanner(
            revisionsRes.error,
            "bảng studio_page_revisions",
            hasServiceRole,
          );
        }
      } else if (revisionsRes.data) {
        for (const row of revisionsRes.data as { page_id?: unknown }[]) {
          const pid = typeof row.page_id === "string" ? row.page_id : "";
          if (pid) revisionCounts[pid] = (revisionCounts[pid] ?? 0) + 1;
        }
      }
    } catch (err) {
      isFallbackMode = true;
      dbBanner = {
        kind: "error",
        title: "Lỗi kết nối Supabase khi tải dữ liệu Studio",
        message: err instanceof Error ? err.message : String(err),
        missingServiceRoleKey: !hasServiceRole,
      };
    }
  }

  const rawSlug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const initialPageId = resolveInitialPageId(pages, rawSlug, rawPage);

  return (
    <StudioWorkspace
      initialPages={pages}
      initialPageId={initialPageId}
      initialRevisionCounts={revisionCounts}
      systemData={{
        settings,
        homeSections,
        stations,
        products,
        homeFaqs,
        productFaqs,
        shopFaqs,
        posts,
        roadmapPosts,
        reviews,
        videos,
      }}
      dbBanner={dbBanner}
      isFallbackMode={isFallbackMode}
    />
  );
}

export default function AdminSiteBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; slug?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton title="EZ Wash Studio" />}>
      <StudioLoader searchParams={searchParams} />
    </Suspense>
  );
}

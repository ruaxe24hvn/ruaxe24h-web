import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import StudioWorkspace from "@/components/admin/studio/StudioWorkspace";
import { hasServiceRoleKey, requireAdmin } from "@/lib/admin-auth";
import {
  getFaqs,
  getPageSectionsMap,
  getProducts,
  getSiteSettings,
  getStations,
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
import { validateSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "EZ Wash Studio",
};

const FALLBACK_SYSTEM_PAGES: readonly StudioPageRecord[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    slug: "/",
    title: "Trang chủ",
    page_type: "system",
    seo_title: "Rửa xe 24h by EZ Wash | Giải pháp rửa xe tự phục vụ thanh toán QR",
    seo_description:
      "Hệ thống quản lý rửa xe tự phục vụ BlinkPay: khách tự quét mã QR, tiền về thẳng tài khoản chủ điểm rửa xe, theo dõi doanh thu từ xa 24/7.",
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/"),
    published_blocks: null,
    updated_at: "2026-12-26T00:00:00.000Z",
    published_at: null,
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    slug: "/san-pham",
    title: "Sản phẩm",
    page_type: "system",
    seo_title: "Bộ điều khiển BlinkPay thanh toán QR cho máy rửa xe | Rửa xe 24h",
    seo_description:
      "Thiết bị BlinkPay gắn trực tiếp lên máy rửa xe 1 pha hoặc 3 pha, giao và lắp đặt toàn quốc 3–5 ngày, bảo hành 12 tháng.",
    og_image: null,
    is_indexable: true,
    status: "draft",
    draft_blocks: getDefaultSystemSlides("/san-pham"),
    published_blocks: null,
    updated_at: "2026-12-26T00:00:00.000Z",
    published_at: null,
  },
];

function hydrateSystemSlides(record: StudioPageRecord): StudioPageRecord {
  if (
    record.page_type === "system" &&
    record.draft_blocks.length === 0 &&
    (record.slug === "/" || record.slug === "/san-pham")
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
    updated_at: typeof row.updated_at === "string" ? row.updated_at : "2026-12-26T00:00:00.000Z",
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
  const [params, auth, settings, homeSections, stations, products, homeFaqs, productFaqs] =
    await Promise.all([
      searchParams,
      requireAdmin("manage_site"),
      getSiteSettings(),
      getPageSectionsMap("home"),
      getStations(),
      getProducts(),
      getFaqs("home"),
      getFaqs("product"),
    ]);

  const hasServiceRole = hasServiceRoleKey();
  let pages: StudioPageRecord[] = [...FALLBACK_SYSTEM_PAGES];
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
        pages = (pagesRes.data as Record<string, unknown>[]).map(mapStudioPageRow);
      } else {
        isFallbackMode = true;
        if (!revisionsRes.error) {
          dbBanner = {
            kind: "error",
            title: !hasServiceRole
              ? "Thiếu SUPABASE_SERVICE_ROLE_KEY hoặc RLS đang ẩn trang nháp"
              : "Bảng studio_pages chưa có dữ liệu",
            message: !hasServiceRole
              ? "Truy vấn studio_pages trả về 0 dòng khi máy chủ chưa khai báo SUPABASE_SERVICE_ROLE_KEY (chế độ anon key không đọc được trang draft do RLS). Hãy cấu hình SUPABASE_SERVICE_ROLE_KEY trên máy chủ hoặc đăng nhập tài khoản quản trị."
              : "Bảng studio_pages hiện có 0 dòng. Hãy kiểm tra dữ liệu seed hoặc chạy lại file migration SQL.",
            missingServiceRoleKey: !hasServiceRole,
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
      systemData={{ settings, homeSections, stations, products, homeFaqs, productFaqs }}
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

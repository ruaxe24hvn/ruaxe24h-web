import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import StudioDraftPreview from "@/components/admin/studio/StudioDraftPreview";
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
import { buildStudioLoadBanner } from "@/lib/studio/db-errors";
import { getDefaultSystemSlides } from "@/lib/studio/registry";
import {
  safeParseStudioBlocks,
  type StudioPageRecord,
  type StudioPageStatus,
  type StudioPageType,
} from "@/lib/studio/schema";
import { isSystemPageSlug } from "@/lib/studio/system-sections";
import { validateSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Xem trước bản nháp",
};

function mapRow(row: Record<string, unknown>): StudioPageRecord {
  const slug = String(row.slug ?? "/");
  const pageType = (row.page_type === "system" ? "system" : "custom") as StudioPageType;
  const parsedDraft = safeParseStudioBlocks(row.draft_blocks);
  const hydratedDraft =
    parsedDraft.length === 0 && pageType === "system" && isSystemPageSlug(slug)
      ? getDefaultSystemSlides(slug)
      : parsedDraft;

  return {
    id: String(row.id ?? ""),
    slug,
    title: String(row.title ?? ""),
    page_type: pageType,
    seo_title: typeof row.seo_title === "string" ? row.seo_title : null,
    seo_description: typeof row.seo_description === "string" ? row.seo_description : null,
    og_image: typeof row.og_image === "string" ? row.og_image : null,
    is_indexable: row.is_indexable !== false,
    status: (row.status === "published" ? "published" : "draft") as StudioPageStatus,
    draft_blocks: hydratedDraft,
    published_blocks:
      row.published_blocks === null || row.published_blocks === undefined
        ? null
        : safeParseStudioBlocks(row.published_blocks),
    updated_at: typeof row.updated_at === "string" ? row.updated_at : new Date().toISOString(),
    published_at: typeof row.published_at === "string" ? row.published_at : null,
  };
}

async function DraftPreviewLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const [
    { id },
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
    params,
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

  if (!auth.ok) {
    const envCheck = validateSupabaseEnv();
    const displayMessage = !envCheck.valid && envCheck.errorMessage ? envCheck.errorMessage : auth.message;
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="text-xl font-extrabold text-navy">
          {!envCheck.valid ? "Chưa cấu hình kết nối Supabase" : "Không có quyền xem trước"}
        </h1>
        <p className="mt-2 text-sm text-muted">{displayMessage}</p>
        {!hasServiceRole ? (
          <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-950">
            Lưu ý: Máy chủ chưa khai báo <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>.
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Link href="/admin/login" className="btn-cta text-sm">
            Đăng nhập quản trị
          </Link>
          <Link
            href="/admin/site-builder"
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-bold text-navy hover:border-accent"
          >
            Quay lại Studio
          </Link>
        </div>
      </div>
    );
  }

  let data: unknown = null;
  let loadBanner: ReturnType<typeof buildStudioLoadBanner> | null = null;
  let thrownMessage: string | null = null;

  try {
    const res = await auth.supabase
      .from("studio_pages")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (res.error) {
      loadBanner = buildStudioLoadBanner(res.error, "bảng studio_pages", hasServiceRole);
    } else {
      data = res.data;
    }
  } catch (err) {
    thrownMessage = err instanceof Error ? err.message : String(err);
  }

  if (loadBanner) {
    const isMissing = loadBanner.kind === "missing_table";
    return (
      <div className="mx-auto max-w-xl px-6 py-20">
        <div
          role="alert"
          className={`rounded-2xl border p-6 shadow-sm ${
            isMissing
              ? "border-amber-300 bg-amber-50 text-amber-950"
              : "border-red-300 bg-red-50 text-red-950"
          }`}
        >
          <h1 className="text-lg font-extrabold">{loadBanner.title}</h1>
          <p className="mt-2 text-sm leading-relaxed">
            {loadBanner.code ? (
              <code className="mr-1.5 rounded bg-white/80 px-1.5 py-0.5 font-mono text-xs font-bold">
                {loadBanner.code}
              </code>
            ) : null}
            {loadBanner.message}
          </p>
          {loadBanner.details ? (
            <p className="mt-1.5 text-xs leading-relaxed opacity-90">Chi tiết: {loadBanner.details}</p>
          ) : null}
          {loadBanner.hint ? (
            <p className="mt-1 text-xs leading-relaxed opacity-90">Gợi ý: {loadBanner.hint}</p>
          ) : null}
          {isMissing ? (
            <p className="mt-3 text-xs leading-relaxed">
              Hãy chạy file{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold">
                supabase/migrations/20261226070000_create_studio_pages.sql
              </code>{" "}
              trên Supabase SQL Editor.
            </p>
          ) : null}
          {loadBanner.missingServiceRoleKey ? (
            <p className="mt-3 rounded-xl border border-current/20 bg-white/70 px-3 py-2 text-xs font-semibold">
              Máy chủ chưa khai báo <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> nên
              truy vấn không vượt qua được chính sách RLS của Supabase.
            </p>
          ) : null}
          <Link
            href="/admin/site-builder"
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-navy px-4 text-xs font-bold text-white hover:bg-navy-light"
          >
            Quay lại EZ Wash Studio
          </Link>
        </div>
      </div>
    );
  }

  if (thrownMessage) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20">
        <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-6 text-red-950 shadow-sm">
          <h1 className="text-lg font-extrabold">Lỗi kết nối Supabase khi tải bản xem trước</h1>
          <p className="mt-2 text-sm leading-relaxed">{thrownMessage}</p>
          {!hasServiceRole ? (
            <p className="mt-3 rounded-xl border border-red-200 bg-white/70 px-3 py-2 text-xs font-semibold">
              Máy chủ chưa khai báo <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>.
            </p>
          ) : null}
          <Link
            href="/admin/site-builder"
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-navy px-4 text-xs font-bold text-white hover:bg-navy-light"
          >
            Quay lại EZ Wash Studio
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    if (!hasServiceRole && auth.userId === "admin-direct") {
      return (
        <div className="mx-auto max-w-xl px-6 py-20">
          <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-6 text-red-950 shadow-sm">
            <h1 className="text-lg font-extrabold">Không đọc được bản nháp do thiếu SUPABASE_SERVICE_ROLE_KEY</h1>
            <p className="mt-2 text-sm leading-relaxed">
              Truy vấn trang Studio <code className="font-mono text-xs">{id}</code> không trả về dữ liệu.
              Vì máy chủ chưa khai báo <code className="font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code>,
              chế độ anon key không đọc được trang trạng thái nháp do chính sách RLS.
            </p>
            <Link
              href="/admin/site-builder"
              className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-navy px-4 text-xs font-bold text-white hover:bg-navy-light"
            >
              Quay lại EZ Wash Studio
            </Link>
          </div>
        </div>
      );
    }
    notFound();
  }

  return (
    <StudioDraftPreview
      page={mapRow(data as Record<string, unknown>)}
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
    />
  );
}

export default function StudioDraftPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface-alt text-sm font-semibold text-muted">
          Đang tải bản xem trước...
        </div>
      }
    >
      <DraftPreviewLoader params={params} />
    </Suspense>
  );
}

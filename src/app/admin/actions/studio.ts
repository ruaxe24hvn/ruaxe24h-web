"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import {
  hasServiceRoleKey,
  nullIfBlank,
  requireAdmin,
  type ActionResult,
  type AdminSupabase,
} from "@/lib/admin-auth";
import { formatStudioDbError } from "@/lib/studio/db-errors";
import { cloneStudioBlock } from "@/lib/studio/registry";
import {
  isReservedCustomSlug,
  normalizeStudioSlug,
  safeParseStudioBlocks,
  STUDIO_PAGE_TAG,
  STUDIO_PAGES_TAG,
  studioBlocksArraySchema,
  type StudioBlock,
  type StudioPageRecord,
  type StudioPageRevisionRecord,
  type StudioPageStatus,
  type StudioPageType,
} from "@/lib/studio/schema";
import {
  DEFAULT_SYSTEM_PAGE_SEEDS,
  getSystemPageSeedBySlug,
  isVirtualSystemPageId,
} from "@/lib/studio/system-pages";
import { isSystemPageSlug } from "@/lib/studio/system-sections";
import { createTemplateBlocks } from "@/lib/studio/templates";

const MAX_REVISIONS_PER_PAGE = 20;

const createStudioPageInputSchema = z.object({
  title: z.string().trim().min(1, "Vui lòng nhập tiêu đề trang.").max(140, "Tiêu đề tối đa 140 ký tự."),
  slug: z.string().trim().min(1, "Vui lòng nhập đường dẫn slug.").max(180),
  templateId: z.enum(["blank", "sales_landing", "service_intro"]).default("blank"),
});

const saveStudioDraftInputSchema = z.object({
  pageId: z.string().uuid("Mã trang không hợp lệ."),
  title: z.string().trim().min(1, "Tiêu đề trang không được để trống.").max(140),
  slug: z.string().trim().min(1, "Slug không được để trống.").max(180),
  seo_title: z.string().trim().max(180).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
  og_image: z.string().trim().max(400).optional().nullable(),
  is_indexable: z.boolean().default(true),
  draft_blocks: studioBlocksArraySchema,
});

const publishStudioPageInputSchema = saveStudioDraftInputSchema.extend({
  note: z.string().trim().max(240).optional().nullable(),
});

const pageIdInputSchema = z.object({
  pageId: z.string().uuid("Mã trang không hợp lệ."),
});

const restoreRevisionInputSchema = z.object({
  pageId: z.string().uuid("Mã trang không hợp lệ."),
  revisionId: z.string().uuid("Mã phiên bản không hợp lệ."),
  mode: z.enum(["draft", "publish"]),
});

function mapDbRowToRecord(row: Record<string, unknown>): StudioPageRecord {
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
    published_blocks:
      row.published_blocks === null || row.published_blocks === undefined
        ? null
        : safeParseStudioBlocks(row.published_blocks),
    updated_at: typeof row.updated_at === "string" ? row.updated_at : new Date().toISOString(),
    published_at: typeof row.published_at === "string" ? row.published_at : null,
  };
}

function getValidationErrorMessage(error: z.ZodError, fallback: string): string {
  const first = error.issues[0];
  if (!first) return fallback;
  return first.message || fallback;
}

function formatStudioActionError(
  error: Parameters<typeof formatStudioDbError>[0],
  fallback: string,
): string {
  return formatStudioDbError(error, fallback, { hasServiceRole: hasServiceRoleKey() });
}

/** Làm mới tức thì cache `"use cache"` (updateTag) và đường dẫn trang công khai (revalidatePath). */
function revalidateStudioPublicCaches(slugs: readonly string[]) {
  updateTag(STUDIO_PAGES_TAG);
  const unique = new Set(slugs.map((s) => s.trim()).filter(Boolean));
  for (const slug of unique) {
    updateTag(STUDIO_PAGE_TAG(slug));
    revalidatePath(slug);
  }
  revalidatePath("/admin/site-builder");
  revalidatePath("/sitemap.xml");
}

async function recordRevisionAndPrune(
  supabase: AdminSupabase,
  pageId: string,
  blocks: readonly StudioBlock[],
  note: string,
) {
  const { error: revError } = await supabase.from("studio_page_revisions").insert({
    page_id: pageId,
    blocks,
    note,
  });

  if (revError) return revError;

  const { data: oldRevs } = await supabase
    .from("studio_page_revisions")
    .select("id")
    .eq("page_id", pageId)
    .order("created_at", { ascending: false })
    .range(MAX_REVISIONS_PER_PAGE, MAX_REVISIONS_PER_PAGE + 200);

  const idsToDelete = (oldRevs ?? [])
    .map((r) => (typeof r.id === "string" ? r.id : ""))
    .filter(Boolean);

  if (idsToDelete.length > 0) {
    await supabase.from("studio_page_revisions").delete().in("id", idsToDelete);
  }

  return null;
}

export async function createStudioPageAction(
  raw: z.input<typeof createStudioPageInputSchema>,
): Promise<ActionResult<StudioPageRecord>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = createStudioPageInputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: getValidationErrorMessage(parsed.error, "Thông tin trang mới chưa hợp lệ."),
    };
  }

  const normalizedSlug = normalizeStudioSlug(parsed.data.slug);
  if (!normalizedSlug || normalizedSlug === "/") {
    return { ok: false, message: "Slug trang mới không hợp lệ (ví dụ: /uu-dai-blinkpay)." };
  }
  if (isReservedCustomSlug(normalizedSlug)) {
    return {
      ok: false,
      message: "Đường dẫn này trùng với trang hệ thống (cua-hang, bai-viet, danh-gia, lien-he, chính sách, admin, api).",
    };
  }

  const draftBlocks = createTemplateBlocks(parsed.data.templateId);
  const now = new Date().toISOString();

  const { data, error } = await auth.supabase
    .from("studio_pages")
    .insert({
      slug: normalizedSlug,
      title: parsed.data.title,
      page_type: "custom",
      seo_title: `${parsed.data.title} | Rửa xe 24h by EZ Wash`,
      seo_description:
        "Giải pháp rửa xe tự phục vụ thanh toán QR BlinkPay của Công ty TNHH EZ Wash. Hotline tư vấn 0818.050.721.",
      og_image: null,
      is_indexable: true,
      status: "draft",
      draft_blocks: draftBlocks,
      published_blocks: null,
      updated_at: now,
    })
    .select("*")
    .single();

  if (error || !data) {
    return {
      ok: false,
      message: formatStudioActionError(error, "Không thể tạo trang mới."),
    };
  }

  revalidatePath("/admin/site-builder");
  return {
    ok: true,
    message: `Đã tạo trang nháp "${parsed.data.title}" (${normalizedSlug}).`,
    data: mapDbRowToRecord(data as Record<string, unknown>),
  };
}

export async function saveStudioDraftAction(
  raw: z.input<typeof saveStudioDraftInputSchema>,
): Promise<ActionResult<StudioPageRecord>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = saveStudioDraftInputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: getValidationErrorMessage(parsed.error, "Nội dung khối hoặc cài đặt SEO chưa hợp lệ."),
    };
  }

  const d = parsed.data;
  const { data: foundById, error: findError } = await auth.supabase
    .from("studio_pages")
    .select("id, slug, page_type")
    .eq("id", d.pageId)
    .maybeSingle();

  if (findError) {
    return { ok: false, message: formatStudioActionError(findError, "Không tìm thấy trang Studio cần lưu.") };
  }

  let existing = foundById;
  const now = new Date().toISOString();

  if (!existing && isSystemPageSlug(d.slug)) {
    const normalizedSystemSlug = d.slug.trim().toLowerCase();
    const { data: foundBySlug, error: slugErr } = await auth.supabase
      .from("studio_pages")
      .select("id, slug, page_type")
      .eq("slug", normalizedSystemSlug)
      .maybeSingle();

    if (slugErr) {
      return { ok: false, message: formatStudioActionError(slugErr, "Không thể kiểm tra trang hệ thống.") };
    }

    if (foundBySlug) {
      existing = foundBySlug;
    } else {
      const seed = getSystemPageSeedBySlug(normalizedSystemSlug);
      const { data: upserted, error: upsertError } = await auth.supabase
        .from("studio_pages")
        .upsert(
          {
            slug: normalizedSystemSlug,
            title: d.title || seed?.title || normalizedSystemSlug,
            page_type: "system",
            seo_title: nullIfBlank(d.seo_title) ?? seed?.seo_title ?? null,
            seo_description: nullIfBlank(d.seo_description) ?? seed?.seo_description ?? null,
            og_image: nullIfBlank(d.og_image),
            is_indexable: true,
            status: "draft",
            draft_blocks: d.draft_blocks,
            published_blocks: null,
            updated_at: now,
          },
          { onConflict: "slug" },
        )
        .select("*")
        .single();

      if (upsertError || !upserted) {
        return { ok: false, message: formatStudioActionError(upsertError, "Không thể khởi tạo bản nháp trang hệ thống.") };
      }

      const record = mapDbRowToRecord(upserted as Record<string, unknown>);
      revalidatePath("/admin/site-builder");
      revalidatePath(`/admin/site-builder/preview/${record.id}`);
      return {
        ok: true,
        message: `Đã lưu bản nháp "${d.title}".`,
        data: record,
      };
    }
  }

  if (!existing) {
    return { ok: false, message: "Không tìm thấy trang Studio cần lưu." };
  }

  const isSystem = existing.page_type === "system" || isSystemPageSlug(String(existing.slug));
  let finalSlug = String(existing.slug);
  if (!isSystem) {
    const normalized = normalizeStudioSlug(d.slug);
    if (!normalized || normalized === "/") {
      return { ok: false, message: "Slug trang tùy chỉnh chưa hợp lệ." };
    }
    if (isReservedCustomSlug(normalized)) {
      return {
        ok: false,
        message: "Slug trùng với trang hệ thống (admin, api, cua-hang, bai-viet, danh-gia, lien-he, chính sách).",
      };
    }
    finalSlug = normalized;
  }

  const { data, error } = await auth.supabase
    .from("studio_pages")
    .update({
      title: d.title,
      slug: finalSlug,
      seo_title: nullIfBlank(d.seo_title),
      seo_description: nullIfBlank(d.seo_description),
      og_image: nullIfBlank(d.og_image),
      is_indexable: isSystem ? true : d.is_indexable,
      draft_blocks: d.draft_blocks,
      updated_at: now,
    })
    .eq("id", existing.id)
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, message: formatStudioActionError(error, "Không thể lưu bản nháp trang Studio.") };
  }

  revalidatePath("/admin/site-builder");
  revalidatePath(`/admin/site-builder/preview/${existing.id}`);
  return {
    ok: true,
    message: `Đã lưu bản nháp "${d.title}".`,
    data: mapDbRowToRecord(data as Record<string, unknown>),
  };
}

export async function publishStudioPageAction(
  raw: z.input<typeof publishStudioPageInputSchema>,
): Promise<ActionResult<StudioPageRecord>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = publishStudioPageInputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: getValidationErrorMessage(parsed.error, "Dữ liệu xuất bản chưa hợp lệ."),
    };
  }

  const d = parsed.data;
  const { data: foundById, error: findError } = await auth.supabase
    .from("studio_pages")
    .select("id, slug, page_type")
    .eq("id", d.pageId)
    .maybeSingle();

  if (findError) {
    return { ok: false, message: formatStudioActionError(findError, "Không tìm thấy trang Studio cần xuất bản.") };
  }

  let existing = foundById;
  const now = new Date().toISOString();

  if (!existing && isSystemPageSlug(d.slug)) {
    const normalizedSystemSlug = d.slug.trim().toLowerCase();
    const { data: foundBySlug, error: slugErr } = await auth.supabase
      .from("studio_pages")
      .select("id, slug, page_type")
      .eq("slug", normalizedSystemSlug)
      .maybeSingle();

    if (slugErr) {
      return { ok: false, message: formatStudioActionError(slugErr, "Không thể kiểm tra trang hệ thống.") };
    }

    if (foundBySlug) {
      existing = foundBySlug;
    } else {
      const seed = getSystemPageSeedBySlug(normalizedSystemSlug);
      const { data: upserted, error: upsertError } = await auth.supabase
        .from("studio_pages")
        .upsert(
          {
            slug: normalizedSystemSlug,
            title: d.title || seed?.title || normalizedSystemSlug,
            page_type: "system",
            seo_title: nullIfBlank(d.seo_title) ?? seed?.seo_title ?? null,
            seo_description: nullIfBlank(d.seo_description) ?? seed?.seo_description ?? null,
            og_image: nullIfBlank(d.og_image),
            is_indexable: true,
            status: "published",
            draft_blocks: d.draft_blocks,
            published_blocks: d.draft_blocks,
            updated_at: now,
            published_at: now,
          },
          { onConflict: "slug" },
        )
        .select("*")
        .single();

      if (upsertError || !upserted) {
        return { ok: false, message: formatStudioActionError(upsertError, "Không thể xuất bản trang hệ thống.") };
      }

      const record = mapDbRowToRecord(upserted as Record<string, unknown>);
      const revError = await recordRevisionAndPrune(
        auth.supabase,
        record.id,
        d.draft_blocks,
        nullIfBlank(d.note) ?? `Xuất bản trang "${d.title}"`,
      );
      revalidateStudioPublicCaches([record.slug]);
      revalidatePath(`/admin/site-builder/preview/${record.id}`);
      return {
        ok: true,
        message: revError
          ? `Đã xuất bản "${d.title}" (${formatStudioActionError(revError, "chưa lưu được bản sao revision")}).`
          : `Đã xuất bản "${d.title}" và lưu lịch sử phiên bản (tối đa ${MAX_REVISIONS_PER_PAGE} bản).`,
        data: record,
      };
    }
  }

  if (!existing) {
    return { ok: false, message: "Không tìm thấy trang Studio cần xuất bản." };
  }

  const isSystem = existing.page_type === "system" || isSystemPageSlug(String(existing.slug));
  let finalSlug = String(existing.slug);
  if (!isSystem) {
    const normalized = normalizeStudioSlug(d.slug);
    if (!normalized || normalized === "/") {
      return { ok: false, message: "Slug trang tùy chỉnh chưa hợp lệ." };
    }
    if (isReservedCustomSlug(normalized)) {
      return {
        ok: false,
        message: "Slug trùng với trang hệ thống (admin, api, cua-hang, bai-viet, danh-gia, lien-he, chính sách).",
      };
    }
    finalSlug = normalized;
  }

  const { data, error } = await auth.supabase
    .from("studio_pages")
    .update({
      title: d.title,
      slug: finalSlug,
      seo_title: nullIfBlank(d.seo_title),
      seo_description: nullIfBlank(d.seo_description),
      og_image: nullIfBlank(d.og_image),
      is_indexable: isSystem ? true : d.is_indexable,
      status: "published",
      draft_blocks: d.draft_blocks,
      published_blocks: d.draft_blocks,
      updated_at: now,
      published_at: now,
    })
    .eq("id", existing.id)
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, message: formatStudioActionError(error, "Không thể xuất bản trang Studio.") };
  }

  const revError = await recordRevisionAndPrune(
    auth.supabase,
    String(existing.id),
    d.draft_blocks,
    nullIfBlank(d.note) ?? `Xuất bản trang "${d.title}"`,
  );

  revalidateStudioPublicCaches([String(existing.slug), finalSlug]);
  revalidatePath(`/admin/site-builder/preview/${existing.id}`);

  return {
    ok: true,
    message: revError
      ? `Đã xuất bản "${d.title}" (${formatStudioActionError(revError, "chưa lưu được bản sao revision")}).`
      : `Đã xuất bản "${d.title}" và lưu lịch sử phiên bản (tối đa ${MAX_REVISIONS_PER_PAGE} bản).`,
    data: mapDbRowToRecord(data as Record<string, unknown>),
  };
}

export async function unpublishStudioPageAction(
  raw: z.input<typeof pageIdInputSchema>,
): Promise<ActionResult<StudioPageRecord>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = pageIdInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Mã trang không hợp lệ." };
  }

  const { data: existing, error: findError } = await auth.supabase
    .from("studio_pages")
    .select("id, slug, page_type, title")
    .eq("id", parsed.data.pageId)
    .maybeSingle();

  if (findError || !existing) {
    return { ok: false, message: formatStudioActionError(findError, "Không tìm thấy trang Studio.") };
  }

  const { data, error } = await auth.supabase
    .from("studio_pages")
    .update({
      status: "draft",
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.pageId)
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, message: formatStudioActionError(error, "Không thể gỡ xuất bản trang Studio.") };
  }

  revalidateStudioPublicCaches([String(existing.slug)]);

  const msg =
    existing.page_type === "system"
      ? `Đã gỡ xuất bản "${existing.title}". Trang công khai đã quay lại giao diện code gốc ngay lập tức.`
      : `Đã chuyển "${existing.title}" về trạng thái Bản nháp.`;

  return {
    ok: true,
    message: msg,
    data: mapDbRowToRecord(data as Record<string, unknown>),
  };
}

export async function duplicateStudioPageAction(
  raw: z.input<typeof pageIdInputSchema>,
): Promise<ActionResult<StudioPageRecord>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = pageIdInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Mã trang không hợp lệ." };
  }

  const { data: source, error: findError } = await auth.supabase
    .from("studio_pages")
    .select("*")
    .eq("id", parsed.data.pageId)
    .maybeSingle();

  if (findError) {
    return { ok: false, message: formatStudioActionError(findError, "Không tìm thấy trang cần nhân bản.") };
  }

  let sourceRecord: StudioPageRecord | null = source
    ? mapDbRowToRecord(source as Record<string, unknown>)
    : null;

  if (!sourceRecord && isVirtualSystemPageId(parsed.data.pageId)) {
    sourceRecord = DEFAULT_SYSTEM_PAGE_SEEDS.find((s) => s.id === parsed.data.pageId) ?? null;
  }

  if (!sourceRecord) {
    return { ok: false, message: "Không tìm thấy trang cần nhân bản." };
  }

  const clonedBlocks = sourceRecord.draft_blocks.map((block) => cloneStudioBlock(block));

  const baseName = sourceRecord.slug === "/"
    ? "trang-chu"
    : sourceRecord.slug.replace(/^\/+/, "");

  const { data: existingSlugsRows, error: slugsError } = await auth.supabase
    .from("studio_pages")
    .select("slug");
  if (slugsError) {
    return {
      ok: false,
      message: formatStudioActionError(slugsError, "Không thể kiểm tra danh sách slug khi nhân bản trang."),
    };
  }
  const usedSlugs = new Set(
    (existingSlugsRows ?? []).map((r) => String(r.slug ?? "").toLowerCase()),
  );

  let candidate = `/${baseName}-ban-sao`;
  let counter = 2;
  while ((usedSlugs.has(candidate) || isReservedCustomSlug(candidate)) && counter < 50) {
    candidate = `/${baseName}-ban-sao-${counter}`;
    counter += 1;
  }
  if (usedSlugs.has(candidate) || isReservedCustomSlug(candidate)) {
    candidate = `/${baseName}-${Date.now().toString(36)}`;
  }

  const now = new Date().toISOString();
  const { data, error } = await auth.supabase
    .from("studio_pages")
    .insert({
      slug: candidate,
      title: `${sourceRecord.title} (Bản sao)`,
      page_type: "custom",
      seo_title: sourceRecord.seo_title,
      seo_description: sourceRecord.seo_description,
      og_image: sourceRecord.og_image,
      is_indexable: true,
      status: "draft",
      draft_blocks: clonedBlocks,
      published_blocks: null,
      updated_at: now,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false, message: formatStudioActionError(error, "Không thể nhân bản trang Studio.") };
  }

  revalidatePath("/admin/site-builder");
  return {
    ok: true,
    message: `Đã nhân bản thành trang nháp "${sourceRecord.title} (Bản sao)" (${candidate}).`,
    data: mapDbRowToRecord(data as Record<string, unknown>),
  };
}

export async function deleteStudioPageAction(
  raw: z.input<typeof pageIdInputSchema>,
): Promise<ActionResult<{ deletedId: string }>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = pageIdInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Mã trang không hợp lệ." };
  }

  if (isVirtualSystemPageId(parsed.data.pageId)) {
    return {
      ok: false,
      message:
        "Không thể xóa trang hệ thống. Hãy dùng nút Chuyển về giao diện gốc (gỡ xuất bản) nếu muốn quay lại giao diện code gốc.",
    };
  }

  const { data: existing, error: findError } = await auth.supabase
    .from("studio_pages")
    .select("id, slug, title, page_type, status")
    .eq("id", parsed.data.pageId)
    .maybeSingle();

  if (findError || !existing) {
    return { ok: false, message: formatStudioActionError(findError, "Không tìm thấy trang cần xóa.") };
  }

  if (existing.page_type === "system" || isSystemPageSlug(String(existing.slug))) {
    return {
      ok: false,
      message:
        "Không thể xóa trang hệ thống. Hãy dùng nút Chuyển về giao diện gốc (gỡ xuất bản) nếu muốn quay lại giao diện code gốc.",
    };
  }

  if (existing.status === "published") {
    return {
      ok: false,
      message: "Trang đang xuất bản. Vui lòng gỡ xuất bản về Bản nháp trước khi xóa.",
    };
  }

  const { error } = await auth.supabase
    .from("studio_pages")
    .delete()
    .eq("id", parsed.data.pageId);

  if (error) {
    return { ok: false, message: formatStudioActionError(error, "Không thể xóa trang Studio.") };
  }

  revalidateStudioPublicCaches([String(existing.slug)]);
  return {
    ok: true,
    message: `Đã xóa trang nháp "${existing.title}".`,
    data: { deletedId: parsed.data.pageId },
  };
}

export async function listStudioRevisionsAction(
  raw: z.input<typeof pageIdInputSchema>,
): Promise<ActionResult<StudioPageRevisionRecord[]>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = pageIdInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Mã trang không hợp lệ." };
  }

  const { data, error } = await auth.supabase
    .from("studio_page_revisions")
    .select("*")
    .eq("page_id", parsed.data.pageId)
    .order("created_at", { ascending: false })
    .limit(MAX_REVISIONS_PER_PAGE);

  if (error) {
    return { ok: false, message: formatStudioActionError(error, "Không thể tải lịch sử phiên bản.") };
  }

  const list: StudioPageRevisionRecord[] = (data ?? []).map((row) => ({
    id: String(row.id ?? ""),
    page_id: String(row.page_id ?? ""),
    blocks: safeParseStudioBlocks(row.blocks),
    note: typeof row.note === "string" ? row.note : null,
    created_at: typeof row.created_at === "string" ? row.created_at : new Date().toISOString(),
  }));

  return { ok: true, message: "Đã tải lịch sử phiên bản.", data: list };
}

export async function restoreStudioRevisionAction(
  raw: z.input<typeof restoreRevisionInputSchema>,
): Promise<ActionResult<StudioPageRecord>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = restoreRevisionInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Thông tin khôi phục không hợp lệ." };
  }

  const { pageId, revisionId, mode } = parsed.data;

  const [pageRes, revRes] = await Promise.all([
    auth.supabase.from("studio_pages").select("*").eq("id", pageId).maybeSingle(),
    auth.supabase
      .from("studio_page_revisions")
      .select("*")
      .eq("id", revisionId)
      .eq("page_id", pageId)
      .maybeSingle(),
  ]);

  if (pageRes.error || !pageRes.data) {
    return { ok: false, message: formatStudioActionError(pageRes.error, "Không tìm thấy trang Studio.") };
  }
  if (revRes.error || !revRes.data) {
    return { ok: false, message: formatStudioActionError(revRes.error, "Không tìm thấy bản lưu lịch sử cần khôi phục.") };
  }

  const validatedBlocks = studioBlocksArraySchema.safeParse(revRes.data.blocks);
  if (!validatedBlocks.success) {
    return { ok: false, message: "Dữ liệu bản lưu lịch sử không còn khớp cấu trúc block hiện tại." };
  }

  const now = new Date().toISOString();
  const updatePayload =
    mode === "publish"
      ? {
          draft_blocks: validatedBlocks.data,
          published_blocks: validatedBlocks.data,
          status: "published" as const,
          published_at: now,
          updated_at: now,
        }
      : {
          draft_blocks: validatedBlocks.data,
          updated_at: now,
        };

  const { data: updated, error: updateError } = await auth.supabase
    .from("studio_pages")
    .update(updatePayload)
    .eq("id", pageId)
    .select("*")
    .single();

  if (updateError || !updated) {
    return { ok: false, message: formatStudioActionError(updateError, "Không thể khôi phục phiên bản.") };
  }

  const record = mapDbRowToRecord(updated as Record<string, unknown>);

  if (mode === "publish") {
    const revError = await recordRevisionAndPrune(
      auth.supabase,
      pageId,
      validatedBlocks.data,
      `Khôi phục & xuất bản từ bản lưu (${typeof revRes.data.note === "string" ? revRes.data.note : "lịch sử"})`,
    );
    revalidateStudioPublicCaches([record.slug]);
    revalidatePath(`/admin/site-builder/preview/${pageId}`);
    return {
      ok: true,
      message: revError
        ? `Đã khôi phục và xuất bản ngay trang "${record.title}" (${formatStudioActionError(revError, "chưa lưu được bản sao revision")}).`
        : `Đã khôi phục và xuất bản ngay trang "${record.title}".`,
      data: record,
    };
  }

  revalidatePath("/admin/site-builder");
  revalidatePath(`/admin/site-builder/preview/${pageId}`);
  return {
    ok: true,
    message: `Đã khôi phục bản lưu vào Bản nháp của "${record.title}".`,
    data: record,
  };
}

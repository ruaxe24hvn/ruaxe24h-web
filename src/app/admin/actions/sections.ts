"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { formatDbError, requireAdmin, type ActionResult } from "@/lib/admin-auth";

const sectionToggleSchema = z.object({
  key: z.string().trim().min(1).max(100),
  page: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(120),
  sort_order: z.number().int().min(0).max(999),
  show_desktop: z.boolean(),
  show_mobile: z.boolean(),
});

const sectionConfigSchema = z.object({
  key: z.string().trim().min(1).max(100),
  page: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(120),
  sort_order: z.number().int().min(0).max(999),
  show_desktop: z.boolean().optional(),
  show_mobile: z.boolean().optional(),
  config: z.record(z.string(), z.union([z.string().max(1000), z.null()])),
});

export type SectionToggleInput = z.infer<typeof sectionToggleSchema>;
export type SectionConfigInput = z.infer<typeof sectionConfigSchema>;

function revalidateSectionPaths(page: string) {
  updateTag("page_sections");
  updateTag(`page_sections:${page}`);
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/site-builder");
  revalidatePath("/admin/sections");
  revalidatePath("/admin/pages");
}

export async function toggleSectionVisibilityAction(raw: SectionToggleInput): Promise<ActionResult> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = sectionToggleSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Dữ liệu khối hiển thị chưa hợp lệ." };
  }

  const d = parsed.data;
  const { error } = await auth.supabase.from("page_sections").upsert(
    {
      key: d.key,
      page: d.page,
      label: d.label,
      sort_order: d.sort_order,
      show_desktop: d.show_desktop,
      show_mobile: d.show_mobile,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );

  if (error) return { ok: false, message: formatDbError(error, "Không thể cập nhật trạng thái hiển thị.") };

  revalidateSectionPaths(d.page);
  return { ok: true, message: `Đã cập nhật hiển thị cho khối "${d.label}".` };
}

/**
 * Lưu cấu hình `config` JSONB của một khối cụ thể (ví dụ 2 ảnh khối Mô hình vận hành `home_models`)
 * mà vẫn giữ nguyên các khóa `config` và trạng thái ẩn/hiện hiện có.
 */
export async function updateSectionConfigAction(
  raw: SectionConfigInput,
): Promise<ActionResult<Record<string, unknown>>> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = sectionConfigSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Dữ liệu cấu hình khối chưa hợp lệ." };
  }

  const d = parsed.data;
  const { data: existing } = await auth.supabase
    .from("page_sections")
    .select("show_desktop, show_mobile, config")
    .eq("key", d.key)
    .maybeSingle();

  const prevCfg =
    existing?.config && typeof existing.config === "object" && !Array.isArray(existing.config)
      ? (existing.config as Record<string, unknown>)
      : {};

  const mergedConfig: Record<string, unknown> = { ...prevCfg };
  for (const [k, v] of Object.entries(d.config)) {
    const cleaned = typeof v === "string" ? v.trim() : null;
    mergedConfig[k] = cleaned ? cleaned : null;
  }

  const { error } = await auth.supabase.from("page_sections").upsert(
    {
      key: d.key,
      page: d.page,
      label: d.label,
      sort_order: d.sort_order,
      show_desktop: d.show_desktop ?? existing?.show_desktop ?? true,
      show_mobile: d.show_mobile ?? existing?.show_mobile ?? true,
      config: mergedConfig,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );

  if (error) {
    return { ok: false, message: formatDbError(error, "Không thể lưu cấu hình hình ảnh cho khối.") };
  }

  revalidateSectionPaths(d.page);
  return { ok: true, message: `Đã lưu cấu hình cho khối "${d.label}".`, data: mergedConfig };
}

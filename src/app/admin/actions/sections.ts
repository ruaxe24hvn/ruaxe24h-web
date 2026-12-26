"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { formatDbError, requireAdmin, type ActionResult } from "@/lib/admin-auth";
import { GLOBAL_SECTION_KEYS } from "@/lib/default-data";

const sectionToggleSchema = z.object({
  key: z.enum(GLOBAL_SECTION_KEYS),
  page: z.literal("global"),
  label: z.string().trim().min(1).max(120),
  sort_order: z.number().int().min(0).max(999),
  show_desktop: z.boolean(),
  show_mobile: z.boolean(),
});

export type SectionToggleInput = z.infer<typeof sectionToggleSchema>;

function revalidateSectionPaths() {
  updateTag("page_sections");
  updateTag("page_sections:global");
  revalidatePath("/", "layout");
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
}

export async function toggleSectionVisibilityAction(raw: SectionToggleInput): Promise<ActionResult> {
  const auth = await requireAdmin("manage_site");
  if (!auth.ok) return auth;

  const parsed = sectionToggleSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Chỉ hỗ trợ bật/tắt 3 thành phần khung toàn trang (Header / Footer / Nút nổi)." };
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

  revalidateSectionPaths();
  return { ok: true, message: `Đã cập nhật hiển thị cho "${d.label}".` };
}

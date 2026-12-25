"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { formatDbError, requireAdmin, type ActionResult } from "@/lib/admin-auth";

const leadStatusSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["new", "contacted", "closed"]),
});

export type LeadStatus = z.infer<typeof leadStatusSchema>["status"];

export async function updateLeadStatusAction(id: string, status: LeadStatus): Promise<ActionResult> {
  const auth = await requireAdmin("manage_leads");
  if (!auth.ok) return auth;

  const parsed = leadStatusSchema.safeParse({ id, status });
  if (!parsed.success) {
    return { ok: false, message: "Trạng thái khách hàng không hợp lệ." };
  }

  const { error } = await auth.supabase
    .from("leads")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);

  if (error) return { ok: false, message: formatDbError(error, "Không thể cập nhật trạng thái khách hàng.") };

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  return { ok: true, message: "Đã cập nhật trạng thái xử lý khách hàng." };
}

export async function deleteLeadAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin("manage_leads");
  if (!auth.ok) return auth;

  if (!id.trim()) return { ok: false, message: "Thiếu mã khách hàng cần xóa." };

  const { error } = await auth.supabase.from("leads").delete().eq("id", id);
  if (error) return { ok: false, message: formatDbError(error, "Không thể xóa bản ghi này.") };

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  return { ok: true, message: "Đã xóa bản ghi spam khỏi danh sách." };
}

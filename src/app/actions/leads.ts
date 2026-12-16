"use server";

import { after } from "next/server";
import { z } from "zod";
import { sendLeadNotifications } from "@/lib/notify";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { LeadInsert } from "@/types/database";

export interface LeadActionState {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<string, string>>;
}

const optionalText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" ? v.trim() : ""),
    z.string().max(max).optional().transform((v) => (v ? v : null)),
  );

const leadSchema = z.object({
  full_name: z.string().trim().min(2, "Vui lòng nhập họ tên (tối thiểu 2 ký tự).").max(120),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s.-]/g, ""))
    .refine((v) => /^\+?\d{9,15}$/.test(v), "Số điện thoại chưa hợp lệ."),
  email: z.preprocess(
    (v) => (typeof v === "string" ? v.trim() : ""),
    z.union([z.literal(""), z.string().email("Địa chỉ email chưa hợp lệ.")]).transform((v) => v || null),
  ),
  province: optionalText(100),
  department: optionalText(80),
  interest: optionalText(160),
  budget: optionalText(80),
  message: optionalText(2000),
  source_page: optionalText(200),
});

function extractRawInput(
  first: FormData | Record<string, unknown> | LeadActionState | null,
  second?: FormData,
): Record<string, unknown> {
  const source = second instanceof FormData ? second : first;
  if (source instanceof FormData) {
    return Object.fromEntries(Array.from(source.entries()).map(([k, v]) => [k, String(v)]));
  }
  return source && typeof source === "object" ? (source as Record<string, unknown>) : {};
}

export async function submitLeadAction(
  first: FormData | Record<string, unknown> | LeadActionState | null,
  second?: FormData,
): Promise<LeadActionState> {
  const raw = extractRawInput(first, second);

  // Chống spam bằng honeypot trước khi chạy validate hoặc gọi DB.
  const honeypot = String(raw.website ?? raw.company_url ?? "").trim();
  if (honeypot.length > 0) {
    return { ok: true, message: "Cảm ơn bạn đã gửi thông tin. Chúng tôi sẽ liên hệ sớm nhất." };
  }

  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<string, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Vui lòng kiểm tra lại thông tin đã nhập.", fieldErrors };
  }

  const payload: LeadInsert = { ...parsed.data, status: "new" };
  const supabase = await createSupabaseServer();
  if (!supabase) {
    return { ok: false, message: "Hệ thống đang bảo trì. Vui lòng gọi hotline 0818.050.721." };
  }

  const { error } = await supabase.from("leads").insert(payload);
  if (error) {
    return {
      ok: false,
      message: "Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi hotline 0818.050.721.",
    };
  }

  // Gửi thông báo bất đồng bộ sau khi trả kết quả để form phản hồi tức thì.
  after(() => sendLeadNotifications(payload));

  return {
    ok: true,
    message: "Đã tiếp nhận yêu cầu tư vấn. Đội ngũ Rửa xe 24h sẽ liên hệ trong thời gian sớm nhất.",
  };
}

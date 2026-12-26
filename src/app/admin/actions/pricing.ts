"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { executeResilientWrite, formatDbError, nullIfBlank, requireAdmin, type ActionResult } from "@/lib/admin-auth";
import { PRICING_TYPE_META, slugifyVi } from "@/lib/admin-helpers";
import { formatVnd } from "@/lib/page-helpers";
import type { PricingAddon, PricingPackage } from "@/types/database";

const packageSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Vui lòng nhập tên gói.").max(120),
  slug: z.string().trim().max(120).default(""),
  badge: z.string().trim().max(60).default(""),
  prefix: z.string().trim().max(40).default(""),
  price: z.number().min(0, "Giá gói không được âm.").nullable(),
  price_label: z.string().trim().max(80).default(""),
  unit: z.string().trim().max(40).default("/ máy"),
  description: z.string().trim().max(400).default(""),
  features: z.array(z.string().trim().min(1)).default([]),
  is_popular: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(1),
});

const addonSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Vui lòng nhập tên tùy chọn.").max(140),
  category: z.string().trim().min(1).max(60),
  price: z.number().min(0, "Giá không được âm.").nullable(),
  pricing_type: z.enum(["per_machine", "one_time", "monthly"]),
  description: z.string().trim().max(300).default(""),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(999).default(10),
});

export type PricingPackageInput = z.infer<typeof packageSchema>;
export type PricingAddonInput = z.infer<typeof addonSchema>;

function revalidatePricing() {
  updateTag("pricing");
  revalidatePath("/san-pham");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/site-builder");
  revalidatePath("/admin/products");
}

export async function savePricingPackageAction(raw: PricingPackageInput): Promise<ActionResult<PricingPackage>> {
  const auth = await requireAdmin("manage_products");
  if (!auth.ok) return auth;

  const parsed = packageSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu gói giá chưa hợp lệ." };
  }

  const d = parsed.data;
  const priceLabel =
    d.price_label.trim() || (d.price && d.price > 0 ? formatVnd(d.price) : "Liên hệ báo giá");

  const payload: Record<string, unknown> = {
    name: d.name,
    slug: slugifyVi(d.slug || d.name) || "goi",
    badge: nullIfBlank(d.badge),
    prefix: nullIfBlank(d.prefix),
    price: d.price && d.price > 0 ? d.price : 0,
    price_label: priceLabel,
    unit: d.unit.trim() || "/ máy",
    description: nullIfBlank(d.description),
    features: d.features,
    is_popular: d.is_popular,
    is_active: d.is_active,
    sort_order: d.sort_order,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await executeResilientWrite<PricingPackage>(payload, async (body) =>
    d.id
      ? auth.supabase.from("pricing_packages").update(body).eq("id", d.id).select("*").single()
      : auth.supabase.from("pricing_packages").insert(body).select("*").single(),
  );

  if (error || !data) return { ok: false, message: formatDbError(error, "Không thể lưu gói cấu hình.") };

  revalidatePricing();
  return { ok: true, message: d.id ? "Đã cập nhật gói cấu hình." : "Đã thêm gói cấu hình mới.", data };
}

export async function deletePricingPackageAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin("manage_products");
  if (!auth.ok) return auth;

  const { error } = await auth.supabase.from("pricing_packages").delete().eq("id", id);
  if (error) return { ok: false, message: formatDbError(error, "Không thể xóa gói cấu hình.") };

  revalidatePricing();
  return { ok: true, message: "Đã xóa gói cấu hình." };
}

export async function savePricingAddonAction(raw: PricingAddonInput): Promise<ActionResult<PricingAddon>> {
  const auth = await requireAdmin("manage_products");
  if (!auth.ok) return auth;

  const parsed = addonSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu tùy chọn chưa hợp lệ." };
  }

  const d = parsed.data;
  const unit = PRICING_TYPE_META[d.pricing_type].unit;
  const numericPrice = d.price && d.price > 0 ? d.price : 0;
  const priceLabel = numericPrice > 0 ? formatVnd(numericPrice) : "Liên hệ";

  const payload: Record<string, unknown> = {
    name: d.name,
    category: d.category,
    group: d.category,
    price: numericPrice,
    price_label: priceLabel,
    unit,
    pricing_type: d.pricing_type,
    description: nullIfBlank(d.description),
    is_active: d.is_active,
    sort_order: d.sort_order,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await executeResilientWrite<PricingAddon>(payload, async (body) =>
    d.id
      ? auth.supabase.from("pricing_addons").update(body).eq("id", d.id).select("*").single()
      : auth.supabase.from("pricing_addons").insert(body).select("*").single(),
  );

  if (error || !data) return { ok: false, message: formatDbError(error, "Không thể lưu tùy chọn mua thêm.") };

  revalidatePricing();
  return { ok: true, message: d.id ? "Đã cập nhật tùy chọn mua thêm." : "Đã thêm tùy chọn mua thêm.", data };
}

export async function deletePricingAddonAction(id: string): Promise<ActionResult> {
  const auth = await requireAdmin("manage_products");
  if (!auth.ok) return auth;

  const { error } = await auth.supabase.from("pricing_addons").delete().eq("id", id);
  if (error) return { ok: false, message: formatDbError(error, "Không thể xóa tùy chọn.") };

  revalidatePricing();
  return { ok: true, message: "Đã xóa tùy chọn mua thêm." };
}

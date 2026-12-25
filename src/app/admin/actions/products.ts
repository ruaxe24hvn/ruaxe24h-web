"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { executeResilientWrite, formatDbError, nullIfBlank, requireAdmin, type ActionResult } from "@/lib/admin-auth";
import { slugifyVi } from "@/lib/admin-helpers";
import { formatVnd } from "@/lib/page-helpers";
import type { Product } from "@/types/database";

const productSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Vui lòng nhập tên sản phẩm.").max(180),
  slug: z.string().trim().max(180).default(""),
  sku: z.string().trim().max(80).default(""),
  category: z.string().trim().min(1, "Vui lòng chọn danh mục.").max(80),
  price: z.number().min(0, "Giá không được âm."),
  price_label: z.string().trim().max(120).default(""),
  unit: z.string().trim().max(40).default("bộ"),
  warranty_months: z.number().int().min(0).max(120),
  spare_parts_policy: z.string().trim().max(400).default(""),
  short_desc: z.string().trim().max(400).default(""),
  description: z.string().trim().max(4000).default(""),
  specs: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
  image_public_id: z.string().trim().max(1000).default(""),
  gallery_public_ids: z.array(z.string().trim().max(1000)).max(8).default([]),
  is_new: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().min(0).max(9999).default(10),
});

export type ProductInput = z.infer<typeof productSchema>;

function revalidateProducts(slug?: string) {
  updateTag("products");
  if (slug) updateTag(`product:${slug}`);
  revalidatePath("/cua-hang");
  revalidatePath("/cua-hang/[slug]", "page");
  if (slug) revalidatePath(`/cua-hang/${slug}`);
  revalidatePath("/san-pham");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/site-builder");
  revalidatePath("/admin/products");
  revalidatePath("/admin/pages");
}

export async function saveProductAction(raw: ProductInput): Promise<ActionResult<Product>> {
  const auth = await requireAdmin("manage_products");
  if (!auth.ok) return auth;

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu sản phẩm chưa hợp lệ." };
  }

  const d = parsed.data;
  const slug = slugifyVi(d.slug || d.name);
  if (!slug) return { ok: false, message: "Không thể tạo đường dẫn (slug) từ tên sản phẩm." };

  const cleanUnit = d.unit.trim();
  const customPriceLabel = d.price_label.trim();
  const priceLabel =
    customPriceLabel ||
    (d.price > 0 ? `${formatVnd(d.price)}${cleanUnit ? ` / ${cleanUnit}` : ""}` : "Liên hệ báo giá");

  const cleanSpecs = Object.fromEntries(
    Object.entries(d.specs).filter(([k, v]) => k.trim() !== "" && String(v).trim() !== ""),
  );
  const cleanGallery = Array.from(
    new Set(d.gallery_public_ids.map((id) => id.trim()).filter(Boolean)),
  ).slice(0, 8);

  const payload: Record<string, unknown> = {
    name: d.name,
    slug,
    sku: nullIfBlank(d.sku.toUpperCase()),
    category: d.category,
    price: d.price,
    price_label: priceLabel,
    unit: nullIfBlank(cleanUnit),
    warranty_months: d.warranty_months,
    spare_parts_policy: nullIfBlank(d.spare_parts_policy),
    short_desc: nullIfBlank(d.short_desc),
    description: nullIfBlank(d.description),
    specs: Object.keys(cleanSpecs).length > 0 ? cleanSpecs : null,
    image_public_id: nullIfBlank(d.image_public_id),
    gallery_public_ids: cleanGallery.length > 0 ? cleanGallery : null,
    is_new: d.is_new,
    is_featured: d.is_featured,
    is_active: d.is_active,
    sort_order: d.sort_order,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await executeResilientWrite<Product>(payload, async (body) =>
    d.id
      ? auth.supabase.from("products").update(body).eq("id", d.id).select("*").single()
      : auth.supabase.from("products").insert(body).select("*").single(),
  );

  if (error || !data) return { ok: false, message: formatDbError(error, "Không thể lưu sản phẩm.") };

  revalidateProducts(slug);
  return { ok: true, message: d.id ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm mới.", data };
}

export async function deleteProductAction(id: string, slug?: string): Promise<ActionResult> {
  const auth = await requireAdmin("manage_products");
  if (!auth.ok) return auth;
  if (!id.trim()) return { ok: false, message: "Thiếu mã sản phẩm cần xóa." };

  const { error } = await auth.supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false, message: formatDbError(error, "Không thể xóa sản phẩm.") };

  revalidateProducts(slug);
  return { ok: true, message: "Đã xóa sản phẩm và làm mới cửa hàng." };
}

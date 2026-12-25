"use server";

import { revalidatePath, updateTag } from "next/cache";
import { executeResilientWrite, formatDbError, nullIfBlank, requireAdmin, type ActionResult } from "@/lib/admin-auth";
import {
  faqSchema,
  reviewSchema,
  stationSchema,
  videoSchema,
  type FaqInput,
  type ReviewInput,
  type StationInput,
  type VideoInput,
} from "@/lib/admin-content-schemas";
import { extractYouTubeVideoId } from "@/lib/admin-helpers";
import { resolveMapsLink } from "@/lib/maps-link";
import type { FaqItem, Review, Station, VideoItem } from "@/types/database";

export type { FaqInput, ReviewInput, StationInput, VideoInput };

function revalidateContent(table: "stations" | "reviews" | "videos" | "faqs", scope?: string) {
  updateTag(table);
  if (table === "faqs" && scope) updateTag(`faqs:${scope}`);
  revalidatePath("/");
  revalidatePath("/san-pham");
  revalidatePath("/cua-hang");
  revalidatePath("/danh-gia");
  revalidatePath("/lien-he");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/site-builder");
  revalidatePath("/admin/content");
  revalidatePath("/admin/pages");
}

export async function saveStationAction(raw: StationInput): Promise<ActionResult<Station>> {
  const auth = await requireAdmin("manage_content");
  if (!auth.ok) return auth;
  const parsed = stationSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  const d = parsed.data;
  if (d.maps_url && !/^https:\/\//i.test(d.maps_url)) {
    return { ok: false, message: "Link Google Maps phải bắt đầu bằng https://" };
  }
  const point = d.maps_url ? await resolveMapsLink(d.maps_url) : null;
  const body = {
    name: d.name, address: d.address, district: nullIfBlank(d.district), province: nullIfBlank(d.province),
    maps_url: nullIfBlank(d.maps_url), phone: nullIfBlank(d.phone), bays_count: d.bays_count,
    status: nullIfBlank(d.status), image_public_id: nullIfBlank(d.image_public_id),
    is_active: d.is_active, sort_order: d.sort_order, lat: point?.lat ?? null, lng: point?.lng ?? null,
  };
  const { data, error } = await executeResilientWrite<Station>(body, async (p) =>
    d.id ? auth.supabase.from("stations").update(p).eq("id", d.id).select("*").single() : auth.supabase.from("stations").insert(p).select("*").single(),
  );
  if (error || !data) return { ok: false, message: formatDbError(error, "Không thể lưu điểm vận hành.") };
  revalidateContent("stations");
  if (point && data.lat !== point.lat) {
    return { ok: true, message: "Đã lưu điểm, nhưng chưa lưu được tọa độ vì cơ sở dữ liệu thiếu cột lat, lng.", data };
  }
  if (!point && d.maps_url) {
    return { ok: true, message: "Đã lưu điểm, nhưng link này không có vị trí chính xác nên sẽ ghim theo địa chỉ. Hãy mở link trên máy tính, bấm vào địa điểm rồi chép link trên thanh địa chỉ.", data };
  }
  return { ok: true, message: "Đã lưu điểm vận hành.", data };
}

export async function saveReviewAction(raw: ReviewInput): Promise<ActionResult<Review>> {
  const auth = await requireAdmin("manage_content");
  if (!auth.ok) return auth;
  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  const d = parsed.data;
  const body = {
    customer_name: d.customer_name, role_or_location: nullIfBlank(d.role_or_location),
    station_name: nullIfBlank(d.station_name), rating: d.rating, content: d.content,
    avatar_public_id: nullIfBlank(d.avatar_public_id), is_featured: d.is_featured,
    is_active: d.is_active, sort_order: d.sort_order,
  };
  const { data, error } = await executeResilientWrite<Review>(body, async (p) =>
    d.id ? auth.supabase.from("reviews").update(p).eq("id", d.id).select("*").single() : auth.supabase.from("reviews").insert(p).select("*").single(),
  );
  if (error || !data) return { ok: false, message: formatDbError(error, "Không thể lưu đánh giá.") };
  revalidateContent("reviews");
  return { ok: true, message: "Đã lưu đánh giá khách hàng.", data };
}

export async function saveVideoAction(raw: VideoInput): Promise<ActionResult<VideoItem>> {
  const auth = await requireAdmin("manage_content");
  if (!auth.ok) return auth;
  const parsed = videoSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  const d = parsed.data;
  const ytId = extractYouTubeVideoId(d.youtube_url);
  if (!ytId) return { ok: false, message: "Đường dẫn YouTube chưa đúng định dạng (không tách được video ID)." };
  const body = {
    title: d.title, description: nullIfBlank(d.description), youtube_id: ytId,
    youtube_url: `https://www.youtube.com/watch?v=${ytId}`,
    thumbnail_public_id: nullIfBlank(d.thumbnail_public_id), duration: nullIfBlank(d.duration),
    is_featured: d.is_featured, is_active: d.is_active, sort_order: d.sort_order,
  };
  const { data, error } = await executeResilientWrite<VideoItem>(body, async (p) =>
    d.id ? auth.supabase.from("videos").update(p).eq("id", d.id).select("*").single() : auth.supabase.from("videos").insert(p).select("*").single(),
  );
  if (error || !data) return { ok: false, message: formatDbError(error, "Không thể lưu video YouTube.") };
  revalidateContent("videos");
  return { ok: true, message: "Đã lưu video YouTube.", data };
}

export async function saveFaqAction(raw: FaqInput): Promise<ActionResult<FaqItem>> {
  const auth = await requireAdmin("manage_content");
  if (!auth.ok) return auth;
  const parsed = faqSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu chưa hợp lệ." };
  const d = parsed.data;
  const body = {
    scope: d.scope, question: d.question, answer: d.answer,
    is_active: d.is_active, sort_order: d.sort_order, updated_at: new Date().toISOString(),
  };
  const { data, error } = await executeResilientWrite<FaqItem>(body, async (p) =>
    d.id ? auth.supabase.from("faqs").update(p).eq("id", d.id).select("*").single() : auth.supabase.from("faqs").insert(p).select("*").single(),
  );
  if (error || !data) return { ok: false, message: formatDbError(error, "Không thể lưu câu hỏi thường gặp.") };
  revalidateContent("faqs", d.scope);
  return { ok: true, message: "Đã lưu câu hỏi thường gặp.", data };
}

export async function deleteContentItemAction(
  table: "stations" | "reviews" | "videos" | "faqs",
  id: string,
  scope?: string,
): Promise<ActionResult> {
  const auth = await requireAdmin("manage_content");
  if (!auth.ok) return auth;
  const { error } = await auth.supabase.from(table).delete().eq("id", id);
  if (error) return { ok: false, message: formatDbError(error, "Không thể xóa mục đã chọn.") };
  revalidateContent(table, scope);
  return { ok: true, message: "Đã xóa mục và cập nhật dữ liệu trang web." };
}

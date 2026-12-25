"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { executeResilientWrite, formatDbError, nullIfBlank, requireAdmin, type ActionResult } from "@/lib/admin-auth";
import { slugifyVi } from "@/lib/admin-helpers";
import type { Post } from "@/types/database";

const postSchema = z.object({
  id: z.string().trim().optional(),
  title: z.string().trim().min(3, "Vui lòng nhập tiêu đề bài viết.").max(220),
  slug: z.string().trim().max(220).default(""),
  topic: z.string().trim().min(1, "Vui lòng chọn chủ đề.").max(80),
  excerpt: z.string().trim().max(500).default(""),
  content_md: z.string().trim().min(10, "Vui lòng nhập nội dung Markdown bài viết.").max(50000),
  cover_public_id: z.string().trim().max(1000).default(""),
  author: z.string().trim().max(100).default("Đội ngũ Rửa xe 24h"),
  read_time_minutes: z.number().int().min(1).max(120).default(5),
  is_roadmap: z.boolean().default(false),
  roadmap_step: z.number().int().min(1).max(4).nullable().default(null),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  published_at: z.string().trim().nullable().optional(),
});

export type PostInput = z.infer<typeof postSchema>;

function revalidatePosts(slug?: string) {
  updateTag("posts");
  updateTag("posts:all");
  updateTag("roadmap");
  if (slug) updateTag(`post:${slug}`);
  revalidatePath("/bai-viet");
  revalidatePath("/bai-viet/[slug]", "page");
  if (slug) revalidatePath(`/bai-viet/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/site-builder");
  revalidatePath("/admin/posts");
  revalidatePath("/admin/pages");
}

export async function savePostAction(raw: PostInput): Promise<ActionResult<Post>> {
  const auth = await requireAdmin("manage_content");
  if (!auth.ok) return auth;

  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Dữ liệu bài viết chưa hợp lệ." };
  }

  const d = parsed.data;
  const slug = slugifyVi(d.slug || d.title);
  if (!slug) return { ok: false, message: "Không thể tạo đường dẫn (slug) từ tiêu đề bài viết." };

  const nowIso = new Date().toISOString();
  const payload: Record<string, unknown> = {
    title: d.title,
    slug,
    category: d.topic,
    topic: d.topic,
    excerpt: nullIfBlank(d.excerpt),
    content: d.content_md,
    content_md: d.content_md,
    cover_public_id: nullIfBlank(d.cover_public_id),
    author: nullIfBlank(d.author) ?? "Đội ngũ Rửa xe 24h",
    read_time_minutes: d.read_time_minutes,
    is_roadmap: d.is_roadmap && Boolean(d.roadmap_step),
    roadmap_step: d.is_roadmap ? d.roadmap_step : null,
    is_featured: d.is_featured,
    is_published: d.is_published,
    published_at: d.is_published ? (d.published_at || nowIso) : null,
    updated_at: nowIso,
  };

  const { data, error } = await executeResilientWrite<Post>(payload, async (body) =>
    d.id
      ? auth.supabase.from("posts").update(body).eq("id", d.id).select("*").single()
      : auth.supabase.from("posts").insert(body).select("*").single(),
  );

  if (error || !data) return { ok: false, message: formatDbError(error, "Không thể lưu bài viết.") };

  revalidatePosts(slug);
  return { ok: true, message: d.id ? "Đã cập nhật bài viết." : "Đã tạo bài viết mới.", data };
}

export async function deletePostAction(id: string, slug?: string): Promise<ActionResult> {
  const auth = await requireAdmin("manage_content");
  if (!auth.ok) return auth;
  if (!id.trim()) return { ok: false, message: "Thiếu mã bài viết cần xóa." };

  const { error } = await auth.supabase.from("posts").delete().eq("id", id);
  if (error) return { ok: false, message: formatDbError(error, "Không thể xóa bài viết.") };

  revalidatePosts(slug);
  return { ok: true, message: "Đã xóa bài viết và làm mới danh mục." };
}

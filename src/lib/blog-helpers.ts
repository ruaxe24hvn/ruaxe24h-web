import { estimateReadMinutes, slugifyHeading } from "@/lib/markdown";
import type { Post } from "@/types/database";

export interface BlogTopicDef {
  slug: string;
  label: string;
  description: string;
}

export const BLOG_TOPICS: readonly BlogTopicDef[] = [
  { slug: "dau-tu-chi-phi", label: "Đầu tư & Chi phí", description: "Bài toán vốn mở trạm, điểm hòa vốn và biên lợi nhuận." },
  { slug: "van-hanh-24-7", label: "Vận hành 24/7", description: "Quy trình vận hành tự động không cần thu ngân." },
  { slug: "thanh-toan-qr", label: "Thanh toán QR", description: "VietQR, dòng tiền về thẳng tài khoản và đối soát." },
  { slug: "ky-thuat-lap-dat", label: "Kỹ thuật lắp đặt", description: "Đấu nối điện 1 pha/3 pha, cấp thoát nước mặt bằng." },
  { slug: "thiet-bi-rua-xe", label: "Thiết bị rửa xe", description: "Chọn máy cao áp, bình bọt tuyết, nén khí và hút bụi." },
  { slug: "phan-mem-quan-ly", label: "Phần mềm quản lý", description: "Theo dõi doanh thu từ xa, cảnh báo trạng thái máy." },
  { slug: "kinh-nghiem-thuc-te", label: "Kinh nghiệm thực tế", description: "Câu chuyện triển khai từ các chủ điểm rửa xe toàn quốc." },
  { slug: "bao-tri-bao-hanh", label: "Bảo trì & Bảo hành", description: "Kiểm tra định kỳ, thay linh kiện và kéo dài tuổi thọ." },
] as const;

export function getPostMarkdown(post: Pick<Post, "content_md" | "content">): string {
  return (post.content_md || post.content || "").trim();
}

export function getPostReadMinutes(post: Pick<Post, "content_md" | "content" | "read_time_minutes">): number {
  return estimateReadMinutes(getPostMarkdown(post), post.read_time_minutes);
}

export function getPostTopicRaw(post: Pick<Post, "topic" | "category">): string {
  return (post.topic || post.category || "").trim();
}

export function getPostTopicSlug(post: Pick<Post, "topic" | "category">): string {
  const raw = getPostTopicRaw(post);
  if (!raw) return "";
  const slug = slugifyHeading(raw);
  const matched = BLOG_TOPICS.find((t) => t.slug === slug || slugifyHeading(t.label) === slug);
  return matched ? matched.slug : slug;
}

export function resolveBlogTopics(posts: readonly Post[]): Array<BlogTopicDef & { count: number }> {
  const countMap = new Map<string, number>();
  const dynamicLabels = new Map<string, string>();

  for (const post of posts) {
    const raw = getPostTopicRaw(post);
    if (!raw) continue;
    const slug = getPostTopicSlug(post);
    countMap.set(slug, (countMap.get(slug) ?? 0) + 1);
    if (!dynamicLabels.has(slug)) dynamicLabels.set(slug, raw);
  }

  const base = BLOG_TOPICS.map((t) => ({ ...t, count: countMap.get(t.slug) ?? 0 }));
  const baseSlugs = new Set(base.map((b) => b.slug));

  const extras: Array<BlogTopicDef & { count: number }> = [];
  for (const [slug, count] of countMap.entries()) {
    if (!baseSlugs.has(slug)) {
      extras.push({
        slug,
        label: dynamicLabels.get(slug) ?? slug,
        description: "Chủ đề chuyên sâu dành cho chủ điểm rửa xe tự phục vụ.",
        count,
      });
    }
  }

  if (extras.length === 0) return base;
  const merged = [...extras, ...base].slice(0, 8);
  return merged;
}

export function getTopicLabel(slug: string, topics: readonly BlogTopicDef[]): string {
  return topics.find((t) => t.slug === slug)?.label ?? slug;
}

export function formatDateVi(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
}

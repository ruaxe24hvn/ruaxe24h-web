"use client";

import { useState, useTransition } from "react";
import { ArrowLeft, Eye, Loader2, PencilLine, Save } from "lucide-react";
import { savePostAction } from "@/app/admin/actions/posts";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import ImageUploader from "@/components/admin/ImageUploader";
import MarkdownContent from "@/components/blog/MarkdownContent";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL, slugifyVi } from "@/lib/admin-helpers";
import { BLOG_TOPICS, getPostMarkdown, getPostTopicSlug } from "@/lib/blog-helpers";
import { parseMarkdown } from "@/lib/markdown";
import type { Post } from "@/types/database";

export default function PostForm({
  post, onSaved, onCancel,
}: {
  post: Post | null;
  onSaved: (saved: Post) => void;
  onCancel: () => void;
}) {
  const [f, setF] = useState({
    title: post?.title ?? "", slug: post?.slug ?? "", slugTouched: Boolean(post?.slug),
    topic: post ? getPostTopicSlug(post) || BLOG_TOPICS[0].slug : BLOG_TOPICS[0].slug,
    excerpt: post?.excerpt ?? "", contentMd: post ? getPostMarkdown(post) : "",
    coverId: post?.cover_public_id ?? "", author: post?.author ?? "Đội ngũ Rửa xe 24h",
    readMinutes: String(post?.read_time_minutes ?? 5),
    roadmapStep: post?.is_roadmap && post.roadmap_step ? String(post.roadmap_step) : "",
    isFeatured: Boolean(post?.is_featured), isPublished: post ? post.is_published : true,
  });
  const [mdTab, setMdTab] = useState<"edit" | "preview">("edit");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    const stepNum = f.roadmapStep ? Number(f.roadmapStep) : null;
    startTransition(async () => {
      const res = await savePostAction({
        id: post?.id, title: f.title, slug: f.slug, topic: f.topic, excerpt: f.excerpt,
        content_md: f.contentMd, cover_public_id: f.coverId, author: f.author,
        read_time_minutes: Math.max(1, Number(f.readMinutes) || 5),
        is_roadmap: Boolean(stepNum), roadmap_step: stepNum,
        is_featured: f.isFeatured, is_published: f.isPublished, published_at: post?.published_at ?? null,
      });
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) onSaved(res.data);
    });
  }

  const previewBlocks = mdTab === "preview" ? parseMarkdown(f.contentMd).blocks : [];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}><ArrowLeft className="size-4" aria-hidden="true" />Quay lại danh sách</button>
        <h2 className="text-lg font-extrabold text-navy">{post ? "Chỉnh sửa bài viết" : "Viết bài mới"}</h2>
      </div>
      <AdminFeedback feedback={feedback} />

      <div className={`${ADMIN_CARD} grid gap-4 md:grid-cols-2`}>
        <div className="md:col-span-2">
          <label htmlFor="post-title" className={ADMIN_LABEL}>Tiêu đề bài viết *</label>
          <input id="post-title" required value={f.title} onChange={(e) => setF((p) => ({ ...p, title: e.target.value, slug: p.slugTouched ? p.slug : slugifyVi(e.target.value) }))} className={ADMIN_INPUT} />
        </div>
        <div>
          <label htmlFor="post-slug" className={ADMIN_LABEL}>Đường dẫn (slug)</label>
          <input id="post-slug" value={f.slug} onChange={(e) => setF((p) => ({ ...p, slugTouched: true, slug: e.target.value }))} className={`${ADMIN_INPUT} font-mono`} />
        </div>
        <div>
          <label htmlFor="post-topic" className={ADMIN_LABEL}>Chủ đề (8 nhóm)</label>
          <select id="post-topic" value={f.topic} onChange={(e) => set("topic", e.target.value)} className={ADMIN_INPUT}>
            {BLOG_TOPICS.map((t) => <option key={t.slug} value={t.slug}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="post-roadmap" className={ADMIN_LABEL}>Thứ tự lộ trình đọc (1–4)</label>
          <select id="post-roadmap" value={f.roadmapStep} onChange={(e) => set("roadmapStep", e.target.value)} className={ADMIN_INPUT}>
            <option value="">Không nằm trong lộ trình 4 bước</option>
            <option value="1">Bước 1 · Khởi đầu & bài toán vốn</option>
            <option value="2">Bước 2 · Mặt bằng & điện nước</option>
            <option value="3">Bước 3 · Chọn thiết bị & QR BlinkPay</option>
            <option value="4">Bước 4 · Vận hành 24/7 & tối ưu lợi nhuận</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div><label htmlFor="post-read" className={ADMIN_LABEL}>Thời gian đọc (phút)</label><input id="post-read" type="number" min={1} max={120} value={f.readMinutes} onChange={(e) => set("readMinutes", e.target.value)} className={ADMIN_INPUT} /></div>
          <div><label htmlFor="post-author" className={ADMIN_LABEL}>Tác giả</label><input id="post-author" value={f.author} onChange={(e) => set("author", e.target.value)} className={ADMIN_INPUT} /></div>
        </div>
        <div className="md:col-span-2"><label htmlFor="post-excerpt" className={ADMIN_LABEL}>Tóm tắt mở đầu</label><textarea id="post-excerpt" rows={2} value={f.excerpt} onChange={(e) => set("excerpt", e.target.value)} className={ADMIN_INPUT} /></div>
        <div className="md:col-span-2"><ImageUploader label="Ảnh bìa bài viết" value={f.coverId} onChange={(v) => set("coverId", v)} folder="ruaxe24h/posts" aspectClass="aspect-[16/9]" /></div>
        <div className="space-y-2 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="post-md" className={ADMIN_LABEL.replace("mb-1.5 ", "")}>Nội dung bài viết (Markdown) *</label>
            <div className="inline-flex rounded-xl border border-line bg-surface-alt p-1" role="tablist">
              <button type="button" role="tab" aria-selected={mdTab === "edit"} onClick={() => setMdTab("edit")} className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${mdTab === "edit" ? "bg-navy text-white" : "text-navy"}`}>
                <PencilLine className="size-3.5" aria-hidden="true" />Soạn thảo
              </button>
              <button type="button" role="tab" aria-selected={mdTab === "preview"} onClick={() => setMdTab("preview")} className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${mdTab === "preview" ? "bg-navy text-white" : "text-navy"}`}>
                <Eye className="size-3.5" aria-hidden="true" />Xem trước
              </button>
            </div>
          </div>
          {mdTab === "edit" ? (
            <textarea id="post-md" required rows={11} value={f.contentMd} onChange={(e) => set("contentMd", e.target.value)} placeholder="## 1. Tổng quan chi phí mở điểm rửa xe..." className={`${ADMIN_INPUT} font-mono text-xs leading-relaxed`} />
          ) : (
            <div className="min-h-64 rounded-2xl border border-line bg-white p-5"><MarkdownContent blocks={previewBlocks} /></div>
          )}
        </div>
        <div className="flex flex-wrap gap-5 md:col-span-2">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={f.isPublished} onChange={(e) => set("isPublished", e.target.checked)} className="size-4 accent-navy" />Xuất bản công khai</label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={f.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="size-4 accent-navy" />Bài viết nổi bật</label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onCancel} className={ADMIN_BTN_SECONDARY}>Hủy</button>
        <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
          {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          {isPending ? "Đang lưu..." : "Lưu bài viết"}
        </button>
      </div>
    </form>
  );
}

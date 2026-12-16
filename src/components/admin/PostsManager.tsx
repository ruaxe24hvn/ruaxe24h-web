"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deletePostAction } from "@/app/admin/actions/posts";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import PostForm from "@/components/admin/PostForm";
import { ADMIN_CARD, ADMIN_INPUT } from "@/lib/admin-helpers";
import { BLOG_TOPICS, formatDateVi, getPostReadMinutes, getPostTopicSlug, getTopicLabel } from "@/lib/blog-helpers";
import type { Post } from "@/types/database";

export default function PostsManager({ initialPosts }: { initialPosts: readonly Post[] }) {
  const [posts, setPosts] = useState<Post[]>([...initialPosts]);
  const [editing, setEditing] = useState<Post | "new" | null>(null);
  const [topicFilter, setTopicFilter] = useState("all");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  if (editing !== null) {
    return (
      <PostForm
        post={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSaved={(saved) => {
          setPosts((prev) => {
            const exists = prev.some((p) => p.id === saved.id);
            return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
          });
          setFeedback({ ok: true, message: `Đã lưu bài viết "${saved.title}".` });
          setEditing(null);
        }}
      />
    );
  }

  const visible = topicFilter === "all" ? posts : posts.filter((p) => getPostTopicSlug(p) === topicFilter);

  function handleDelete(p: Post) {
    if (!window.confirm(`Xóa bài viết "${p.title}"?`)) return;
    const prev = posts;
    setPosts((list) => list.filter((item) => item.id !== p.id));
    startTransition(async () => {
      const res = await deletePostAction(p.id, p.slug);
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) setPosts(prev);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          aria-label="Lọc theo chủ đề"
          className={`${ADMIN_INPUT} max-w-xs`}
        >
          <option value="all">Tất cả chủ đề ({posts.length})</option>
          {BLOG_TOPICS.map((t) => (
            <option key={t.slug} value={t.slug}>{t.label}</option>
          ))}
        </select>
        <button type="button" onClick={() => setEditing("new")} className="btn-cta">
          <Plus className="size-4" aria-hidden="true" />
          Viết bài mới
        </button>
      </div>

      <AdminFeedback feedback={feedback} />

      <div className={`${ADMIN_CARD} overflow-hidden p-0`}>
        {visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Chưa có bài viết nào trong chủ đề này.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-alt text-xs font-bold uppercase text-navy">
                <tr>
                  <th className="px-4 py-3">Tiêu đề & Đường dẫn</th>
                  <th className="px-4 py-3">Chủ đề & Lộ trình</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((p) => {
                  const tSlug = getPostTopicSlug(p);
                  return (
                    <tr key={p.id} className="hover:bg-surface-alt/60">
                      <td className="px-4 py-3">
                        <p className="font-bold text-navy">{p.title}</p>
                        <p className="font-mono text-xs text-muted">/{p.slug} · {getPostReadMinutes(p)} phút đọc</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-ink">{getTopicLabel(tSlug, BLOG_TOPICS)}</p>
                        {p.is_roadmap && p.roadmap_step ? (
                          <span className="mt-1 inline-block rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-navy">
                            Lộ trình bước {p.roadmap_step}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${p.is_published ? "bg-emerald-50 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>
                          {p.is_published ? "Đã xuất bản" : "Bản nháp"}
                        </span>
                        {p.published_at ? <p className="mt-1 text-xs text-muted">{formatDateVi(p.published_at)}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button type="button" onClick={() => setEditing(p)} aria-label={`Sửa ${p.title}`} className="tap-target rounded-xl border border-line bg-white text-navy hover:bg-accent-soft">
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                          <button type="button" disabled={isPending} onClick={() => handleDelete(p)} aria-label={`Xóa ${p.title}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100">
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

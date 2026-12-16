"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { deleteContentItemAction, saveVideoAction } from "@/app/admin/actions/content";
import type { FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL, extractYouTubeVideoId } from "@/lib/admin-helpers";
import type { VideoItem } from "@/types/database";

const EMPTY = { title: "", youtubeUrl: "", description: "", duration: "", isFeatured: false, isActive: true, sortOrder: "10" };

export default function VideosTab({
  items, onChange, onFeedback,
}: {
  items: readonly VideoItem[];
  onChange: (next: VideoItem[]) => void;
  onFeedback: (fb: FeedbackState | null) => void;
}) {
  const [editing, setEditing] = useState<VideoItem | "new" | null>(null);
  const [f, setF] = useState(EMPTY);
  const [isPending, startTransition] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const detectedId = extractYouTubeVideoId(f.youtubeUrl);

  function openEditor(vid: VideoItem | "new") {
    setEditing(vid);
    setF(
      vid === "new"
        ? { ...EMPTY, sortOrder: String((items.length + 1) * 10) }
        : {
            title: vid.title,
            youtubeUrl: vid.youtube_url || (vid.youtube_id ? `https://www.youtube.com/watch?v=${vid.youtube_id}` : ""),
            description: vid.description ?? "", duration: vid.duration ?? "",
            isFeatured: vid.is_featured, isActive: vid.is_active, sortOrder: String(vid.sort_order),
          },
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveVideoAction({
        id: editing && editing !== "new" ? editing.id : undefined,
        title: f.title, youtube_url: f.youtubeUrl, description: f.description, duration: f.duration,
        thumbnail_public_id: "", is_featured: f.isFeatured, is_active: f.isActive,
        sort_order: Math.max(0, Number(f.sortOrder) || 0),
      });
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok && res.data) {
        const saved = res.data;
        const next = items.some((x) => x.id === saved.id) ? items.map((x) => (x.id === saved.id ? saved : x)) : [...items, saved];
        onChange(next.toSorted((a, b) => a.sort_order - b.sort_order));
        setEditing(null);
      }
    });
  }

  function handleDelete(vid: VideoItem) {
    if (!window.confirm(`Xóa video "${vid.title}"?`)) return;
    startTransition(async () => {
      const res = await deleteContentItemAction("videos", vid.id);
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok) onChange(items.filter((x) => x.id !== vid.id));
    });
  }

  if (editing) {
    return (
      <form onSubmit={handleSubmit} className={`${ADMIN_CARD} space-y-4`}>
        <h2 className="text-base font-extrabold text-navy">{editing === "new" ? "Thêm video YouTube" : `Sửa: ${editing.title}`}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label htmlFor="vd-title" className={ADMIN_LABEL}>Tiêu đề video *</label><input id="vd-title" required value={f.title} onChange={(e) => set("title", e.target.value)} className={ADMIN_INPUT} /></div>
          <div className="sm:col-span-2">
            <label htmlFor="vd-url" className={ADMIN_LABEL}>Dán link YouTube (tự tách youtube_id) *</label>
            <input id="vd-url" required value={f.youtubeUrl} onChange={(e) => set("youtubeUrl", e.target.value)} placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..." className={ADMIN_INPUT} />
            {detectedId ? (
              <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`https://i.ytimg.com/vi/${detectedId}/hqdefault.jpg`} alt="Xem trước YouTube" className="h-14 w-24 rounded-lg object-cover" />
                <div className="text-xs"><p className="font-bold text-emerald-900">Đã nhận diện hợp lệ</p><p className="font-mono text-emerald-800">youtube_id: {detectedId}</p></div>
              </div>
            ) : f.youtubeUrl.trim() ? (
              <p className="mt-1 text-xs font-medium text-red-700">Chưa tách được mã video YouTube (11 ký tự).</p>
            ) : null}
          </div>
          <div><label htmlFor="vd-dur" className={ADMIN_LABEL}>Thời lượng (vd: 02:35)</label><input id="vd-dur" value={f.duration} onChange={(e) => set("duration", e.target.value)} className={ADMIN_INPUT} /></div>
          <div><label htmlFor="vd-order" className={ADMIN_LABEL}>Thứ tự</label><input id="vd-order" type="number" min={0} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={ADMIN_INPUT} /></div>
          <div className="sm:col-span-2"><label htmlFor="vd-desc" className={ADMIN_LABEL}>Mô tả ngắn</label><textarea id="vd-desc" rows={2} value={f.description} onChange={(e) => set("description", e.target.value)} className={ADMIN_INPUT} /></div>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy sm:col-span-2">
            <input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-4 accent-navy" />Hiển thị trên trang Đánh giá (khối Video tự ẩn khi chưa có video)
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setEditing(null)} className={ADMIN_BTN_SECONDARY}>Hủy</button>
          <button type="submit" disabled={isPending || !detectedId} className="btn-cta disabled:opacity-60">
            {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}Lưu video
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => openEditor("new")} className="btn-cta"><Plus className="size-4" aria-hidden="true" />Thêm video YouTube</button>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((vid) => {
          const ytId = extractYouTubeVideoId(vid.youtube_id || vid.youtube_url || "");
          return (
            <li key={vid.id} className={`${ADMIN_CARD} flex items-center justify-between gap-3`}>
              <div className="flex min-w-0 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {ytId ? <img src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`} alt={vid.title} className="h-14 w-24 shrink-0 rounded-lg object-cover" /> : null}
                <div className="min-w-0">
                  <p className="truncate font-bold text-navy">{vid.title}</p>
                  <p className="font-mono text-xs text-muted">ID: {ytId || "—"} · {vid.is_active ? "Hiển thị" : "Ẩn"}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button type="button" onClick={() => openEditor(vid)} aria-label={`Sửa ${vid.title}`} className="tap-target rounded-xl border border-line bg-white text-navy hover:bg-accent-soft"><Pencil className="size-4" aria-hidden="true" /></button>
                <button type="button" disabled={isPending} onClick={() => handleDelete(vid)} aria-label={`Xóa ${vid.title}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"><Trash2 className="size-4" aria-hidden="true" /></button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

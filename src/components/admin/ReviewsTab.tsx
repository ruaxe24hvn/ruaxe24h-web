"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Save, Star, Trash2 } from "lucide-react";
import { deleteContentItemAction, saveReviewAction } from "@/app/admin/actions/content";
import type { FeedbackState } from "@/components/admin/AdminFeedback";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { Review } from "@/types/database";

const EMPTY = { customerName: "", roleLoc: "", stationName: "", rating: "5", content: "", isFeatured: false, isActive: true, sortOrder: "10" };

export default function ReviewsTab({
  items, onChange, onFeedback,
}: {
  items: readonly Review[];
  onChange: (next: Review[]) => void;
  onFeedback: (fb: FeedbackState | null) => void;
}) {
  const [editing, setEditing] = useState<Review | "new" | null>(null);
  const [f, setF] = useState(EMPTY);
  const [isPending, startTransition] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  function openEditor(rev: Review | "new") {
    setEditing(rev);
    setF(
      rev === "new"
        ? { ...EMPTY, sortOrder: String((items.length + 1) * 10) }
        : {
            customerName: rev.customer_name, roleLoc: rev.role_or_location ?? "", stationName: rev.station_name ?? "",
            rating: String(rev.rating || 5), content: rev.content, isFeatured: rev.is_featured,
            isActive: rev.is_active, sortOrder: String(rev.sort_order),
          },
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveReviewAction({
        id: editing && editing !== "new" ? editing.id : undefined,
        customer_name: f.customerName, role_or_location: f.roleLoc, station_name: f.stationName,
        rating: Math.min(5, Math.max(1, Number(f.rating) || 5)), content: f.content,
        avatar_public_id: "", is_featured: f.isFeatured, is_active: f.isActive,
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

  function handleDelete(rev: Review) {
    if (!window.confirm(`Xóa đánh giá của "${rev.customer_name}"?`)) return;
    startTransition(async () => {
      const res = await deleteContentItemAction("reviews", rev.id);
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok) onChange(items.filter((x) => x.id !== rev.id));
    });
  }

  if (editing) {
    return (
      <form onSubmit={handleSubmit} className={`${ADMIN_CARD} space-y-4`}>
        <h2 className="text-base font-extrabold text-navy">{editing === "new" ? "Thêm đánh giá khách hàng" : `Sửa đánh giá: ${editing.customer_name}`}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="rv-name" className={ADMIN_LABEL}>Tên khách hàng *</label><input id="rv-name" required value={f.customerName} onChange={(e) => set("customerName", e.target.value)} className={ADMIN_INPUT} /></div>
          <div><label htmlFor="rv-loc" className={ADMIN_LABEL}>Vai trò / Khu vực</label><input id="rv-loc" value={f.roleLoc} onChange={(e) => set("roleLoc", e.target.value)} placeholder="Chủ điểm rửa xe · Bình Dương" className={ADMIN_INPUT} /></div>
          <div><label htmlFor="rv-st" className={ADMIN_LABEL}>Tên điểm rửa xe</label><input id="rv-st" value={f.stationName} onChange={(e) => set("stationName", e.target.value)} className={ADMIN_INPUT} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="rv-star" className={ADMIN_LABEL}>Số sao (1–5)</label>
              <select id="rv-star" value={f.rating} onChange={(e) => set("rating", e.target.value)} className={ADMIN_INPUT}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} sao</option>)}
              </select>
            </div>
            <div><label htmlFor="rv-order" className={ADMIN_LABEL}>Thứ tự</label><input id="rv-order" type="number" min={0} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={ADMIN_INPUT} /></div>
          </div>
          <div className="sm:col-span-2"><label htmlFor="rv-body" className={ADMIN_LABEL}>Nội dung nhận xét *</label><textarea id="rv-body" required rows={4} value={f.content} onChange={(e) => set("content", e.target.value)} className={ADMIN_INPUT} /></div>
          <div className="flex flex-wrap gap-5 sm:col-span-2">
            <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-4 accent-navy" />Hiển thị công khai</label>
            <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" checked={f.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="size-4 accent-navy" />Nổi bật trên trang Sản phẩm</label>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setEditing(null)} className={ADMIN_BTN_SECONDARY}>Hủy</button>
          <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
            {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}Lưu đánh giá
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => openEditor("new")} className="btn-cta"><Plus className="size-4" aria-hidden="true" />Thêm đánh giá</button>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((rev) => (
          <li key={rev.id} className={`${ADMIN_CARD} flex flex-col justify-between gap-3`}>
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-navy">{rev.customer_name}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-cta-hover">
                  <Star className="size-3.5 fill-cta text-cta" aria-hidden="true" />{rev.rating}/5
                </span>
              </div>
              <p className="text-xs text-muted">{[rev.role_or_location, rev.station_name].filter(Boolean).join(" · ")}</p>
              <p className="mt-2 line-clamp-3 text-sm text-ink">&ldquo;{rev.content}&rdquo;</p>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="text-xs font-semibold text-muted">{rev.is_active ? "Hiển thị" : "Đang ẩn"}</span>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => openEditor(rev)} aria-label={`Sửa đánh giá ${rev.customer_name}`} className="tap-target rounded-xl border border-line bg-white text-navy hover:bg-accent-soft"><Pencil className="size-4" aria-hidden="true" /></button>
                <button type="button" disabled={isPending} onClick={() => handleDelete(rev)} aria-label={`Xóa đánh giá ${rev.customer_name}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"><Trash2 className="size-4" aria-hidden="true" /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

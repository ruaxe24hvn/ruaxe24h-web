"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { deleteContentItemAction, saveStationAction } from "@/app/admin/actions/content";
import type { FeedbackState } from "@/components/admin/AdminFeedback";
import ImageUploader from "@/components/admin/ImageUploader";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { Station } from "@/types/database";

const EMPTY = { name: "", address: "", province: "", district: "", mapsUrl: "", phone: "", bays: "2", imageId: "", isActive: true, sortOrder: "10" };

export default function StationsTab({
  items, onChange, onFeedback,
}: {
  items: readonly Station[];
  onChange: (next: Station[]) => void;
  onFeedback: (fb: FeedbackState | null) => void;
}) {
  const [editing, setEditing] = useState<Station | "new" | null>(null);
  const [f, setF] = useState(EMPTY);
  const [isPending, startTransition] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  function openEditor(st: Station | "new") {
    setEditing(st);
    setF(
      st === "new"
        ? { ...EMPTY, sortOrder: String((items.length + 1) * 10) }
        : {
            name: st.name, address: st.address, province: st.province ?? "", district: st.district ?? "",
            mapsUrl: st.maps_url ?? "", phone: st.phone ?? "", bays: String(st.bays_count ?? 2),
            imageId: st.image_public_id ?? "", isActive: st.is_active, sortOrder: String(st.sort_order),
          },
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveStationAction({
        id: editing && editing !== "new" ? editing.id : undefined,
        name: f.name, address: f.address, province: f.province, district: f.district,
        maps_url: f.mapsUrl, phone: f.phone, bays_count: Math.max(1, Number(f.bays) || 1),
        status: "Đang hoạt động", image_public_id: f.imageId, is_active: f.isActive,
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

  function handleDelete(st: Station) {
    if (!window.confirm(`Xóa điểm vận hành "${st.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteContentItemAction("stations", st.id);
      onFeedback({ ok: res.ok, message: res.message });
      if (res.ok) onChange(items.filter((x) => x.id !== st.id));
    });
  }

  if (editing) {
    return (
      <form onSubmit={handleSubmit} className={`${ADMIN_CARD} space-y-4`}>
        <h2 className="text-base font-extrabold text-navy">{editing === "new" ? "Thêm điểm vận hành" : `Sửa: ${editing.name}`}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="st-name" className={ADMIN_LABEL}>Tên điểm rửa xe *</label><input id="st-name" required value={f.name} onChange={(e) => set("name", e.target.value)} className={ADMIN_INPUT} /></div>
          <div><label htmlFor="st-prov" className={ADMIN_LABEL}>Tỉnh / Thành phố</label><input id="st-prov" value={f.province} onChange={(e) => set("province", e.target.value)} placeholder="TP. Hồ Chí Minh" className={ADMIN_INPUT} /></div>
          <div className="sm:col-span-2"><label htmlFor="st-addr" className={ADMIN_LABEL}>Địa chỉ chi tiết *</label><input id="st-addr" required value={f.address} onChange={(e) => set("address", e.target.value)} className={ADMIN_INPUT} /></div>
          <div><label htmlFor="st-maps" className={ADMIN_LABEL}>Link Google Maps</label><input id="st-maps" value={f.mapsUrl} onChange={(e) => set("mapsUrl", e.target.value)} className={ADMIN_INPUT} /></div>
          <div className="grid grid-cols-2 gap-2">
            <div><label htmlFor="st-bays" className={ADMIN_LABEL}>Số khoang rửa</label><input id="st-bays" type="number" min={1} value={f.bays} onChange={(e) => set("bays", e.target.value)} className={ADMIN_INPUT} /></div>
            <div><label htmlFor="st-order" className={ADMIN_LABEL}>Thứ tự</label><input id="st-order" type="number" min={0} value={f.sortOrder} onChange={(e) => set("sortOrder", e.target.value)} className={ADMIN_INPUT} /></div>
          </div>
          <div className="sm:col-span-2"><ImageUploader label="Ảnh điểm vận hành" value={f.imageId} onChange={(v) => set("imageId", v)} folder="ruaxe24h/stations" aspectClass="aspect-[4/3]" /></div>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy sm:col-span-2">
            <input type="checkbox" checked={f.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-4 accent-navy" />Hiển thị trên website
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setEditing(null)} className={ADMIN_BTN_SECONDARY}>Hủy</button>
          <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
            {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}Lưu điểm vận hành
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => openEditor("new")} className="btn-cta"><Plus className="size-4" aria-hidden="true" />Thêm điểm lắp</button>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((st) => (
          <li key={st.id} className={`${ADMIN_CARD} flex items-start justify-between gap-3`}>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-navy">{st.name}</p>
                {st.province ? <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-navy">{st.province}</span> : null}
              </div>
              <p className="mt-1 text-xs text-muted">{st.address}</p>
              <p className="mt-1 text-xs font-semibold text-ink">{st.bays_count ? `${st.bays_count} khoang` : "Đang hoạt động"} · {st.is_active ? "Hiển thị" : "Đang ẩn"}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button type="button" onClick={() => openEditor(st)} aria-label={`Sửa ${st.name}`} className="tap-target rounded-xl border border-line bg-white text-navy hover:bg-accent-soft"><Pencil className="size-4" aria-hidden="true" /></button>
              <button type="button" disabled={isPending} onClick={() => handleDelete(st)} aria-label={`Xóa ${st.name}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"><Trash2 className="size-4" aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

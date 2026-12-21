"use client";

import { Package, Phone, SlidersHorizontal, X } from "lucide-react";
import { formatDateTimeVi, parseLeadDetails } from "@/lib/admin-helpers";
import { formatVnd } from "@/lib/page-helpers";
import type { Lead } from "@/types/database";

interface SkuItem { sku?: string; name?: string; qty?: number; price?: number; }
interface AddonItem { name?: string; price?: number | null; unit?: string | null; }

export default function LeadPayloadModal({ lead, onClose }: { lead: Lead | null; onClose: () => void }) {
  if (!lead) return null;
  const { cleanNote, payload } = parseLeadDetails(lead);
  const skus = Array.isArray(payload?.skus) ? (payload.skus as SkuItem[]) : [];
  const addons = Array.isArray(payload?.addons) ? (payload.addons as AddonItem[]) : [];
  const pkg = payload?.package && typeof payload.package === "object" ? (payload.package as { name?: string }) : null;
  const quantity = typeof payload?.quantity === "number" ? payload.quantity : null;
  const subtotal = typeof payload?.subtotal === "number" ? payload.subtotal : null;
  const deposit30 = typeof payload?.deposit_30 === "number" ? payload.deposit_30 : null;
  const pricedTotal = typeof payload?.pricedTotal === "number" ? payload.pricedTotal : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4" role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <h2 id="lead-modal-title" className="text-lg font-extrabold text-navy">{lead.full_name}</h2>
            <p className="mt-0.5 text-xs text-muted">Gửi lúc {formatDateTimeVi(lead.created_at)} · Nguồn: {lead.source_page || "/"}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng chi tiết" className="tap-target rounded-xl text-navy hover:bg-surface-alt">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-4 grid gap-3 rounded-2xl bg-surface-alt p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase text-muted">Điện thoại</dt>
            <dd className="mt-0.5 font-bold text-navy">
              <a href={`tel:${lead.phone.replace(/\D/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-cta-hover">
                <Phone className="size-3.5 text-accent" aria-hidden="true" />{lead.phone}
              </a>
            </dd>
          </div>
          <div><dt className="text-xs font-bold uppercase text-muted">Email</dt><dd className="mt-0.5 text-ink">{lead.email || "—"}</dd></div>
          <div><dt className="text-xs font-bold uppercase text-muted">Tỉnh / Khu vực</dt><dd className="mt-0.5 text-ink">{lead.province || "—"}</dd></div>
          <div><dt className="text-xs font-bold uppercase text-muted">Nhu cầu / Bộ phận</dt><dd className="mt-0.5 text-ink">{[lead.interest, lead.department].filter(Boolean).join(" · ") || "—"}</dd></div>
          {lead.budget ? (
            <div className="sm:col-span-2"><dt className="text-xs font-bold uppercase text-muted">Ngân sách / Tạm tính</dt><dd className="mt-0.5 font-bold text-cta-hover">{lead.budget}</dd></div>
          ) : null}
        </dl>

        {cleanNote ? (
          <div className="mt-4 rounded-2xl border border-line p-4">
            <p className="text-xs font-bold uppercase text-navy">Ghi chú của khách hàng</p>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink">{cleanNote}</p>
          </div>
        ) : null}

        {payload ? (
          <div className="mt-4 space-y-3 rounded-2xl border border-accent/40 bg-accent-soft/30 p-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-navy">
              {skus.length > 0 ? <Package className="size-4 text-accent" aria-hidden="true" /> : <SlidersHorizontal className="size-4 text-accent" aria-hidden="true" />}
              Chi tiết cấu hình & thiết bị đính kèm
            </p>
            {pkg ? (
              <div className="rounded-xl bg-white p-3 text-sm">
                <p className="font-bold text-navy">Gói: {pkg.name || "Tùy chỉnh"} {quantity ? `× ${quantity} máy` : ""}</p>
                {addons.length > 0 ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink">
                    {addons.map((a, idx) => (
                      <li key={idx}>{a.name} {a.price && a.price > 0 ? `(${formatVnd(a.price)} ${a.unit ?? ""})` : "(Liên hệ)"}</li>
                    ))}
                  </ul>
                ) : null}
                {pricedTotal && pricedTotal > 0 ? <p className="mt-2 text-xs font-bold text-cta-hover">Tạm tính: {formatVnd(pricedTotal)}</p> : null}
              </div>
            ) : null}
            {skus.length > 0 ? (
              <div className="overflow-x-auto rounded-xl bg-white p-3 text-xs">
                <table className="w-full text-left">
                  <thead><tr className="border-b border-line text-muted"><th className="py-1.5 pr-2">SKU</th><th className="py-1.5 pr-2">Sản phẩm</th><th className="py-1.5 pr-2">SL</th><th className="py-1.5 text-right">Đơn giá</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {skus.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-1.5 pr-2 font-mono font-semibold text-navy">{item.sku || "—"}</td>
                        <td className="py-1.5 pr-2 text-ink">{item.name || "—"}</td>
                        <td className="py-1.5 pr-2 font-bold">{item.qty ?? 1}</td>
                        <td className="py-1.5 text-right">{item.price && item.price > 0 ? formatVnd(item.price) : "Liên hệ"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {subtotal !== null ? (
                  <p className="mt-2 border-t border-line pt-2 font-bold text-navy">
                    Tổng đơn: {formatVnd(subtotal)} {deposit30 ? `· Đặt cọc 30%: ${formatVnd(deposit30)}` : ""}
                  </p>
                ) : null}
              </div>
            ) : null}
            {!pkg && skus.length === 0 ? (
              <pre className="overflow-x-auto rounded-xl bg-white p-3 font-mono text-xs text-ink">{JSON.stringify(payload, null, 2)}</pre>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

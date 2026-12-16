"use client";

import { useState, useTransition } from "react";
import { Eye, Phone, Trash2 } from "lucide-react";
import { deleteLeadAction, updateLeadStatusAction, type LeadStatus } from "@/app/admin/actions/leads";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import LeadPayloadModal from "@/components/admin/LeadPayloadModal";
import { ADMIN_CARD, formatDateTimeVi, parseLeadDetails } from "@/lib/admin-helpers";
import type { Lead } from "@/types/database";

const STATUS_TABS: ReadonlyArray<{ key: "all" | LeadStatus; label: string }> = [
  { key: "all", label: "Tất cả" },
  { key: "new", label: "Mới" },
  { key: "contacted", label: "Đã gọi" },
  { key: "closed", label: "Đã chốt" },
];

const STATUS_META: Record<LeadStatus, { label: string; cls: string }> = {
  new: { label: "Mới", cls: "bg-cta/20 text-navy border-cta" },
  contacted: { label: "Đã gọi", cls: "bg-accent-soft text-navy border-accent" },
  closed: { label: "Đã chốt", cls: "bg-emerald-50 text-emerald-800 border-emerald-300" },
};

export default function LeadsManager({ initialLeads }: { initialLeads: readonly Lead[] }) {
  const [leads, setLeads] = useState<Lead[]>([...initialLeads]);
  const [filter, setFilter] = useState<"all" | LeadStatus>("all");
  const [selected, setSelected] = useState<Lead | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleLeads = filter === "all" ? leads : leads.filter((l) => l.status === filter);

  function handleStatus(id: string, nextStatus: LeadStatus) {
    const prev = leads;
    setLeads((items) => items.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)));
    startTransition(async () => {
      const res = await updateLeadStatusAction(id, nextStatus);
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) setLeads(prev);
    });
  }

  function handleDelete(lead: Lead) {
    if (!window.confirm(`Xóa yêu cầu của "${lead.full_name}" (${lead.phone})?`)) return;
    const prev = leads;
    setLeads((items) => items.filter((item) => item.id !== lead.id));
    startTransition(async () => {
      const res = await deleteLeadAction(lead.id);
      setFeedback({ ok: res.ok, message: res.message });
      if (!res.ok) setLeads(prev);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Lọc trạng thái khách hàng">
        {STATUS_TABS.map((tab) => {
          const count = tab.key === "all" ? leads.length : leads.filter((l) => l.status === tab.key).length;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`min-h-11 rounded-xl px-4 text-sm font-bold ${filter === tab.key ? "bg-navy text-white" : "border border-line bg-white text-navy hover:bg-accent-soft"}`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <AdminFeedback feedback={feedback} />

      <div className={`${ADMIN_CARD} overflow-hidden p-0`}>
        {visibleLeads.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">Không có yêu cầu khách hàng nào trong mục này.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-surface-alt text-xs font-bold uppercase text-navy">
                <tr>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Nhu cầu & Nguồn</th>
                  <th className="px-4 py-3">Trạng thái (1 chạm)</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visibleLeads.map((lead) => {
                  const { payload } = parseLeadDetails(lead);
                  return (
                    <tr key={lead.id} className="hover:bg-surface-alt/60">
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-bold text-navy">{lead.full_name}</p>
                        <a href={`tel:${lead.phone.replace(/\D/g, "")}`} className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-cta-hover">
                          <Phone className="size-3.5 text-accent" aria-hidden="true" />{lead.phone}
                        </a>
                        <p className="mt-0.5 text-xs text-muted">{lead.province || "Chưa rõ tỉnh"} · {formatDateTimeVi(lead.created_at)}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-semibold text-ink">{lead.interest || "Tư vấn chung"}</p>
                        <p className="mt-0.5 text-xs text-muted">{lead.budget ? `Ngân sách: ${lead.budget}` : lead.source_page || "/"}</p>
                        {payload ? <span className="mt-1 inline-block rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-navy">Có cấu hình / Giỏ SKU</span> : null}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap gap-1.5">
                          {(["new", "contacted", "closed"] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={isPending}
                              onClick={() => handleStatus(lead.id, st)}
                              className={`min-h-9 rounded-lg border px-2.5 text-xs font-bold ${lead.status === st ? STATUS_META[st].cls : "border-line bg-white text-muted hover:text-navy"}`}
                            >
                              {STATUS_META[st].label}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <button type="button" onClick={() => setSelected(lead)} aria-label={`Xem chi tiết ${lead.full_name}`} className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-line bg-white px-3 text-xs font-bold text-navy hover:bg-accent-soft">
                            <Eye className="size-4 text-accent" aria-hidden="true" />Chi tiết
                          </button>
                          <button type="button" disabled={isPending} onClick={() => handleDelete(lead)} aria-label={`Xóa yêu cầu của ${lead.full_name}`} className="tap-target rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100">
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

      <LeadPayloadModal lead={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { submitLeadAction, type LeadActionState } from "@/app/actions/leads";
import { QUOTE_PREFILL_KEY } from "@/lib/page-helpers";

export type LeadFormType = "consultation" | "quote" | "contact" | "order";
export interface LeadSubmitMeta { fullName: string; phone: string; }

export interface LeadFormProps {
  leadType: LeadFormType;
  sourcePage?: string;
  prefillNote?: string;
  prefillProvince?: string;
  payload?: Record<string, unknown> | null;
  departments?: readonly string[];
  submitLabel?: string;
  onSuccess?: (meta: LeadSubmitMeta) => void;
}

const LEAD_META: Record<LeadFormType, { interest: string; button: string }> = {
  consultation: { interest: "Tư vấn lắp đặt hệ thống rửa xe", button: "Gửi yêu cầu tư vấn miễn phí" },
  quote: { interest: "Yêu cầu báo giá cấu hình BlinkPay", button: "Nhận báo giá chi tiết" },
  contact: { interest: "Liên hệ trực tiếp", button: "Gửi thông tin liên hệ" },
  order: { interest: "Đặt hàng thiết bị cửa hàng", button: "Gửi đơn đặt hàng" },
};

const inputCls =
  "min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-500 transition-colors duration-200 focus:border-accent focus:outline-none";
const labelCls = "mb-1.5 block text-sm font-semibold text-navy";

export default function LeadForm({
  leadType, sourcePage = "/", prefillNote = "", prefillProvince = "",
  payload = null, departments, submitLabel, onSuccess,
}: LeadFormProps) {
  const [dismissedSuccess, setDismissedSuccess] = useState(false);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const storedPayloadRef = useRef<Record<string, unknown> | null>(null);
  const meta = LEAD_META[leadType];

  useEffect(() => {
    if (sourcePage !== "/lien-he" || prefillNote) return;
    try {
      const raw = sessionStorage.getItem(QUOTE_PREFILL_KEY);
      if (!raw) return;
      sessionStorage.removeItem(QUOTE_PREFILL_KEY);
      const { note, payload: saved } = JSON.parse(raw) as { note?: string; payload?: Record<string, unknown> };
      if (note && noteRef.current) noteRef.current.value = note;
      if (saved) storedPayloadRef.current = saved;
    } catch { /* ignore storage errors */ }
  }, [sourcePage, prefillNote]);

  const [state, formAction, isPending] = useActionState<LeadActionState | null, FormData>(async (_prev, formData) => {
    setDismissedSuccess(false);
    const activePayload = payload ?? storedPayloadRef.current;
    if (activePayload) {
      const msg = String(formData.get("message") ?? "").trim();
      const extra = `${leadType === "order" ? "Đơn hàng" : "Cấu hình"}: ${JSON.stringify(activePayload)}`;
      formData.set("message", (msg ? `${msg}\n---\n${extra}` : extra).slice(0, 1990));
      if (typeof activePayload.budget === "string" && activePayload.budget.trim()) formData.set("budget", activePayload.budget.slice(0, 80));
    }
    const res = await submitLeadAction(formData);
    if (res.ok && onSuccess) onSuccess({ fullName: String(formData.get("full_name") ?? "").trim(), phone: String(formData.get("phone") ?? "").trim() });
    return res;
  }, null);

  if (state?.ok && !dismissedSuccess && !onSuccess) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto size-10 text-emerald-700" aria-hidden="true" />
        <h3 className="mt-3 text-lg font-extrabold text-navy">Gửi yêu cầu thành công</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink">{state.message}</p>
        <button type="button" onClick={() => setDismissedSuccess(true)} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl border border-navy/20 bg-white px-4 py-2 text-sm font-semibold text-navy hover:bg-surface-alt">
          Gửi thêm yêu cầu khác
        </button>
      </div>
    );
  }

  const err = state?.fieldErrors;
  const showDept = Boolean(departments && departments.length > 0);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="interest" value={meta.interest} />
      <input type="hidden" name="source_page" value={sourcePage} />
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`website-${leadType}`}>Website</label>
        <input id={`website-${leadType}`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`name-${leadType}`} className={labelCls}>Họ và tên <span className="text-red-700">*</span></label>
          <input id={`name-${leadType}`} name="full_name" type="text" required placeholder="Nguyễn Văn A" className={inputCls} />
          {err?.full_name ? <p role="alert" className="mt-1 text-xs font-medium text-red-700">{err.full_name}</p> : null}
        </div>
        <div>
          <label htmlFor={`phone-${leadType}`} className={labelCls}>Số điện thoại <span className="text-red-700">*</span></label>
          <input id={`phone-${leadType}`} name="phone" type="tel" required placeholder="09xx xxx xxx" className={inputCls} />
          {err?.phone ? <p role="alert" className="mt-1 text-xs font-medium text-red-700">{err.phone}</p> : null}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`email-${leadType}`} className={labelCls}>Email (tùy chọn)</label>
          <input id={`email-${leadType}`} name="email" type="email" placeholder="ten@email.com" className={inputCls} />
          {err?.email ? <p role="alert" className="mt-1 text-xs font-medium text-red-700">{err.email}</p> : null}
        </div>
        <div>
          <label htmlFor={`province-${leadType}`} className={labelCls}>Tỉnh / Thành phố</label>
          <input id={`province-${leadType}`} name="province" type="text" defaultValue={prefillProvince} placeholder="TP. Hồ Chí Minh, Hà Nội..." className={inputCls} />
        </div>
      </div>
      {showDept ? (
        <div>
          <label htmlFor={`dept-${leadType}`} className={labelCls}>Bộ phận cần liên hệ</label>
          <select id={`dept-${leadType}`} name="department" defaultValue={departments?.[0] ?? ""} className={inputCls}>
            {departments?.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
          </select>
        </div>
      ) : null}
      <div>
        <label htmlFor={`msg-${leadType}`} className={labelCls}>Ghi chú nhu cầu</label>
        <textarea ref={noteRef} id={`msg-${leadType}`} name="message" rows={3} defaultValue={prefillNote} placeholder="Số lượng máy dự kiến, địa chỉ nhận hàng hoặc câu hỏi cần tư vấn..." className={`${inputCls} min-h-24 resize-y`} />
      </div>
      <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
        <input type="checkbox" name="consent" required className="mt-0.5 size-4 shrink-0 rounded border-line accent-navy" />
        <span>
          Tôi đồng ý cho Công ty TNHH EZ Wash xử lý thông tin cá nhân để tư vấn theo{" "}
          <Link href="/chinh-sach-bao-mat" className="font-semibold text-navy underline hover:text-cta-hover">Chính sách bảo mật</Link>.
        </span>
      </label>
      {state && !state.ok ? (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      ) : null}
      <button type="submit" disabled={isPending} className="btn-cta w-full disabled:cursor-not-allowed disabled:opacity-70">
        {isPending ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-5" aria-hidden="true" />}
        {isPending ? "Đang gửi thông tin..." : (submitLabel ?? meta.button)}
      </button>
    </form>
  );
}

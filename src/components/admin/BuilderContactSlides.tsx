"use client";

import { useState, useTransition } from "react";
import { Building2, Loader2, Save } from "lucide-react";
import { updateSiteSettingsPatchAction } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import PageSectionStrip from "@/components/admin/PageSectionStrip";
import SlideDeck, { type SlideItem } from "@/components/admin/SlideDeck";
import { ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { PageSectionRow } from "@/types/database";

export interface ContactDeptValues {
  name: string;
  description: string;
  phone: string;
  email: string;
}

export interface ContactRepValues {
  name: string;
  region: string;
  phone_display: string;
  zalo_url: string;
  email: string;
}

export interface ContactBuilderValues {
  phone_display: string;
  email: string;
  legal_name: string;
  tax_id: string;
  address: string;
  maps_url: string;
  office_hours: string;
  support_hours: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_holder: string;
  departments: ContactDeptValues[];
  regional_reps: ContactRepValues[];
}

interface BuilderContactSlidesProps {
  initial: ContactBuilderValues;
  sections: readonly PageSectionRow[];
  onSectionUpdated: (updated: PageSectionRow) => void;
}

export default function BuilderContactSlides({
  initial,
  sections,
  onSectionUpdated,
}: BuilderContactSlidesProps) {
  const [form, setForm] = useState<ContactBuilderValues>(initial);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateField<K extends keyof ContactBuilderValues>(key: K, value: ContactBuilderValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateDept(idx: number, field: keyof ContactDeptValues, value: string) {
    setForm((prev) => ({
      ...prev,
      departments: prev.departments.map((d, i) => (i === idx ? { ...d, [field]: value } : d)),
    }));
  }

  function updateRep(idx: number, field: keyof ContactRepValues, value: string) {
    setForm((prev) => ({
      ...prev,
      regional_reps: prev.regional_reps.map((r, i) => (i === idx ? { ...r, [field]: value } : r)),
    }));
  }

  function savePatch(patch: Partial<ContactBuilderValues>) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction(patch);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  const slides: SlideItem[] = [
    {
      id: "contact-core",
      badge: "Slide 01 · Liên hệ & Pháp nhân",
      title: "Hotline & Địa chỉ",
      subtitle: "Thông tin chuẩn NAP đồng bộ trên Header, Footer, trang Liên hệ, Chính sách và JSON-LD SEO.",
      content: (
        <div className="space-y-5">
          <AdminFeedback feedback={feedback} />
          <div className="grid gap-4 rounded-2xl border border-line bg-navy p-4 text-white sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-accent">Hotline & Zalo</p>
              <p className="mt-1 text-base font-extrabold">{form.phone_display || "—"}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-accent">Email</p>
              <p className="mt-1 truncate text-sm font-bold">{form.email || "—"}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-accent">Pháp nhân</p>
              <p className="mt-1 truncate text-sm font-bold">{form.legal_name || "—"}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sbc-phone" className={ADMIN_LABEL}>Hotline & Zalo</label>
              <input id="sbc-phone" value={form.phone_display} onChange={(e) => updateField("phone_display", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div>
              <label htmlFor="sbc-email" className={ADMIN_LABEL}>Email liên hệ</label>
              <input id="sbc-email" type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div>
              <label htmlFor="sbc-legal" className={ADMIN_LABEL}>Tên pháp nhân</label>
              <input id="sbc-legal" value={form.legal_name} onChange={(e) => updateField("legal_name", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div>
              <label htmlFor="sbc-tax" className={ADMIN_LABEL}>Mã số thuế</label>
              <input id="sbc-tax" value={form.tax_id} onChange={(e) => updateField("tax_id", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sbc-addr" className={ADMIN_LABEL}>Địa chỉ đầy đủ</label>
              <input id="sbc-addr" value={form.address} onChange={(e) => updateField("address", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sbc-maps" className={ADMIN_LABEL}>Đường dẫn Google Maps</label>
              <input id="sbc-maps" value={form.maps_url} onChange={(e) => updateField("maps_url", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div>
              <label htmlFor="sbc-office" className={ADMIN_LABEL}>Giờ hành chính</label>
              <input id="sbc-office" value={form.office_hours} onChange={(e) => updateField("office_hours", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div>
              <label htmlFor="sbc-support" className={ADMIN_LABEL}>Giờ hỗ trợ kỹ thuật</label>
              <input id="sbc-support" value={form.support_hours} onChange={(e) => updateField("support_hours", e.target.value)} className={ADMIN_INPUT} />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                savePatch({
                  phone_display: form.phone_display,
                  email: form.email,
                  legal_name: form.legal_name,
                  tax_id: form.tax_id,
                  address: form.address,
                  maps_url: form.maps_url,
                  office_hours: form.office_hours,
                  support_hours: form.support_hours,
                })
              }
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu Hotline & Địa chỉ"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "contact-bank",
      badge: "Slide 02 · Thanh toán chuyển khoản",
      title: "Tài khoản ngân hàng",
      subtitle: "Hiển thị tại trang Liên hệ, Chính sách bảo hành và thông tin đặt cọc.",
      content: (
        <div className="space-y-5">
          <AdminFeedback feedback={feedback} />
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent-soft/60 p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
                <Building2 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-accent">{form.bank_name || "Ngân hàng"}</p>
                <p className="font-mono text-xl font-extrabold text-navy">{form.bank_account_number || "—"}</p>
              </div>
            </div>
            <p className="text-sm font-bold text-navy">{form.bank_account_holder || "—"}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="sbc-bname" className={ADMIN_LABEL}>Ngân hàng</label>
              <input id="sbc-bname" value={form.bank_name} onChange={(e) => updateField("bank_name", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div>
              <label htmlFor="sbc-bno" className={ADMIN_LABEL}>Số tài khoản</label>
              <input id="sbc-bno" value={form.bank_account_number} onChange={(e) => updateField("bank_account_number", e.target.value)} className={`${ADMIN_INPUT} font-mono`} />
            </div>
            <div>
              <label htmlFor="sbc-bholder" className={ADMIN_LABEL}>Chủ tài khoản</label>
              <input id="sbc-bholder" value={form.bank_account_holder} onChange={(e) => updateField("bank_account_holder", e.target.value)} className={ADMIN_INPUT} />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                savePatch({
                  bank_name: form.bank_name,
                  bank_account_number: form.bank_account_number,
                  bank_account_holder: form.bank_account_holder,
                })
              }
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu tài khoản ngân hàng"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "contact-team",
      badge: "Slide 03 · Đội ngũ phụ trách",
      title: "Bộ phận & Đại diện",
      subtitle: "4 bộ phận hỗ trợ và 3 đại diện khu vực hiển thị trên trang Liên hệ (/lien-he).",
      content: (
        <div className="space-y-6">
          <AdminFeedback feedback={feedback} />
          <div>
            <h3 className="text-sm font-extrabold text-navy">4 Bộ phận hỗ trợ</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {form.departments.map((dept, idx) => (
                <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3.5">
                  <input value={dept.name} onChange={(e) => updateDept(idx, "name", e.target.value)} placeholder="Tên bộ phận" aria-label={`Tên bộ phận ${idx + 1}`} className={`${ADMIN_INPUT} font-bold`} />
                  <input value={dept.description} onChange={(e) => updateDept(idx, "description", e.target.value)} placeholder="Mô tả chức năng" aria-label={`Mô tả bộ phận ${idx + 1}`} className={ADMIN_INPUT} />
                  <div className="grid grid-cols-2 gap-2">
                    <input value={dept.phone} onChange={(e) => updateDept(idx, "phone", e.target.value)} placeholder="Hotline" aria-label={`Hotline bộ phận ${idx + 1}`} className={ADMIN_INPUT} />
                    <input value={dept.email} onChange={(e) => updateDept(idx, "email", e.target.value)} placeholder="Email" aria-label={`Email bộ phận ${idx + 1}`} className={ADMIN_INPUT} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-navy">3 Đại diện khu vực</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {form.regional_reps.map((rep, idx) => (
                <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3.5">
                  <input value={rep.name} onChange={(e) => updateRep(idx, "name", e.target.value)} placeholder="Họ và tên" aria-label={`Tên đại diện ${idx + 1}`} className={`${ADMIN_INPUT} font-bold`} />
                  <input value={rep.region} onChange={(e) => updateRep(idx, "region", e.target.value)} placeholder="Khu vực phụ trách" aria-label={`Khu vực đại diện ${idx + 1}`} className={ADMIN_INPUT} />
                  <input value={rep.phone_display} onChange={(e) => updateRep(idx, "phone_display", e.target.value)} placeholder="Số điện thoại" aria-label={`Điện thoại đại diện ${idx + 1}`} className={ADMIN_INPUT} />
                  <input value={rep.zalo_url} onChange={(e) => updateRep(idx, "zalo_url", e.target.value)} placeholder="Link Zalo" aria-label={`Zalo đại diện ${idx + 1}`} className={ADMIN_INPUT} />
                  <input value={rep.email} onChange={(e) => updateRep(idx, "email", e.target.value)} placeholder="Email" aria-label={`Email đại diện ${idx + 1}`} className={ADMIN_INPUT} />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                savePatch({
                  departments: form.departments,
                  regional_reps: form.regional_reps,
                })
              }
              className="btn-cta disabled:opacity-60"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
              {isPending ? "Đang lưu..." : "Lưu Bộ phận & Đại diện"}
            </button>
          </div>
        </div>
      ),
    },
    {
      id: "contact-blocks",
      badge: "Slide 04 · Bố cục hiển thị",
      title: "5 Khối Liên hệ",
      subtitle: "Bật hoặc tắt độc lập từng khối trên trang Liên hệ (/lien-he) cho Máy tính và Di động.",
      content: (
        <PageSectionStrip
          title="Bật / tắt 5 khối trên Trang Liên hệ (/lien-he)"
          sections={sections}
          onSectionUpdated={onSectionUpdated}
        />
      ),
    },
  ];

  return <SlideDeck slides={slides} />;
}

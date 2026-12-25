"use client";

import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { updateSiteSettingsPatchAction } from "@/app/admin/actions/settings";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import PageSectionStrip from "@/components/admin/PageSectionStrip";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import type { PageSectionRow } from "@/types/database";

export interface ContactDepartmentForm {
  name: string;
  description: string;
  phone: string;
  email: string;
}

export interface ContactRepForm {
  name: string;
  region: string;
  phone_display: string;
  zalo_url: string;
  email: string;
}

export interface ContactFormValues {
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
  departments: ContactDepartmentForm[];
  regional_reps: ContactRepForm[];
}

interface PageContactEditorProps {
  initial: ContactFormValues;
  sections: readonly PageSectionRow[];
  onSectionUpdated: (updated: PageSectionRow) => void;
}

export default function PageContactEditor({
  initial,
  sections,
  onSectionUpdated,
}: PageContactEditorProps) {
  const [form, setForm] = useState<ContactFormValues>(initial);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateField<K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateDept(idx: number, field: keyof ContactDepartmentForm, value: string) {
    setForm((prev) => ({
      ...prev,
      departments: prev.departments.map((d, i) => (i === idx ? { ...d, [field]: value } : d)),
    }));
  }

  function updateRep(idx: number, field: keyof ContactRepForm, value: string) {
    setForm((prev) => ({
      ...prev,
      regional_reps: prev.regional_reps.map((r, i) => (i === idx ? { ...r, [field]: value } : r)),
    }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await updateSiteSettingsPatchAction(form);
      setFeedback({ ok: res.ok, message: res.message });
    });
  }

  return (
    <div className="space-y-5">
      <PageSectionStrip
        title="Bật / tắt 5 khối trên Trang Liên hệ (/lien-he)"
        sections={sections}
        onSectionUpdated={onSectionUpdated}
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        <AdminFeedback feedback={feedback} />

        <section className={ADMIN_CARD}>
          <h2 className="text-base font-extrabold text-navy">
            Thông tin liên hệ, Pháp nhân & Giờ làm việc
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-phone" className={ADMIN_LABEL}>Hotline & Zalo</label>
              <input
                id="c-phone"
                value={form.phone_display}
                onChange={(e) => updateField("phone_display", e.target.value)}
                required
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="c-email" className={ADMIN_LABEL}>Email liên hệ</label>
              <input
                id="c-email"
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                required
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="c-legal" className={ADMIN_LABEL}>Tên pháp nhân</label>
              <input
                id="c-legal"
                value={form.legal_name}
                onChange={(e) => updateField("legal_name", e.target.value)}
                required
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="c-tax" className={ADMIN_LABEL}>Mã số thuế</label>
              <input
                id="c-tax"
                value={form.tax_id}
                onChange={(e) => updateField("tax_id", e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-address" className={ADMIN_LABEL}>Địa chỉ đầy đủ</label>
              <input
                id="c-address"
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                required
                className={ADMIN_INPUT}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-maps" className={ADMIN_LABEL}>Đường dẫn Google Maps</label>
              <input
                id="c-maps"
                value={form.maps_url}
                onChange={(e) => updateField("maps_url", e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="c-office" className={ADMIN_LABEL}>Giờ hành chính</label>
              <input
                id="c-office"
                value={form.office_hours}
                onChange={(e) => updateField("office_hours", e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="c-support" className={ADMIN_LABEL}>Giờ hỗ trợ kỹ thuật</label>
              <input
                id="c-support"
                value={form.support_hours}
                onChange={(e) => updateField("support_hours", e.target.value)}
                className={ADMIN_INPUT}
              />
            </div>
          </div>
        </section>

        <section className={ADMIN_CARD}>
          <h2 className="text-base font-extrabold text-navy">
            Tài khoản ngân hàng nhận chuyển khoản
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="c-bank-name" className={ADMIN_LABEL}>Ngân hàng</label>
              <input
                id="c-bank-name"
                value={form.bank_name}
                onChange={(e) => updateField("bank_name", e.target.value)}
                required
                className={ADMIN_INPUT}
              />
            </div>
            <div>
              <label htmlFor="c-bank-no" className={ADMIN_LABEL}>Số tài khoản</label>
              <input
                id="c-bank-no"
                value={form.bank_account_number}
                onChange={(e) => updateField("bank_account_number", e.target.value)}
                required
                className={`${ADMIN_INPUT} font-mono`}
              />
            </div>
            <div>
              <label htmlFor="c-bank-holder" className={ADMIN_LABEL}>Chủ tài khoản</label>
              <input
                id="c-bank-holder"
                value={form.bank_account_holder}
                onChange={(e) => updateField("bank_account_holder", e.target.value)}
                required
                className={ADMIN_INPUT}
              />
            </div>
          </div>
        </section>

        <section className={ADMIN_CARD}>
          <h2 className="text-base font-extrabold text-navy">4 Bộ phận hỗ trợ</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {form.departments.map((dept, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3.5">
                <input
                  value={dept.name}
                  onChange={(e) => updateDept(idx, "name", e.target.value)}
                  placeholder="Tên bộ phận"
                  aria-label={`Tên bộ phận ${idx + 1}`}
                  className={`${ADMIN_INPUT} font-bold`}
                />
                <input
                  value={dept.description}
                  onChange={(e) => updateDept(idx, "description", e.target.value)}
                  placeholder="Mô tả chức năng"
                  aria-label={`Mô tả bộ phận ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={dept.phone}
                    onChange={(e) => updateDept(idx, "phone", e.target.value)}
                    placeholder="Hotline"
                    aria-label={`Hotline bộ phận ${idx + 1}`}
                    className={ADMIN_INPUT}
                  />
                  <input
                    value={dept.email}
                    onChange={(e) => updateDept(idx, "email", e.target.value)}
                    placeholder="Email"
                    aria-label={`Email bộ phận ${idx + 1}`}
                    className={ADMIN_INPUT}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={ADMIN_CARD}>
          <h2 className="text-base font-extrabold text-navy">3 Đại diện khu vực</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {form.regional_reps.map((rep, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3.5">
                <input
                  value={rep.name}
                  onChange={(e) => updateRep(idx, "name", e.target.value)}
                  placeholder="Họ và tên"
                  aria-label={`Tên đại diện ${idx + 1}`}
                  className={`${ADMIN_INPUT} font-bold`}
                />
                <input
                  value={rep.region}
                  onChange={(e) => updateRep(idx, "region", e.target.value)}
                  placeholder="Khu vực phụ trách"
                  aria-label={`Khu vực đại diện ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
                <input
                  value={rep.phone_display}
                  onChange={(e) => updateRep(idx, "phone_display", e.target.value)}
                  placeholder="Số điện thoại"
                  aria-label={`Điện thoại đại diện ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
                <input
                  value={rep.zalo_url}
                  onChange={(e) => updateRep(idx, "zalo_url", e.target.value)}
                  placeholder="Link Zalo"
                  aria-label={`Zalo đại diện ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
                <input
                  value={rep.email}
                  onChange={(e) => updateRep(idx, "email", e.target.value)}
                  placeholder="Email"
                  aria-label={`Email đại diện ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-muted">
            Lưu xong sẽ cập nhật đồng bộ trang Liên hệ, Footer, Chính sách và JSON-LD.
          </p>
          <button type="submit" disabled={isPending} className="btn-cta disabled:opacity-60">
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            {isPending ? "Đang lưu..." : "Lưu thông tin Liên hệ"}
          </button>
        </div>
      </form>
    </div>
  );
}

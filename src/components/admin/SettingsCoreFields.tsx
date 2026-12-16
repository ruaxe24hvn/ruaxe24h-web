"use client";

import type { SiteSettingsInput } from "@/app/admin/actions/settings";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";

interface Props {
  form: SiteSettingsInput;
  onChange: <K extends keyof SiteSettingsInput>(key: K, value: SiteSettingsInput[K]) => void;
}

export default function SettingsCoreFields({ form, onChange }: Props) {
  function updateStat(idx: number, field: "value" | "label", value: string) {
    const next = form.hero_stats.map((item, i) => (i === idx ? { ...item, [field]: value } : item));
    onChange("hero_stats", next);
  }

  return (
    <div className="space-y-5">
      <section className={ADMIN_CARD}>
        <h2 className="text-base font-extrabold text-navy">Thông tin liên hệ & Pháp nhân</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-phone" className={ADMIN_LABEL}>Hotline & Zalo</label>
            <input id="s-phone" value={form.phone_display} onChange={(e) => onChange("phone_display", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-email" className={ADMIN_LABEL}>Email liên hệ</label>
            <input id="s-email" type="email" value={form.email} onChange={(e) => onChange("email", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-legal" className={ADMIN_LABEL}>Tên công ty pháp nhân</label>
            <input id="s-legal" value={form.legal_name} onChange={(e) => onChange("legal_name", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-tax" className={ADMIN_LABEL}>Mã số thuế</label>
            <input id="s-tax" value={form.tax_id} onChange={(e) => onChange("tax_id", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="s-address" className={ADMIN_LABEL}>Địa chỉ đầy đủ</label>
            <input id="s-address" value={form.address} onChange={(e) => onChange("address", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-maps" className={ADMIN_LABEL}>Link Google Maps</label>
            <input id="s-maps" value={form.maps_url} onChange={(e) => onChange("maps_url", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-hours" className={ADMIN_LABEL}>Giờ hành chính</label>
            <input id="s-hours" value={form.office_hours} onChange={(e) => onChange("office_hours", e.target.value)} className={ADMIN_INPUT} />
          </div>
        </div>
      </section>

      <section className={ADMIN_CARD}>
        <h2 className="text-base font-extrabold text-navy">Tài khoản ngân hàng nhận chuyển khoản</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="s-bank-name" className={ADMIN_LABEL}>Ngân hàng</label>
            <input id="s-bank-name" value={form.bank_name} onChange={(e) => onChange("bank_name", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-bank-no" className={ADMIN_LABEL}>Số tài khoản</label>
            <input id="s-bank-no" value={form.bank_account_number} onChange={(e) => onChange("bank_account_number", e.target.value)} className={`${ADMIN_INPUT} font-mono`} />
          </div>
          <div>
            <label htmlFor="s-bank-holder" className={ADMIN_LABEL}>Chủ tài khoản</label>
            <input id="s-bank-holder" value={form.bank_account_holder} onChange={(e) => onChange("bank_account_holder", e.target.value)} className={ADMIN_INPUT} />
          </div>
        </div>
      </section>

      <section className={ADMIN_CARD}>
        <h2 className="text-base font-extrabold text-navy">Nội dung & 3 chỉ số Hero</h2>
        <div className="mt-4 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="s-hero-badge" className={ADMIN_LABEL}>Nhãn nhỏ đầu Hero</label>
              <input id="s-hero-badge" value={form.hero_badge} onChange={(e) => onChange("hero_badge", e.target.value)} className={ADMIN_INPUT} />
            </div>
            <div>
              <label htmlFor="s-support" className={ADMIN_LABEL}>Hỗ trợ kỹ thuật</label>
              <input id="s-support" value={form.support_hours} onChange={(e) => onChange("support_hours", e.target.value)} className={ADMIN_INPUT} />
            </div>
          </div>
          <div>
            <label htmlFor="s-hero-sub" className={ADMIN_LABEL}>Mô tả Hero</label>
            <textarea id="s-hero-sub" rows={2} value={form.hero_subtitle} onChange={(e) => onChange("hero_subtitle", e.target.value)} className={ADMIN_INPUT} />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {form.hero_stats.map((stat, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3">
                <p className="text-xs font-bold text-navy">Chỉ số Hero #{idx + 1}</p>
                <input
                  value={stat.value}
                  onChange={(e) => updateStat(idx, "value", e.target.value)}
                  placeholder="15.000+"
                  aria-label={`Giá trị chỉ số ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
                <input
                  value={stat.label}
                  onChange={(e) => updateStat(idx, "label", e.target.value)}
                  placeholder="giao dịch/tháng"
                  aria-label={`Nhãn chỉ số ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import type { SiteSettingsInput } from "@/app/admin/actions/settings";
import BrowserBrandingPreview from "@/components/admin/BrowserBrandingPreview";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import { BRAND, HERO_STATS } from "@/lib/default-data";
import { DEFAULT_TITLE_SUFFIX } from "@/lib/site-meta";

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
        <h2 className="text-base font-extrabold text-navy">Tiêu đề trang, Thương hiệu & SEO</h2>
        <p className="mt-1 text-xs text-muted">
          Tùy chỉnh dòng tiêu đề hiển thị trên tab trình duyệt, mẫu tiêu đề cho các trang con và mô tả tìm kiếm Google.
        </p>

        <div className="mt-4">
          <BrowserBrandingPreview
            brandName={form.brand_name}
            brandTagline={form.brand_tagline}
            siteTitle={form.site_title}
            siteTitleTemplate={form.site_title_template}
            siteDescription={form.site_description}
            faviconPublicId={form.favicon_public_id}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="s-site-title" className={ADMIN_LABEL}>
              Tiêu đề trang chủ mặc định (thẻ title)
            </label>
            <input
              id="s-site-title"
              value={form.site_title}
              onChange={(e) => onChange("site_title", e.target.value)}
              placeholder={`${BRAND.fullName} | ${DEFAULT_TITLE_SUFFIX}`}
              className={ADMIN_INPUT}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="s-site-title-tpl" className={ADMIN_LABEL}>
              Mẫu tiêu đề các trang con (giữ ký hiệu %s)
            </label>
            <input
              id="s-site-title-tpl"
              value={form.site_title_template}
              onChange={(e) => onChange("site_title_template", e.target.value)}
              placeholder={`%s | ${BRAND.fullName}`}
              className={ADMIN_INPUT}
            />
          </div>
          <div>
            <label htmlFor="s-brand-name" className={ADMIN_LABEL}>Tên thương hiệu</label>
            <input
              id="s-brand-name"
              value={form.brand_name}
              onChange={(e) => onChange("brand_name", e.target.value)}
              className={ADMIN_INPUT}
            />
          </div>
          <div>
            <label htmlFor="s-brand-tagline" className={ADMIN_LABEL}>Phụ đề thương hiệu</label>
            <input
              id="s-brand-tagline"
              value={form.brand_tagline}
              onChange={(e) => onChange("brand_tagline", e.target.value)}
              placeholder={BRAND.tagline}
              className={ADMIN_INPUT}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="s-site-desc" className={ADMIN_LABEL}>Mô tả SEO mặc định (meta description)</label>
            <textarea
              id="s-site-desc"
              rows={2}
              value={form.site_description}
              onChange={(e) => onChange("site_description", e.target.value)}
              className={ADMIN_INPUT}
            />
          </div>
        </div>
      </section>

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
                  placeholder={HERO_STATS[idx]?.value ?? "100+"}
                  aria-label={`Giá trị chỉ số ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
                <input
                  value={stat.label}
                  onChange={(e) => updateStat(idx, "label", e.target.value)}
                  placeholder={HERO_STATS[idx]?.label ?? "chỉ số"}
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

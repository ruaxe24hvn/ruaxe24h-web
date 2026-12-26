"use client";

import type { SiteSettingsInput } from "@/app/admin/actions/settings";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_LABEL } from "@/lib/admin-helpers";
import { NAP, PRICING } from "@/lib/default-data";

interface Props {
  form: SiteSettingsInput;
  onChange: <K extends keyof SiteSettingsInput>(key: K, value: SiteSettingsInput[K]) => void;
}

export default function SettingsPricingSocialFields({ form, onChange }: Props) {
  function updatePricing(idx: number, field: "name" | "value" | "unit" | "note", value: string) {
    const next = form.pricing.map((item, i) => (i === idx ? { ...item, [field]: value } : item));
    onChange("pricing", next);
  }

  return (
    <div className="space-y-5">
      <section className={ADMIN_CARD}>
        <h2 className="text-base font-extrabold text-navy">Bảng giá cơ bản & Ưu đãi thanh toán 100%</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {form.pricing.map((item, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-line bg-surface-alt p-3">
              <p className="text-xs font-bold text-navy">Hạng mục #{idx + 1}</p>
              <input
                value={item.name}
                onChange={(e) => updatePricing(idx, "name", e.target.value)}
                placeholder="Tên hạng mục"
                aria-label={`Tên hạng mục giá ${idx + 1}`}
                className={ADMIN_INPUT}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={item.value}
                  onChange={(e) => updatePricing(idx, "value", e.target.value)}
                  placeholder={`${PRICING[0].prefix} ${PRICING[0].price}`}
                  aria-label={`Mức giá ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
                <input
                  value={item.unit}
                  onChange={(e) => updatePricing(idx, "unit", e.target.value)}
                  placeholder={PRICING[0].unit}
                  aria-label={`Đơn vị ${idx + 1}`}
                  className={ADMIN_INPUT}
                />
              </div>
              <textarea
                rows={2}
                value={item.note}
                onChange={(e) => updatePricing(idx, "note", e.target.value)}
                placeholder="Mô tả ngắn"
                aria-label={`Ghi chú hạng mục ${idx + 1}`}
                className={ADMIN_INPUT}
              />
            </div>
          ))}
        </div>

        <div className="mt-4">
          <label htmlFor="s-promo" className={ADMIN_LABEL}>
            Ưu đãi thanh toán trước 100%
          </label>
          <textarea
            id="s-promo"
            rows={2}
            value={form.full_payment_promo}
            onChange={(e) => onChange("full_payment_promo", e.target.value)}
            placeholder="Chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh..."
            className={ADMIN_INPUT}
          />
        </div>
      </section>

      <section className={ADMIN_CARD}>
        <h2 className="text-base font-extrabold text-navy">Kênh mạng xã hội</h2>
        <p className="mt-1 text-xs text-muted">Để trống kênh chưa hoạt động — website sẽ tự động ẩn biểu tượng tương ứng.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-zalo" className={ADMIN_LABEL}>Link Zalo</label>
            <input id="s-zalo" value={form.zalo_url} onChange={(e) => onChange("zalo_url", e.target.value)} placeholder={NAP.zaloHref} className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-fb" className={ADMIN_LABEL}>Link Facebook</label>
            <input id="s-fb" value={form.facebook_url} onChange={(e) => onChange("facebook_url", e.target.value)} placeholder="https://facebook.com/..." className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-tt" className={ADMIN_LABEL}>Link TikTok</label>
            <input id="s-tt" value={form.tiktok_url} onChange={(e) => onChange("tiktok_url", e.target.value)} placeholder="https://tiktok.com/@..." className={ADMIN_INPUT} />
          </div>
          <div>
            <label htmlFor="s-yt" className={ADMIN_LABEL}>Link YouTube</label>
            <input id="s-yt" value={form.youtube_url} onChange={(e) => onChange("youtube_url", e.target.value)} placeholder="https://youtube.com/@..." className={ADMIN_INPUT} />
          </div>
        </div>
      </section>
    </div>
  );
}

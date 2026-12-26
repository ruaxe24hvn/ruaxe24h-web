"use client";

import type { SiteSettingsInput } from "@/app/admin/actions/settings";
import ImageUploader from "@/components/admin/ImageUploader";
import { ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_INPUT } from "@/lib/admin-helpers";
import { BRAND } from "@/lib/default-data";

interface Props {
  form: SiteSettingsInput;
  onChange: <K extends keyof SiteSettingsInput>(key: K, value: SiteSettingsInput[K]) => void;
}

export default function SettingsTeamMediaFields({ form, onChange }: Props) {
  function updateDept(idx: number, field: "name" | "description" | "phone" | "email", value: string) {
    const next = form.departments.map((d, i) => (i === idx ? { ...d, [field]: value } : d));
    onChange("departments", next);
  }

  function updateRep(idx: number, field: "name" | "region" | "phone_display" | "zalo_url" | "email", value: string) {
    const next = form.regional_reps.map((r, i) => (i === idx ? { ...r, [field]: value } : r));
    onChange("regional_reps", next);
  }

  return (
    <div className="space-y-5">
      <section className={ADMIN_CARD}>
        <h2 className="text-base font-extrabold text-navy">4 Bộ phận hỗ trợ (trang Liên hệ)</h2>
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

      <section className={ADMIN_CARD}>
        <h2 className="text-base font-extrabold text-navy">Favicon, Ảnh Hero & Ảnh chia sẻ mạng xã hội (OG)</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <ImageUploader
              label="Favicon website"
              value={form.favicon_public_id}
              onChange={(val) => onChange("favicon_public_id", val)}
              folder="ruaxe24h/site"
              aspectClass="aspect-square"
              hint="Khuyến nghị ảnh vuông 64×64 hoặc 512×512 (PNG/ICO)."
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChange("favicon_public_id", "/favicon.ico")}
                className={`${ADMIN_BTN_SECONDARY} px-3 text-xs`}
              >
                Dùng /favicon.ico
              </button>
              <button
                type="button"
                onClick={() => onChange("favicon_public_id", BRAND.logo)}
                className={`${ADMIN_BTN_SECONDARY} px-3 text-xs`}
              >
                Dùng logo {BRAND.name}
              </button>
            </div>
          </div>
          <ImageUploader
            label="Ảnh Hero trang chủ"
            value={form.hero_image_public_id}
            onChange={(val) => onChange("hero_image_public_id", val)}
            folder="ruaxe24h/site"
            aspectClass="aspect-[4/3]"
            hint={`Khuyến nghị tỷ lệ 4:3, ảnh thực tế hệ thống ${BRAND.paymentPartner} tại điểm rửa xe.`}
          />
          <ImageUploader
            label="Ảnh chia sẻ OG (Zalo / Facebook)"
            value={form.og_image_public_id}
            onChange={(val) => onChange("og_image_public_id", val)}
            folder="ruaxe24h/site"
            aspectClass="aspect-[1200/630]"
            hint="Khuyến nghị kích thước 1200×630px hiển thị khi gửi link website."
          />
        </div>
      </section>
    </div>
  );
}

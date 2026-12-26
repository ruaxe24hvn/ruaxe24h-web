import { CheckCircle2, CreditCard, Sparkles } from "lucide-react";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface PaymentTermsSectionProps {
  settings: SiteSettings;
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function PaymentTermsSection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: PaymentTermsSectionProps) {
  const defaultPromo =
    settings.full_payment_promo?.trim() ||
    "Nhận ưu đãi chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh.";

  const eyebrow = pickOverride(overrides, "eyebrow", "Thanh toán linh hoạt");
  const title = pickOverride(overrides, "title", "PHƯƠNG ÁN THANH TOÁN");
  const description = pickOverride(
    overrides,
    "description",
    "Chọn phương án thanh toán phù hợp tiến độ triển khai của bạn. Hóa đơn và hợp đồng đầy đủ theo pháp nhân Công ty TNHH EZ Wash.",
  );
  const plan1Badge = pickOverride(overrides, "plan1Badge", "Phương án 1 · Linh hoạt theo tiến độ");
  const plan1Title = pickOverride(
    overrides,
    "plan1Title",
    "Đặt cọc 30% — Thanh toán 70% sau nghiệm thu",
  );
  const plan2Badge = pickOverride(overrides, "plan2Badge", "Phương án 2 · Ưu đãi thanh toán trước");
  const plan2Title = pickOverride(overrides, "plan2Title", "Thanh toán trước 100% nhận ưu đãi");
  const promoText = pickOverride(overrides, "plan2PromoText", defaultPromo);
  const plan2Footnote = pickOverride(
    overrides,
    "plan2Footnote",
    "Áp dụng cho đơn hàng đặt trực tiếp qua Công ty TNHH EZ Wash — xuất đầy đủ chứng từ và bảo hành 12 tháng.",
  );

  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const plan1Edit = studioEditAttr(onSelectField, "plan1", activeField);
  const plan2Edit = studioEditAttr(onSelectField, "plan2", activeField);

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <CreditCard className="size-4 text-accent" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {description}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article
            {...plan1Edit}
            className={`rounded-3xl border border-line bg-white p-6 shadow-sm md:p-8 ${plan1Edit.className}`.trim()}
          >
            <span className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              {plan1Badge}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-navy">{plan1Title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted md:text-base">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <span>Đặt cọc <strong className="text-navy">30%</strong> ngay khi xác nhận cấu hình và lịch lắp đặt.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                <span>Thanh toán <strong className="text-navy">70%</strong> còn lại sau khi lắp đặt hoàn thiện, chạy thử và nghiệm thu thực tế.</span>
              </li>
            </ul>
          </article>

          <article
            {...plan2Edit}
            className={`rounded-3xl border border-accent/50 bg-white p-6 shadow-sm md:p-8 ${plan2Edit.className}`.trim()}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cta px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-navy">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {plan2Badge}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-navy">{plan2Title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-ink md:text-base">{promoText}</p>
            <p className="mt-3 text-xs font-medium text-muted">
              {plan2Footnote}
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}

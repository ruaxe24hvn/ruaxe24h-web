import { CheckCircle2, CreditCard, Landmark, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/types/database";

export interface PaymentTermsSectionProps {
  settings: SiteSettings;
}

export default function PaymentTermsSection({ settings }: PaymentTermsSectionProps) {
  const promoText =
    settings.full_payment_promo?.trim() ||
    "Nhận ưu đãi chiết khấu trực tiếp trên đơn hàng và ưu tiên lịch giao lắp đặt nhanh.";

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <CreditCard className="size-4 text-accent" aria-hidden="true" />
            Thanh toán linh hoạt
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            PHƯƠNG ÁN THANH TOÁN & CHUYỂN KHOẢN
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Chọn phương án thanh toán phù hợp tiến độ triển khai của bạn. Hóa đơn và hợp đồng đầy đủ theo pháp nhân Công ty TNHH EZ Wash.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="rounded-3xl border border-line bg-white p-6 shadow-sm md:p-8">
            <span className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              Phương án 1 · Linh hoạt theo tiến độ
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-navy">Đặt cọc 30% — Thanh toán 70% sau nghiệm thu</h3>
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

          <article className="rounded-3xl border border-accent/50 bg-white p-6 shadow-sm md:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cta px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-navy">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Phương án 2 · Ưu đãi thanh toán trước
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-navy">Thanh toán trước 100% nhận ưu đãi</h3>
            <p className="mt-4 text-sm leading-relaxed text-ink md:text-base">{promoText}</p>
            <p className="mt-3 text-xs font-medium text-muted">
              Áp dụng cho đơn hàng đặt trực tiếp qua Công ty TNHH EZ Wash — xuất đầy đủ chứng từ và bảo hành 12 tháng.
            </p>
          </article>
        </div>

        <div className="mt-6 rounded-3xl bg-navy p-6 text-white shadow-md md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-navy-light text-accent">
                <Landmark className="size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent">Thông tin chuyển khoản chính thức</p>
                <h3 className="mt-1 text-lg font-extrabold uppercase md:text-xl">{settings.bank_account_holder}</h3>
                <p className="mt-1 text-xs text-slate-300">MST: {settings.tax_id}</p>
              </div>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2 lg:gap-8">
              <div className="rounded-2xl border border-white/10 bg-navy-light/70 px-5 py-3.5">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-300">Ngân hàng</dt>
                <dd className="mt-1 text-lg font-extrabold text-white">{settings.bank_name}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-navy-light/70 px-5 py-3.5">
                <dt className="text-xs font-semibold uppercase tracking-wider text-slate-300">Số tài khoản</dt>
                <dd className="mt-1 font-mono text-lg font-extrabold tracking-wide text-cta">
                  {settings.bank_account_number}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

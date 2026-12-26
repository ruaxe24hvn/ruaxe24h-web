import { ArrowRight, TrendingUp } from "lucide-react";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";

export interface CashlessChartSectionProps {
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

const CHART_BARS = [
  { year: "2021", index: 22, label: "1,0×", highlight: false },
  { year: "2022", index: 35, label: "1,6×", highlight: false },
  { year: "2023", index: 50, label: "2,4×", highlight: false },
  { year: "2024", index: 67, label: "3,6×", highlight: false },
  { year: "2025", index: 84, label: "5,2×", highlight: false },
  { year: "2026", index: 100, label: "7,5×", highlight: true },
] as const;

const METRIC_CARDS = [
  {
    value: "+50%/năm",
    label: "Tăng trưởng giao dịch thanh toán QR",
    desc: "Tốc độ tăng trưởng giao dịch không tiền mặt qua mã QR tại Việt Nam liên tục dẫn đầu khu vực.",
  },
  {
    value: "75%+",
    label: "Khách hàng ưu tiên quét mã QR",
    desc: "Người dùng xe máy và ô tô quen thanh toán bằng điện thoại, hạn chế mang tiền lẻ hoặc xu.",
  },
  {
    value: "60+ điểm",
    label: "Đang vận hành ổn định cùng EZ Wash",
    desc: "Chuyển đổi sang quét QR giúp giảm thất thoát tiền mặt và mở cửa tự động 24/7.",
  },
] as const;

export default function CashlessChartSection({
  overrides,
  onSelectField,
  activeField,
}: CashlessChartSectionProps = {}) {
  const eyebrow = pickOverride(overrides, "eyebrow", "Xu hướng thanh toán không tiền mặt");
  const title = pickOverride(overrides, "title", "KHÁCH HÀNG ĐÃ SẴN SÀNG QUÉT QR MỖI NGÀY");
  const description = pickOverride(
    overrides,
    "description",
    "Thanh toán bằng mã QR đang trở thành thói quen mặc định tại các dịch vụ tự phục vụ, giúp chủ điểm tối ưu vận hành và doanh thu.",
  );
  const chartTitle = pickOverride(
    overrides,
    "chartTitle",
    "Đà tăng trưởng giao dịch QR tại Việt Nam (2021 – 2026)",
  );
  const chartNote = pickOverride(
    overrides,
    "chartNote",
    "Ghi chú: Biểu đồ minh họa xu hướng tăng trưởng thanh toán không tiền mặt qua QR giai đoạn 2021–2026 tại Việt Nam, số liệu mang tính tham khảo thị trường.",
  );
  const ctaDescription = pickOverride(
    overrides,
    "ctaDescription",
    "Nâng cấp điểm rửa xe sang thanh toán QR ngay hôm nay để không bỏ lỡ nhóm khách hàng không dùng tiền mặt.",
  );
  const ctaLabel = pickOverride(overrides, "ctaLabel", "Nhận tư vấn ngay");
  const ctaHref = pickOverride(overrides, "ctaHref", "#tu-van");

  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const chartEdit = studioEditAttr(onSelectField, "chart", activeField);
  const ctaEdit = studioEditAttr(onSelectField, "cta", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div {...headerEdit} className={`max-w-2xl ${headerEdit.className}`.trim()}>
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <TrendingUp className="size-4 shrink-0 text-accent" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">
            {title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-muted">
            {description}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:mt-12 lg:grid-cols-[1.85fr_1fr] lg:items-stretch">
          <div className="flex flex-col justify-between rounded-3xl border border-accent/20 bg-accent-soft/60 p-5 sm:p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                {...chartEdit}
                className={`font-display text-base font-extrabold uppercase leading-snug text-navy md:text-lg ${chartEdit.className}`.trim()}
              >
                {chartTitle}
              </h3>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-navy">
                Đơn vị: Chỉ số tăng trưởng
              </span>
            </div>

            <div className="mt-8 grid h-64 grid-cols-6 items-end gap-2 border-b border-navy/15 pb-3 sm:gap-5">
              {CHART_BARS.map((bar) => (
                <div key={bar.year} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
                  <span className="text-[11px] font-bold text-navy sm:text-xs">{bar.label}</span>
                  <div
                    style={{ height: `${bar.index}%` }}
                    className={`w-full max-w-16 rounded-t-xl transition-colors duration-200 ${
                      bar.highlight ? "bg-navy" : "bg-accent"
                    }`}
                    aria-label={`Năm ${bar.year}: mức ${bar.label}`}
                  />
                </div>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-6 gap-2 text-center sm:gap-5">
              {CHART_BARS.map((bar) => (
                <span
                  key={bar.year}
                  className={`text-[11px] font-bold sm:text-sm ${bar.highlight ? "text-navy" : "text-muted"}`}
                >
                  {bar.year}
                </span>
              ))}
            </div>

            <p {...chartEdit} className={`mt-6 text-xs leading-relaxed text-muted ${chartEdit.className}`.trim()}>
              {chartNote}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {METRIC_CARDS.map((card) => (
              <div key={card.value} className="rounded-2xl border border-line bg-surface-alt p-5">
                <p className="text-2xl font-extrabold text-navy md:text-3xl">{card.value}</p>
                <p className="mt-1 text-sm font-bold text-navy">{card.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{card.desc}</p>
              </div>
            ))}

            <div {...ctaEdit} className={`mt-auto rounded-2xl bg-navy p-5 text-white ${ctaEdit.className}`.trim()}>
              <p className="text-sm font-semibold leading-relaxed text-slate-200">
                {ctaDescription}
              </p>
              <a
                href={ctaHref}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-cta transition-colors duration-200 hover:text-white"
              >
                {ctaLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

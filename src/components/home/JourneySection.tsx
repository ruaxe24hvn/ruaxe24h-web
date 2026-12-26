import {
  ArrowRight,
  Cpu,
  Headset,
  Landmark,
  MonitorSmartphone,
  Phone,
  QrCode,
  Wrench,
} from "lucide-react";
import { normalizePhoneHref } from "@/lib/page-helpers";
import { pickOverride, studioEditAttr } from "@/lib/studio/system-sections";
import type { SiteSettings } from "@/types/database";

export interface JourneySectionProps {
  settings: SiteSettings;
  overrides?: Record<string, string>;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function JourneySection({
  settings,
  overrides,
  onSelectField,
  activeField,
}: JourneySectionProps) {
  const phoneHref = normalizePhoneHref(settings.phone_display);
  const eyebrow = pickOverride(overrides, "eyebrow", "Quy trình khép kín");
  const title = pickOverride(overrides, "title", "HÀNH TRÌNH TRIỂN KHAI TỪ A ĐẾN Z");
  const description = pickOverride(
    overrides,
    "description",
    "Mọi khâu từ thiết bị, lắp đặt, kết nối ngân hàng đến vận hành từ xa đều được chuẩn hóa đồng bộ.",
  );

  const cta1Eyebrow = pickOverride(overrides, "ctaCard1Eyebrow", "Bắt đầu triển khai");
  const cta1Title = pickOverride(overrides, "ctaCard1Title", "NHẬN BÁO GIÁ LẮP ĐẶT");
  const cta1Desc = pickOverride(
    overrides,
    "ctaCard1Description",
    "Gửi thông tin số lượng máy và khu vực để nhận phương án thiết bị cùng chi phí trọn gói trong ngày.",
  );
  const cta1Label = pickOverride(overrides, "ctaCard1Label", "Nhận báo giá lắp đặt");
  const cta1Href = pickOverride(overrides, "ctaCard1Href", "#tu-van");

  const cta2Eyebrow = pickOverride(overrides, "ctaCard2Eyebrow", "Tư vấn trực tiếp");
  const cta2Title = pickOverride(overrides, "ctaCard2Title", "MUỐN TRAO ĐỔI NGAY?");
  const cta2Desc = pickOverride(
    overrides,
    "ctaCard2Description",
    "Gọi trực tiếp đội ngũ kỹ thuật và kinh doanh EZ Wash để được giải đáp nhanh về máy 1 pha/3 pha và mặt bằng.",
  );
  const cta2Label = pickOverride(overrides, "ctaCard2Label", `Gọi ${settings.phone_display}`);
  const cta2Href = pickOverride(overrides, "ctaCard2Href", phoneHref);

  const headerEdit = studioEditAttr(onSelectField, "header", activeField);
  const cta1Edit = studioEditAttr(onSelectField, "cta_card_1", activeField);
  const cta2Edit = studioEditAttr(onSelectField, "cta_card_2", activeField);

  const steps = [
    {
      num: "01 / 06",
      icon: Cpu,
      title: "Thiết bị QR BlinkPay",
      desc: "Bộ điều khiển chuyên dụng chống ẩm, tương thích máy rửa xe 1 pha và 3 pha, lắp gọn an toàn.",
    },
    {
      num: "02 / 06",
      icon: Wrench,
      title: "Lắp đặt 3–5 ngày",
      desc: "Kỹ thuật viên khảo sát, đấu nối và bàn giao vận hành toàn quốc; miễn phí nội thành TP.HCM & Hà Nội.",
    },
    {
      num: "03 / 06",
      icon: QrCode,
      title: "Quét mọi app thanh toán",
      desc: "Khách mở bất kỳ ứng dụng ngân hàng hoặc ví điện tử nào để quét VietQR, không cần cài thêm app.",
    },
    {
      num: "04 / 06",
      icon: MonitorSmartphone,
      title: "Phần mềm giám sát từ xa",
      desc: "Theo dõi doanh thu theo ngày/tháng, trạng thái hoạt động từng máy và điều khiển từ xa trên điện thoại.",
    },
    {
      num: "05 / 06",
      icon: Landmark,
      title: "Đối tác Bảo Kim · VietQR · VNPAY",
      desc: "Kết nối cổng thanh toán chính thống — tiền khách quét QR về trực tiếp tài khoản ngân hàng ngay lập tức.",
    },
    {
      num: "06 / 06",
      icon: Headset,
      title: `Hỗ trợ kỹ thuật 24/7`,
      desc: `Đội ngũ kỹ thuật túc trực xử lý sự cố từ xa mọi khung giờ qua hotline ${settings.phone_display}.`,
    },
  ];

  return (
    <div className="bg-navy py-14 text-white md:py-20">
      <div className="container-site">
        <div
          {...headerEdit}
          className={`mx-auto max-w-2xl text-center ${headerEdit.className}`.trim()}
        >
          <p className="eyebrow-pill bg-navy-light text-accent">
            {eyebrow}
          </p>
          <h2 className="heading-section mt-4">
            {title}
          </h2>
          <p className="mt-4 text-base leading-[1.7] text-slate-200">
            {description}
          </p>
        </div>

        <ol className="mt-10 grid gap-5 md:mt-12 md:grid-cols-2 lg:grid-cols-3">
          {steps.map(({ num, icon: Icon, title: stepTitle, desc }) => (
            <li
              key={num}
              className="flex flex-col rounded-2xl border border-white/10 bg-navy-light/70 p-6 transition-colors duration-200 hover:border-accent/40"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-bold tracking-widest text-accent">{num}</span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy text-cta">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold leading-snug text-white">{stepTitle}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-200">{desc}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div
            {...cta1Edit}
            className={`flex flex-col justify-between rounded-3xl bg-cta p-6 text-navy shadow-md md:p-8 ${cta1Edit.className}`.trim()}
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-navy/80">{cta1Eyebrow}</p>
              <h3 className="mt-2 font-display text-2xl font-extrabold uppercase leading-snug tracking-[-0.01em]">
                {cta1Title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-navy/90 md:text-base">
                {cta1Desc}
              </p>
            </div>
            <a
              href={cta1Href}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-navy-light sm:w-fit"
            >
              {cta1Label}
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <div
            {...cta2Edit}
            className={`flex flex-col justify-between rounded-3xl bg-white p-6 text-navy shadow-md md:p-8 ${cta2Edit.className}`.trim()}
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-muted">{cta2Eyebrow}</p>
              <h3 className="mt-2 font-display text-2xl font-extrabold uppercase leading-snug tracking-[-0.01em]">
                {cta2Title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted md:text-base">
                {cta2Desc}
              </p>
            </div>
            <a href={cta2Href} className="btn-cta mt-6 w-full sm:w-fit">
              <Phone className="size-5 shrink-0" aria-hidden="true" />
              {cta2Label}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

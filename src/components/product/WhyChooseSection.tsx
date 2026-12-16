import { Banknote, Building2, Headset, Landmark, MonitorSmartphone, QrCode } from "lucide-react";

const REASONS = [
  {
    num: "01",
    icon: QrCode,
    title: "Quét mọi app ngân hàng & ví điện tử",
    desc: "Hỗ trợ toàn bộ ứng dụng ngân hàng tại Việt Nam và ví điện tử qua chuẩn VietQR, khách không cần cài app riêng.",
  },
  {
    num: "02",
    icon: Banknote,
    title: "Tiền về tài khoản ngay lập tức",
    desc: "Mỗi giao dịch hoàn tất được chuyển thẳng vào tài khoản ngân hàng của chủ điểm rửa xe, không giữ hộ doanh thu.",
  },
  {
    num: "03",
    icon: MonitorSmartphone,
    title: "Phần mềm giám sát từ xa",
    desc: "Xem doanh thu trực tuyến, lịch sử từng lượt rửa và bật/tắt hỗ trợ khách từ xa ngay trên điện thoại.",
  },
  {
    num: "04",
    icon: Building2,
    title: "Nhiều điểm trên 1 tài khoản",
    desc: "Mở rộng từ 1 máy lên chuỗi hàng chục điểm rửa xe mà vẫn theo dõi tập trung trên một bảng điều khiển duy nhất.",
  },
  {
    num: "05",
    icon: Landmark,
    title: "Đối tác Bảo Kim · VietQR · VNPAY",
    desc: "Hạ tầng kết nối trực tiếp với các cổng thanh toán uy tín, đảm bảo tốc độ xác nhận giao dịch ổn định 24/7.",
  },
  {
    num: "06",
    icon: Headset,
    title: "Bảo hành BlinkPay 12 tháng & Hỗ trợ 24/7",
    desc: "Bảo hành chính hãng 12 tháng cho thiết bị BlinkPay, 1 đổi 1 khi lỗi kỹ thuật và đội ngũ hỗ trợ túc trực 24/7.",
  },
] as const;

export default function WhyChooseSection() {
  return (
    <div className="bg-navy py-14 text-white md:py-20">
      <div className="container-site">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="space-y-4 lg:sticky lg:top-28">
            <p className="inline-flex items-center gap-2 rounded-full bg-navy-light px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent">
              Ưu thế khác biệt
            </p>
            <h2 className="text-2xl font-extrabold uppercase leading-tight tracking-tight md:text-4xl">
              6 LÝ DO CHỦ ĐIỂM CHỌN BLINKPAY
            </h2>
            <p className="text-base leading-relaxed text-slate-200">
              Được thiết kế riêng cho môi trường ẩm ướt ngoài trời và nhu cầu vận hành không người trực của mô hình rửa xe tự phục vụ tại Việt Nam.
            </p>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2">
            {REASONS.map(({ num, icon: Icon, title, desc }) => (
              <li
                key={num}
                className="flex flex-col rounded-2xl border border-white/10 bg-navy-light/70 p-6 transition-colors duration-200 hover:border-accent/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-sm font-extrabold text-cta">{num}</span>
                  <span className="flex size-10 items-center justify-center rounded-xl bg-navy text-accent">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-4 text-base font-extrabold text-white md:text-lg">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

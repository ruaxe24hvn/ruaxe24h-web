import { Cpu, Droplets, Gauge, PackageCheck, Sparkles, Wind, Wrench, Zap } from "lucide-react";

const SYSTEM_ITEMS = [
  {
    code: "01",
    icon: Cpu,
    name: "Bộ điều khiển QR",
    tag: "BlinkPay v1, v1.2, v2",
    desc: "Hiển thị mã VietQR động, đếm thời gian rửa tự động, chống ẩm ngoài trời và kết nối quản lý từ xa.",
  },
  {
    code: "02",
    icon: Gauge,
    name: "Máy rửa xe cao áp",
    tag: "1 pha / 3 pha",
    desc: "Đáp ứng áp lực xịt rửa ổn định cho xe máy và ô tô, dễ dàng đấu nối trực tiếp với bộ điều khiển BlinkPay.",
  },
  {
    code: "03",
    icon: Sparkles,
    name: "Bộ tạo bọt tuyết",
    tag: "Tích hợp đa chế độ",
    desc: "Phun bọt tuyết đều, tiết kiệm dung dịch, điều khiển trực tiếp từ bảng chọn chế độ trên tủ QR.",
  },
  {
    code: "04",
    icon: Wind,
    name: "Máy nén khí",
    tag: "Xì khô & cấp khí",
    desc: "Cung cấp khí nén cho hệ thống bọt tuyết và đầu xì khô sau khi rửa, vận hành bền bỉ liên tục.",
  },
  {
    code: "05",
    icon: Droplets,
    name: "Máy hút bụi",
    tag: "Chăm sóc nội thất",
    desc: "Hút bụi khô/ướt công nghiệp dành cho khoang tự phục vụ ô tô, hỗ trợ kích hoạt theo thời gian quét QR.",
  },
  {
    code: "06",
    icon: Wrench,
    name: "Phụ kiện lắp đặt",
    tag: "Đồng bộ tiêu chuẩn",
    desc: "Tay quay 360°, súng phun cao áp, dây bố thép, tủ bảo vệ và vật tư đấu nối an toàn điện nước.",
  },
] as const;

export default function SystemOverviewSection() {
  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              <PackageCheck className="size-4 text-accent" aria-hidden="true" />
              Trọn bộ 6 thiết bị hệ thống
            </p>
            <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
              HỆ THỐNG RỬA XE TỰ PHỤC VỤ ĐỒNG BỘ
            </h2>
          </div>
          <p className="flex items-start gap-3 rounded-2xl border border-line bg-surface-alt p-4 text-sm leading-relaxed text-ink">
            <Zap className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
            <span>
              Bộ điều khiển <strong>BlinkPay</strong> tương thích linh hoạt cả máy rửa xe <strong>1 pha</strong> lẫn{" "}
              <strong>3 pha</strong> — có thể lắp thêm cho điểm sẵn có hoặc đầu tư trọn bộ 6 nhóm thiết bị.
            </span>
          </p>
        </div>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SYSTEM_ITEMS.map(({ code, icon: Icon, name, tag, desc }) => (
            <li
              key={code}
              className="flex flex-col rounded-2xl border border-line bg-surface-alt p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-navy text-accent">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-bold text-muted">{code} / 06</span>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-navy">{name}</h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-navy-light">{tag}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

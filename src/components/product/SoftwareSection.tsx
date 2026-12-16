import { CheckCircle2, LayoutDashboard, Smartphone, UserCheck } from "lucide-react";

const SOFTWARE_SIDES = [
  {
    key: "customer",
    icon: Smartphone,
    badge: "Trải nghiệm tại điểm rửa",
    title: "Cho khách rửa xe",
    accentBg: "bg-accent-soft text-navy",
    points: [
      "Quét mã VietQR trực tiếp bằng app ngân hàng hoặc ví điện tử sẵn có, không cần tải ứng dụng.",
      "Chọn gói thời gian linh hoạt theo nhu cầu rửa xe máy hoặc ô tô.",
      "Hiển thị thời gian còn lại rõ ràng, dễ dàng chuyển đổi chế độ nước cao áp, bọt tuyết và xì khô.",
      "Tạm dừng/tiếp tục thuận tiện trong quá trình rửa, không lo gián đoạn hay thiếu tiền lẻ.",
    ],
  },
  {
    key: "owner",
    icon: LayoutDashboard,
    badge: "Quản trị tập trung từ xa",
    title: "Cho chủ máy",
    accentBg: "bg-navy text-white",
    points: [
      "Theo dõi doanh thu theo ngày, tuần, tháng và từng khoang rửa theo thời gian thực.",
      "Nhận thông báo giao dịch thành công ngay lập tức, tiền về thẳng tài khoản ngân hàng.",
      "Kích hoạt chạy máy hoặc xử lý hỗ trợ khách từ xa qua điện thoại khi cần thiết.",
      "Quản lý nhiều điểm rửa xe trên cùng một tài khoản, phân quyền nhân sự kỹ thuật minh bạch.",
    ],
  },
] as const;

export default function SoftwareSection() {
  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <UserCheck className="size-4 text-accent" aria-hidden="true" />
            Phần mềm vận hành đồng bộ
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            TỐI ƯU CHO CẢ KHÁCH RỬA XE LẪN CHỦ ĐIỂM
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Khách hàng thao tác đơn giản trong vài giây, còn chủ đầu tư kiểm soát toàn bộ điểm rửa xe từ xa.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {SOFTWARE_SIDES.map(({ key, icon: Icon, badge, title, accentBg, points }) => (
            <article
              key={key}
              className="flex flex-col rounded-3xl border border-line bg-white p-6 shadow-sm md:p-8"
            >
              <div className="flex items-center gap-3">
                <span className={`flex size-12 items-center justify-center rounded-2xl ${accentBg}`}>
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">{badge}</p>
                  <h3 className="text-xl font-extrabold text-navy md:text-2xl">{title}</h3>
                </div>
              </div>

              <ul className="mt-6 space-y-3.5">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-ink md:text-base">
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

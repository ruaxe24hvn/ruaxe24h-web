import { ClipboardCheck, ShoppingBag, Truck } from "lucide-react";

const STEPS = [
  {
    step: "Bước 01",
    icon: ShoppingBag,
    title: "Chọn sản phẩm phù hợp",
    desc: "Thêm bộ quét mã QR, thiết bị trạm rửa hoặc phụ kiện lắp đặt vào giỏ hàng để xem tạm tính minh bạch.",
  },
  {
    step: "Bước 02",
    icon: ClipboardCheck,
    title: "Gửi đơn & xác nhận cọc 30%",
    desc: "Điền thông tin nhận hàng, chuyển khoản đặt cọc 30% qua MB Bank (VietQR tự động) để giữ hàng và chốt lịch.",
  },
  {
    step: "Bước 03",
    icon: Truck,
    title: "Giao hàng & lắp đặt 3–5 ngày",
    desc: "Giao toàn quốc trong 3–5 ngày, miễn phí lắp đặt nội thành TP.HCM & Hà Nội, nghiệm thu trước khi thanh toán 70% còn lại.",
  },
] as const;

export default function ShopOrderSteps() {
  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <Truck className="size-4 text-accent" aria-hidden="true" />
            Quy trình đặt hàng nhanh gọn
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            3 BƯỚC ĐẶT MUA & LẮP ĐẶT
          </h2>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ step, icon: Icon, title, desc }) => (
            <li
              key={step}
              className="flex flex-col rounded-2xl border border-line bg-surface-alt p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-navy text-cta">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-navy">
                  {step}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-navy">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

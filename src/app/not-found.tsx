import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Home, Phone, ShoppingBag } from "lucide-react";
import { BRAND, NAP } from "@/lib/default-data";

export const metadata: Metadata = {
  title: "Không tìm thấy trang (404)",
  description: `Đường dẫn bạn truy cập không tồn tại trên ${BRAND.fullName}. Quay về Trang chủ, Cửa hàng hoặc gọi Hotline ${NAP.phoneDisplay}.`,
};

export default function NotFound() {
  return (
    <section className="bg-surface-alt py-16 md:py-24">
      <div className="container-site max-w-3xl">
        <div className="overflow-hidden rounded-3xl bg-navy p-8 text-center text-white shadow-xl md:p-12">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-navy-light px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <Compass className="size-4" aria-hidden="true" />
            Lỗi 404 · Không tìm thấy nội dung
          </p>

          <p className="mt-6 font-mono text-6xl font-extrabold tracking-tight text-cta md:text-7xl" aria-hidden="true">
            404
          </p>

          <h1 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-white md:text-4xl">
            TRANG BẠN TÌM KHÔNG TỒN TẠI
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-200 md:text-base">
            Đường dẫn có thể đã thay đổi, bị gỡ bỏ hoặc nhập sai địa chỉ. Quý khách vui lòng quay về Trang chủ, khám phá thiết bị tại Cửa hàng hoặc liên hệ trực tiếp với đội ngũ {BRAND.fullName}.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link href="/" className="btn-cta">
              <Home className="size-5" aria-hidden="true" />
              Về Trang chủ
            </Link>
            <Link href="/cua-hang" className="btn-ghost">
              <ShoppingBag className="size-5" aria-hidden="true" />
              Xem Cửa hàng
            </Link>
            <a
              href={NAP.phoneHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-accent/50 bg-navy-light px-5 py-2.5 text-base font-bold text-white transition-colors duration-200 hover:border-cta hover:text-cta"
            >
              <Phone className="size-5 text-cta" aria-hidden="true" />
              Gọi {NAP.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

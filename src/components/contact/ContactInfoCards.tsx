import { Clock, Headset, Mail, MapPin, Phone } from "lucide-react";
import { normalizePhoneHref } from "@/lib/page-helpers";
import type { SiteSettings } from "@/types/database";

export default function ContactInfoCards({ settings }: { settings: SiteSettings }) {
  const phoneHref = normalizePhoneHref(settings.phone_display);

  return (
    <div className="bg-navy text-white">
      <div className="container-site py-14 md:py-20">
        <div className="max-w-3xl space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-navy-light px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <Headset className="size-4" aria-hidden="true" />
            Kết nối trực tiếp cùng {settings.legal_name}
          </p>
          <h1 className="text-3xl font-extrabold uppercase leading-[1.15] tracking-tight md:text-5xl">
            LIÊN HỆ TƯ VẤN & LẮP ĐẶT HỆ THỐNG RỬA XE 24H
          </h1>
          <p className="text-base leading-relaxed text-slate-200 md:text-lg">
            Đội ngũ kinh doanh và kỹ thuật luôn sẵn sàng hỗ trợ dự toán chi phí, khảo sát mặt bằng và tư vấn lắp đặt thiết bị QR BlinkPay trên toàn quốc.
          </p>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li className="rounded-2xl border border-white/15 bg-navy-light/80 p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
              <Phone className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-accent">Điện thoại & Zalo</p>
            <a
              href={phoneHref}
              className="mt-1 inline-flex min-h-11 items-center text-lg font-extrabold text-white hover:text-cta"
            >
              {settings.phone_display}
            </a>
            <p className="text-xs text-slate-300">Tư vấn nhanh qua cuộc gọi hoặc Zalo</p>
          </li>

          <li className="rounded-2xl border border-white/15 bg-navy-light/80 p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
              <Mail className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-accent">Email chính thức</p>
            <a
              href={`mailto:${settings.email}`}
              className="mt-1 inline-flex min-h-11 items-center break-all text-base font-extrabold text-white hover:text-cta"
            >
              {settings.email}
            </a>
            <p className="text-xs text-slate-300">Tiếp nhận hồ sơ báo giá & hợp tác</p>
          </li>

          <li className="rounded-2xl border border-white/15 bg-navy-light/80 p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
              <MapPin className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-accent">Địa chỉ văn phòng</p>
            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm font-bold leading-relaxed text-white hover:text-cta"
            >
              {settings.address}
            </a>
          </li>

          <li className="rounded-2xl border border-white/15 bg-navy-light/80 p-5">
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-navy text-cta">
              <Clock className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-accent">Giờ làm việc</p>
            <p className="mt-1 text-sm font-extrabold text-white">{settings.office_hours}</p>
            <p className="mt-1 text-sm font-bold text-cta">{settings.support_hours}</p>
          </li>
        </ul>
      </div>
    </div>
  );
}

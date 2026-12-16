import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin, Phone } from "lucide-react";
import { normalizePhoneHref } from "@/lib/page-helpers";
import type { SiteSettings } from "@/types/database";

export default function ReviewsGoogleMapsCta({ settings }: { settings: SiteSettings }) {
  const phoneHref = normalizePhoneHref(settings.phone_display);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="rounded-3xl bg-navy p-8 text-white shadow-lg md:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-2 rounded-full bg-navy-light px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-accent">
                <MapPin className="size-4" aria-hidden="true" />
                Xác thực vị trí & đánh giá trên Google Maps
              </p>
              <h2 className="text-2xl font-extrabold uppercase leading-tight tracking-tight md:text-4xl">
                GHÉ THĂM VĂN PHÒNG HOẶC TRẢI NGHIỆM TRẠM MẪU THỰC TẾ
              </h2>
              <p className="text-base leading-relaxed text-slate-200">
                {settings.legal_name} — {settings.address}. Đặt lịch xem trực tiếp bộ điều khiển QR BlinkPay và nhận tư vấn phương án đầu tư cho mặt bằng của bạn.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <a
                href={settings.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cta w-full"
              >
                Mở trên Google Maps
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
              <Link href="/lien-he" className="btn-ghost w-full">
                Đặt lịch tư vấn miễn phí
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href={phoneHref}
                className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-bold text-cta hover:text-white"
              >
                <Phone className="size-4" aria-hidden="true" />
                Hotline & Zalo: {settings.phone_display}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

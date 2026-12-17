import Link from "next/link";
import { ArrowRight, ArrowUpRight, QrCode, SlidersHorizontal } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { BRAND } from "@/lib/default-data";
import type { SiteSettings } from "@/types/database";

export interface ProductHeroSectionProps {
  settings: SiteSettings;
}

const ANCHOR_ITEMS = [
  { label: "Thiết bị", href: "#thiet-bi", external: false },
  { label: "Cấu hình", href: "#cau-hinh", external: false },
  { label: "Phụ kiện", href: "#phu-kien", external: false },
  { label: "Phần mềm", href: "#phan-mem", external: false },
  { label: "Đánh giá", href: "/danh-gia", external: true },
] as const;

export default function ProductHeroSection({ settings }: ProductHeroSectionProps) {
  const heroPublicId = settings.hero_image_public_id?.trim() || BRAND.logo;
  const isFallbackLogo = heroPublicId === BRAND.logo;

  return (
    <div className="bg-navy text-white">
      <div className="container-site grid gap-10 py-14 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-navy-light px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <QrCode className="size-4" aria-hidden="true" />
            Thiết bị BlinkPay · Chuẩn rửa xe tự phục vụ
          </p>

          <h1 className="text-3xl font-extrabold uppercase leading-[1.15] tracking-tight md:text-5xl">
            BỘ ĐIỀU KHIỂN THANH TOÁN QR CHO MÁY RỬA XE
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-200 md:text-lg">
            Nâng cấp máy rửa xe 1 pha hoặc 3 pha sang vận hành tự phục vụ 24/7. Khách quét VietQR trên mọi ứng dụng ngân hàng, tiền về thẳng tài khoản chủ điểm ngay lập tức.
          </p>

          <div className="inline-flex flex-wrap items-baseline gap-2 rounded-2xl border border-white/15 bg-navy-light/80 px-5 py-3.5">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">Chi phí thiết bị</span>
            <span className="text-2xl font-extrabold text-cta md:text-3xl">Từ 5.000.000 đ / máy</span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/lien-he#form-lien-he" className="btn-cta">
              Nhận báo giá
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <a href="#cau-hinh" className="btn-ghost">
              <SlidersHorizontal className="size-5" aria-hidden="true" />
              Chọn cấu hình
            </a>
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-navy-light/60 p-3 shadow-xl">
          <SmartImage
            publicId={heroPublicId}
            alt="Bộ điều khiển thanh toán QR BlinkPay cho máy rửa xe tự phục vụ"
            priority
            aspectClass="aspect-[4/3]"
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="rounded-2xl bg-navy"
            imgClassName={isFallbackLogo ? "object-contain p-8" : "object-cover"}
          />
        </div>
      </div>

      <nav aria-label="Điều hướng nhanh trang sản phẩm" className="border-t border-white/10 bg-navy-light/70">
        <ul className="container-site flex flex-wrap items-center gap-2 py-3">
          {ANCHOR_ITEMS.map((item) => (
            <li key={item.label}>
              {item.external ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl px-4 text-sm font-semibold text-slate-100 transition-colors duration-200 hover:bg-navy hover:text-cta"
                >
                  {item.label}
                  <ArrowUpRight className="size-4 text-accent" aria-hidden="true" />
                </Link>
              ) : (
                <a
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold text-slate-100 transition-colors duration-200 hover:bg-navy hover:text-cta"
                >
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

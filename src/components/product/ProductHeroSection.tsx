import Link from "next/link";
import { ArrowRight, ArrowUpRight, QrCode, SlidersHorizontal } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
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

const DEFAULT_HERO_IMAGE = "/images/hero-he-thong-rua-xe.jpg";

export default function ProductHeroSection({ settings }: ProductHeroSectionProps) {
  const heroPublicId = settings.hero_image_public_id?.trim() || DEFAULT_HERO_IMAGE;

  return (
    <div className="hero-surface">
      <div className="container-site grid gap-10 pb-14 pt-12 md:pb-20 md:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-12">
        <div className="space-y-6">
          <p className="eyebrow-pill border border-accent/35 bg-navy-light/90 text-accent">
            <QrCode className="size-4 shrink-0" aria-hidden="true" />
            Thiết bị BlinkPay · Chuẩn rửa xe tự phục vụ
          </p>

          <h1 className="heading-hero">
            BỘ ĐIỀU KHIỂN THANH TOÁN QR CHO MÁY RỬA XE
          </h1>

          <p className="max-w-xl text-base leading-[1.7] text-slate-200 md:text-lg">
            Nâng cấp máy rửa xe 1 pha hoặc 3 pha sang vận hành tự phục vụ 24/7. Khách quét VietQR trên mọi ứng dụng ngân hàng, tiền về thẳng tài khoản chủ điểm ngay lập tức.
          </p>

          <div className="inline-flex flex-wrap items-baseline gap-2 rounded-2xl border border-white/15 bg-navy-light/80 px-5 py-3.5">
            <span className="text-xs font-bold uppercase tracking-wider text-accent">Chi phí thiết bị</span>
            <span className="font-display text-2xl font-extrabold text-cta md:text-3xl">Từ 5.000.000 đ / máy</span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link href="/lien-he#form-lien-he" className="btn-cta w-full sm:w-auto">
              Nhận báo giá
              <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </Link>
            <a href="#cau-hinh" className="btn-ghost w-full sm:w-auto">
              <SlidersHorizontal className="size-5 shrink-0" aria-hidden="true" />
              Chọn cấu hình
            </a>
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-navy-light/60 p-3 shadow-xl">
          <SmartImage
            publicId={heroPublicId}
            alt="Bộ điều khiển thanh toán QR BlinkPay cho máy rửa xe tự phục vụ"
            width={1200}
            height={900}
            priority
            aspectClass="aspect-[4/3]"
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="rounded-2xl bg-navy"
            imgClassName="object-cover"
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

import Image from "next/image";
import Link from "next/link";
import { Clock, Headset, Landmark, Mail, MapPin, Phone } from "lucide-react";
import { BRAND, NAP, NAV_ITEMS, POLICY_LINKS, SOCIAL_LINKS } from "@/lib/default-data";

const SOCIAL_META: Record<keyof typeof SOCIAL_LINKS, { label: string; path: string }> = {
  facebook: {
    label: "Facebook",
    path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  youtube: {
    label: "YouTube",
    path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  },
  tiktok: {
    label: "TikTok",
    path: "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
  },
};

// Tự ẩn MXH chưa có link (tính một lần ở cấp module).
const socials = (Object.keys(SOCIAL_LINKS) as (keyof typeof SOCIAL_LINKS)[])
  .filter((k) => SOCIAL_LINKS[k].trim() !== "")
  .map((k) => ({ key: k, href: SOCIAL_LINKS[k], ...SOCIAL_META[k] }));

const linkCls =
  "inline-flex min-h-11 items-center gap-2 text-slate-200 transition-colors duration-200 hover:text-cta";

export default function SiteFooter() {
  return (
    <footer className="bg-navy text-slate-200">
      <div className="container-site grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/80 bg-navy shadow-xs">
              <Image src={BRAND.logo} alt={`Logo ${BRAND.name}`} width={48} height={48} className="h-full w-full object-cover" />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="pr-0.5 font-display text-xl font-extrabold italic leading-tight text-white">
                Rửa xe <span className="text-cta">24h</span>
              </span>
              <span className="block text-xs font-semibold uppercase leading-none tracking-wide text-accent">{BRAND.tagline}</span>
            </span>
          </Link>
          <p className="text-sm leading-relaxed">{BRAND.description}</p>
          {socials.length > 0 ? (
            <ul className="flex gap-2" aria-label="Mạng xã hội">
              {socials.map(({ key, href, label, path }) => (
                <li key={key}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="tap-target rounded-full bg-navy-light text-white transition-colors duration-200 hover:bg-cta hover:text-navy"
                  >
                    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                      <path d={path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <h2 className="mb-3 text-base font-bold text-white">Thông tin pháp nhân</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex gap-2">
              <Landmark className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <span>
                <strong className="text-white">{NAP.legalName}</strong>
                <br />
                MST: {NAP.taxId}
              </span>
            </li>
            <li>
              <a href={NAP.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex gap-2 transition-colors duration-200 hover:text-cta">
                <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <span>{NAP.address}</span>
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-base font-bold text-white">Liên hệ</h2>
          <ul className="text-sm">
            <li>
              <a href={NAP.phoneHref} className={linkCls}>
                <Phone className="size-5 text-accent" aria-hidden />
                Hotline & Zalo: <strong className="text-white">{NAP.phoneDisplay}</strong>
              </a>
            </li>
            <li>
              <a href={NAP.emailHref} className={linkCls}>
                <Mail className="size-5 text-accent" aria-hidden />
                {NAP.email}
              </a>
            </li>
            <li className="flex min-h-11 items-center gap-2">
              <Clock className="size-5 text-accent" aria-hidden />
              {NAP.officeHours}
            </li>
            <li className="flex min-h-11 items-center gap-2">
              <Headset className="size-5 text-accent" aria-hidden />
              {NAP.supportHours}
            </li>
          </ul>
        </div>

        <nav aria-label="Liên kết chân trang">
          <h2 className="mb-3 text-base font-bold text-white">Liên kết</h2>
          <ul className="grid grid-cols-2 gap-x-4 text-sm lg:grid-cols-1">
            {[...NAV_ITEMS.slice(1), ...POLICY_LINKS].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkCls}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-navy-light">
        <div className="container-site flex flex-col gap-2 py-5 pb-24 text-xs text-slate-300 md:flex-row md:items-center md:justify-between lg:pb-5 lg:pr-20">
          <p>© {NAP.legalName}. Bảo lưu mọi quyền.</p>
          <p>Thiết bị thanh toán QR: {BRAND.paymentPartner}</p>
        </div>
      </div>
    </footer>
  );
}

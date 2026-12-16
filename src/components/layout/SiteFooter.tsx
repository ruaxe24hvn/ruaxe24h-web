import Image from "next/image";
import Link from "next/link";
import { Camera, Clock, Globe, Headset, Landmark, Mail, MapPin, Phone, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BRAND, NAP, NAV_ITEMS, POLICY_LINKS, SOCIAL_LINKS } from "@/lib/default-data";

const SOCIAL_META: Record<keyof typeof SOCIAL_LINKS, { label: string; icon: LucideIcon }> = {
  facebook: { label: "Facebook", icon: Globe },
  youtube: { label: "YouTube", icon: Video },
  tiktok: { label: "TikTok", icon: Camera },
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
            <Image src={BRAND.logo} alt={`Logo ${BRAND.name}`} width={56} height={56} className="size-14 rounded-xl" />
            <span className="text-xl font-extrabold text-white">
              Rửa xe <span className="text-cta">24h</span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-accent">{BRAND.tagline}</span>
            </span>
          </Link>
          <p className="text-sm leading-relaxed">{BRAND.description}</p>
          {socials.length > 0 ? (
            <ul className="flex gap-2" aria-label="Mạng xã hội">
              {socials.map(({ key, href, label, icon: Icon }) => (
                <li key={key}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="tap-target rounded-full bg-navy-light text-white transition-colors duration-200 hover:bg-cta hover:text-navy"
                  >
                    <Icon className="size-5" aria-hidden />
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
        <div className="container-site flex flex-col gap-2 py-5 pb-24 text-xs text-slate-300 md:flex-row md:items-center md:justify-between lg:pb-5">
          <p>© {NAP.legalName}. Bảo lưu mọi quyền.</p>
          <p>Thiết bị thanh toán QR: {BRAND.paymentPartner}</p>
        </div>
      </div>
    </footer>
  );
}

import { ExternalLink, MessageCircle, Share2 } from "lucide-react";
import type { SiteSettings } from "@/types/database";

interface SocialChannel {
  key: string;
  label: string;
  desc: string;
  href: string;
}

function readUrl(val?: string | null): string {
  const s = val?.trim() ?? "";
  return /^https?:\/\//i.test(s) ? s : "";
}

export function resolveSocialChannels(settings: SiteSettings): SocialChannel[] {
  const map = settings.social_links ?? {};
  const fb = readUrl(map.facebook ?? settings.facebook_url);
  const tt = readUrl(map.tiktok ?? settings.tiktok_url);
  const yt = readUrl(map.youtube ?? settings.youtube_url);
  const zalo = readUrl(map.zalo ?? settings.zalo_url);

  const list: SocialChannel[] = [];
  if (fb) list.push({ key: "facebook", label: "Facebook", desc: "Cập nhật công trình lắp đặt mới và kinh nghiệm vận hành.", href: fb });
  if (tt) list.push({ key: "tiktok", label: "TikTok", desc: "Video thực tế tại trạm rửa xe tự phục vụ 24/7.", href: tt });
  if (yt) list.push({ key: "youtube", label: "YouTube", desc: "Hướng dẫn lắp đặt, đấu nối và kiểm thử thanh toán QR.", href: yt });
  if (zalo) list.push({ key: "zalo", label: `Zalo ${settings.phone_display}`, desc: "Nhắn tin trực tiếp với đội ngũ tư vấn & kỹ thuật 24/7.", href: zalo });
  return list;
}

export default function ReviewsSocialChannels({ settings }: { settings: SiteSettings }) {
  const channels = resolveSocialChannels(settings);
  if (channels.length === 0) return null;

  return (
    <div className="bg-surface-alt py-12 md:py-16">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
              <Share2 className="size-4 text-accent" aria-hidden="true" />
              Kênh kết nối chính thức
            </p>
            <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-3xl">
              THEO DÕI & TRAO ĐỔI CÙNG {settings.brand_name.toUpperCase()}
            </h2>
          </div>
        </div>

        <ul className={`mt-8 grid gap-4 ${channels.length === 1 ? "max-w-lg" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
          {channels.map((ch) => (
            <li key={ch.key}>
              <a
                href={ch.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-5 shadow-sm transition-colors duration-200 hover:border-accent hover:shadow-md"
              >
                <div>
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <MessageCircle className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-navy">{ch.label}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{ch.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-navy">
                  Mở kênh ngay
                  <ExternalLink className="size-4 text-accent" aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

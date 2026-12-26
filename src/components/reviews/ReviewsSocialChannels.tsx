import { ExternalLink, MessageCircle, Share2 } from "lucide-react";
import { getReviewsSocialChannelsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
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

export function resolveSocialChannels(
  settings: SiteSettings,
  descriptions?: { facebookDesc: string; tiktokDesc: string; youtubeDesc: string; zaloDesc: string },
): SocialChannel[] {
  const map = settings.social_links ?? {};
  const fb = readUrl(map.facebook ?? settings.facebook_url);
  const tt = readUrl(map.tiktok ?? settings.tiktok_url);
  const yt = readUrl(map.youtube ?? settings.youtube_url);
  const zalo = readUrl(map.zalo ?? settings.zalo_url);
  const descs = descriptions ?? getReviewsSocialChannelsDefaultData(settings);

  const list: SocialChannel[] = [];
  if (fb) list.push({ key: "facebook", label: "Facebook", desc: descs.facebookDesc, href: fb });
  if (tt) list.push({ key: "tiktok", label: "TikTok", desc: descs.tiktokDesc, href: tt });
  if (yt) list.push({ key: "youtube", label: "YouTube", desc: descs.youtubeDesc, href: yt });
  if (zalo) list.push({ key: "zalo", label: `Zalo ${settings.phone_display}`, desc: descs.zaloDesc, href: zalo });
  return list;
}

export interface ReviewsSocialChannelsProps {
  settings: SiteSettings;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
  isStudioPreview?: boolean;
}

export default function ReviewsSocialChannels({
  settings,
  overrides,
  onSelectField,
  activeField,
  isStudioPreview = false,
}: ReviewsSocialChannelsProps) {
  const data = mergeSectionData(getReviewsSocialChannelsDefaultData(settings), overrides);
  const channels = resolveSocialChannels(settings, data);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);
  const descAttr = studioEditAttr(onSelectField, "descriptions", activeField);

  if (channels.length === 0) {
    if (!isStudioPreview) return null;
    return (
      <div className="bg-surface-alt py-12 md:py-16">
        <div className="container-site">
          <div
            className={headerAttr.className}
            onClick={headerAttr.onClick}
            title={headerAttr.title}
            data-studio-field={headerAttr["data-studio-field"]}
          >
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <Share2 className="size-4 text-accent" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h2 className="heading-section mt-4 text-navy md:text-3xl">{data.title}</h2>
          </div>
          <p className="mt-6 rounded-2xl border border-dashed border-accent/50 bg-white p-6 text-center text-sm text-muted">
            Chưa cấu hình liên kết Facebook, TikTok, YouTube hoặc Zalo trong cài đặt. Khối này sẽ tự ẩn ngoài trang công khai cho đến khi có ít nhất 1 liên kết MXH hợp lệ.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-alt py-12 md:py-16">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div
            className={headerAttr.className}
            onClick={headerAttr.onClick}
            title={headerAttr.title}
            data-studio-field={headerAttr["data-studio-field"]}
          >
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <Share2 className="size-4 text-accent" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h2 className="heading-section mt-4 text-navy md:text-3xl">{data.title}</h2>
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
                  <p
                    className={`mt-1.5 text-sm leading-relaxed text-muted ${descAttr.className}`}
                    onClick={descAttr.onClick}
                    title={descAttr.title}
                    data-studio-field={descAttr["data-studio-field"]}
                  >
                    {ch.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-navy">
                  {data.openChannelLabel}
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

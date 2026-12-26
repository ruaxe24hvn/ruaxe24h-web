import { PlayCircle } from "lucide-react";
import LiteYouTubeEmbed, { extractYouTubeId } from "@/components/reviews/LiteYouTubeEmbed";
import { getReviewsVideosDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { VideoItem } from "@/types/database";

export interface ReviewsVideosSectionProps {
  videos: readonly VideoItem[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
  isStudioPreview?: boolean;
}

export default function ReviewsVideosSection({
  videos,
  overrides,
  onSelectField,
  activeField,
  isStudioPreview = false,
}: ReviewsVideosSectionProps) {
  const validVideos = videos.filter((v) => Boolean(extractYouTubeId(v.youtube_id, v.youtube_url)));
  const data = mergeSectionData(getReviewsVideosDefaultData(), overrides);
  const eyebrow = data.eyebrow;
  const title = data.title;
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);

  if (validVideos.length === 0) {
    if (!isStudioPreview) return null;
    return (
      <div className="bg-surface-alt py-14 md:py-20">
        <div className="container-site">
          <div
            className={`max-w-2xl ${headerAttr.className}`}
            onClick={headerAttr.onClick}
            title={headerAttr.title}
            data-studio-field={headerAttr["data-studio-field"]}
          >
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <PlayCircle className="size-4 text-accent" aria-hidden="true" />
              {eyebrow}
            </p>
            <h2 className="heading-section mt-4 text-navy">{title}</h2>
          </div>
          <p className="mt-6 rounded-2xl border border-dashed border-accent/50 bg-white p-6 text-center text-sm text-muted">
            Chưa có video YouTube hợp lệ trong bảng <code className="font-mono text-xs">videos</code>. Khối này sẽ tự ẩn ngoài trang công khai cho đến khi có video hợp lệ.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div
          className={`max-w-2xl ${headerAttr.className}`}
          onClick={headerAttr.onClick}
          title={headerAttr.title}
          data-studio-field={headerAttr["data-studio-field"]}
        >
          <p className="eyebrow-pill bg-accent-soft text-navy">
            <PlayCircle className="size-4 text-accent" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">{title}</h2>
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {validVideos.map((video) => (
            <li
              key={video.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-sm"
            >
              <LiteYouTubeEmbed
                youtubeId={video.youtube_id}
                youtubeUrl={video.youtube_url}
                thumbnailPublicId={video.thumbnail_public_id}
                title={video.title}
                duration={video.duration}
              />
              <h3 className="mt-4 text-base font-extrabold text-navy">{video.title}</h3>
              {video.description ? (
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{video.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

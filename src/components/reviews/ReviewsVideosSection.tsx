import { PlayCircle } from "lucide-react";
import LiteYouTubeEmbed, { extractYouTubeId } from "@/components/reviews/LiteYouTubeEmbed";
import type { VideoItem } from "@/types/database";

export default function ReviewsVideosSection({ videos }: { videos: readonly VideoItem[] }) {
  const validVideos = videos.filter((v) => Boolean(extractYouTubeId(v.youtube_id, v.youtube_url)));
  if (validVideos.length === 0) return null;

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <PlayCircle className="size-4 text-accent" aria-hidden="true" />
            Video thực tế tại trạm
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            VIDEO VẬN HÀNH & BÀN GIAO
          </h2>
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

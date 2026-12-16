"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";

export interface LiteYouTubeEmbedProps {
  youtubeId?: string | null;
  youtubeUrl?: string | null;
  thumbnailPublicId?: string | null;
  title: string;
  duration?: string | null;
}

const YT_PATTERNS = [
  /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
];

export function extractYouTubeId(id?: string | null, url?: string | null): string | null {
  if (id && /^[a-zA-Z0-9_-]{11}$/.test(id.trim())) return id.trim();
  const raw = url?.trim() ?? "";
  for (const re of YT_PATTERNS) {
    const match = re.exec(raw);
    if (match?.[1]) return match[1];
  }
  return null;
}

export default function LiteYouTubeEmbed({
  youtubeId, youtubeUrl, thumbnailPublicId, title, duration,
}: LiteYouTubeEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const videoId = extractYouTubeId(youtubeId, youtubeUrl);
  if (!videoId) return null;

  if (playing) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-navy">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Phát video: ${title}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-navy text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {thumbnailPublicId ? (
        <SmartImage
          publicId={thumbnailPublicId}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="h-full w-full"
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      )}

      <span className="absolute inset-0 bg-navy/35 transition-colors duration-200 group-hover:bg-navy/20" />
      <span className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cta text-navy shadow-lg transition-colors duration-200 group-hover:bg-cta-hover">
        <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
      </span>
      {duration ? (
        <span className="absolute bottom-3 right-3 rounded-lg bg-navy/85 px-2.5 py-1 text-xs font-bold text-white">
          {duration}
        </span>
      ) : null}
    </button>
  );
}

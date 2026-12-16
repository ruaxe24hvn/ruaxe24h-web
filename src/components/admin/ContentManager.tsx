"use client";

import { useState } from "react";
import { AdminFeedback, type FeedbackState } from "@/components/admin/AdminFeedback";
import FaqsTab from "@/components/admin/FaqsTab";
import ReviewsTab from "@/components/admin/ReviewsTab";
import StationsTab from "@/components/admin/StationsTab";
import VideosTab from "@/components/admin/VideosTab";
import type { FaqItem, Review, Station, VideoItem } from "@/types/database";

type TabKey = "stations" | "reviews" | "videos" | "faqs";

export default function ContentManager({
  initialStations,
  initialReviews,
  initialVideos,
  initialFaqs,
}: {
  initialStations: readonly Station[];
  initialReviews: readonly Review[];
  initialVideos: readonly VideoItem[];
  initialFaqs: readonly FaqItem[];
}) {
  const [tab, setTab] = useState<TabKey>("stations");
  const [stations, setStations] = useState<Station[]>([...initialStations]);
  const [reviews, setReviews] = useState<Review[]>([...initialReviews]);
  const [videos, setVideos] = useState<VideoItem[]>([...initialVideos]);
  const [faqs, setFaqs] = useState<FaqItem[]>([...initialFaqs]);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  const tabs: ReadonlyArray<{ key: TabKey; label: string; count: number }> = [
    { key: "stations", label: "Điểm vận hành", count: stations.length },
    { key: "reviews", label: "Đánh giá", count: reviews.length },
    { key: "videos", label: "Video YouTube", count: videos.length },
    { key: "faqs", label: "Hỏi đáp (FAQ)", count: faqs.length },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Quản lý nội dung">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => { setTab(t.key); setFeedback(null); }}
            className={`min-h-11 rounded-xl px-4 text-sm font-bold transition-colors duration-200 ${
              tab === t.key ? "bg-navy text-white" : "border border-line bg-white text-navy hover:bg-accent-soft"
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      <AdminFeedback feedback={feedback} />

      {tab === "stations" ? <StationsTab items={stations} onChange={setStations} onFeedback={setFeedback} /> : null}
      {tab === "reviews" ? <ReviewsTab items={reviews} onChange={setReviews} onFeedback={setFeedback} /> : null}
      {tab === "videos" ? <VideosTab items={videos} onChange={setVideos} onFeedback={setFeedback} /> : null}
      {tab === "faqs" ? <FaqsTab items={faqs} onChange={setFaqs} onFeedback={setFeedback} /> : null}
    </div>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageSkeleton } from "@/components/admin/AdminFeedback";
import ContentManager from "@/components/admin/ContentManager";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { FaqItem, Review, Station, VideoItem } from "@/types/database";

export const metadata: Metadata = {
  title: "Điểm lắp · Đánh giá · Video · FAQ",
};

async function ContentLoader() {
  let stations: Station[] = [];
  let reviews: Review[] = [];
  let videos: VideoItem[] = [];
  let faqs: FaqItem[] = [];

  const supabase = await createSupabaseServer();
  if (supabase) {
    const [stRes, rvRes, vdRes, fqRes] = await Promise.all([
      supabase.from("stations").select("*").order("sort_order", { ascending: true }),
      supabase.from("reviews").select("*").order("sort_order", { ascending: true }),
      supabase.from("videos").select("*").order("sort_order", { ascending: true }),
      supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
    ]);
    stations = (stRes.data as Station[] | null) ?? [];
    reviews = (rvRes.data as Review[] | null) ?? [];
    videos = (vdRes.data as VideoItem[] | null) ?? [];
    faqs = (fqRes.data as FaqItem[] | null) ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Điểm lắp · Đánh giá · Video · FAQ</h1>
        <p className="mt-1 text-sm text-muted">
          Quản lý tập trung các điểm vận hành thực tế, phản hồi khách hàng, video YouTube và câu hỏi thường gặp theo từng trang.
        </p>
      </div>
      <ContentManager
        initialStations={stations}
        initialReviews={reviews}
        initialVideos={videos}
        initialFaqs={faqs}
      />
    </div>
  );
}

export default function AdminContentPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton title="Điểm lắp · Đánh giá · Video · FAQ" />}>
      <ContentLoader />
    </Suspense>
  );
}

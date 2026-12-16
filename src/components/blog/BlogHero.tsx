import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Layers } from "lucide-react";
import SmartImage from "@/components/media/SmartImage";
import { formatDateVi, getPostReadMinutes, getPostTopicRaw } from "@/lib/blog-helpers";
import type { Post } from "@/types/database";

export interface BlogHeroProps {
  posts: readonly Post[];
  topicsCount: number;
}

export default function BlogHero({ posts, topicsCount }: BlogHeroProps) {
  const featured = posts.find((p) => Boolean(p.is_featured)) ?? posts[0] ?? null;

  return (
    <div className="bg-navy text-white">
      <div className="container-site py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-navy-light px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-accent">
              <BookOpen className="size-4" aria-hidden="true" />
              Kiến thức vận hành rửa xe tự phục vụ
            </p>
            <h1 className="text-3xl font-extrabold uppercase leading-[1.15] tracking-tight md:text-5xl">
              CẨM NANG ĐẦU TƯ & VẬN HÀNH TRẠM RỬA XE 24/7
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-200 md:text-lg">
              Tổng hợp bài viết chuyên sâu về chi phí đầu tư, kỹ thuật đấu nối BlinkPay, quản trị dòng tiền QR và kinh nghiệm thực tế từ các chủ điểm rửa xe.
            </p>

            <dl className="grid max-w-md grid-cols-2 gap-4 border-t border-white/15 pt-5">
              <div className="rounded-2xl border border-white/10 bg-navy-light/70 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <BookOpen className="size-4 text-accent" aria-hidden="true" />
                  Bài viết chuyên sâu
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-cta md:text-3xl">{posts.length}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-navy-light/70 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <Layers className="size-4 text-accent" aria-hidden="true" />
                  Chủ đề hệ thống
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-white md:text-3xl">{topicsCount}</dd>
              </div>
            </dl>
          </div>

          {featured ? (
            <article className="overflow-hidden rounded-3xl border border-white/15 bg-navy-light/80 shadow-xl">
              <Link href={`/bai-viet/${featured.slug}`} className="block">
                <SmartImage
                  publicId={featured.cover_public_id}
                  alt={featured.title}
                  priority
                  aspectClass="aspect-[16/9]"
                  sizes="(max-width: 1024px) 100vw, 45vw"
                />
              </Link>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-cta px-2.5 py-0.5 font-extrabold uppercase text-navy">
                    Bài viết nổi bật
                  </span>
                  {getPostTopicRaw(featured) ? (
                    <span className="rounded-full bg-navy px-2.5 py-0.5 font-semibold text-accent">
                      {getPostTopicRaw(featured)}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {getPostReadMinutes(featured)} phút đọc
                  </span>
                  {featured.published_at ? (
                    <span className="text-slate-300">· {formatDateVi(featured.published_at)}</span>
                  ) : null}
                </div>

                <h2 className="mt-3 text-xl font-extrabold leading-snug text-white md:text-2xl">
                  <Link href={`/bai-viet/${featured.slug}`} className="hover:text-cta">
                    {featured.title}
                  </Link>
                </h2>
                {featured.excerpt ? (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-200">{featured.excerpt}</p>
                ) : null}
                <Link href={`/bai-viet/${featured.slug}`} className="btn-cta mt-5">
                  Đọc bài viết nổi bật
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ) : null}
        </div>
      </div>
    </div>
  );
}

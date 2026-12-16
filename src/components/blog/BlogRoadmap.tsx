import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { getPostReadMinutes } from "@/lib/blog-helpers";
import type { Post } from "@/types/database";

export interface BlogRoadmapProps {
  posts: readonly Post[];
}

export default function BlogRoadmap({ posts }: BlogRoadmapProps) {
  const steps = posts
    .filter((p) => typeof p.roadmap_step === "number" && p.roadmap_step >= 1 && p.roadmap_step <= 4)
    .toSorted((a, b) => (a.roadmap_step ?? 99) - (b.roadmap_step ?? 99))
    .slice(0, 4);

  if (steps.length === 0) return null;

  return (
    <div className="bg-surface-alt py-14 md:py-20">
      <div className="container-site">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            <Compass className="size-4 text-accent" aria-hidden="true" />
            Lộ trình cho người mới tìm hiểu
          </p>
          <h2 className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-navy md:text-4xl">
            MỚI BẮT ĐẦU? ĐỌC THEO THỨ TỰ NÀY
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-muted">
            4 bài viết nền tảng giúp bạn nắm trọn mô hình, chi phí, kỹ thuật lắp đặt và cách vận hành điểm rửa xe tự phục vụ sinh lời bền vững.
          </p>
        </div>

        <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((post, idx) => (
            <li key={post.id}>
              <Link
                href={`/bai-viet/${post.slug}`}
                className="flex h-full flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-sm transition-colors duration-200 hover:border-accent hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-navy text-base font-extrabold text-cta">
                      0{post.roadmap_step ?? idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-muted">{getPostReadMinutes(post)} phút đọc</span>
                  </div>
                  <h3 className="mt-4 text-base font-extrabold leading-snug text-navy">{post.title}</h3>
                  {post.excerpt ? (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted md:text-sm">{post.excerpt}</p>
                  ) : null}
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-navy">
                  Đọc bước {post.roadmap_step ?? idx + 1}
                  <ArrowRight className="size-4 text-accent" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { getPostReadMinutes } from "@/lib/blog-helpers";
import { getBlogRoadmapDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";
import type { Post } from "@/types/database";

export interface BlogRoadmapProps {
  posts: readonly Post[];
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
  isStudioPreview?: boolean;
}

export default function BlogRoadmap({
  posts,
  overrides,
  onSelectField,
  activeField,
  isStudioPreview = false,
}: BlogRoadmapProps) {
  const steps = posts
    .filter((p) => typeof p.roadmap_step === "number" && p.roadmap_step >= 1 && p.roadmap_step <= 4)
    .toSorted((a, b) => (a.roadmap_step ?? 99) - (b.roadmap_step ?? 99))
    .slice(0, 4);

  const data = mergeSectionData(getBlogRoadmapDefaultData(), overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);

  if (steps.length === 0) {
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
              <Compass className="size-4 text-accent" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
            <p className="mt-2.5 text-base leading-relaxed text-muted">{data.description}</p>
          </div>
          <p className="mt-6 rounded-2xl border border-dashed border-accent/50 bg-white p-6 text-center text-sm text-muted">
            Chưa có bài viết gắn thứ tự <code className="font-mono text-xs">roadmap_step</code> (1–4). Khối này sẽ tự ẩn ngoài trang công khai cho đến khi có dữ liệu.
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
            <Compass className="size-4 text-accent" aria-hidden="true" />
            {data.eyebrow}
          </p>
          <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
          <p className="mt-2.5 text-base leading-relaxed text-muted">{data.description}</p>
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
                  {data.readStepPrefix} {post.roadmap_step ?? idx + 1}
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

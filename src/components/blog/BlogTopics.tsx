import Link from "next/link";
import { FolderOpen, Layers } from "lucide-react";
import type { BlogTopicDef } from "@/lib/blog-helpers";
import { getBlogTopicsDefaultData } from "@/lib/studio/system-defaults";
import {
  mergeSectionData,
  studioEditAttr,
  type SystemSectionOverrides,
} from "@/lib/studio/system-sections";

export interface BlogTopicsProps {
  topics: readonly (BlogTopicDef & { count: number })[];
  activeTopic: string;
  overrides?: SystemSectionOverrides;
  onSelectField?: (fieldKey: string) => void;
  activeField?: string | null;
}

export default function BlogTopics({
  topics,
  activeTopic,
  overrides,
  onSelectField,
  activeField,
}: BlogTopicsProps) {
  const data = mergeSectionData(getBlogTopicsDefaultData(), overrides);
  const headerAttr = studioEditAttr(onSelectField, "header", activeField);

  return (
    <div className="bg-white py-14 md:py-20">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div
            className={`max-w-2xl ${headerAttr.className}`}
            onClick={headerAttr.onClick}
            title={headerAttr.title}
            data-studio-field={headerAttr["data-studio-field"]}
          >
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <Layers className="size-4 text-accent" aria-hidden="true" />
              {data.eyebrow}
            </p>
            <h2 className="heading-section mt-4 text-navy">{data.title}</h2>
          </div>

          {activeTopic ? (
            <Link
              href="/bai-viet#danh-sach-bai-viet"
              className="inline-flex min-h-11 w-fit items-center rounded-xl border border-line px-4 text-sm font-bold text-navy hover:border-navy hover:bg-surface-alt"
            >
              {data.resetButtonLabel}
            </Link>
          ) : null}
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((topic) => {
            const active = activeTopic === topic.slug;
            const href = active ? "/bai-viet#danh-sach-bai-viet" : `/bai-viet?topic=${encodeURIComponent(topic.slug)}#danh-sach-bai-viet`;

            return (
              <li key={topic.slug}>
                <Link
                  href={href}
                  aria-current={active ? "true" : undefined}
                  className={`flex h-full flex-col justify-between rounded-2xl border p-5 transition-colors duration-200 ${
                    active
                      ? "border-navy bg-navy text-white shadow-md"
                      : "border-line bg-surface-alt text-navy shadow-sm hover:border-accent hover:bg-white hover:shadow-md"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex size-10 items-center justify-center rounded-xl ${
                          active ? "bg-navy-light text-cta" : "bg-accent-soft text-accent"
                        }`}
                      >
                        <FolderOpen className="size-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          active ? "bg-cta text-navy" : "bg-white text-navy"
                        }`}
                      >
                        {topic.count} {data.countSuffix}
                      </span>
                    </div>
                    <h3 className="mt-3.5 text-base font-extrabold">{topic.label}</h3>
                    <p className={`mt-1.5 text-xs leading-relaxed ${active ? "text-slate-200" : "text-muted"}`}>
                      {topic.description}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

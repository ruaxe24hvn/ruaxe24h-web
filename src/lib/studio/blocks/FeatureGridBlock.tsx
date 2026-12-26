import { Sparkles } from "lucide-react";
import type { StudioBlockByType } from "@/lib/studio/schema";

interface FeatureGridBlockProps {
  block: StudioBlockByType<"feature_grid">;
}

const GRID_COLUMNS_CLASS: Record<2 | 3 | 4, string> = {
  2: "@md:grid-cols-2",
  3: "@md:grid-cols-2 @2xl:grid-cols-3",
  4: "@md:grid-cols-2 @3xl:grid-cols-4",
};

export default function FeatureGridBlock({ block }: FeatureGridBlockProps) {
  const { props } = block;
  const isSoft = props.theme === "soft";

  return (
    <div className={`@container ${isSoft ? "bg-surface-alt" : "bg-white"}`}>
      <div className="container-site py-12 @md:py-16 @3xl:py-20">
        <div className="mx-auto max-w-2xl text-center">
          {props.eyebrow ? (
            <p className="eyebrow-pill bg-accent-soft text-navy">
              <Sparkles className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
              {props.eyebrow}
            </p>
          ) : null}
          <h2 className="heading-section mt-4 text-navy">{props.title}</h2>
          {props.description ? (
            <p className="mt-4 text-base leading-[1.7] text-muted">{props.description}</p>
          ) : null}
        </div>

        <div className={`mt-10 grid gap-5 @md:mt-12 ${GRID_COLUMNS_CLASS[props.columns]}`}>
          {props.items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-sm transition-colors duration-200 hover:border-accent/50"
            >
              {item.badge ? (
                <span className="inline-flex w-fit items-center rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-navy">
                  {item.badge}
                </span>
              ) : null}
              <h3 className={`text-lg font-extrabold leading-snug text-navy ${item.badge ? "mt-3.5" : ""}`}>
                {item.title}
              </h3>
              {item.description ? (
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{item.description}</p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

import type { StudioBlockByType } from "@/lib/studio/schema";

interface ProcessStepsBlockProps {
  block: StudioBlockByType<"process_steps">;
}

function getStepsGridClass(count: number): string {
  if (count <= 2) return "@md:grid-cols-2 max-w-4xl mx-auto";
  if (count === 3) return "@md:grid-cols-3";
  return "@md:grid-cols-2 @3xl:grid-cols-4";
}

export default function ProcessStepsBlock({ block }: ProcessStepsBlockProps) {
  const { props } = block;
  const isNavy = props.theme === "navy";
  const isSoft = props.theme === "soft";

  const surfaceClass = isNavy
    ? "bg-navy text-white"
    : isSoft
      ? "bg-surface-alt text-navy"
      : "bg-white text-navy";

  const eyebrowClass = isNavy
    ? "eyebrow-pill border border-accent/40 bg-navy-light text-accent"
    : "eyebrow-pill bg-accent-soft text-navy";

  const cardClass = isNavy
    ? "border-white/15 bg-navy-light/85 text-white"
    : "border-line bg-white text-navy shadow-sm";

  return (
    <div className={`@container ${surfaceClass}`}>
      <div className="container-site py-12 @md:py-16 @3xl:py-20">
        <div className="mx-auto max-w-2xl text-center">
          {props.eyebrow ? <p className={eyebrowClass}>{props.eyebrow}</p> : null}
          <h2 className="heading-section mt-4">{props.title}</h2>
          {props.description ? (
            <p className={`mt-4 text-base leading-[1.7] ${isNavy ? "text-slate-200" : "text-muted"}`}>
              {props.description}
            </p>
          ) : null}
        </div>

        <ol className={`mt-10 grid gap-5 @md:mt-12 ${getStepsGridClass(props.steps.length)}`}>
          {props.steps.map((step, idx) => (
            <li key={step.id} className={`flex flex-col rounded-2xl border p-6 ${cardClass}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="flex size-10 items-center justify-center rounded-xl bg-cta text-sm font-extrabold text-navy shadow-xs">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                {step.stepLabel ? (
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                      isNavy ? "bg-white/10 text-accent" : "bg-accent-soft text-navy"
                    }`}
                  >
                    {step.stepLabel}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-4 text-lg font-extrabold leading-snug">{step.title}</h3>
              {step.description ? (
                <p className={`mt-2 text-sm leading-relaxed ${isNavy ? "text-slate-200" : "text-muted"}`}>
                  {step.description}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

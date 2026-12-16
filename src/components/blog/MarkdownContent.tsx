import type { ReactNode } from "react";
import type { MdBlock } from "@/lib/markdown";

const INLINE_TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

function renderInline(text: string): ReactNode[] {
  const parts = text.split(INLINE_TOKEN);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx} className="font-bold text-navy">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={idx} className="italic">{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={idx} className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[0.9em] text-navy">
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const safeHref = /^(https?:\/\/|\/|#|mailto:|tel:)/.test(href) ? href : "#";
      const external = safeHref.startsWith("http");
      return (
        <a
          key={idx}
          href={safeHref}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="font-semibold text-navy underline decoration-accent underline-offset-2 hover:text-cta-hover"
        >
          {label}
        </a>
      );
    }
    return part;
  });
}

export default function MarkdownContent({ blocks }: { blocks: readonly MdBlock[] }) {
  if (blocks.length === 0) {
    return (
      <p className="rounded-2xl border border-line bg-surface-alt p-6 text-sm text-muted">
        Nội dung chi tiết bài viết đang được cập nhật.
      </p>
    );
  }

  return (
    <div className="space-y-5 text-base leading-relaxed text-ink">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={block.id}
                id={block.id}
                className="scroll-mt-24 border-b border-line pt-4 pb-2 text-xl font-extrabold text-navy md:text-2xl"
              >
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={idx} className="pt-2 text-lg font-bold text-navy md:text-xl">
                {block.text}
              </h3>
            );
          case "p":
            return <p key={idx}>{renderInline(block.text)}</p>;
          case "ul":
            return (
              <ul key={idx} className="list-disc space-y-2 pl-6 marker:text-cta">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={idx} className="list-decimal space-y-2 pl-6 marker:font-bold marker:text-navy">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote
                key={idx}
                className="rounded-r-2xl border-l-4 border-cta bg-surface-alt px-5 py-4 text-sm italic text-navy md:text-base"
              >
                {renderInline(block.text)}
              </blockquote>
            );
          case "table":
            return (
              <div key={idx} className="overflow-x-auto rounded-2xl border border-line">
                <table className="w-full text-left text-sm">
                  <thead className="bg-navy text-white">
                    <tr>
                      {block.headers.map((h, j) => (
                        <th key={j} className="px-4 py-3 font-bold">{renderInline(h)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {block.rows.map((row, r) => (
                      <tr key={r} className="odd:bg-white even:bg-surface-alt">
                        {row.map((cell, c) => (
                          <td key={c} className="px-4 py-3">{renderInline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "hr":
            return <hr key={idx} className="my-6 border-line" />;
        }
      })}
    </div>
  );
}

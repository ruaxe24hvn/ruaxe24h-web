export interface TocItem {
  id: string;
  text: string;
}

export type MdBlock =
  | { type: "h2"; id: string; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "hr" };

export function slugifyHeading(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-") || "muc";
}

export function estimateReadMinutes(markdown: string, explicit?: number | null): number {
  if (typeof explicit === "number" && explicit > 0) return Math.round(explicit);
  const words = markdown.replace(/[#*_`>\-|[\]()]/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function splitTableRow(line: string): string[] {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
}

export function parseMarkdown(source: string): { blocks: MdBlock[]; toc: TocItem[] } {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: MdBlock[] = [];
  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i].trim();
    if (!raw) { i++; continue; }

    if (/^---+$|^\*\*\*+$/.test(raw)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    if (raw.startsWith("## ") && !raw.startsWith("### ")) {
      const text = raw.slice(3).trim();
      const base = slugifyHeading(text);
      const count = usedIds.get(base) ?? 0;
      usedIds.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count + 1}`;
      toc.push({ id, text });
      blocks.push({ type: "h2", id, text });
      i++;
      continue;
    }

    if (raw.startsWith("### ")) {
      blocks.push({ type: "h3", text: raw.slice(4).trim() });
      i++;
      continue;
    }

    if (raw.startsWith("# ")) {
      blocks.push({ type: "h3", text: raw.slice(2).trim() });
      i++;
      continue;
    }

    if (raw.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    if (raw.startsWith("|") && i + 1 < lines.length && /^\|?[\s:-]+\|/.test(lines[i + 1].trim())) {
      const headers = splitTableRow(raw);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (/^[-*+]\s+/.test(raw)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(raw)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,3}\s|> |\||[-*+]\s|\d+\.\s|---+$|\*\*\*+$)/.test(lines[i].trim())
    ) {
      para.push(lines[i].trim());
      i++;
    }
    if (para.length > 0) blocks.push({ type: "p", text: para.join(" ") });
  }

  return { blocks, toc };
}

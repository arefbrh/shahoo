/** Small, safe Markdown subset for magazine articles. Output is data, never HTML. */
export type Inline =
  | { type: "text"; text: string }
  | { type: "bold"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type Block =
  | { type: "heading"; level: 2 | 3; children: Inline[] }
  | { type: "paragraph"; children: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] };

const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^()\s]+)\)/;
const SAFE_HREF = /^(\/(product|magazine)\/[a-z0-9-]+|https:\/\/[^\s]+)$/;

export function parseInline(source: string): Inline[] {
  const out: Inline[] = [];
  let rest = source;
  for (;;) {
    const match = INLINE.exec(rest);
    if (!match) break;
    if (match.index > 0) out.push({ type: "text", text: rest.slice(0, match.index) });
    const [whole, bold, label, href] = match;
    if (bold !== undefined) out.push({ type: "bold", children: parseInline(bold) });
    else if (SAFE_HREF.test(href)) {
      out.push({ type: "link", href, children: parseInline(label) });
    } else out.push({ type: "text", text: label });
    rest = rest.slice(match.index + whole.length);
  }
  if (rest) out.push({ type: "text", text: rest });
  return out;
}

const HEADING = /^(#{1,4})\s+(.*)$/;
const BULLET = /^\s*[-*]\s+(.*)$/;
const NUMBERED = /^\s*[0-9۰-۹]+[.)]\s+(.*)$/;
const TABLE_ROW = /^\s*\|(.*)\|\s*$/;
const TABLE_RULE = /^\s*\|[\s|:-]+\|\s*$/;

const cells = (line: string) =>
  line
    .trim()
    .slice(1, -1)
    .split("|")
    .map((c) => parseInline(c.trim()));

export function parseArticle(source: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) {
      blocks.push({ type: "paragraph", children: parseInline(paragraph.join(" ")) });
      paragraph = [];
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const heading = HEADING.exec(line);
    const bullet = BULLET.exec(line);
    const numbered = NUMBERED.exec(line);
    if (!line.trim()) {
      flush();
    } else if (heading) {
      flush();
      // The page already has the only <h1>, so article headings start at <h2>.
      const level = heading[1].length >= 3 ? 3 : 2;
      blocks.push({ type: "heading", level, children: parseInline(heading[2]) });
    } else if (bullet || numbered) {
      flush();
      const ordered = !bullet;
      const item = parseInline((bullet ?? numbered)![1]);
      const last = blocks.at(-1);
      if (last?.type === "list" && last.ordered === ordered) last.items.push(item);
      else blocks.push({ type: "list", ordered, items: [item] });
    } else if (TABLE_ROW.test(line) && TABLE_RULE.test(lines[i + 1] ?? "")) {
      flush();
      const head = cells(line);
      const rows: Inline[][][] = [];
      for (i += 2; i < lines.length && TABLE_ROW.test(lines[i]); i += 1) rows.push(cells(lines[i]));
      i -= 1;
      blocks.push({ type: "table", head, rows });
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks;
}

export type SectionKind = "body" | "faq" | "notes" | "summary" | "sources" | "related";
export type Section = { id: string; title: string; kind: SectionKind; blocks: Block[] };

export function inlineText(nodes: Inline[]): string {
  return nodes.map((n) => (n.type === "text" ? n.text : inlineText(n.children))).join("");
}

function sectionKind(title: string): SectionKind {
  if (title.startsWith("پرسش")) return "faq";
  if (title.startsWith("نکات") || title.includes("مراجعه")) return "notes";
  if (title.startsWith("جمع")) return "summary";
  if (title === "منابع") return "sources";
  if (title.startsWith("مقاله")) return "related";
  return "body";
}

/** Groups blocks under their <h2> so each part of an article can be styled and listed. */
export function articleSections(source: string): { intro: Block[]; sections: Section[] } {
  const intro: Block[] = [];
  const sections: Section[] = [];
  for (const block of parseArticle(source)) {
    if (block.type === "heading" && block.level === 2) {
      const title = inlineText(block.children);
      sections.push({
        id: `section-${sections.length + 1}`,
        title,
        kind: sectionKind(title),
        blocks: [],
      });
    } else (sections.at(-1)?.blocks ?? intro).push(block);
  }
  return { intro, sections };
}

/** Question (<h3>) and the blocks that answer it. */
export function faqGroups(blocks: Block[]): Array<{ question: string; answer: Block[] }> {
  const groups: Array<{ question: string; answer: Block[] }> = [];
  for (const block of blocks) {
    if (block.type === "heading") {
      groups.push({ question: inlineText(block.children), answer: [] });
    } else groups.at(-1)?.answer.push(block);
  }
  return groups;
}

export function faqEntries(source: string): Array<{ question: string; answer: string }> {
  return articleSections(source)
    .sections.filter((section) => section.kind === "faq")
    .flatMap((section) => faqGroups(section.blocks))
    .map(({ question, answer }) => ({
      question,
      answer: answer
        .map((b) => {
          if (b.type === "paragraph") return inlineText(b.children);
          if (b.type === "list") return b.items.map(inlineText).join(" ");
          return "";
        })
        .join(" ")
        .trim(),
    }))
    .filter((entry) => entry.answer);
}

/** The first product an article links to; its bottle photo stands in for a missing cover. */
export function coverProductSlug(source: string): string | null {
  return /\]\(\/product\/([a-z0-9-]+)\)/.exec(source)?.[1] ?? null;
}

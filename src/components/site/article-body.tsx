import {
  articleSections,
  faqGroups,
  type Block,
  type Inline,
  type Section,
} from "@/lib/article-markdown";

function renderInline(nodes: Inline[]) {
  return nodes.map((node, i) => {
    if (node.type === "text") return node.text;
    if (node.type === "bold")
      return (
        <strong key={i} className="font-bold text-deep">
          {renderInline(node.children)}
        </strong>
      );
    const external = node.href.startsWith("https://");
    return (
      <a
        key={i}
        href={node.href}
        className="font-bold text-forest underline decoration-gold decoration-2 underline-offset-4 hover:bg-cream"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <bdi>{renderInline(node.children)}</bdi>
      </a>
    );
  });
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) => {
    if (block.type === "heading")
      return (
        <h3 key={i} className="flex items-baseline gap-2 pt-3 text-base font-bold text-deep">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rotate-45 bg-gold" />
          <span>{renderInline(block.children)}</span>
        </h3>
      );
    if (block.type === "list") {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          key={i}
          className={`space-y-2 ps-5 marker:text-gold ${block.ordered ? "list-decimal" : "list-disc"}`}
        >
          {block.items.map((item, j) => (
            <li key={j}>{renderInline(item)}</li>
          ))}
        </Tag>
      );
    }
    if (block.type === "table")
      return (
        <div key={i} className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full border-collapse text-right">
            <thead>
              <tr>
                {block.head.map((cell, j) => (
                  <th key={j} className="bg-forest px-3 py-2 text-ivory">
                    {renderInline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="even:bg-cream">
                  {row.map((cell, j) => (
                    <td key={j} className="border-t border-line px-3 py-2">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    return <p key={i}>{renderInline(block.children)}</p>;
  });
}

const H2 = "border-s-4 border-gold ps-3 text-xl font-bold leading-9 text-forest";

function Related({ blocks }: { blocks: Block[] }) {
  const items = blocks.flatMap((block) => (block.type === "list" ? block.items : []));
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item, i) => (
        <li key={i} className="rounded-2xl border border-line bg-paper p-4 leading-7">
          {renderInline(item)}
        </li>
      ))}
    </ul>
  );
}

function Faq({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-3">
      {faqGroups(blocks).map(({ question, answer }) => (
        <details key={question} className="group rounded-2xl border border-line bg-paper">
          <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-3 font-bold text-forest">
            <h3>{question}</h3>
            <span aria-hidden="true" className="text-xl text-gold group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="space-y-3 border-t border-line px-4 py-3">
            <Blocks blocks={answer} />
          </div>
        </details>
      ))}
    </div>
  );
}

function ArticleSection({ section }: { section: Section }) {
  const { id, title, kind, blocks } = section;
  const box =
    kind === "notes"
      ? "rounded-3xl border border-gold bg-cream p-5"
      : kind === "summary"
        ? "rounded-3xl bg-forest p-5 text-ivory [&_a]:text-gold-soft [&_a:hover]:bg-deep [&_strong]:text-gold-soft"
        : kind === "sources"
          ? "border-t border-line pt-6 text-xs text-muted"
          : "";
  const heading =
    kind === "summary"
      ? "text-xl font-bold text-gold-soft"
      : kind === "sources"
        ? "text-sm font-bold text-forest"
        : H2;
  return (
    <section id={id} className={`scroll-mt-28 space-y-4 ${box}`}>
      <h2 className={heading}>{title}</h2>
      {kind === "faq" ? (
        <Faq blocks={blocks} />
      ) : kind === "related" ? (
        <Related blocks={blocks} />
      ) : (
        <Blocks blocks={blocks} />
      )}
    </section>
  );
}

export function ArticleBody({ content }: { content: string }) {
  const { intro, sections } = articleSections(content);
  const listed = sections.filter((s) => s.kind !== "sources" && s.kind !== "related");
  return (
    <div className="mt-8 space-y-8 text-base leading-8">
      {intro.length ? (
        <div className="space-y-4 text-deep">
          <Blocks blocks={intro} />
        </div>
      ) : null}
      {listed.length > 2 ? (
        <nav
          aria-label="فهرست مطالب"
          className="rounded-3xl border border-line bg-paper p-5 text-sm"
        >
          <p className="font-bold text-gold">در این مقاله</p>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {listed.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="inline-flex min-h-11 items-center gap-2 text-forest hover:text-gold"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold" />
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      {sections.map((section) => (
        <ArticleSection key={section.id} section={section} />
      ))}
    </div>
  );
}

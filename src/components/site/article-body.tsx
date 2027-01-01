import { parseArticle, type Inline } from "@/lib/article-markdown";

function renderInline(nodes: Inline[]) {
  return nodes.map((node, i) => {
    if (node.type === "text") return node.text;
    if (node.type === "bold") return <strong key={i}>{renderInline(node.children)}</strong>;
    const external = node.href.startsWith("https://");
    return (
      <a
        key={i}
        href={node.href}
        className="font-bold text-forest underline underline-offset-4"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <bdi>{renderInline(node.children)}</bdi>
      </a>
    );
  });
}

export function ArticleBody({ content }: { content: string }) {
  return (
    <div className="mt-6 space-y-4 text-sm leading-8">
      {parseArticle(content).map((block, i) => {
        if (block.type === "heading") {
          const Tag = block.level === 2 ? "h2" : "h3";
          return (
            <Tag
              key={i}
              className={`pt-2 font-bold text-forest ${block.level === 2 ? "text-lg" : "text-base"}`}
            >
              {renderInline(block.children)}
            </Tag>
          );
        }
        if (block.type === "list") {
          const Tag = block.ordered ? "ol" : "ul";
          return (
            <Tag
              key={i}
              className={`space-y-1 ps-6 ${block.ordered ? "list-decimal" : "list-disc"}`}
            >
              {block.items.map((item, j) => (
                <li key={j}>{renderInline(item)}</li>
              ))}
            </Tag>
          );
        }
        if (block.type === "table") {
          return (
            <div key={i} className="overflow-x-auto">
              <table className="w-full border-collapse text-right">
                <thead>
                  <tr>
                    {block.head.map((cell, j) => (
                      <th key={j} className="border border-line bg-paper px-3 py-2">
                        {renderInline(cell)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, j) => (
                        <td key={j} className="border border-line px-3 py-2">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return <p key={i}>{renderInline(block.children)}</p>;
      })}
    </div>
  );
}

import katex from "katex";
import { Fragment, type ReactNode } from "react";

function Math({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(tex, { displayMode: display, throwOnError: false });
  const Tag = display ? "div" : "span";
  // KaTeX escapes its input, and `trust` is off by default.
  return <Tag dangerouslySetInnerHTML={{ __html: html }} />;
}

function inline(text: string): ReactNode {
  return text.split(/(\$[^$\n]+\$|\*\*[^*\n]+\*\*)/).map((part, i) => {
    if (/^\$[^$]+\$$/.test(part)) return <Math key={i} tex={part.slice(1, -1)} />;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Paragraphs, bullet and numbered lists, **bold**, $inline$ and $$display$$ math. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="space-y-3 leading-relaxed break-words">
      {text.split(/(\$\$[\s\S]+?\$\$)/).map((block, i) => {
        if (/^\$\$[\s\S]+\$\$$/.test(block)) return <Math key={i} tex={block.slice(2, -2)} display />;
        return block
          .split(/\n{2,}/)
          .filter((p) => p.trim())
          .map((p, j) => {
            const lines = p.trim().split("\n");
            if (lines.every((l) => /^\s*([-*+]|\d+\.)\s/.test(l))) {
              return (
                <ul key={`${i}-${j}`} className="list-disc space-y-1 pl-5">
                  {lines.map((l, k) => (
                    <li key={k}>{inline(l.replace(/^\s*([-*+]|\d+\.)\s+/, ""))}</li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={`${i}-${j}`} className="whitespace-pre-line">
                {inline(p.trim())}
              </p>
            );
          });
      })}
    </div>
  );
}

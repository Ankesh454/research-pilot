import { Fragment } from "react";
import katex from "katex";

/**
 * Safely render a LaTeX expression using KaTeX with trust disabled.
 * Falls back to readable plain text if rendering fails.
 */
function MathExpression({ latex, display = false }) {
  const cleaned = (latex || "").trim();
  if (!cleaned) return null;

  try {
    const html = katex.renderToString(cleaned, {
      displayMode: display,
      throwOnError: true,
      strict: "ignore",
      trust: false,
      maxExpand: 1000,
      maxSize: 10,
    });

    if (display) {
      return (
        <div
          className="rp-math-display"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    return (
      <span
        className="rp-math-inline"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  } catch {
    // Graceful fallback without crashing the message bubble
    if (display) {
      return (
        <pre className="rp-math-display text-left font-mono text-sm text-[var(--text-secondary)]">
          <code>{cleaned}</code>
        </pre>
      );
    }
    return <span className="rp-math-fallback">{cleaned}</span>;
  }
}

/**
 * Check whether an inline $...$ match looks like real math rather than currency ($100).
 */
function looksLikeInlineMath(inner) {
  const trimmed = inner.trim();
  if (!trimmed) return false;
  // Reject currency-only values like "$100" or "$50 to $60"
  if (/^\d[\d,.\s]*(?:USD|EUR|GBP|INR|k|M|B)?$/i.test(trimmed)) return false;
  return true;
}

/**
 * Render inline text with:
 * - inline code (`...`)
 * - display/inline LaTeX ($...$, \(...\), $$...$$, \[...\])
 * - bold (**...**), italic (*...*)
 * - clickable citations ([S1])
 * - escaped dollar signs (\$)
 * Never renders raw model HTML.
 */
function renderInline(text, onCitationClick, activeCitationId) {
  if (!text) return null;

  // Ordered tokenizer so code spans and math delimiters are matched safely first
  const tokenRegex =
    /(`[^`\n]+`|\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?!\s)(?:\\.|[^$\\\n])+(?<!\s)\$|\*\*[^*\n]+\*\*|\*(?!\s)[^*\n]+(?<!\s)\*|\[S\d+\]|\\\$)/g;

  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part === "\\$") {
      return <Fragment key={index}>$</Fragment>;
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={index}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[0.88em] text-[var(--text-primary)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
      return <MathExpression key={index} latex={part.slice(2, -2)} display />;
    }

    if (part.startsWith("\\[") && part.endsWith("\\]") && part.length > 4) {
      return <MathExpression key={index} latex={part.slice(2, -2)} display />;
    }

    if (part.startsWith("\\(") && part.endsWith("\\)") && part.length > 4) {
      return <MathExpression key={index} latex={part.slice(2, -2)} display={false} />;
    }

    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      const inner = part.slice(1, -1);
      if (looksLikeInlineMath(inner)) {
        return <MathExpression key={index} latex={inner} display={false} />;
      }
      return <Fragment key={index}>{part}</Fragment>;
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={index} className="font-semibold text-[var(--text-primary)]">
          {renderInline(part.slice(2, -2), onCitationClick, activeCitationId)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 3) {
      return (
        <em key={index} className="italic">
          {renderInline(part.slice(1, -1), onCitationClick, activeCitationId)}
        </em>
      );
    }

    if (/^\[S\d+\]$/.test(part)) {
      const citationId = part.slice(1, -1);
      const isActive = activeCitationId === citationId;
      return (
        <button
          key={index}
          type="button"
          onClick={() => onCitationClick?.(citationId)}
          className={`mx-0.5 inline-flex items-center rounded-md border px-1.5 py-0.5 text-[12.5px] font-semibold transition-all ${
            isActive
              ? "border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
              : "border-[var(--border-subtle)] bg-[var(--accent-blue)] text-[var(--accent-blue-text)] hover:border-[var(--border-strong)]"
          }`}
          title={`View source ${citationId}`}
        >
          {part}
        </button>
      );
    }

    return <Fragment key={index}>{part}</Fragment>;
  });
}

const isTableRow = (line) => line.trim().startsWith("|") && line.trim().endsWith("|");
const isTableSeparator = (line) =>
  isTableRow(line) && /^\|[\s:|-]+\|$/.test(line.trim());
const isHorizontalRule = (line) => /^(\-{3,}|\*{3,}|_{3,})$/.test(line.trim());

const parseTableCells = (line) =>
  line
    .trim()
    .slice(1, -1)
    .split("|")
    .map((cell) => cell.trim());

/**
 * Safely render Markdown + KaTeX math as React elements.
 */
export default function MarkdownRenderer({
  content = "",
  onCitationClick,
  activeCitationId = null,
}) {
  if (!content) return null;

  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block (math delimiters inside are never parsed)
    if (trimmed.startsWith("```")) {
      const language = trimmed.slice(3).trim();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <div
          key={`code-${blocks.length}`}
          className="my-4 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#111114]"
        >
          {language && (
            <div className="border-b border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-zinc-400">
              {language}
            </div>
          )}
          <pre className="overflow-x-auto p-4 text-[13.5px] leading-relaxed text-zinc-100">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Display math block: $$ ... $$ (single or multi-line)
    if (trimmed.startsWith("$$")) {
      if (trimmed.endsWith("$$") && trimmed.length > 4) {
        blocks.push(
          <MathExpression
            key={`math-${blocks.length}`}
            latex={trimmed.slice(2, -2)}
            display
          />
        );
        i += 1;
        continue;
      }
      const mathLines = [trimmed.slice(2)];
      i += 1;
      while (i < lines.length && !lines[i].trim().endsWith("$$")) {
        mathLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        const last = lines[i].trim();
        mathLines.push(last.slice(0, -2));
        i += 1;
      }
      blocks.push(
        <MathExpression
          key={`math-${blocks.length}`}
          latex={mathLines.join("\n")}
          display
        />
      );
      continue;
    }

    // Display math block: \[ ... \] (single or multi-line)
    if (trimmed.startsWith("\\[")) {
      if (trimmed.endsWith("\\]") && trimmed.length > 4) {
        blocks.push(
          <MathExpression
            key={`math-${blocks.length}`}
            latex={trimmed.slice(2, -2)}
            display
          />
        );
        i += 1;
        continue;
      }
      const mathLines = [trimmed.slice(2)];
      i += 1;
      while (i < lines.length && !lines[i].trim().endsWith("\\]")) {
        mathLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        const last = lines[i].trim();
        mathLines.push(last.slice(0, -2));
        i += 1;
      }
      blocks.push(
        <MathExpression
          key={`math-${blocks.length}`}
          latex={mathLines.join("\n")}
          display
        />
      );
      continue;
    }

    // Horizontal divider (---, ***, ___)
    if (isHorizontalRule(trimmed)) {
      blocks.push(
        <hr
          key={`hr-${blocks.length}`}
          className="my-5 border-t border-[var(--border-subtle)]"
        />
      );
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const headingClasses = {
        1: "mt-5 mb-2.5 text-2xl font-semibold text-[var(--text-primary)]",
        2: "mt-4 mb-2 text-xl font-semibold text-[var(--text-primary)]",
        3: "mt-3.5 mb-1.5 text-lg font-semibold text-[var(--text-primary)]",
        4: "mt-3 mb-1.5 text-base font-semibold text-[var(--text-primary)]",
      };
      const Tag = `h${level}`;
      blocks.push(
        <Tag key={`h-${blocks.length}`} className={headingClasses[level]}>
          {renderInline(text, onCitationClick, activeCitationId)}
        </Tag>
      );
      i += 1;
      continue;
    }

    // Markdown table
    if (
      isTableRow(trimmed) &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableCells(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(parseTableCells(lines[i]));
        i += 1;
      }
      blocks.push(
        <div
          key={`table-${blocks.length}`}
          className="my-4 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <table className="min-w-full divide-y divide-[var(--border-subtle)] text-left text-[14px]">
            <thead className="bg-[var(--bg-elevated)]">
              <tr>
                {headers.map((header, idx) => (
                  <th
                    key={idx}
                    className="px-4 py-2.5 font-semibold text-[var(--text-primary)]"
                  >
                    {renderInline(header, onCitationClick, activeCitationId)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rows.map((row, rowIdx) => (
                <tr key={rowIdx}>
                  {row.map((cell, cellIdx) => (
                    <td key={cellIdx} className="px-4 py-2.5 text-[var(--text-secondary)]">
                      {renderInline(cell, onCitationClick, activeCitationId)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${blocks.length}`}
          className="my-3 list-disc space-y-1.5 pl-6 text-[16px] leading-[1.68]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, onCitationClick, activeCitationId)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${blocks.length}`}
          className="my-3 list-decimal space-y-1.5 pl-6 text-[16px] leading-[1.68]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, onCitationClick, activeCitationId)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    const paragraphLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("$$") &&
      !lines[i].trim().startsWith("\\[") &&
      !isHorizontalRule(lines[i].trim()) &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !(isTableRow(lines[i].trim()) && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }

    blocks.push(
      <p
        key={`p-${blocks.length}`}
        className="my-3 text-[16px] leading-[1.68] first:mt-0 last:mb-0"
      >
        {renderInline(paragraphLines.join(" "), onCitationClick, activeCitationId)}
      </p>
    );
  }

  return <div className="space-y-1 text-[var(--text-primary)]">{blocks}</div>;
}

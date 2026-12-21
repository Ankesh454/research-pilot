import { Fragment } from "react";

/**
 * Render inline text with **bold**, `inline code`, and clickable [S1] citation badges.
 * Never uses dangerouslySetInnerHTML.
 */
function renderInline(text, onCitationClick, activeCitationId) {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\[S\d+\])/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={index}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[0.88em] text-violet-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={index} className="font-semibold text-[var(--text-primary)]">
          {renderInline(part.slice(2, -2), onCitationClick, activeCitationId)}
        </strong>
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
          className={`mx-0.5 inline-flex items-center rounded-md px-2 py-0.5 text-[13px] font-semibold transition-all ${
            isActive
              ? "bg-violet-500 text-white shadow-sm"
              : "bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-violet-500/25"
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

const parseTableCells = (line) =>
  line
    .trim()
    .slice(1, -1)
    .split("|")
    .map((cell) => cell.trim());

/**
 * Safely render basic Markdown as pure React JSX elements at 16-17px reading size.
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

    // Fenced code block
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
          className="my-4 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#0b0b14]"
        >
          {language && (
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              {language}
            </div>
          )}
          <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-zinc-100">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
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
          className="my-4 overflow-x-auto rounded-xl border border-[var(--border-subtle)]"
        >
          <table className="min-w-full divide-y divide-[var(--border-subtle)] text-left text-sm">
            <thead className="bg-[var(--bg-surface)]">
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
          className="my-3.5 list-disc space-y-2 pl-6 text-[17.5px] leading-[1.7]"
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
          className="my-3.5 list-decimal space-y-2 pl-6 text-[17.5px] leading-[1.7]"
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
        className="my-3.5 text-[17.5px] leading-[1.7] first:mt-0 last:mb-0"
      >
        {renderInline(paragraphLines.join(" "), onCitationClick, activeCitationId)}
      </p>
    );
  }

  return <div className="space-y-1 text-[var(--text-primary)]">{blocks}</div>;
}

import { useState } from "react";
import { CheckIcon, CopyIcon, LogoIcon } from "../ui/Icons";
import Tooltip from "../ui/Tooltip";
import MarkdownRenderer from "./MarkdownRenderer";

export default function MessageBubble({
  message,
  onCitationClick,
  activeCitationId,
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in non-secure contexts
    }
  };

  if (isUser) {
    return (
      <div className="animate-fade-in-up flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-[var(--border-subtle)] bg-[var(--accent-blue)] px-5 py-3 text-[15.5px] leading-relaxed text-[var(--text-primary)] sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  const citations = Array.isArray(message.citations) ? message.citations : [];

  return (
    <div className="animate-fade-in-up flex items-start gap-3.5">
      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]">
        <LogoIcon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <MarkdownRenderer
          content={message.content}
          onCitationClick={(citationId) => onCitationClick?.(citationId, citations)}
          activeCitationId={activeCitationId}
        />

        {message.isTruncated && (
          <div className="mt-3 rounded-xl border border-amber-500/25 bg-[var(--accent-peach)] px-3.5 py-2 text-[13px] text-[var(--warning)]">
            This response may be incomplete due to the output length limit. Ask{" "}
            <span className="font-semibold">&ldquo;Continue&rdquo;</span> to generate the rest.
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {citations.map((citation) => {
              const isActive = activeCitationId === citation.citationId;
              return (
                <button
                  key={citation.citationId}
                  type="button"
                  onClick={() => onCitationClick?.(citation.citationId, citations)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12.5px] font-medium transition-all ${
                    isActive
                      ? "border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="font-semibold">[{citation.citationId}]</span>
                  <span className="max-w-[160px] truncate">{citation.fileName}</span>
                  {citation.pageNumber ? (
                    <span className="opacity-70">p.{citation.pageNumber}</span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <Tooltip label={copied ? "Copied!" : "Copy response"} position="top">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy response"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-[var(--success)]" />
                  <span className="text-[var(--success)]">Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { formatFileSize } from "../../utils/formatters";
import Button from "../ui/Button";
import Tooltip from "../ui/Tooltip";
import { CheckIcon, CloseIcon, FileTextIcon, PlusIcon } from "../ui/Icons";

export default function SourcesPanel({
  isOpen = false,
  onClose,
  documents = [],
  selectedDocIds = [],
  onToggleDocument,
  onSelectAllDocuments,
  onClearDocuments,
  activeConversation,
  onNewChat,
  citations = [],
  activeCitationId = null,
  onSelectCitation,
}) {
  const [activeTab, setActiveTab] = useState("documents");
  const citationRefs = useRef({});

  const effectiveTab = activeCitationId ? "citations" : activeTab;

  useEffect(() => {
    if (activeCitationId && citationRefs.current[activeCitationId]) {
      citationRefs.current[activeCitationId].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeCitationId]);

  const indexedDocs = documents.filter((doc) => doc.status === "indexed");
  const isLockedToConversation = Boolean(activeConversation);
  const conversationDocIds = activeConversation?.documentIds || [];

  const displayedDocs = isLockedToConversation
    ? indexedDocs.filter((doc) => conversationDocIds.includes(doc._id))
    : indexedDocs;

  return (
    <aside
      className={`flex h-full flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)] transition-all duration-200 ease-out ${
        isOpen
          ? "fixed inset-y-0 right-0 z-30 w-full sm:w-[340px] lg:static lg:w-[360px]"
          : "hidden w-0 overflow-hidden border-l-0"
      }`}
    >
      {/* Header + Tabs */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4">
        <div className="flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => {
              onSelectCitation?.(null);
              setActiveTab("documents");
            }}
            className={`rounded-full px-3 py-1 text-[12.5px] font-medium transition-all ${
              effectiveTab === "documents"
                ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Papers ({isLockedToConversation ? displayedDocs.length : selectedDocIds.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("citations")}
            className={`rounded-full px-3 py-1 text-[12.5px] font-medium transition-all ${
              effectiveTab === "citations"
                ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Citations ({citations.length})
          </button>
        </div>

        <Tooltip label="Close panel" position="left">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sources panel"
            className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </Tooltip>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {effectiveTab === "documents" ? (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                {isLockedToConversation
                  ? "Scoped to this conversation"
                  : "Select indexed papers (max 50)"}
              </p>

              {!isLockedToConversation && indexedDocs.length > 0 && (
                <div className="flex items-center gap-3 text-[12.5px]">
                  <button
                    type="button"
                    onClick={onSelectAllDocuments}
                    className="font-medium text-[var(--text-primary)] hover:underline"
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={onClearDocuments}
                    className="text-[var(--text-muted)] hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {isLockedToConversation && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                Paper scope is fixed for active conversations.{" "}
                <button
                  type="button"
                  onClick={onNewChat}
                  className="font-semibold text-[var(--text-primary)] underline underline-offset-2"
                >
                  Start a new chat
                </button>{" "}
                to change papers.
              </div>
            )}

            {displayedDocs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/50 p-6 text-center">
                <FileTextIcon className="mx-auto h-6 w-6 text-[var(--text-muted)]" />
                <p className="mt-2.5 text-[13.5px] text-[var(--text-secondary)]">
                  No indexed papers available.
                </p>
                <Link to="/documents" className="mt-4 inline-block">
                  <Button size="sm" variant="outline">
                    <PlusIcon className="h-3.5 w-3.5" />
                    <span>Upload PDF</span>
                  </Button>
                </Link>
              </div>
            ) : (
              <ul className="space-y-2">
                {displayedDocs.map((doc) => {
                  const isChecked =
                    isLockedToConversation || selectedDocIds.includes(doc._id);
                  return (
                    <li key={doc._id}>
                      <button
                        type="button"
                        disabled={isLockedToConversation}
                        onClick={() => !isLockedToConversation && onToggleDocument?.(doc._id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                          isLockedToConversation ? "cursor-default" : "cursor-pointer"
                        } ${
                          isChecked
                            ? "border-[var(--border-strong)] bg-[var(--accent-blue)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            isChecked
                              ? "border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                              : "border-[var(--border-strong)] bg-transparent"
                          }`}
                        >
                          {isChecked && <CheckIcon className="h-3 w-3" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                            {doc.fileName}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                            {doc.totalPages || 0} pages · {doc.totalChunks || 0} chunks ·{" "}
                            {formatFileSize(doc.fileSize)}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {citations.length === 0 ? (
              <p className="py-12 text-center text-[13.5px] text-[var(--text-muted)]">
                Click any [S1] citation reference in an answer to inspect its source passage here.
              </p>
            ) : (
              citations.map((citation) => {
                const isSelected = activeCitationId === citation.citationId;
                const scorePct =
                  typeof citation.similarityScore === "number"
                    ? Math.round(citation.similarityScore * 100)
                    : null;

                return (
                  <div
                    key={citation.citationId}
                    ref={(el) => {
                      citationRefs.current[citation.citationId] = el;
                    }}
                    onClick={() => onSelectCitation?.(citation.citationId)}
                    className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                      isSelected
                        ? "border-[var(--text-primary)] bg-[var(--bg-surface)] shadow-[var(--shadow-soft)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-md bg-[var(--accent-blue)] px-2 py-0.5 text-[12px] font-semibold text-[var(--accent-blue-text)]">
                        [{citation.citationId}]
                      </span>
                      {scorePct !== null && (
                        <span className="text-[12px] font-medium text-[var(--success)]">
                          {scorePct}% match
                        </span>
                      )}
                    </div>

                    {scorePct !== null && (
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400"
                          style={{ width: `${Math.min(100, Math.max(0, scorePct))}%` }}
                        />
                      </div>
                    )}

                    <p className="mt-3 truncate text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {citation.fileName}
                    </p>
                    {citation.pageNumber && (
                      <p className="text-[12px] text-[var(--text-muted)]">
                        Page {citation.pageNumber}
                      </p>
                    )}

                    <p className="mt-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-[13px] leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
                      {citation.content}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

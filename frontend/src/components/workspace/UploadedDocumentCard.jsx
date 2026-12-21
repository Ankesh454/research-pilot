import { formatFileSize } from "../../utils/formatters";
import Button from "../ui/Button";
import { CheckIcon, CloseIcon, FileTextIcon } from "../ui/Icons";

/**
 * Displays real-time upload, backend indexing, ready, or failed states
 * for a document uploaded directly into or navigated into the chat workspace.
 */
export default function UploadedDocumentCard({
  uploadState,
  onRetry,
  onDismiss,
}) {
  if (!uploadState) return null;

  const { fileName, fileSize, status, progress = 0, errorMessage } = uploadState;

  const statusConfig = {
    uploading: {
      label: `Uploading (${progress}%)`,
      badgeClass: "border-sky-400/30 bg-sky-500/10 text-sky-300",
      dotClass: "bg-sky-400 animate-pulse",
    },
    indexing: {
      label: "Indexing & embedding...",
      badgeClass: "border-amber-400/30 bg-amber-500/10 text-amber-300",
      dotClass: "bg-amber-400 animate-pulse",
    },
    ready: {
      label: "Ready for research",
      badgeClass: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
      dotClass: "bg-emerald-400",
    },
    failed: {
      label: "Processing failed",
      badgeClass: "border-red-400/30 bg-red-500/10 text-red-300",
      dotClass: "bg-red-400",
    },
  }[status] || {
    label: "Processing",
    badgeClass: "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]",
    dotClass: "bg-violet-400",
  };

  return (
    <div className="animate-fade-in-up rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-[var(--accent-soft)] text-[var(--accent)]">
            <FileTextIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium text-[var(--text-primary)]">
              {fileName}
            </p>
            <p className="text-[13px] text-[var(--text-muted)]">
              {fileSize ? formatFileSize(fileSize) : "PDF Document"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusConfig.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dotClass}`} />
            {statusConfig.label}
          </span>

          {onDismiss && status !== "uploading" && status !== "indexing" && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss document card"
              className="rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {(status === "uploading" || status === "indexing") && (
        <div className="mt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                status === "indexing" ? "w-full animate-pulse bg-amber-400" : "bg-violet-400"
              }`}
              style={status === "uploading" ? { width: `${progress}%` } : undefined}
            />
          </div>
        </div>
      )}

      {status === "ready" && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/5 px-3 py-2 text-sm text-emerald-300">
          <CheckIcon className="h-4 w-4 shrink-0" />
          <span>Your document is ready. You can now ask questions about its content.</span>
        </div>
      )}

      {status === "failed" && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-500/5 px-3 py-2 text-sm text-red-300">
          <span>{errorMessage || "Unable to upload or index this PDF."}</span>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

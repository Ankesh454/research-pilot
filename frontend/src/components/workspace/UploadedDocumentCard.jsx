import { formatFileSize } from "../../utils/formatters";
import Button from "../ui/Button";
import { CheckIcon, CloseIcon, FileTextIcon } from "../ui/Icons";

/**
 * Displays real-time upload, indexing, ready, or failed states for an uploaded PDF.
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
      badgeClass: "border-blue-500/20 bg-[var(--accent-blue)] text-[var(--accent-blue-text)]",
      dotClass: "bg-blue-500 animate-pulse",
    },
    indexing: {
      label: "Indexing & embedding...",
      badgeClass: "border-amber-500/25 bg-[var(--accent-peach)] text-[var(--warning)]",
      dotClass: "bg-amber-500 animate-pulse",
    },
    ready: {
      label: "Ready for research",
      badgeClass: "border-emerald-600/20 bg-emerald-500/10 text-[var(--success)]",
      dotClass: "bg-emerald-500",
    },
    failed: {
      label: "Processing failed",
      badgeClass: "border-red-500/25 bg-red-500/10 text-[var(--error)]",
      dotClass: "bg-red-500",
    },
  }[status] || {
    label: "Processing",
    badgeClass: "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]",
    dotClass: "bg-zinc-500",
  };

  return (
    <div className="animate-fade-in-up rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-soft)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-peach)] text-[var(--accent-peach-text)]">
            <FileTextIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14.5px] font-medium text-[var(--text-primary)]">
              {fileName}
            </p>
            <p className="text-[12.5px] text-[var(--text-muted)]">
              {fileSize ? formatFileSize(fileSize) : "PDF Document"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium ${statusConfig.badgeClass}`}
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
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              status === "indexing" ? "w-full animate-pulse bg-amber-500" : "bg-[var(--btn-primary-bg)]"
            }`}
            style={status === "uploading" ? { width: `${progress}%` } : undefined}
          />
        </div>
      )}

      {status === "ready" && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-600/20 bg-emerald-500/[0.07] px-3 py-2 text-[13.5px] text-[var(--success)]">
          <CheckIcon className="h-4 w-4 shrink-0" />
          <span>Your document is ready. You can now ask questions about its content.</span>
        </div>
      )}

      {status === "failed" && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-[13.5px] text-[var(--error)]">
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

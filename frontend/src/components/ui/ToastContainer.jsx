import { useToast } from "../../hooks/useToast";
import { CloseIcon } from "./Icons";

const DOT_STYLES = {
  success: "bg-emerald-400",
  error: "bg-red-400",
  warning: "bg-amber-400",
  info: "bg-violet-400",
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-5 bottom-5 z-50 flex w-full max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-fade-in-up pointer-events-auto flex items-start gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-3.5 text-[var(--text-primary)] shadow-2xl backdrop-blur-xl"
          role="alert"
        >
          <span
            className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
              DOT_STYLES[toast.type] || DOT_STYLES.info
            }`}
          />
          <div className="min-w-0 flex-1">
            {toast.title && <p className="text-sm font-semibold">{toast.title}</p>}
            {toast.message && (
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)] break-words">
                {toast.message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

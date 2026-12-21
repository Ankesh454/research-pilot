const SIZE_MAP = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-9 w-9 border-[3px]",
};

export default function Loader({ size = "md", label = "", className = "" }) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`} role="status" aria-live="polite">
      <span
        className={`inline-block animate-spin rounded-full border-current border-t-transparent ${
          SIZE_MAP[size] || SIZE_MAP.md
        }`}
      />
      {label && <span className="text-sm text-slate-600 dark:text-slate-400">{label}</span>}
      {!label && <span className="sr-only">Loading</span>}
    </div>
  );
}

import Loader from "./Loader";

const VARIANT_CLASSES = {
  primary:
    "bg-violet-500 text-white shadow-sm hover:bg-violet-400 active:scale-[0.99] focus-visible:ring-violet-400 dark:bg-violet-500 dark:hover:bg-violet-400",
  secondary:
    "bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] active:scale-[0.99] focus-visible:ring-violet-400",
  outline:
    "border border-[var(--border-strong)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] active:scale-[0.99] focus-visible:ring-violet-400",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] focus-visible:ring-violet-400",
  danger:
    "bg-red-500/90 text-white shadow-sm hover:bg-red-500 active:scale-[0.99] focus-visible:ring-red-400",
};

const SIZE_CLASSES = {
  sm: "px-3.5 py-2 text-sm gap-2",
  md: "px-4 py-2.5 text-[15px] gap-2",
  lg: "px-5 py-3 text-base gap-2.5",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center rounded-xl font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)] disabled:cursor-not-allowed disabled:opacity-50 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {isLoading && <Loader size="sm" />}
      {children}
    </button>
  );
}

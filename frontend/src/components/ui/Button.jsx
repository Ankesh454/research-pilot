import Loader from "./Loader";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)] shadow-[var(--shadow-soft)] active:scale-[0.99] focus-visible:ring-[var(--border-strong)]",
  secondary:
    "bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] active:scale-[0.99] focus-visible:ring-[var(--border-strong)]",
  outline:
    "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] active:scale-[0.99] focus-visible:ring-[var(--border-strong)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] focus-visible:ring-[var(--border-strong)]",
  danger:
    "bg-red-600 text-white hover:bg-red-700 active:scale-[0.99] focus-visible:ring-red-400",
};

const SIZE_CLASSES = {
  sm: "px-3.5 py-2 text-[13.5px] gap-1.5",
  md: "px-4 py-2.5 text-[14.5px] gap-2",
  lg: "px-5 py-3 text-[15px] gap-2.5",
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
      className={`inline-flex items-center justify-center rounded-full font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)] disabled:cursor-not-allowed disabled:opacity-45 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {isLoading && <Loader size="sm" />}
      {children}
    </button>
  );
}

import { forwardRef } from "react";

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    rightElement,
    id,
    className = "",
    ...props
  },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-2 block text-sm font-medium text-[var(--text-secondary)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={id}
          className={`w-full rounded-xl border bg-[var(--bg-secondary)] px-4 py-3 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-all duration-150 focus:outline-none focus:ring-2 ${
            error
              ? "border-red-400/80 focus:border-red-400 focus:ring-red-400/20"
              : "border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-violet-400 focus:ring-violet-400/20"
          } ${rightElement ? "pr-11" : ""} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightElement}
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-[13px] text-[var(--error)]">{error}</p>}
      {!error && helperText && (
        <p className="mt-1.5 text-[13px] text-[var(--text-muted)]">{helperText}</p>
      )}
    </div>
  );
});

export default Input;

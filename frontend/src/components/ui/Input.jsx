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
          className="mb-1.5 block text-[13.5px] font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={id}
          className={`w-full rounded-xl border bg-[var(--bg-surface)] px-3.5 py-2.5 text-[15px] text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-all duration-150 focus:outline-none focus:ring-2 ${
            error
              ? "border-red-500/80 focus:border-red-500 focus:ring-red-500/15"
              : "border-[var(--border-strong)] hover:border-[var(--text-muted)] focus:border-[var(--text-primary)] focus:ring-black/5 dark:focus:ring-white/10"
          } ${rightElement ? "pr-11" : ""} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2.5">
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

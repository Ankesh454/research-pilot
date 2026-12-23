const SUGGESTIONS = [
  "Summarize this research paper.",
  "Explain the key findings.",
  "Extract the research methodology.",
  "Identify limitations and research gaps.",
  "Compare findings across documents.",
];

export default function SuggestedQuestions({ onSelect, disabled = false }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {SUGGESTIONS.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelect?.(prompt)}
          className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12.5px] font-medium leading-snug text-[var(--text-secondary)] transition-all duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-45 sm:px-4 sm:py-2 sm:text-[13.5px]"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

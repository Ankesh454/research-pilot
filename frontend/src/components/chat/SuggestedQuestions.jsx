import { SparklesIcon } from "../ui/Icons";

const SUGGESTIONS = [
  "Summarize this research paper.",
  "Explain the key findings.",
  "Extract the research methodology.",
  "Identify limitations and research gaps.",
  "Compare findings across documents.",
];

export default function SuggestedQuestions({ onSelect, disabled = false }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {SUGGESTIONS.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelect?.(prompt)}
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 px-4 py-2.5 text-[14.5px] font-medium text-[var(--text-secondary)] backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] hover:shadow-[0_8px_24px_-10px_rgba(167,139,250,0.45)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          <SparklesIcon className="h-3.5 w-3.5 text-[var(--accent)] opacity-75 transition-opacity group-hover:opacity-100" />
          <span>{prompt}</span>
        </button>
      ))}
    </div>
  );
}

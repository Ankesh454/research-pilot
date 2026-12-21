import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import Button from "../components/ui/Button";
import Tooltip from "../components/ui/Tooltip";
import {
  ArrowRightIcon,
  BookOpenIcon,
  FileTextIcon,
  LogoIcon,
  MessageIcon,
  MoonIcon,
  SearchIcon,
  SparklesIcon,
  SunIcon,
} from "../components/ui/Icons";

const PREVIEW_SCENARIOS = [
  {
    id: "methodology",
    label: "Methodology",
    question: "How does multi-head attention improve representation capacity?",
    answerParts: [
      "Multi-head attention projects queries, keys, and values into parallel subspaces, allowing the model to jointly attend to information from different representation subspaces at different positions ",
      { citationId: "S1" },
      ". Each head captures distinct syntactic or semantic dependencies before concatenation ",
      { citationId: "S2" },
      ".",
    ],
    sources: [
      {
        citationId: "S1",
        fileName: "attention_is_all_you_need.pdf",
        pageNumber: 4,
        similarityScore: 0.91,
        content:
          "Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions.",
      },
      {
        citationId: "S2",
        fileName: "transformer_survey.pdf",
        pageNumber: 12,
        similarityScore: 0.84,
        content:
          "Projecting Q, K, and V with learned linear projections enables specialized heads for local syntax and long-range coreference.",
      },
    ],
  },
  {
    id: "limitations",
    label: "Limitations",
    question: "What limitations do the authors note for dense retrieval?",
    answerParts: [
      "Dense bi-encoder embeddings can underperform on rare domain acronyms or exact numerical tables unless paired with clear page-level attribution ",
      { citationId: "S1" },
      ". Direct inspection of retrieved excerpts helps researchers verify edge cases ",
      { citationId: "S2" },
      ".",
    ],
    sources: [
      {
        citationId: "S1",
        fileName: "dense_retrieval_limits.pdf",
        pageNumber: 9,
        similarityScore: 0.87,
        content:
          "Out-of-vocabulary scientific identifiers and dense numerical tables remain challenging for general-purpose sentence embeddings.",
      },
      {
        citationId: "S2",
        fileName: "human_ai_citation_ux.pdf",
        pageNumber: 5,
        similarityScore: 0.81,
        content:
          "Inline source badges linked to original passage excerpts significantly reduce verification time during literature review.",
      },
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Upload & Index PDFs",
    description:
      "Drop research papers up to 10 MiB. ResearchAI extracts pages, chunks text, and indexes embeddings for fast retrieval.",
    icon: FileTextIcon,
  },
  {
    step: "02",
    title: "Automatic Chat Handoff",
    description:
      "As soon as your PDF is indexed, you are taken straight into the research workspace with the document attached.",
    icon: BookOpenIcon,
  },
  {
    step: "03",
    title: "Verify Page Citations",
    description:
      "Every answer highlights inline [S1] references linked to the exact filename, page number, and similarity score.",
    icon: SearchIcon,
  },
];

const FEATURES = [
  {
    title: "Multi-Document RAG",
    description: "Synthesize findings across up to 50 indexed papers in one conversation.",
    icon: SparklesIcon,
  },
  {
    title: "Page-Level Citations",
    description: "Inspect the exact retrieved passage and cosine similarity score.",
    icon: SearchIcon,
  },
  {
    title: "Persistent History",
    description: "Reopen past research sessions with saved messages and citations.",
    icon: MessageIcon,
  },
  {
    title: "Private Library",
    description: "User-isolated storage with HTTP-only cookie authentication.",
    icon: FileTextIcon,
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [activeScenarioId, setActiveScenarioId] = useState("methodology");
  const [activeCitationId, setActiveCitationId] = useState("S1");

  const activeScenario =
    PREVIEW_SCENARIOS.find((s) => s.id === activeScenarioId) || PREVIEW_SCENARIOS[0];

  return (
    <div className="min-h-dvh flex w-full flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/85 backdrop-blur-xl">
        <div className="flex h-16 w-full items-center justify-between px-4 sm:px-8 lg:px-12">
          <Link to="/" className="flex items-center gap-2.5 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-400/30 bg-[var(--accent-soft)] text-[var(--accent)]">
              <LogoIcon className="h-4 w-4" />
            </span>
            <span className="text-base tracking-tight">ResearchAI</span>
          </Link>

          <nav className="hidden items-center gap-7 text-[15px] text-[var(--text-secondary)] md:flex">
            <a href="#preview" className="transition-colors hover:text-[var(--text-primary)]">
              Workspace
            </a>
            <a href="#workflow" className="transition-colors hover:text-[var(--text-primary)]">
              Workflow
            </a>
            <a href="#features" className="transition-colors hover:text-[var(--text-primary)]">
              Features
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Tooltip
              label={resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
              position="bottom"
            >
              <button
                type="button"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                className="rounded-xl p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                {resolvedTheme === "dark" ? (
                  <SunIcon className="h-4 w-4" />
                ) : (
                  <MoonIcon className="h-4 w-4" />
                )}
              </button>
            </Tooltip>

            {isAuthenticated ? (
              <Link to="/workspace">
                <Button size="sm">
                  <span>Open Workspace</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden px-4 pt-16 pb-16 sm:px-8 sm:pt-24 sm:pb-20">
          <div className="pointer-events-none absolute inset-0">
            <div className="bg-ambient-dots absolute top-16 left-1/2 h-[380px] w-[620px] -translate-x-1/2 opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_72%)]" />
            <div className="absolute top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-500/15 blur-3xl" />
          </div>

          <div className="animate-fade-in-up relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
            <div className="ai-orb animate-orb-float mb-7 h-16 w-16 rounded-full" />

            <h1 className="text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-6xl">
              Your Research Starts Here.
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
              Explore documents, discover insights, and ask better questions—backed by
              verifiable page-level citations from your own PDFs.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              {isAuthenticated ? (
                <Link to="/workspace">
                  <Button size="lg">
                    <span>Open Research Workspace</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button size="lg">
                      <span>Get started</span>
                      <ArrowRightIcon className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button variant="outline" size="lg">
                      Sign in
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Interactive Preview */}
          <div id="preview" className="relative z-10 mx-auto mt-16 max-w-6xl scroll-mt-24">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="ml-2 text-sm font-medium text-[var(--text-secondary)]">
                    Interactive Preview
                  </span>
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1">
                  {PREVIEW_SCENARIOS.map((scenario) => (
                    <button
                      key={scenario.id}
                      type="button"
                      onClick={() => {
                        setActiveScenarioId(scenario.id);
                        setActiveCitationId("S1");
                      }}
                      className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                        activeScenarioId === scenario.id
                          ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {scenario.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid divide-y divide-[var(--border-subtle)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                <div className="space-y-4 bg-[var(--bg-primary)] p-6 lg:col-span-7">
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-violet-400/25 bg-[var(--bg-elevated)] px-4 py-3 text-[15px] text-[var(--text-primary)]">
                      {activeScenario.question}
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-[var(--accent-soft)] text-[var(--accent)]">
                      <SparklesIcon className="h-4 w-4" />
                    </div>
                    <p className="text-base leading-relaxed text-[var(--text-primary)]">
                      {activeScenario.answerParts.map((part, idx) =>
                        typeof part === "string" ? (
                          <span key={idx}>{part}</span>
                        ) : (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveCitationId(part.citationId)}
                            className={`mx-0.5 inline-flex items-center rounded-md px-2 py-0.5 text-[13px] font-semibold transition-all ${
                              activeCitationId === part.citationId
                                ? "bg-violet-500 text-white"
                                : "bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-violet-500/25"
                            }`}
                          >
                            [{part.citationId}]
                          </button>
                        )
                      )}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 p-5 lg:col-span-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Retrieved Sources
                  </p>
                  {activeScenario.sources.map((src) => {
                    const isSelected = activeCitationId === src.citationId;
                    return (
                      <button
                        key={src.citationId}
                        type="button"
                        onClick={() => setActiveCitationId(src.citationId)}
                        className={`w-full rounded-xl border p-4 text-left transition-all ${
                          isSelected
                            ? "border-violet-400 bg-[var(--bg-elevated)] ring-1 ring-violet-400/25"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent)]">
                            [{src.citationId}]
                          </span>
                          <span className="text-xs font-medium text-[var(--success)]">
                            {Math.round(src.similarityScore * 100)}% match
                          </span>
                        </div>
                        <p className="mt-2 truncate text-sm font-semibold text-[var(--text-primary)]">
                          {src.fileName} · p.{src.pageNumber}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {src.content}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section
          id="workflow"
          className="scroll-mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 px-4 py-16 sm:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Workflow
            </p>
            <h2 className="mt-2 text-[28px] font-semibold tracking-tight sm:text-[32px]">
              From PDF to cited insight
            </h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-all hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/25 bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-muted)]">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="scroll-mt-16 border-t border-[var(--border-subtle)] px-4 py-16 sm:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Capabilities
            </p>
            <h2 className="mt-2 text-[28px] font-semibold tracking-tight sm:text-[32px]">
              Built for focused research
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] px-4 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-[var(--text-muted)] sm:flex-row">
          <div className="flex items-center gap-2">
            <LogoIcon className="h-4 w-4 text-[var(--accent)]" />
            <span className="font-medium text-[var(--text-secondary)]">ResearchAI</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-[var(--text-primary)]">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-[var(--text-primary)]">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

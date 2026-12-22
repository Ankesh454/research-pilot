import { useState } from "react";
import {
  FileTextIcon,
  LogoIcon,
  MessageIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  SparklesIcon,
} from "../ui/Icons";

const LIGHT_DOCS = [
  { name: "Attention Is All You Need.pdf", pages: "15 pages", status: "Indexed" },
  { name: "RAG for Knowledge-Intensive NLP.pdf", pages: "19 pages", status: "Indexed" },
  { name: "BERT Pre-training Survey.pdf", pages: "16 pages", status: "Indexed" },
];

const LIGHT_RECENT = [
  "How does scaled dot-product attention work?",
  "Compare encoder-decoder architectures",
  "Retrieval chunk size trade-offs",
];

const DARK_CONVERSATION = {
  question: "How does multi-head attention work internally?",
  answerParts: [
    "Instead of running a single attention function with full model dimension, multi-head attention linearly projects queries, keys, and values ",
    "h",
    " times into lower-dimensional subspaces ",
    { id: "S1" },
    ". Attention runs in parallel on each projected version, producing distinct outputs that are concatenated and projected again ",
    { id: "S2" },
    ".",
  ],
  sources: [
    {
      id: "S1",
      fileName: "Attention Is All You Need.pdf",
      page: 4,
      score: 91,
      excerpt:
        "We found it beneficial to linearly project the queries, keys and values h times with different, learned linear projections to dk, dk and dv dimensions, respectively.",
    },
    {
      id: "S2",
      fileName: "Attention Is All You Need.pdf",
      page: 5,
      score: 86,
      excerpt:
        "Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions.",
    },
  ],
};

/**
 * Light-mode application window showcase (Reference 2 composition).
 * Shows the actual Research Pilot document sidebar, uploaded PDFs, question composer,
 * and grounded AI response — without any irrelevant analytics charts.
 */
export function LightWorkspaceShowcase() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-black/[0.08] bg-white shadow-[0_32px_90px_-24px_rgba(30,27,75,0.16),0_4px_16px_-4px_rgba(0,0,0,0.05)]">
      <div className="grid min-h-[500px] lg:grid-cols-12">
        {/* Left Sidebar */}
        <aside className="flex flex-col border-b border-black/[0.06] bg-[#f8f8f7] p-4 lg:col-span-3 lg:border-r lg:border-b-0">
          {/* Window dots */}
          <div className="mb-5 flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#e2e2e0]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#e2e2e0]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#e2e2e0]" />
          </div>

          <div className="mb-4 flex items-center justify-between px-1.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-white">
                <LogoIcon className="h-3.5 w-3.5" />
              </span>
              <span className="text-[13px] font-semibold text-zinc-900">
                Research Pilot
              </span>
            </div>
            <SearchIcon className="h-3.5 w-3.5 text-zinc-400" />
          </div>

          <div className="space-y-1 text-[13px]">
            <div className="flex items-center gap-2.5 rounded-lg bg-white px-2.5 py-2 font-medium text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              <SparklesIcon className="h-3.5 w-3.5 text-zinc-700" />
              <span>Workspace</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-zinc-600">
              <FileTextIcon className="h-3.5 w-3.5 text-zinc-400" />
              <span>My Documents</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-zinc-600">
              <PlusIcon className="h-3.5 w-3.5 text-zinc-400" />
              <span>Upload PDF</span>
            </div>
          </div>

          <p className="mt-6 px-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Uploaded PDFs
          </p>
          <div className="mt-2 space-y-1.5">
            {LIGHT_DOCS.map((doc) => (
              <div
                key={doc.name}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-zinc-700 hover:bg-black/[0.03]"
              >
                <FileTextIcon className="h-3.5 w-3.5 shrink-0 text-violet-500" />
                <span className="truncate">{doc.name}</span>
              </div>
            ))}
          </div>

          <p className="mt-6 px-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Recent Chats
          </p>
          <div className="mt-2 space-y-1.5">
            {LIGHT_RECENT.map((chat) => (
              <div
                key={chat}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] text-zinc-500"
              >
                <MessageIcon className="h-3 w-3 shrink-0 text-zinc-400" />
                <span className="truncate">{chat}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Panel */}
        <div className="flex flex-col bg-white p-6 sm:p-8 lg:col-span-9">
          <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
            <span className="text-[13px] font-medium text-zinc-800">
              Transformer Architecture Review
            </span>
            <span className="rounded-full border border-black/[0.08] bg-zinc-50 px-3 py-1 text-[11px] font-medium text-zinc-600">
              3 PDFs scoped
            </span>
          </div>

          {/* Prompt Composer */}
          <div className="mt-6 grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.12)]">
                <p className="text-[14px] text-zinc-800">
                  Explain how the Transformer replaces recurrence with self-attention.
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.08] text-zinc-500">
                      <PlusIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="rounded-full bg-[#f4f3f1] px-2.5 py-1 text-[11px] font-medium text-zinc-600">
                      Attention Is All You Need.pdf
                    </span>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white">
                    <SendIcon className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-black/[0.06] bg-[#faf9f7] p-4 lg:col-span-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Active Context
              </p>
              <div className="mt-2.5 space-y-2">
                {LIGHT_DOCS.slice(0, 2).map((doc) => (
                  <div key={doc.name} className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="truncate font-medium text-zinc-700">{doc.name}</span>
                    <span className="shrink-0 text-[11px] text-emerald-600">Ready</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Grounded AI Answer */}
          <div className="mt-6 grid gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-blue-200/60 bg-[#eef4fc] p-5 lg:col-span-7">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-blue-900">
                <SparklesIcon className="h-3.5 w-3.5 text-blue-600" />
                <span>Research Pilot Answer</span>
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-zinc-800">
                The Transformer removes sequential recurrence entirely and relies on self-attention to connect any two positions in a sequence in constant path length{" "}
                <span className="rounded bg-blue-900/10 px-1.5 py-0.5 text-[11px] font-semibold text-blue-900">
                  [S1]
                </span>
                . This enables significantly greater parallelization during training while capturing long-range dependencies{" "}
                <span className="rounded bg-blue-900/10 px-1.5 py-0.5 text-[11px] font-semibold text-blue-900">
                  [S2]
                </span>
                .
              </p>
            </div>

            <div className="rounded-2xl border border-orange-200/60 bg-[#f9efe9] p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#7a3f2d]">
                  Source [S1] · Page 2
                </span>
                <span className="text-[11px] font-medium text-[#7a3f2d]/75">
                  Grounded excerpt
                </span>
              </div>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#523025]">
                &ldquo;The Transformer eschews recurrence and instead relies entirely on an attention mechanism to draw global dependencies between input and output.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Dark-mode three-panel chat interface preview (Reference 5 composition).
 * Supports clicking [S1] / [S2] citations to highlight the corresponding source excerpt.
 */
export function DarkWorkspaceShowcase() {
  const [activeId, setActiveId] = useState("S1");

  return (
    <div className="overflow-hidden rounded-[22px] border border-white/10 bg-[#111116] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9),0_0_80px_-30px_rgba(139,92,246,0.35)]">
      <div className="grid min-h-[430px] lg:grid-cols-12">
        {/* Dark Sidebar */}
        <aside className="hidden flex-col border-r border-white/[0.07] bg-[#14141a] p-4 lg:col-span-3 lg:flex">
          <div className="mb-5 flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </div>
          <div className="mb-5 flex items-center gap-2 px-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-violet-400/30 bg-violet-500/15 text-violet-300">
              <LogoIcon className="h-3.5 w-3.5" />
            </span>
            <span className="text-[13px] font-semibold text-zinc-100">Research Pilot</span>
          </div>
          <div className="space-y-1 text-[12.5px]">
            <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.06] px-2.5 py-2 font-medium text-white">
              <SparklesIcon className="h-3.5 w-3.5 text-violet-300" />
              <span>Multi-head Attention</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-zinc-400">
              <FileTextIcon className="h-3.5 w-3.5" />
              <span>My Documents</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-zinc-400">
              <MessageIcon className="h-3.5 w-3.5" />
              <span>Chat History</span>
            </div>
          </div>
        </aside>

        {/* Center Chat */}
        <div className="flex flex-col border-b border-white/[0.07] bg-[#0e0e13] p-6 lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5 text-[12px] text-zinc-400">
            <span className="font-medium text-zinc-200">Research Session</span>
            <span>Attention Is All You Need.pdf</span>
          </div>

          <div className="mt-5 flex justify-end">
            <div className="max-w-[90%] rounded-2xl rounded-br-sm border border-violet-400/25 bg-white/[0.06] px-4 py-2.5 text-[13px] text-zinc-100">
              {DARK_CONVERSATION.question}
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15 text-violet-300">
              <SparklesIcon className="h-3.5 w-3.5" />
            </span>
            <p className="text-[13.5px] leading-relaxed text-zinc-300">
              {DARK_CONVERSATION.answerParts.map((part, idx) =>
                typeof part === "string" ? (
                  <span key={idx}>{part}</span>
                ) : (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveId(part.id)}
                    className={`mx-0.5 inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-semibold transition-colors ${
                      activeId === part.id
                        ? "bg-violet-500 text-white"
                        : "bg-violet-500/15 text-violet-300 hover:bg-violet-500/30"
                    }`}
                  >
                    [{part.id}]
                  </button>
                )
              )}
            </p>
          </div>
          <p className="mt-auto pt-6 text-[11.5px] text-zinc-500">
            Click [S1] or [S2] to highlight the retrieved passage.
          </p>
        </div>

        {/* Right Source Inspector */}
        <div className="bg-[#131319] p-5 lg:col-span-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Retrieved Sources
          </p>
          <div className="mt-3 space-y-3">
            {DARK_CONVERSATION.sources.map((src) => {
              const selected = activeId === src.id;
              return (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setActiveId(src.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                    selected
                      ? "border-violet-400/60 bg-violet-500/[0.08]"
                      : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-violet-300">[{src.id}]</span>
                    <span className="text-emerald-400">{src.score}% match</span>
                  </div>
                  <p className="mt-1.5 text-[12px] font-medium text-zinc-100">
                    {src.fileName} · Page {src.page}
                  </p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-400">
                    {src.excerpt}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

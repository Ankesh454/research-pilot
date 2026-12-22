import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import RevealOnScroll from "../components/landing/RevealOnScroll";
import {
  ConversationIllustration,
  ManagementIllustration,
  RetrievalIllustration,
} from "../components/landing/FeatureIllustrations";
import {
  DarkWorkspaceShowcase,
  LightWorkspaceShowcase,
} from "../components/landing/LandingShowcase";
import {
  ArrowRightIcon,
  FileTextIcon,
  LogoIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  SparklesIcon,
  UploadIcon,
} from "../components/ui/Icons";

const GITHUB_URL = "https://github.com";

const FEATURES = [
  {
    title: "Intelligent Document Retrieval",
    description:
      "Every question retrieves the most relevant passages from your indexed PDFs using vector similarity search—grounded directly in your source material.",
    surfaceClass: "bg-[#fae5d8] text-[#4a2618] border-[#efcfbc]",
    Illustration: RetrievalIllustration,
    featured: true,
  },
  {
    title: "AI-Powered Conversations",
    description:
      "Ask follow-up questions in natural language and receive clear, structured explanations with clickable page citations.",
    surfaceClass: "bg-[#f4f3f1] text-[#222224] border-[#e8e6e2]",
    Illustration: ConversationIllustration,
    featured: false,
  },
  {
    title: "Seamless Document Management",
    description:
      "Upload PDFs, track indexing status, filter your library, and jump straight into a scoped conversation with a single click.",
    surfaceClass: "bg-[#f2f3f7] text-[#1f2430] border-[#e3e6ee]",
    Illustration: ManagementIllustration,
    featured: false,
  },
];

function UploadVisual() {
  return (
    <div className="rounded-[20px] border border-black/[0.07] bg-[#faf7f4] p-6 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.12)] sm:p-8">
      <div className="rounded-2xl border-2 border-dashed border-[#e2cec2] bg-white px-6 py-8 text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#fae5d8] text-[#6d3822]">
          <UploadIcon className="h-5 w-5" />
        </span>
        <p className="mt-4 text-[14px] font-medium text-zinc-900">
          Drop your research PDF here
        </p>
        <p className="mt-1 text-[12px] text-zinc-500">
          PDF up to 10 MiB · Indexed automatically
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl border border-black/[0.06] bg-white px-4 py-3 text-[13px]">
        <div className="flex min-w-0 items-center gap-2.5">
          <FileTextIcon className="h-4 w-4 shrink-0 text-violet-500" />
          <span className="truncate font-medium text-zinc-800">
            Attention Is All You Need.pdf
          </span>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
          Indexed
        </span>
      </div>
    </div>
  );
}

function AskVisual() {
  return (
    <div className="rounded-[20px] border border-black/[0.07] bg-[#f3f6fb] p-6 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.12)] sm:p-8">
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-blue-200/70 bg-white px-3 py-1 text-[12px] font-medium text-blue-900">
            Summarize this paper
          </span>
          <span className="rounded-full border border-black/[0.06] bg-white/80 px-3 py-1 text-[12px] text-zinc-600">
            Explain the methodology
          </span>
        </div>
        <div className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-[0_12px_30px_-14px_rgba(30,58,138,0.15)]">
          <p className="text-[14px] text-zinc-800">
            How does scaled dot-product attention prevent vanishing gradients?
          </p>
          <div className="mt-5 flex items-center justify-between">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] text-zinc-500">
              <PlusIcon className="h-4 w-4" />
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white">
              <SendIcon className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnswerVisual() {
  return (
    <div className="rounded-[20px] border border-black/[0.07] bg-[#f6f3fb] p-6 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.12)] sm:p-8">
      <div className="rounded-2xl border border-black/[0.06] bg-white p-5">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-violet-900">
          <SparklesIcon className="h-3.5 w-3.5 text-violet-600" />
          <span>Context-aware response</span>
        </div>
        <p className="mt-3 text-[13.5px] leading-relaxed text-zinc-700">
          For large values of <span className="font-medium text-zinc-900">dk</span>, dot products grow large in magnitude and push softmax into regions with extremely small gradients{" "}
          <span className="rounded bg-violet-100 px-1.5 py-0.5 text-[11px] font-semibold text-violet-800">
            [S1]
          </span>
          . Scaling by <span className="font-medium text-zinc-900">1/√dk</span> counteracts this effect.
        </p>
        <div className="mt-4 rounded-xl border border-black/[0.06] bg-[#faf9f8] px-3.5 py-2.5 text-[12px] text-zinc-600">
          <span className="font-semibold text-zinc-800">[S1]</span> Attention Is All You Need.pdf · Page 4
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const primaryHref = isAuthenticated ? "/workspace" : "/register";

  return (
    <div className="min-h-dvh w-full bg-[#ffffff] text-[#111114] antialiased">
      {/* 1. Minimal Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/82 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5 text-zinc-950">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 text-white">
              <LogoIcon className="h-4 w-4" />
            </span>
            <span className="text-[16px] font-semibold tracking-tight">
              Research Pilot
            </span>
          </Link>

          <nav
            className="hidden items-center gap-8 text-[14px] font-medium text-zinc-600 md:flex"
            aria-label="Primary"
          >
            <a href="#features" className="transition-colors hover:text-zinc-950">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-zinc-950">
              How It Works
            </a>
            <a href="#about" className="transition-colors hover:text-zinc-950">
              About
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/workspace"
                className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-4 py-2 text-[14px] font-medium text-white transition-all hover:bg-zinc-800"
              >
                <span>Open Workspace</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-[14px] font-medium text-zinc-700 transition-colors hover:text-zinc-950"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-zinc-950 px-4 py-2 text-[14px] font-medium text-white transition-all hover:bg-zinc-800"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* 2. Hero Section — Pastel gradients + Serif headline + Floating product elements */}
        <section className="rp-pastel-hero relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="rp-hero-enter mx-auto max-w-4xl text-center">
              <h1 className="font-serif-display text-[48px] leading-[1.03] text-[#121216] sm:text-[72px] lg:text-[86px]">
                Turn documents into understanding.
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-[#4f4f58] sm:text-[18px]">
                Upload your PDFs, ask meaningful questions, and discover insights with AI-powered research.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to={primaryHref}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-[15px] font-medium text-white shadow-[0_10px_28px_-10px_rgba(0,0,0,0.45)] transition-all hover:-translate-y-0.5 hover:bg-zinc-800"
                >
                  <span>Start Researching</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="px-4 py-3 text-[15px] font-medium text-zinc-700 transition-colors hover:text-zinc-950"
                >
                  See how it works
                </a>
              </div>
            </div>

            {/* Floating Product Elements (Document cards, Search bar, AI response panel) */}
            <div className="relative mx-auto mt-14 max-w-5xl sm:mt-16">
              <div className="grid items-center gap-5 md:grid-cols-12">
                {/* Floating Document Card */}
                <div className="rp-float-slow md:col-span-4">
                  <div className="rounded-2xl border border-blue-200/70 bg-[#eef4fd]/95 p-5 shadow-[0_24px_60px_-20px_rgba(30,58,138,0.18)] backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold text-blue-900">
                        Source Document
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        Ready
                      </span>
                    </div>
                    <div className="mt-3.5 flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-xs">
                        <FileTextIcon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-zinc-900">
                          Attention Is All You Need.pdf
                        </p>
                        <p className="text-[12px] text-zinc-500">15 pages · Indexed chunks</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Center Floating Search / Question Input */}
                <div className="md:col-span-4">
                  <div className="rounded-2xl border border-black/[0.08] bg-white p-4 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.18)]">
                    <div className="flex items-center gap-2 text-[12px] text-zinc-400">
                      <SearchIcon className="h-3.5 w-3.5" />
                      <span>Ask anything across your PDFs...</span>
                    </div>
                    <p className="mt-2.5 text-[13.5px] font-medium text-zinc-800">
                      Explain how multi-head attention works internally.
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.08] text-zinc-500">
                        <PlusIcon className="h-3.5 w-3.5" />
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 text-white">
                        <SendIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating AI Response Panel */}
                <div className="rp-float-delayed md:col-span-4">
                  <div className="rounded-2xl border border-orange-200/70 bg-[#faf0ea]/95 p-5 shadow-[0_24px_60px_-20px_rgba(124,45,18,0.16)] backdrop-blur-sm">
                    <div className="flex items-center justify-between text-[12px] font-semibold text-[#6e3422]">
                      <span className="inline-flex items-center gap-1.5">
                        <SparklesIcon className="h-3.5 w-3.5" />
                        AI Response
                      </span>
                      <span className="text-[11px] font-medium text-[#6e3422]/75">
                        [S1] p.4
                      </span>
                    </div>
                    <p className="mt-3 text-[13px] leading-relaxed text-[#4b291e]">
                      Queries, keys, and values are projected in parallel subspaces so the model attends to distinct semantic patterns simultaneously.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Product Showcase — Reference 2 composition */}
        <section className="rp-pastel-showcase border-t border-black/[0.05] py-20 sm:py-28">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <RevealOnScroll>
              <LightWorkspaceShowcase />
            </RevealOnScroll>
          </div>
        </section>

        {/* 4. Feature Section — Reference 3 pastel cards & SVG line illustrations */}
        <section id="features" className="scroll-mt-20 bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <RevealOnScroll className="mx-auto max-w-2xl text-center">
              <h2 className="font-serif-display text-[44px] leading-[1.06] text-[#121216] sm:text-[62px]">
                A smarter way to research.
              </h2>
            </RevealOnScroll>

            <div className="mt-14 grid items-end gap-6 lg:grid-cols-3">
              {FEATURES.map((feature, index) => {
                const { Illustration } = feature;
                return (
                  <RevealOnScroll key={feature.title} delay={index * 90}>
                    <article
                      className={`group flex flex-col justify-between rounded-[20px] border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.14)] sm:p-8 ${
                        feature.surfaceClass
                      } ${feature.featured ? "lg:min-h-[430px]" : "lg:min-h-[370px]"}`}
                    >
                      <h3 className="text-[22px] font-medium leading-snug tracking-tight">
                        {feature.title}
                      </h3>

                      <div className="my-6 transition-transform duration-300 group-hover:scale-[1.03]">
                        <Illustration className="mx-auto h-40 w-full max-w-[260px]" />
                      </div>

                      <p className="text-[14.5px] leading-relaxed opacity-85">
                        {feature.description}
                      </p>
                    </article>
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. How It Works — Editorial alternating layout (Reference 4 rhythm) */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-t border-black/[0.06] bg-[#fafaf9] py-24 sm:py-32"
        >
          <div className="mx-auto max-w-[1160px] space-y-24 px-5 sm:px-8 sm:space-y-28">
            <RevealOnScroll className="max-w-xl">
              <p className="text-[13px] font-medium uppercase tracking-widest text-zinc-500">
                How it works
              </p>
              <h2 className="font-serif-display mt-3 text-[42px] leading-[1.08] text-[#121216] sm:text-[56px]">
                Three steps from PDF to insight.
              </h2>
            </RevealOnScroll>

            {/* Step 1 */}
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <RevealOnScroll className="lg:col-span-5">
                <span className="text-[13px] font-semibold tracking-wider text-zinc-400">
                  01
                </span>
                <h3 className="font-serif-display mt-2 text-[34px] leading-tight text-zinc-950 sm:text-[42px]">
                  Upload your PDF.
                </h3>
                <p className="mt-4 text-[16px] leading-relaxed text-zinc-600">
                  Add research papers up to 10 MiB from your library or directly inside the chat composer. Research Pilot parses pages and prepares them for semantic search.
                </p>
              </RevealOnScroll>
              <RevealOnScroll delay={100} className="lg:col-span-7">
                <UploadVisual />
              </RevealOnScroll>
            </div>

            {/* Step 2 (Reversed) */}
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <RevealOnScroll delay={100} className="order-2 lg:order-1 lg:col-span-7">
                <AskVisual />
              </RevealOnScroll>
              <RevealOnScroll className="order-1 lg:order-2 lg:col-span-5">
                <span className="text-[13px] font-semibold tracking-wider text-zinc-400">
                  02
                </span>
                <h3 className="font-serif-display mt-2 text-[34px] leading-tight text-zinc-950 sm:text-[42px]">
                  Ask a question.
                </h3>
                <p className="mt-4 text-[16px] leading-relaxed text-zinc-600">
                  Scope your conversation to a single paper or several documents together, then ask detailed questions in plain language.
                </p>
              </RevealOnScroll>
            </div>

            {/* Step 3 */}
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <RevealOnScroll className="lg:col-span-5">
                <span className="text-[13px] font-semibold tracking-wider text-zinc-400">
                  03
                </span>
                <h3 className="font-serif-display mt-2 text-[34px] leading-tight text-zinc-950 sm:text-[42px]">
                  Get context-aware answers.
                </h3>
                <p className="mt-4 text-[16px] leading-relaxed text-zinc-600">
                  Receive structured explanations anchored to retrieved passages—complete with inline [S1] citations so you can verify every claim against the source page.
                </p>
              </RevealOnScroll>
              <RevealOnScroll delay={100} className="lg:col-span-7">
                <AnswerVisual />
              </RevealOnScroll>
            </div>
          </div>
        </section>

        {/* 6. Premium Dark Section — Reference 5 */}
        <section
          id="about"
          className="rp-dark-ambient scroll-mt-16 overflow-hidden py-24 text-white sm:py-32"
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <RevealOnScroll className="mx-auto max-w-3xl text-center">
              <h2 className="font-serif-display text-[44px] leading-[1.05] text-white sm:text-[66px] lg:text-[74px]">
                Go beyond reading. Start understanding.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-zinc-400 sm:text-[17px]">
                A focused dark workspace built for deep reading—combining your document library, AI conversations, and source excerpts in one place.
              </p>
            </RevealOnScroll>

            <RevealOnScroll delay={120} className="mt-14 sm:mt-16">
              <DarkWorkspaceShowcase />
            </RevealOnScroll>
          </div>
        </section>

        {/* 7. Final CTA */}
        <section className="rp-pastel-showcase border-t border-black/[0.06] py-24 sm:py-32">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <RevealOnScroll>
              <h2 className="font-serif-display text-[44px] leading-[1.06] text-[#121216] sm:text-[64px]">
                Your next discovery starts here.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-[16px] text-zinc-600">
                Upload your first PDF and explore your research with clarity.
              </p>
              <div className="mt-8">
                <Link
                  to={primaryHref}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-7 py-3.5 text-[15px] font-medium text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,0.4)] transition-all hover:-translate-y-0.5 hover:bg-zinc-800"
                >
                  <span>Start Researching</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </RevealOnScroll>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-black/[0.06] bg-white py-10">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-5 px-5 text-[14px] text-zinc-500 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2.5 text-zinc-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-950 text-white">
              <LogoIcon className="h-3.5 w-3.5" />
            </span>
            <span className="font-semibold">Research Pilot</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="#features" className="transition-colors hover:text-zinc-950">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-zinc-950">
              How It Works
            </a>
            <Link to="/login" className="transition-colors hover:text-zinc-950">
              Login
            </Link>
            <Link to="/register" className="transition-colors hover:text-zinc-950">
              Get Started
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-zinc-950"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

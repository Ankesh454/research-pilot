import { useEffect, useRef, useState } from "react";
import Tooltip from "../ui/Tooltip";
import { Skeleton } from "../ui/Skeleton";
import MessageBubble from "../chat/MessageBubble";
import SuggestedQuestions from "../chat/SuggestedQuestions";
import UploadedDocumentCard from "./UploadedDocumentCard";
import {
  CloseIcon,
  FileTextIcon,
  MenuIcon,
  PanelRightIcon,
  PlusIcon,
  SendIcon,
  SparklesIcon,
} from "../ui/Icons";

export default function ChatPanel({
  activeConversation,
  messages = [],
  isLoadingMessages = false,
  isSending = false,
  selectedDocuments = [],
  uploadState = null,
  onUploadFile,
  onRetryUpload,
  onDismissUploadCard,
  onRemoveSelectedDocument,
  onSendMessage,
  onCitationClick,
  activeCitationId,
  onOpenMobileSidebar,
  isSourcesOpen,
  onToggleSources,
}) {
  const [question, setQuestion] = useState("");
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, uploadState]);

  const trimmedQuestion = question.trim();
  const selectedCount = selectedDocuments.length;
  const isUploadingOrIndexing =
    uploadState?.status === "uploading" || uploadState?.status === "indexing";

  const canSend =
    trimmedQuestion.length > 0 &&
    trimmedQuestion.length <= 2000 &&
    !isSending &&
    !isUploadingOrIndexing &&
    (Boolean(activeConversation) || selectedCount > 0);

  const handleSubmit = async (event) => {
    event?.preventDefault();
    if (!canSend) return;

    const textToSend = trimmedQuestion;
    setQuestion("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    await onSendMessage?.(textToSend);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaChange = (event) => {
    setQuestion(event.target.value);
    const el = event.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  const handleSuggestionClick = async (suggestedText) => {
    if (isSending || isUploadingOrIndexing) return;
    if (!activeConversation && selectedCount === 0) {
      setQuestion(suggestedText);
      textareaRef.current?.focus();
      return;
    }
    await onSendMessage?.(suggestedText);
  };

  const handleFileSelected = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadFile?.(file);
    }
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDraggingFile(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      onUploadFile?.(file);
    }
  };

  const renderComposer = (isCenteredWelcome = false) => (
    <form onSubmit={handleSubmit} className="w-full">
      {/* Active Document Context Chips */}
      {selectedDocuments.length > 0 && (
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          {selectedDocuments.map((doc) => (
            <span
              key={doc._id}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/25 bg-[var(--bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-primary)]"
            >
              <FileTextIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="max-w-[180px] truncate">{doc.fileName}</span>
              {!activeConversation && (
                <button
                  type="button"
                  onClick={() => onRemoveSelectedDocument?.(doc._id)}
                  aria-label={`Remove ${doc.fileName}`}
                  className="rounded-md p-0.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Glowing Modern Rounded Composer */}
      <div className="relative rounded-[26px] border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 p-4 shadow-[0_18px_50px_-16px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-200 focus-within:border-violet-400/70 focus-within:shadow-[0_0_38px_-6px_rgba(167,139,250,0.45)]">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileSelected}
          disabled={isUploadingOrIndexing}
          className="hidden"
        />

        <textarea
          ref={textareaRef}
          rows={isCenteredWelcome ? 2 : 1}
          value={question}
          onChange={handleTextareaChange}
          onKeyDown={handleKeyDown}
          disabled={isSending}
          maxLength={2000}
          placeholder={
            isUploadingOrIndexing
              ? "Waiting for document indexing to complete..."
              : !activeConversation && selectedCount === 0
              ? "Attach a PDF with + or select papers in Sources, then ask anything..."
              : "Ask anything about your research papers..."
          }
          className="max-h-48 w-full resize-none bg-transparent px-2 py-2 text-[17px] leading-relaxed text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none disabled:opacity-60"
        />

        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex items-center gap-2.5">
            <Tooltip label="Attach & index PDF (max 10 MiB)" position="top">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingOrIndexing}
                aria-label="Upload PDF document"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-all hover:border-violet-400/50 hover:bg-[var(--accent-soft)] hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                <PlusIcon className="h-5 w-5" />
              </button>
            </Tooltip>

            <button
              type="button"
              onClick={onToggleSources}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-[14px] font-medium text-[var(--text-secondary)] transition-all hover:border-violet-400/50 hover:text-[var(--text-primary)]"
            >
              <FileTextIcon className="h-4 w-4 text-[var(--accent)]" />
              <span>
                {selectedCount > 0
                  ? `${selectedCount} ${selectedCount === 1 ? "paper" : "papers"}`
                  : "Select papers"}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-[13px] text-[var(--text-muted)] sm:inline">
              {question.length}/2000
            </span>
            <Tooltip label="Send question (Enter)" position="top">
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send question"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-violet-600 to-violet-400 text-white shadow-[0_6px_20px_-4px_rgba(139,92,246,0.65)] transition-all duration-150 hover:scale-105 hover:brightness-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100"
              >
                {isSending ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <SendIcon className="h-5 w-5" />
                )}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </form>
  );

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={handleDrop}
      className="relative flex min-w-0 flex-1 flex-col bg-[var(--bg-primary)]"
    >
      {/* Drag-and-drop overlay */}
      {isDraggingFile && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-xs">
          <div className="rounded-2xl border-2 border-dashed border-violet-400 bg-[var(--bg-surface)] px-8 py-6 text-center shadow-2xl">
            <p className="text-base font-semibold text-[var(--text-primary)]">
              Drop PDF to upload and index
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Maximum file size: 10 MiB
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation sidebar"
            className="rounded-xl p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-[var(--text-primary)]">
              {activeConversation?.title || "Research Workspace"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Tooltip label={isSourcesOpen ? "Hide sources panel" : "Show sources panel"} position="left">
            <button
              type="button"
              onClick={onToggleSources}
              aria-label={isSourcesOpen ? "Hide sources panel" : "Show sources panel"}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-all ${
                isSourcesOpen
                  ? "border-violet-400/50 bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              }`}
            >
              <PanelRightIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Sources</span>
            </button>
          </Tooltip>
        </div>
      </header>

      {/* Main Content Area */}
      {isLoadingMessages ? (
        <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6">
          <div className="mx-auto max-w-3xl space-y-5">
            <div className="flex justify-end">
              <Skeleton className="h-12 w-64 rounded-2xl" />
            </div>
            <div className="flex items-start gap-4">
              <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
              <Skeleton className="h-32 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      ) : messages.length === 0 ? (
        /* Welcome Screen inspired by reference image */
        <div className="relative flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-10 sm:px-8">
          {/* Ambient radial glow + dot grid */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="bg-ambient-dots absolute top-1/2 left-1/2 h-[380px] w-[520px] -translate-x-1/2 -translate-y-[68%] opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_72%)]" />
            <div className="absolute top-1/3 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/15 blur-3xl" />
          </div>

          <div className="animate-fade-in-up relative z-10 flex w-full max-w-3xl flex-col items-center text-center">
            {/* Metallic / Glass AI Orb */}
            <div className="ai-orb animate-orb-float mb-6 h-16 w-16 rounded-full" />

            <h2 className="text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[46px] sm:leading-[1.12]">
              Your Research Starts Here.
            </h2>
            <p className="mt-3 max-w-2xl text-[18px] leading-relaxed text-[var(--text-secondary)]">
              Explore documents, discover insights, and ask better questions.
            </p>

            {/* Uploaded document status card if active */}
            {uploadState && (
              <div className="mt-6 w-full text-left">
                <UploadedDocumentCard
                  uploadState={uploadState}
                  onRetry={onRetryUpload}
                  onDismiss={onDismissUploadCard}
                />
              </div>
            )}

            {/* Centered Premium Chat Composer */}
            <div className="mt-8 w-full text-left">{renderComposer(true)}</div>

            {/* Suggested Research Prompts */}
            <div className="mt-6 w-full">
              <SuggestedQuestions
                onSelect={handleSuggestionClick}
                disabled={isSending || isUploadingOrIndexing}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Active Conversation Layout */
        <>
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-3xl space-y-6">
              {uploadState && (
                <UploadedDocumentCard
                  uploadState={uploadState}
                  onRetry={onRetryUpload}
                  onDismiss={onDismissUploadCard}
                />
              )}

              {messages.map((msg) => (
                <MessageBubble
                  key={msg._id}
                  message={msg}
                  onCitationClick={onCitationClick}
                  activeCitationId={activeCitationId}
                />
              ))}

              {isSending && (
                <div className="animate-fade-in-up flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-[var(--accent-soft)] text-[var(--accent)]">
                    <SparklesIcon className="h-4 w-4" />
                  </div>
                  <div className="flex items-center gap-3 pt-2 text-[15px] text-[var(--text-secondary)]">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="animate-pulse-dot h-2 w-2 rounded-full bg-[var(--accent)]"
                        style={{ animationDelay: "0ms" }}
                      />
                      <span
                        className="animate-pulse-dot h-2 w-2 rounded-full bg-[var(--accent)]"
                        style={{ animationDelay: "180ms" }}
                      />
                      <span
                        className="animate-pulse-dot h-2 w-2 rounded-full bg-[var(--accent)]"
                        style={{ animationDelay: "360ms" }}
                      />
                    </div>
                    <span>Searching papers and synthesizing answer...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-4 sm:px-8">
            <div className="mx-auto max-w-3xl">{renderComposer(false)}</div>
          </div>
        </>
      )}
    </section>
  );
}

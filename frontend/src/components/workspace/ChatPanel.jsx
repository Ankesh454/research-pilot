import { useEffect, useRef, useState } from "react";
import Tooltip from "../ui/Tooltip";
import { Skeleton } from "../ui/Skeleton";
import MessageBubble from "../chat/MessageBubble";
import SuggestedQuestions from "../chat/SuggestedQuestions";
import UploadedDocumentCard from "./UploadedDocumentCard";
import {
  CloseIcon,
  FileTextIcon,
  LogoIcon,
  MenuIcon,
  PanelRightIcon,
  PlusIcon,
  SendIcon,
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
  chatError = null,
  onRetryMessage,
  onDismissChatError,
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
    if (file) onUploadFile?.(file);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDraggingFile(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) onUploadFile?.(file);
  };

  const renderComposer = (isCenteredWelcome = false) => (
    <form onSubmit={handleSubmit} className="w-full">
      {/* Selected Document Context Chips */}
      {selectedDocuments.length > 0 && (
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          {selectedDocuments.map((doc) => (
            <span
              key={doc._id}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--accent-blue)] px-3 py-1 text-[12.5px] font-medium text-[var(--accent-blue-text)]"
            >
              <FileTextIcon className="h-3.5 w-3.5" />
              <span className="max-w-[190px] truncate">{doc.fileName}</span>
              {!activeConversation && (
                <button
                  type="button"
                  onClick={() => onRemoveSelectedDocument?.(doc._id)}
                  aria-label={`Remove ${doc.fileName}`}
                  className="rounded-full p-0.5 opacity-70 transition-opacity hover:opacity-100"
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Clean Minimal Editorial Composer */}
      <div className="relative rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-soft)] transition-all duration-150 focus-within:border-[var(--text-primary)] focus-within:shadow-[var(--shadow-elevated)]">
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
              ? "Attach a PDF or select papers in Sources, then ask anything..."
              : "Ask anything about your research papers..."
          }
          className="max-h-48 w-full resize-none bg-transparent px-1.5 py-1 text-[16px] leading-relaxed text-[var(--text-primary)] placeholder-[var(--text-muted)] sm:text-[15.5px] focus:outline-none disabled:opacity-60"
        />

        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-2.5">
          <div className="flex items-center gap-2">
            <Tooltip label="Attach & index PDF (max 10 MiB)" position="top">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingOrIndexing}
                aria-label="Upload PDF document"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-45"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </Tooltip>

            <button
              type="button"
              onClick={onToggleSources}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <FileTextIcon className="h-3.5 w-3.5" />
              <span>
                {selectedCount > 0
                  ? `${selectedCount} ${selectedCount === 1 ? "paper" : "papers"}`
                  : "Select papers"}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-[12px] text-[var(--text-muted)] sm:inline">
              {question.length}/2000
            </span>
            <Tooltip label="Send question (Enter)" position="top">
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send question"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] transition-all duration-150 hover:bg-[var(--btn-primary-hover)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                {isSending ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <SendIcon className="h-4 w-4" />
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
      className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--bg-primary)]"
    >
      {isDraggingFile && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-xs">
          <div className="rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-8 py-6 text-center shadow-[var(--shadow-elevated)]">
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
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 px-4 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation sidebar"
            className="rounded-lg p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <h1 className="truncate text-[15px] font-semibold text-[var(--text-primary)]">
            {activeConversation?.title || "Research Workspace"}
          </h1>
        </div>

        <Tooltip label={isSourcesOpen ? "Hide sources" : "Show sources"} position="left">
          <button
            type="button"
            onClick={onToggleSources}
            aria-label={isSourcesOpen ? "Hide sources panel" : "Show sources panel"}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
              isSourcesOpen
                ? "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-soft)]"
                : "border-[var(--border-subtle)] bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
            }`}
          >
            <PanelRightIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Sources</span>
          </button>
        </Tooltip>
      </header>

      {/* Main Content */}
      {isLoadingMessages ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-3xl space-y-5">
            <div className="flex justify-end">
              <Skeleton className="h-11 w-64 rounded-2xl" />
            </div>
            <div className="flex items-start gap-3.5">
              <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
              <Skeleton className="h-28 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      ) : messages.length === 0 ? (
        /* Editorial Welcome Screen (no floating orb, no heavy glow) */
        <div className="flex min-h-0 flex-1 flex-col px-4 sm:px-8">
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto py-5 sm:py-8">
            <div className="animate-fade-in-up flex w-full max-w-3xl shrink-0 flex-col items-center text-center">
              <h2 className="font-serif-display text-[clamp(30px,8vw,44px)] leading-[1.06] text-[var(--text-primary)] sm:text-[58px]">
                Your next discovery starts here.
              </h2>
              <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-[var(--text-secondary)] sm:mt-3 sm:text-[16px]">
                Upload your PDFs, select documents, and ask questions grounded directly in your sources.
              </p>

              {uploadState && (
                <div className="mt-4 w-full text-left">
                  <UploadedDocumentCard
                    uploadState={uploadState}
                    onRetry={onRetryUpload}
                    onDismiss={onDismissUploadCard}
                  />
                </div>
              )}

              <div className="mt-4 w-full sm:mt-6">
                <SuggestedQuestions
                  onSelect={handleSuggestionClick}
                  disabled={isSending || isUploadingOrIndexing}
                />
              </div>
            </div>
          </div>
          <div className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-0 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:border-t-0 sm:py-4">
            <div className="mx-auto max-w-3xl">{renderComposer(false)}</div>
          </div>
        </div>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-7 sm:px-8">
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
                <div className="animate-fade-in-up flex items-start gap-3.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]">
                    <LogoIcon className="h-4 w-4" />
                  </div>
                  <div className="flex items-center gap-3 pt-1.5 text-[14.5px] text-[var(--text-secondary)]">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-[var(--text-primary)]"
                        style={{ animationDelay: "0ms" }}
                      />
                      <span
                        className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-[var(--text-primary)]"
                        style={{ animationDelay: "180ms" }}
                      />
                      <span
                        className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-[var(--text-primary)]"
                        style={{ animationDelay: "360ms" }}
                      />
                    </div>
                    <span>Searching papers and preparing your answer...</span>
                  </div>
                </div>
              )}

              {chatError && !isSending && (
                <div
                  className="animate-fade-in-up flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3.5 text-sm text-[var(--error)]"
                  role="alert"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">Failed to generate answer</p>
                    <p className="mt-0.5 text-[13.5px] opacity-90 break-words">
                      {chatError.message}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={onRetryMessage}
                      className="rounded-full border border-red-500/35 bg-[var(--bg-surface)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--error)] transition-colors hover:bg-red-500/10"
                    >
                      Retry
                    </button>
                    <button
                      type="button"
                      onClick={onDismissChatError}
                      aria-label="Dismiss error"
                      className="rounded-lg p-1.5 opacity-75 transition-opacity hover:opacity-100"
                    >
                      <CloseIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-8 sm:py-4">
            <div className="mx-auto max-w-3xl">{renderComposer(false)}</div>
          </div>
        </>
      )}
    </section>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { deleteDocument, getDocuments, uploadDocument } from "../api/documents.api";
import { useTheme } from "../hooks/useTheme";
import { useToast } from "../hooks/useToast";
import { formatDate, formatFileSize, getErrorMessage } from "../utils/formatters";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Tooltip from "../components/ui/Tooltip";
import { DocumentCardSkeleton } from "../components/ui/Skeleton";
import {
  CheckIcon,
  FileTextIcon,
  GridIcon,
  ListIcon,
  LogoIcon,
  MoonIcon,
  SearchIcon,
  SparklesIcon,
  SunIcon,
  TrashIcon,
  UploadIcon,
} from "../components/ui/Icons";

const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;

const STATUS_BADGES = {
  indexed: "border-emerald-600/20 bg-emerald-500/10 text-[var(--success)]",
  processing: "border-amber-500/25 bg-[var(--accent-peach)] text-[var(--warning)]",
  uploaded: "border-blue-500/20 bg-[var(--accent-blue)] text-[var(--accent-blue-text)]",
  failed: "border-red-500/25 bg-red-500/10 text-[var(--error)]",
};

export default function DocumentsPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [selectedIds, setSelectedIds] = useState([]);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFileName, setUploadingFileName] = useState("");

  const [docToDelete, setDocToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDocumentsList = useCallback(async () => {
    setLoadError("");
    try {
      const res = await getDocuments();
      setDocuments(res.data || []);
    } catch (error) {
      const msg = getErrorMessage(error, "Failed to load documents.");
      setLoadError(msg);
      showToast({ type: "error", title: "Failed to load documents", message: msg });
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let ignore = false;
    getDocuments()
      .then((res) => {
        if (!ignore) {
          setDocuments(res.data || []);
          setLoadError("");
        }
      })
      .catch((error) => {
        if (!ignore) {
          const msg = getErrorMessage(error, "Failed to load documents.");
          setLoadError(msg);
          showToast({ type: "error", title: "Failed to load documents", message: msg });
        }
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [showToast]);

  const openChatWithDocuments = (docIds, uploadedDocState = null) => {
    const uniqueIds = [...new Set(docIds.filter(Boolean))];
    if (uniqueIds.length === 0) return;
    navigate(`/workspace?docs=${uniqueIds.join(",")}`, {
      state: { selectedDocIds: uniqueIds, uploadedDocState },
    });
  };

  const validateAndUpload = async (file) => {
    if (!file || isUploading) return;

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      showToast({
        type: "error",
        title: "Invalid file type",
        message: "Only PDF files are allowed.",
      });
      return;
    }

    if (file.size > MAX_PDF_SIZE_BYTES) {
      showToast({
        type: "error",
        title: "File too large",
        message: "PDF size must not exceed 10 MiB.",
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadingFileName(file.name);

    try {
      const res = await uploadDocument(file, (percent) => setUploadProgress(percent));
      const uploadedDoc = res.data;

      if (uploadedDoc?.status === "indexed" && uploadedDoc?._id) {
        showToast({
          type: "success",
          title: "PDF ready for research",
          message: `Opening workspace with ${uploadedDoc.fileName || file.name}.`,
        });

        openChatWithDocuments([uploadedDoc._id], {
          documentId: uploadedDoc._id,
          fileName: uploadedDoc.fileName || file.name,
          fileSize: uploadedDoc.fileSize || file.size,
          status: "ready",
          progress: 100,
          errorMessage: null,
        });
        return;
      }

      showToast({
        type: "warning",
        title: "Uploaded with indexing issue",
        message: res.message || "PDF uploaded, but indexing was unsuccessful.",
      });

      await fetchDocumentsList();
    } catch (error) {
      showToast({
        type: "error",
        title: "Upload failed",
        message: getErrorMessage(error),
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      setUploadingFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) validateAndUpload(file);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) validateAndUpload(file);
  };

  const filteredDocuments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesStatus = statusFilter === "all" || doc.status === statusFilter;
      const matchesQuery =
        !query || (doc.fileName || "").toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [documents, searchQuery, statusFilter]);

  const toggleSelect = (docId) => {
    setSelectedIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const handleConfirmDelete = async () => {
    if (!docToDelete || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteDocument(docToDelete._id);
      setSelectedIds((prev) => prev.filter((id) => id !== docToDelete._id));
      showToast({
        type: "success",
        title: "Document deleted",
        message: `${docToDelete.fileName} has been removed.`,
      });
      setDocToDelete(null);
      await fetchDocumentsList();
    } catch (error) {
      showToast({
        type: "error",
        title: "Delete failed",
        message: getErrorMessage(error),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Sticky Minimal Header */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 sm:px-8">
          <Link to="/workspace" className="flex items-center gap-2.5 text-[var(--text-primary)]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]">
              <LogoIcon className="h-4 w-4" />
            </span>
            <span className="text-[15.5px] font-semibold tracking-tight">Research Pilot</span>
          </Link>

          <div className="flex items-center gap-2">
            <Tooltip
              label={resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
              position="bottom"
            >
              <button
                type="button"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                aria-label="Toggle color theme"
                className="rounded-full p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                {resolvedTheme === "dark" ? (
                  <SunIcon className="h-4 w-4" />
                ) : (
                  <MoonIcon className="h-4 w-4" />
                )}
              </button>
            </Tooltip>
            <Link to="/settings">
              <Button variant="ghost" size="sm">
                Settings
              </Button>
            </Link>
            <Link to="/workspace">
              <Button variant="outline" size="sm">
                Open Workspace
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] space-y-8 px-5 py-10 sm:px-8">
        {/* Heading & Upload CTA */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif-display text-[42px] leading-[1.08] text-[var(--text-primary)] sm:text-[50px]">
              My Documents
            </h1>
            <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">
              Upload research PDFs (max 10 MiB). Indexed documents open directly in chat.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {selectedIds.length > 0 && (
              <Button
                variant="secondary"
                onClick={() => openChatWithDocuments(selectedIds)}
                className="animate-scale-in"
              >
                <SparklesIcon className="h-4 w-4" />
                <span>Ask Questions ({selectedIds.length})</span>
              </Button>
            )}
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              <UploadIcon className="h-4 w-4" />
              <span>Upload PDF</span>
            </Button>
          </div>
        </div>

        {/* Minimal Drag-and-Drop Upload Area */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-9 text-center transition-all duration-150 ${
            isDragging
              ? "border-[var(--text-primary)] bg-[var(--accent-blue)]"
              : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--text-muted)]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            disabled={isUploading}
            className="hidden"
          />

          {isUploading ? (
            <div className="mx-auto max-w-md space-y-3">
              <div className="flex items-center justify-center gap-2 text-[15px] font-medium text-[var(--text-primary)]">
                <span className="h-2 w-2 animate-ping rounded-full bg-[var(--text-primary)]" />
                <span className="truncate">
                  {uploadProgress < 100 ? "Uploading" : "Indexing"} {uploadingFileName}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    uploadProgress >= 100
                      ? "w-full animate-pulse bg-amber-500"
                      : "bg-[var(--btn-primary-bg)]"
                  }`}
                  style={uploadProgress < 100 ? { width: `${uploadProgress}%` } : undefined}
                />
              </div>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {uploadProgress < 100
                  ? `Uploading PDF (${uploadProgress}%)...`
                  : "Extracting pages and indexing embeddings. Opening chat when ready..."}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-peach)] text-[var(--accent-peach-text)]">
                <UploadIcon className="h-5 w-5" />
              </div>
              <p className="text-[15px] font-medium text-[var(--text-primary)]">
                Drag and drop a PDF here, or{" "}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-semibold underline underline-offset-4 hover:opacity-80"
                >
                  browse your files
                </button>
              </p>
              <p className="text-[13px] text-[var(--text-muted)]">
                PDF format only · Maximum 10 MiB per file
              </p>
            </div>
          )}
        </div>

        {/* Search, Status Filters, View Toggle */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <SearchIcon className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by filename..."
              aria-label="Search documents"
              className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-4 pl-10 text-[14px] text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-colors focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
              {["all", "indexed", "processing", "failed"].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3 py-1 text-[13px] font-medium capitalize transition-colors ${
                    statusFilter === status
                      ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
              <Tooltip label="Grid view" position="top">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  className={`rounded-full p-1.5 transition-colors ${
                    viewMode === "grid"
                      ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <GridIcon className="h-4 w-4" />
                </button>
              </Tooltip>
              <Tooltip label="List view" position="top">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  className={`rounded-full p-1.5 transition-colors ${
                    viewMode === "list"
                      ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <ListIcon className="h-4 w-4" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Document Grid / List */}
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <DocumentCardSkeleton key={n} />
            ))}
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-500/25 bg-[var(--bg-surface)] p-8 text-center">
            <p className="text-[15px] font-medium text-[var(--error)]">{loadError}</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={fetchDocumentsList}>
              Retry
            </Button>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-14 text-center">
            <FileTextIcon className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
            <p className="mt-3 text-[15px] font-medium text-[var(--text-primary)]">
              No documents found
            </p>
            <p className="mt-1 text-[13.5px] text-[var(--text-muted)]">
              {documents.length === 0
                ? "Upload your first research PDF above to get started."
                : "Try adjusting your search or status filter."}
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDocuments.map((doc) => {
              const isIndexed = doc.status === "indexed";
              const isSelected = selectedIds.includes(doc._id);
              return (
                <div
                  key={doc._id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-150 ${
                    isSelected
                      ? "border-[var(--text-primary)] bg-[var(--accent-blue)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-soft)]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        disabled={!isIndexed}
                        onClick={() => isIndexed && toggleSelect(doc._id)}
                        aria-label={`Select ${doc.fileName}`}
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                          isSelected
                            ? "border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {isSelected ? (
                          <CheckIcon className="h-4 w-4" />
                        ) : (
                          <FileTextIcon className="h-4 w-4" />
                        )}
                      </button>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium capitalize ${
                          STATUS_BADGES[doc.status] || STATUS_BADGES.uploaded
                        }`}
                      >
                        {doc.status === "processing" && (
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                        )}
                        {doc.status}
                      </span>
                    </div>

                    <h3
                      className="mt-4 truncate text-[15px] font-semibold text-[var(--text-primary)]"
                      title={doc.fileName}
                    >
                      {doc.fileName}
                    </h3>

                    <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                      {formatFileSize(doc.fileSize)} · {doc.totalPages ?? "—"} pages ·{" "}
                      {doc.totalChunks ?? "—"} chunks
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                      Uploaded {formatDate(doc.createdAt)}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={!isIndexed}
                      onClick={() => openChatWithDocuments([doc._id])}
                    >
                      <SparklesIcon className="h-3.5 w-3.5" />
                      <span>Ask Questions</span>
                    </Button>

                    <Tooltip label="Delete document" position="left">
                      <button
                        type="button"
                        disabled={doc.status === "processing"}
                        onClick={() => setDocToDelete(doc)}
                        aria-label={`Delete ${doc.fileName}`}
                        className="rounded-lg p-2 text-[var(--text-muted)] transition-colors hover:bg-red-500/10 hover:text-[var(--error)] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--border-subtle)] text-left text-[14px]">
                <thead className="bg-[var(--bg-elevated)] text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th className="w-12 px-4 py-3">Select</th>
                    <th className="px-4 py-3">Document</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Pages</th>
                    <th className="px-4 py-3">Chunks</th>
                    <th className="px-4 py-3">Uploaded</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredDocuments.map((doc) => {
                    const isIndexed = doc.status === "indexed";
                    const isSelected = selectedIds.includes(doc._id);
                    return (
                      <tr
                        key={doc._id}
                        className="transition-colors hover:bg-[var(--bg-elevated)]/60"
                      >
                        <td className="px-4 py-3.5">
                          <input
                            type="checkbox"
                            disabled={!isIndexed}
                            checked={isSelected}
                            onChange={() => toggleSelect(doc._id)}
                            aria-label={`Select ${doc.fileName}`}
                            className="h-4 w-4 rounded border-[var(--border-strong)] accent-[#141417] dark:accent-[#f4f4f6] disabled:opacity-40"
                          />
                        </td>
                        <td className="max-w-xs px-4 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <FileTextIcon className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                            <span className="truncate font-medium text-[var(--text-primary)]">
                              {doc.fileName}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[var(--text-secondary)]">
                          {formatFileSize(doc.fileSize)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[var(--text-secondary)]">
                          {doc.totalPages ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[var(--text-secondary)]">
                          {doc.totalChunks ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[var(--text-secondary)]">
                          {formatDate(doc.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium capitalize ${
                              STATUS_BADGES[doc.status] || STATUS_BADGES.uploaded
                            }`}
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={!isIndexed}
                              onClick={() => openChatWithDocuments([doc._id])}
                            >
                              Ask Questions
                            </Button>
                            <Tooltip label="Delete document" position="left">
                              <button
                                type="button"
                                disabled={doc.status === "processing"}
                                onClick={() => setDocToDelete(doc)}
                                aria-label={`Delete ${doc.fileName}`}
                                className="rounded-lg p-2 text-[var(--text-muted)] transition-colors hover:bg-red-500/10 hover:text-[var(--error)] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </Tooltip>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <ConfirmDialog
        isOpen={Boolean(docToDelete)}
        onClose={() => setDocToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete document?"
        message={`Are you sure you want to delete "${docToDelete?.fileName}"? This removes the PDF from storage and its vector embeddings from the vector database.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
      />
    </div>
  );
}

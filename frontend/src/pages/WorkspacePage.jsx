import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getDocuments, uploadDocument } from "../api/documents.api";
import {
  createConversation,
  deleteConversation,
  getConversationMessages,
  getConversations,
} from "../api/conversations.api";
import { sendChatMessage } from "../api/chat.api";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../utils/formatters";
import Sidebar from "../components/workspace/Sidebar";
import ChatPanel from "../components/workspace/ChatPanel";
import SourcesPanel from "../components/workspace/SourcesPanel";
import ConfirmDialog from "../components/ui/ConfirmDialog";

const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;

export default function WorkspacePage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [conversations, setConversations] = useState([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);

  const [documents, setDocuments] = useState([]);

  // Restore selected document IDs from URL (?docs=id1,id2) or navigation state
  const [selectedDocIds, setSelectedDocIds] = useState(() => {
    const docsParam = searchParams.get("docs");
    if (docsParam) {
      return [...new Set(docsParam.split(",").map((id) => id.trim()).filter(Boolean))];
    }
    const fromState = location.state?.selectedDocIds;
    return Array.isArray(fromState) ? [...new Set(fromState)] : [];
  });

  // Track newly uploaded document card state (when arriving from /documents or uploading in chat)
  const [uploadState, setUploadState] = useState(() => location.state?.uploadedDocState || null);
  const lastFailedFileRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(() => Boolean(conversationId));
  const [isSending, setIsSending] = useState(false);

  const [activeCitations, setActiveCitations] = useState([]);
  const [activeCitationId, setActiveCitationId] = useState(null);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  // Keep sources panel collapsed by default to maximize chat space
  const [isSourcesOpen, setIsSourcesOpen] = useState(false);

  const [convToDelete, setConvToDelete] = useState(null);
  const [isDeletingConv, setIsDeletingConv] = useState(false);

  const latestConversationRequestRef = useRef(0);

  // Persist selected document IDs in ?docs= on new chats so refresh keeps context
  useEffect(() => {
    if (conversationId) return;
    const currentParam = searchParams.get("docs") || "";
    const nextParam = selectedDocIds.join(",");
    if (currentParam !== nextParam) {
      if (nextParam) {
        setSearchParams({ docs: nextParam }, { replace: true });
      } else if (currentParam) {
        setSearchParams({}, { replace: true });
      }
    }
  }, [conversationId, selectedDocIds, searchParams, setSearchParams]);

  useEffect(() => {
    let ignore = false;
    Promise.all([getConversations(), getDocuments()])
      .then(([convRes, docRes]) => {
        if (ignore) return;
        setConversations(convRes.data || []);
        setDocuments(docRes.data || []);
      })
      .catch((error) => {
        if (!ignore) {
          showToast({
            type: "error",
            title: "Failed to load workspace",
            message: getErrorMessage(error),
          });
        }
      })
      .finally(() => {
        if (!ignore) setIsLoadingConversations(false);
      });
    return () => {
      ignore = true;
    };
  }, [showToast]);

  useEffect(() => {
    const requestId = ++latestConversationRequestRef.current;
    setMessages([]);
    setActiveCitations([]);
    setActiveCitationId(null);

    if (!conversationId) {
      setIsLoadingMessages(false);
      return undefined;
    }

    setIsLoadingMessages(true);

    getConversationMessages(conversationId)
      .then((res) => {
        if (latestConversationRequestRef.current !== requestId) return;
        const loadedMessages = res.data || [];
        setMessages(loadedMessages);

        const lastAssistant = [...loadedMessages]
          .reverse()
          .find(
            (m) =>
              m.role === "assistant" &&
              Array.isArray(m.citations) &&
              m.citations.length > 0
          );
        setActiveCitations(lastAssistant?.citations || []);
      })
      .catch((error) => {
        if (latestConversationRequestRef.current !== requestId) return;
        showToast({
          type: "error",
          title: "Could not load conversation",
          message: getErrorMessage(error),
        });
        navigate("/workspace", { replace: true });
      })
      .finally(() => {
        if (latestConversationRequestRef.current === requestId) {
          setIsLoadingMessages(false);
        }
      });

    return undefined;
  }, [conversationId, navigate, showToast]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c._id === conversationId) || null,
    [conversations, conversationId]
  );

  const indexedDocuments = useMemo(
    () => documents.filter((d) => d.status === "indexed"),
    [documents]
  );

  const activeSelectedDocuments = useMemo(() => {
    const ids = activeConversation
      ? activeConversation.documentIds || []
      : selectedDocIds;
    return indexedDocuments.filter((d) => ids.includes(d._id));
  }, [activeConversation, selectedDocIds, indexedDocuments]);

  const handleNewChat = () => {
    setMessages([]);
    setActiveCitations([]);
    setActiveCitationId(null);
    setUploadState(null);
    setIsLoadingMessages(false);
    navigate("/workspace");
  };

  const handleSelectConversation = (id) => {
    if (id === conversationId) return;
    setIsLoadingMessages(true);
    setActiveCitationId(null);
    setUploadState(null);
    navigate(`/workspace/${id}`);
  };

  const handleToggleDocument = (docId) => {
    setSelectedDocIds((prev) => {
      if (prev.includes(docId)) {
        return prev.filter((id) => id !== docId);
      }
      if (prev.length >= 50) {
        showToast({
          type: "warning",
          title: "Selection limit reached",
          message: "You can select up to 50 documents per conversation.",
        });
        return prev;
      }
      return [...prev, docId];
    });
  };

  const handleSelectAllDocuments = () => {
    setSelectedDocIds(indexedDocuments.slice(0, 50).map((d) => d._id));
  };

  const handleClearDocuments = () => {
    setSelectedDocIds([]);
  };

  /**
   * Upload & index a PDF directly inside the workspace, then associate its real backend ID.
   */
  const handleUploadInChat = useCallback(
    async (file) => {
      if (!file) return;

      const isPdf =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");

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

      lastFailedFileRef.current = file;
      setUploadState({
        fileName: file.name,
        fileSize: file.size,
        status: "uploading",
        progress: 0,
        errorMessage: null,
      });

      try {
        const res = await uploadDocument(file, (percent) => {
          setUploadState((prev) =>
            prev
              ? {
                  ...prev,
                  progress: percent,
                  status: percent >= 100 ? "indexing" : "uploading",
                }
              : null
          );
        });

        const uploadedDoc = res.data;

        // Refresh documents list from backend
        const docsRes = await getDocuments();
        setDocuments(docsRes.data || []);

        if (uploadedDoc?.status !== "indexed") {
          setUploadState({
            fileName: file.name,
            fileSize: file.size,
            status: "failed",
            progress: 100,
            errorMessage:
              uploadedDoc?.errorMessage ||
              res.message ||
              "PDF uploaded, but indexing was unsuccessful.",
          });
          return;
        }

        lastFailedFileRef.current = null;
        const newDocId = uploadedDoc._id;

        setUploadState({
          documentId: newDocId,
          fileName: uploadedDoc.fileName || file.name,
          fileSize: uploadedDoc.fileSize || file.size,
          status: "ready",
          progress: 100,
          errorMessage: null,
        });

        // Associate the new document ID with the active research scope
        if (activeConversation) {
          const mergedIds = [
            ...new Set([...(activeConversation.documentIds || []), newDocId]),
          ].slice(0, 50);
          setSelectedDocIds(mergedIds);
          setMessages([]);
          setActiveCitations([]);
          setActiveCitationId(null);
          navigate(`/workspace?docs=${mergedIds.join(",")}`, { replace: true });
          showToast({
            type: "success",
            title: "Document ready",
            message: "Started a new scoped session including your uploaded PDF.",
          });
        } else {
          setSelectedDocIds((prev) =>
            prev.includes(newDocId) ? prev : [...prev, newDocId].slice(0, 50)
          );
        }
      } catch (error) {
        setUploadState({
          fileName: file.name,
          fileSize: file.size,
          status: "failed",
          progress: 0,
          errorMessage: getErrorMessage(error, "Upload failed."),
        });
      }
    },
    [activeConversation, navigate, showToast]
  );

  const handleRetryUpload = () => {
    if (lastFailedFileRef.current) {
      handleUploadInChat(lastFailedFileRef.current);
    }
  };

  const handleSendMessage = async (questionText) => {
    if (isSending) return;
    setIsSending(true);

    try {
      let targetConversationId = conversationId;

      if (!targetConversationId) {
        if (selectedDocIds.length === 0) {
          showToast({
            type: "warning",
            title: "Select papers first",
            message: "Upload a PDF or select at least one indexed paper in Sources.",
          });
          setIsSending(false);
          return;
        }
        const convRes = await createConversation(selectedDocIds);
        targetConversationId = convRes.data._id;
        navigate(`/workspace/${targetConversationId}`, { replace: true });
      }

      const tempUserMsg = {
        _id: `temp-${Date.now()}`,
        role: "user",
        content: questionText,
      };
      setMessages((prev) => [...prev, tempUserMsg]);

      const chatRes = await sendChatMessage({
        question: questionText,
        conversationId: targetConversationId,
      });

      const { userMessage, assistantMessage } = chatRes.data;

      setMessages((prev) => [
        ...prev.filter((m) => m._id !== tempUserMsg._id),
        userMessage,
        assistantMessage,
      ]);

      setActiveCitations(assistantMessage.citations || []);
      setActiveCitationId(null);

      const listRes = await getConversations();
      setConversations(listRes.data || []);
    } catch (error) {
      setMessages((prev) => prev.filter((m) => !String(m._id).startsWith("temp-")));
      showToast({
        type: "error",
        title: "Failed to generate answer",
        message: getErrorMessage(error),
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleCitationClick = (citationId, messageCitations) => {
    if (Array.isArray(messageCitations) && messageCitations.length > 0) {
      setActiveCitations(messageCitations);
    }
    setActiveCitationId(citationId);
    setIsSourcesOpen(true);
  };

  const handleConfirmDeleteConversation = async () => {
    if (!convToDelete || isDeletingConv) return;
    setIsDeletingConv(true);
    try {
      await deleteConversation(convToDelete._id);
      setConversations((prev) => prev.filter((c) => c._id !== convToDelete._id));
      if (conversationId === convToDelete._id) {
        navigate("/workspace", { replace: true });
        setMessages([]);
        setActiveCitations([]);
        setActiveCitationId(null);
      }
      showToast({
        type: "success",
        title: "Conversation deleted",
        message: "The conversation and its messages have been removed.",
      });
      setConvToDelete(null);
    } catch (error) {
      showToast({
        type: "error",
        title: "Delete failed",
        message: getErrorMessage(error),
      });
    } finally {
      setIsDeletingConv(false);
    }
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[var(--bg-primary)]">
      <Sidebar
        conversations={conversations}
        activeConversationId={conversationId}
        isLoadingConversations={isLoadingConversations}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onRequestDeleteConversation={setConvToDelete}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <ChatPanel
        activeConversation={activeConversation}
        messages={messages}
        isLoadingMessages={isLoadingMessages}
        isSending={isSending}
        selectedDocuments={activeSelectedDocuments}
        uploadState={uploadState}
        onUploadFile={handleUploadInChat}
        onRetryUpload={handleRetryUpload}
        onDismissUploadCard={() => setUploadState(null)}
        onRemoveSelectedDocument={handleToggleDocument}
        onSendMessage={handleSendMessage}
        onCitationClick={handleCitationClick}
        activeCitationId={activeCitationId}
        onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        isSourcesOpen={isSourcesOpen}
        onToggleSources={() => setIsSourcesOpen((prev) => !prev)}
      />

      <SourcesPanel
        isOpen={isSourcesOpen}
        onClose={() => setIsSourcesOpen(false)}
        documents={documents}
        selectedDocIds={selectedDocIds}
        onToggleDocument={handleToggleDocument}
        onSelectAllDocuments={handleSelectAllDocuments}
        onClearDocuments={handleClearDocuments}
        activeConversation={activeConversation}
        onNewChat={handleNewChat}
        citations={activeCitations}
        activeCitationId={activeCitationId}
        onSelectCitation={setActiveCitationId}
      />

      <ConfirmDialog
        isOpen={Boolean(convToDelete)}
        onClose={() => setConvToDelete(null)}
        onConfirm={handleConfirmDeleteConversation}
        title="Delete conversation?"
        message={`Are you sure you want to permanently delete "${
          convToDelete?.title || "New Research Chat"
        }"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={isDeletingConv}
      />
    </div>
  );
}

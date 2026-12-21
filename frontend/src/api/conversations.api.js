import api from "./axios";

/**
 * Create a new conversation scoped to 1-50 indexed document IDs.
 * Backend: POST /api/conversations -> { data: conversation }
 */
export const createConversation = async (documentIds) => {
  const response = await api.post("/conversations", {
    document_ids: documentIds,
  });
  return response.data;
};

/**
 * List all active conversations for the authenticated user.
 * Backend: GET /api/conversations -> { data: Conversation[] }
 */
export const getConversations = async () => {
  const response = await api.get("/conversations");
  return response.data;
};

/**
 * Fetch saved messages (and citations) for a specific conversation.
 * Backend: GET /api/conversations/:id/messages -> { data: Message[] }
 */
export const getConversationMessages = async (conversationId) => {
  const response = await api.get(`/conversations/${conversationId}/messages`);
  return response.data;
};

/**
 * Permanently delete a conversation and its messages.
 * Backend: DELETE /api/conversations/:id
 */
export const deleteConversation = async (conversationId) => {
  const response = await api.delete(`/conversations/${conversationId}`);
  return response.data;
};

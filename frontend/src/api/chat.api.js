import api from "./axios";

/**
 * Send a research question to the RAG pipeline for a given conversation.
 * Uses an extended timeout to accommodate LLM + vector retrieval latency.
 * Backend: POST /api/chat -> { data: { conversationId, userMessage, assistantMessage } }
 */
export const sendChatMessage = async ({ question, conversationId, topK = 8 }) => {
  const response = await api.post(
    "/chat",
    {
      question,
      conversation_id: conversationId,
      top_k: topK,
    },
    {
      timeout: 180000,
    }
  );
  return response.data;
};

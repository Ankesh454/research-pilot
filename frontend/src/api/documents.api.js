import api from "./axios";

/**
 * Upload and index a PDF document.
 * Uses multipart/form-data with field name "pdf" and extended timeout for RAG indexing.
 * Backend: POST /api/documents/upload -> { data: document }
 */
export const uploadDocument = async (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append("pdf", file);

  const response = await api.post("/documents/upload", formData, {
    timeout: 120000,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress: (progressEvent) => {
      if (typeof onUploadProgress === "function" && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percent);
      }
    },
  });

  return response.data;
};

/**
 * Fetch all documents belonging to the authenticated user.
 * Backend: GET /api/documents -> { data: Document[] }
 */
export const getDocuments = async () => {
  const response = await api.get("/documents");
  return response.data;
};

/**
 * Delete a document from MongoDB, Cloudinary, and Qdrant Cloud.
 * Backend: DELETE /api/documents/:id
 */
export const deleteDocument = async (documentId) => {
  const response = await api.delete(`/documents/${documentId}`);
  return response.data;
};

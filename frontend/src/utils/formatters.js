/**
 * Format bytes into a human-readable file size string.
 */
export const formatFileSize = (bytes) => {
  if (typeof bytes !== "number" || Number.isNaN(bytes) || bytes < 0) {
    return "0 B";
  }
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[unitIndex]}`;
};

/**
 * Format an ISO timestamp into a concise date/time string.
 */
export const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

/**
 * Format an ISO timestamp into a relative label (e.g., "Just now", "2h ago") or short date.
 */
export const formatRelativeTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return formatDate(dateString);
};

/**
 * Extract a user-friendly error message from an Axios/API error object.
 */
export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  if (!error) return fallback;
  if (typeof error === "string") return error;

  const responseData = error.response?.data;
  if (responseData) {
    if (Array.isArray(responseData.errors) && responseData.errors.length > 0) {
      const firstError = responseData.errors[0];
      if (typeof firstError === "string") return firstError;
      if (firstError?.message) return firstError.message;
    }
    if (typeof responseData.message === "string" && responseData.message.trim()) {
      return responseData.message;
    }
  }

  if (error.code === "ECONNABORTED") {
    return "Request timed out. The server is taking longer than expected.";
  }

  if (error.message === "Network Error") {
    return "Unable to reach the server. Please check your connection.";
  }

  return error.message || fallback;
};

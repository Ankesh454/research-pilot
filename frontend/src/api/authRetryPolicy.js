const refreshExcludedAuthEndpoints = /\/auth\/(?:login|register|logout|refresh)(?:[/?#]|$)/i;

export const shouldRefreshAfterUnauthorized = (url = "") =>
  Boolean(url) && !refreshExcludedAuthEndpoints.test(url);

const rawApiUrl = import.meta.env.VITE_API_URL;
export const API_BASE_URL =
  rawApiUrl !== undefined && rawApiUrl !== ""
    ? rawApiUrl.replace(/\/$/, "")
    : import.meta.env.DEV
      ? ""
      : "http://localhost:5000";

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function getAssetUrl(assetPath) {
  if (!assetPath) return "";
  if (/^(https?:|blob:|data:)/i.test(assetPath)) return assetPath;
  const normalized = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return `${API_BASE_URL}${normalized}`;
}

export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const str = search.toString();
  return str ? `?${str}` : "";
}

async function request(path, { method = "GET", body, headers = {}, signal } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const finalHeaders = { ...headers };

  let finalBody;
  if (body !== undefined) {
    if (isFormData) {
      finalBody = body;
    } else if (typeof body === "string") {
      if (!finalHeaders["Content-Type"]) {
        finalHeaders["Content-Type"] = "application/json";
      }
      finalBody = body;
    } else {
      finalHeaders["Content-Type"] = "application/json";
      finalBody = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      headers: finalHeaders,
      body: finalBody,
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError(
      "Could not reach the server. Make sure the backend is running on port 5000.",
      0
    );
  }

  const contentType = response.headers.get("content-type") || "";
  let data = null;
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    const message =
      data?.error || data?.message || `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

const api = {
  get: (path, options = {}) => request(path, { ...options, method: "GET" }),
  post: (path, body, options = {}) => request(path, { ...options, method: "POST", body }),
  put: (path, body, options = {}) => request(path, { ...options, method: "PUT", body }),
  patch: (path, body, options = {}) => request(path, { ...options, method: "PATCH", body }),
  delete: (path, body, options = {}) => request(path, { ...options, method: "DELETE", body }),
};

export const authApi = {
  me: (options) => api.get("/api/auth/me", options),
  signup: (payload) => api.post("/api/auth/signup", payload),
  login: (payload) => api.post("/api/auth/login", payload),
  verifyLoginOtp: (payload) => api.post("/api/auth/login/verify-otp", payload),
  logout: () => api.post("/api/auth/logout"),
  forgotPassword: (email) => api.post("/api/auth/forgot-password", { email }),
  verifyOtp: (payload) => api.post("/api/auth/verify-otp", payload),
  resetPassword: (payload) => api.post("/api/auth/reset-password", payload),
};

export const postsApi = {
  list: (params, options) => api.get(`/api/posts${buildQuery(params)}`, options),
  get: (id, params, options) =>
    api.get(`/api/posts/${encodeURIComponent(id)}${buildQuery(params)}`, options),
  create: (payload) => api.post("/api/posts", payload),
  update: (id, payload) => api.put(`/api/posts/${encodeURIComponent(id)}`, payload),
  updateStatus: (id, status) =>
    api.patch(`/api/posts/${encodeURIComponent(id)}/status`, { status }),
  remove: (id) => api.delete(`/api/posts/${encodeURIComponent(id)}`),
};

export const dashboardApi = {
  get: (params, options) => api.get(`/api/dashboard${buildQuery(params)}`, options),
};

export const profileApi = {
  getPublic: (id, options) => api.get(`/api/users/${encodeURIComponent(id)}`, options),
  update: (payload) => api.put("/api/profile", payload),
  updateAccount: (payload) => api.put("/api/profile/account", payload),
  updatePassword: (payload) => api.put("/api/profile/password", payload),
  remove: (confirmEmail) => api.delete("/api/profile", { confirmEmail }),
};

export default api;

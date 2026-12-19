const API = import.meta.env.VITE_API_URL || "";
const TOKEN_KEY = "social_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = options.headers ? { ...options.headers } : {};
  const token = getToken();

  if (token) {
    headers.Authorization = "Bearer " + token;
  }
  if (!(options.body instanceof FormData) && options.body) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export function signup(payload) {
  return request("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function login(payload) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMe() {
  return request("/api/auth/me");
}

export function getPosts({ page = 1, search = "", sort = "latest" } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: "6",
    search,
    sort,
  });
  return request("/api/posts?" + params.toString());
}

export function getActivity() {
  return request("/api/posts/activity");
}

export function createPost(formData) {
  return request("/api/posts", {
    method: "POST",
    body: formData,
  });
}

export function likePost(id) {
  return request("/api/posts/" + id + "/like", { method: "POST" });
}

export function commentOnPost(id, text) {
  return request("/api/posts/" + id + "/comment", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

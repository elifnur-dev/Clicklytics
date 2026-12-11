import { buildMockStats, initialMockLinks } from "./mock";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");

const TOKEN_KEY = "clicklytics_token";
const EMAIL_KEY = "clicklytics_email";

let mockLinksStore = [...initialMockLinks];

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredEmail() {
  return localStorage.getItem(EMAIL_KEY);
}

export function setAuthSession(token, email) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(EMAIL_KEY, email);
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EMAIL_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    logout();
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data.detail === "string"
        ? data.detail
        : Array.isArray(data.detail)
          ? data.detail[0]?.msg || "İstek başarısız oldu"
          : "İstek başarısız oldu";
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }
  return data;
}

export async function checkHealth() {
  try {
    return await request("/health");
  } catch {
    return { status: USE_MOCK ? "mock" : "unreachable" };
  }
}

export async function registerUser(email, password) {
  if (USE_MOCK) {
    return { id: 1, email };
  }
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function loginUser(email, password) {
  if (USE_MOCK) {
    setAuthSession("mock-jwt-token", email);
    return { access_token: "mock-jwt-token", token_type: "bearer" };
  }
  const data = await request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setAuthSession(data.access_token, email);
  return data;
}

export async function getLinks() {
  if (USE_MOCK) {
    return [...mockLinksStore];
  }
  return request("/api/links");
}

export async function createLink(url) {
  if (USE_MOCK) {
    const code = Math.random().toString(36).slice(2, 9).padEnd(7, "x");
    const created = {
      id: Date.now(),
      short_code: code,
      short_url: `${API_URL}/${code}`,
      original_url: url,
      click_count: 0,
      created_at: new Date().toISOString(),
    };
    mockLinksStore = [created, ...mockLinksStore];
    return created;
  }
  return request("/api/links", {
    method: "POST",
    body: JSON.stringify({ url, custom_code: null }),
  });
}

export async function deleteLink(id) {
  if (USE_MOCK) {
    mockLinksStore = mockLinksStore.filter((item) => item.id !== id);
    return null;
  }
  return request(`/api/links/${id}`, {
    method: "DELETE",
  });
}

export async function getLinkStats(id, days = 7) {
  if (USE_MOCK) {
    return buildMockStats(id, days);
  }
  return request(`/api/links/${id}/stats?days=${days}`);
}

export async function getTopLinks() {
  if (USE_MOCK) {
    return [...mockLinksStore]
      .sort((a, b) => b.click_count - a.click_count)
      .slice(0, 5);
  }
  return request("/api/stats/top");
}

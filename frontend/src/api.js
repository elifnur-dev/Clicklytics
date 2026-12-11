import { mockLinks } from "./mock";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function checkHealth() {
  try {
    const response = await fetch(`${API_URL}/health`);
    if (!response.ok) {
      throw new Error("Health check failed");
    }
    return await response.json();
  } catch {
    return { status: "unreachable" };
  }
}

export async function getLinks() {
  if (USE_MOCK) {
    return mockLinks;
  }
  const response = await fetch(`${API_URL}/api/links`);
  if (!response.ok) {
    throw new Error("Failed to fetch links");
  }
  return await response.json();
}

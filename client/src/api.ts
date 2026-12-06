import type { User } from "firebase/auth";
const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8787";

export async function api<T>(path: string, user: User, accessToken: string, init: RequestInit = {}): Promise<T> {
  const idToken = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${idToken}`);
  headers.set("X-YouTube-Access-Token", accessToken);
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${BASE}${path}`, { ...init, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || `Request failed (${response.status})`) as Error & { status?: number; activationUrl?: string };
    error.status = response.status;
    error.activationUrl = body.activationUrl;
    throw error;
  }
  return body as T;
}

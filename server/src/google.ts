import { google } from "googleapis";
import type { Request } from "express";
export function youtube(req: Request) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: req.ytToken });
  return google.youtube({ version: "v3", auth });
}
export function ytAnalytics(req: Request) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: req.ytToken });
  return google.youtubeAnalytics({ version: "v2", auth });
}
export function apiError(error: any) {
  const status = error?.code || error?.response?.status || 500;
  const reason = error?.errors?.[0]?.reason || error?.response?.data?.error?.errors?.[0]?.reason || "";
  const message = error?.message || "Google API request failed.";
  let activationUrl: string | undefined;
  if (reason === "accessNotConfigured" || reason === "SERVICE_DISABLED" || /has not been used|is disabled/i.test(message)) {
    const api = /youtubeAnalytics/i.test(message) ? "youtubeAnalytics.googleapis.com" : "youtube.googleapis.com";
    activationUrl = `https://console.cloud.google.com/apis/library/${api}`;
  }
  return { status, body: { error: message, reason, ...(activationUrl ? { activationUrl } : {}) } };
}

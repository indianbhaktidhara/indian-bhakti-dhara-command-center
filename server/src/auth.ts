import type { Request, Response, NextFunction } from "express";
import { adminAuth } from "./firebaseAdmin.js";

declare global {
  namespace Express { interface Request { uid?: string; ytToken?: string } }
}
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const raw = req.headers.authorization || "";
    if (!raw.startsWith("Bearer ")) return res.status(401).json({ error: "Sign in again. Firebase session token is missing." });
    const decoded = await adminAuth.verifyIdToken(raw.slice(7));
    req.uid = decoded.uid;
    const yt = req.header("X-YouTube-Access-Token");
    if (!yt) return res.status(401).json({ error: "YouTube session token is missing. Refresh YouTube Session." });
    req.ytToken = yt;
    next();
  } catch {
    return res.status(401).json({ error: "Your sign-in session expired. Sign in again and refresh the YouTube session." });
  }
}

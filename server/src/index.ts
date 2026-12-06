import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { requireAuth } from "./auth.js";
import { youtube, ytAnalytics, apiError } from "./google.js";
import { firestore, FieldValue } from "./firebaseAdmin.js";
import { recordQuota } from "./quota.js";

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: (_req, file, cb) => cb(null, ["image/jpeg", "image/png"].includes(file.mimetype)) });
const ai = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
const model = () => {
  if (!ai) throw new Error("Gemini is not configured. Add GEMINI_API_KEY to the server environment.");
  return ai.getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-2.0-flash" });
};
app.get("/api/health", (_req, res) => res.json({ ok: true, app: "IndianBhakti Dhara Command Center" }));
app.use("/api", requireAuth);

app.get("/api/youtube/channel", async (req, res) => {
  try {
    const yt = youtube(req);
    const channelId = "UCzzSIieprFvZI8Tt2_1joQQ";
    const ch = await yt.channels.list({ part: ["snippet", "contentDetails", "statistics"], id: [channelId] });
    const channel = ch.data.items?.[0];
    if (!channel) return res.status(404).json({ error: "The signed-in Google account cannot access the configured IndianBhakti Dhara channel. Check Brand Account permissions and selected account." });
    const uploads = channel.contentDetails?.relatedPlaylists?.uploads;
    if (!uploads) return res.status(404).json({ error: "Uploads playlist was not returned for this channel." });
    const playlist = await yt.playlistItems.list({ part: ["snippet", "contentDetails"], playlistId: uploads, maxResults: 50 });
    const ids = (playlist.data.items || []).map(x => x.contentDetails?.videoId).filter(Boolean) as string[];
    const detail = ids.length ? await yt.videos.list({ part: ["snippet", "contentDetails", "statistics", "status"], id: ids }) : { data: { items: [] } } as any;
    const videos = (detail.data.items || []).map((v: any) => ({
      id: v.id, title: v.snippet?.title, description: v.snippet?.description,
      publishedAt: v.snippet?.publishedAt, duration: v.contentDetails?.duration,
      thumbnail: v.snippet?.thumbnails?.medium?.url || v.snippet?.thumbnails?.default?.url,
      views: v.statistics?.viewCount, categoryId: v.snippet?.categoryId
    }));
    const quota = await recordQuota(req.uid!, 1 + 1 + Math.ceil(ids.length / 50));
    res.json({ channel: { id: channel.id, title: channel.snippet?.title, thumbnail: channel.snippet?.thumbnails?.default?.url, statistics: channel.statistics }, videos, quota });
  } catch (e) { const x = apiError(e); res.status(x.status).json(x.body); }
});

app.get("/api/youtube/analytics", async (req, res) => {
  try {
    const days = Math.max(1, Math.min(90, Number(req.query.days || 28)));
    const end = new Date(); end.setDate(end.getDate() - 2);
    const start = new Date(end); start.setDate(start.getDate() - days + 1);
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    const report = await ytAnalytics(req).reports.query({
      ids: "channel==MINE", startDate: iso(start), endDate: iso(end),
      metrics: "views,estimatedMinutesWatched,averageViewDuration,subscribersGained,subscribersLost",
      dimensions: "day", sort: "day"
    });
    const rows = report.data.rows || [];
    const daily = rows.map((r: any[]) => ({ day: r[0], views: Number(r[1] || 0), watchMinutes: Number(r[2] || 0), avgDuration: Number(r[3] || 0), subscribersGained: Number(r[4] || 0), subscribersLost: Number(r[5] || 0) }));
    const sum = (i: number) => daily.reduce((a, r: any) => a + Number([r.views, r.watchMinutes, r.avgDuration, r.subscribersGained, r.subscribersLost][i] || 0), 0);
    const quota = await recordQuota(req.uid!, 1);
    res.json({ daily, summary: { views: sum(0), watchHours: (sum(1) / 60).toFixed(1), avgViewDuration: daily.length ? `${Math.round(sum(2) / daily.length)} sec` : null, subscribers: sum(3) - sum(4) }, quota, source: "YouTube Analytics API", endDate: iso(end) });
  } catch (e) { const x = apiError(e); res.status(x.status).json(x.body); }
});

app.post("/api/ai/channel-pulse", async (req, res) => {
  try {
    const prompt = `Analyze only this channel data. Do not invent facts. Identify growth, declines, devotional themes among Shiv, Hanuman, Krishna, Devi, Aarti, Chalisa with video-title evidence, and exactly three actions for this week. Clearly state missing metrics.\n${JSON.stringify(req.body).slice(0, 50000)}`;
    const result = await model().generateContent(prompt);
    res.json({ summary: result.response.text() });
  } catch (e: any) { res.status(503).json({ error: e.message || "Gemini request failed." }); }
});
app.post("/api/ai/seo", async (req, res) => {
  try {
    const prompt = `You are a careful YouTube SEO editor for an Indian devotional channel. Preserve the exact devotional subject and language. Do not fabricate scripture facts. Return JSON with titles (3 objects containing title and language), description (2-4 short paragraphs), tags (array, total <=500 characters), pinnedComment. Video: ${JSON.stringify(req.body.video).slice(0, 12000)}. Format: ${req.body.format}.`;
    const result = await model().generateContent({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } });
    const raw = result.response.text();
    res.json(JSON.parse(raw));
  } catch (e: any) { res.status(503).json({ error: e.message || "SEO generation failed." }); }
});
app.post("/api/ai/ask", async (req, res) => {
  try {
    const prompt = `Answer the user's question only from the supplied channel data. Mention when data is missing; do not invent causal claims. Question: ${String(req.body.question).slice(0, 1000)}\nData: ${JSON.stringify({ channel: req.body.channel, videos: req.body.videos, analytics: req.body.analytics }).slice(0, 45000)}`;
    const result = await model().generateContent(prompt);
    res.json({ answer: result.response.text() });
  } catch (e: any) { res.status(503).json({ error: e.message || "Gemini request failed." }); }
});

app.post("/api/youtube/videos/seo", async (req, res) => {
  try {
    const { videoId, snippet: proposed } = req.body || {};
    if (!videoId || !proposed || typeof proposed.title !== "string") return res.status(400).json({ error: "videoId and proposed title are required." });
    const yt = youtube(req);
    const current = await yt.videos.list({ part: ["snippet", "status"], id: [videoId] });
    const video = current.data.items?.[0];
    if (!video?.snippet) return res.status(404).json({ error: "Video not found or not accessible." });
    const old = video.snippet;
    const preserved = {
      ...old,
      title: proposed.title,
      description: proposed.description ?? old.description ?? "",
      tags: proposed.tags ?? old.tags,
      categoryId: old.categoryId,
      defaultLanguage: old.defaultLanguage,
      defaultAudioLanguage: old.defaultAudioLanguage
    };
    const backupRef = firestore.collection(`users/${req.uid}/seo_backups`).doc();
    await backupRef.create({
      videoId, snapshot: { snippet: old, status: video.status || null },
      createdAt: FieldValue.serverTimestamp(), actorUid: req.uid,
      changeSummary: { beforeTitle: old.title, afterTitle: preserved.title }
    });
    try {
      const updated = await yt.videos.update({ part: ["snippet"], requestBody: { id: videoId, snippet: preserved as any } });
      await backupRef.update({ updateSucceeded: true, updatedAt: FieldValue.serverTimestamp() });
      await recordQuota(req.uid!, 2);
      res.json({ ok: true, backupId: backupRef.id, video: updated.data });
    } catch (e: any) {
      await backupRef.update({ updateSucceeded: false, updateError: e.message, updatedAt: FieldValue.serverTimestamp() });
      const message = e?.errors?.[0]?.reason || e?.response?.data?.error?.errors?.[0]?.reason || "";
      if (/locked|experiment|testAndCompare/i.test(message + " " + e.message)) return res.status(409).json({ error: "YouTube appears to have locked this title through Title Test & Compare. Resolve the experiment in YouTube Studio; no destructive retry was attempted.", backupId: backupRef.id });
      throw e;
    }
  } catch (e) { const x = apiError(e); res.status(x.status).json(x.body); }
});

app.post("/api/youtube/videos/:videoId/restore/:backupId", async (req, res) => {
  try {
    const ref = firestore.doc(`users/${req.uid}/seo_backups/${req.params.backupId}`);
    const snap = await ref.get();
    if (!snap.exists || snap.data()?.videoId !== req.params.videoId) return res.status(404).json({ error: "Backup not found for this video." });
    const yt = youtube(req);
    const latest = await yt.videos.list({ part: ["snippet", "status"], id: [req.params.videoId] });
    const live = latest.data.items?.[0];
    if (!live?.snippet) return res.status(404).json({ error: "Current video state could not be fetched." });
    const safety = firestore.collection(`users/${req.uid}/seo_backups`).doc();
    await safety.create({ videoId: req.params.videoId, snapshot: { snippet: live.snippet, status: live.status || null }, createdAt: FieldValue.serverTimestamp(), actorUid: req.uid, changeSummary: { type: "pre-restore safety snapshot" } });
    const backup = snap.data()!.snapshot;
    const restored = await yt.videos.update({ part: ["snippet"], requestBody: { id: req.params.videoId, snippet: backup.snippet } as any });
    res.json({ ok: true, safetyBackupId: safety.id, video: restored.data });
  } catch (e) { const x = apiError(e); res.status(x.status).json(x.body); }
});

app.get("/api/youtube/comments", async (req, res) => {
  try {
    const yt = youtube(req);
    const ch = await yt.channels.list({ part: ["id"], id: ["UCzzSIieprFvZI8Tt2_1joQQ"] });
    const uploads = await yt.channels.list({ part: ["contentDetails"], id: ["UCzzSIieprFvZI8Tt2_1joQQ"] });
    const playlistId = uploads.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!playlistId) return res.json({ comments: [] });
    const p = await yt.playlistItems.list({ part: ["contentDetails"], playlistId, maxResults: 20 });
    const ids = (p.data.items || []).map(x => x.contentDetails?.videoId).filter(Boolean) as string[];
    const threads: any[] = [];
    for (const id of ids.slice(0, 10)) {
      try {
        const r = await yt.commentThreads.list({ part: ["snippet"], videoId: id, maxResults: 10, order: "time" });
        for (const t of r.data.items || []) {
          const c = t.snippet?.topLevelComment;
          if (c?.id) threads.push({ id: c.id, text: c.snippet?.textDisplay, author: c.snippet?.authorDisplayName, videoId: id, videoTitle: "Recent upload" });
        }
      } catch { /* comments may be disabled on an individual video */ }
      if (threads.length >= 100) break;
    }
    res.json({ comments: threads.slice(0, 100) });
  } catch (e) { const x = apiError(e); res.status(x.status).json(x.body); }
});
app.post("/api/youtube/comments/reply", async (req, res) => {
  try {
    const { parentId, text } = req.body || {};
    if (!parentId || typeof text !== "string" || !text.trim() || text.length > 10000) return res.status(400).json({ error: "A valid parent comment ID and reply text are required." });
    const yt = youtube(req);
    const result = await yt.comments.insert({ part: ["snippet"], requestBody: { snippet: { parentId, textOriginal: text.trim() } } });
    res.json({ ok: true, comment: result.data });
  } catch (e) { const x = apiError(e); res.status(x.status).json(x.body); }
});
app.post("/api/youtube/videos/:videoId/thumbnail", upload.single("thumbnail"), async (req, res) => {
  try {
    const videoId = typeof req.params.videoId === "string" ? req.params.videoId : "";
    if (!videoId) return res.status(400).json({ error: "A valid video ID is required." });
    const file = req.file;
    if (!file) return res.status(400).json({ error: "Upload a JPG or PNG thumbnail under 2 MB." });
    const sig = file.buffer.subarray(0, 8).toString("hex");
    const valid = file.mimetype === "image/jpeg" ? sig.startsWith("ffd8ff") : sig === "89504e470d0a1a0a";
    if (!valid) return res.status(400).json({ error: "File signature does not match a valid JPG/PNG image." });
    const yt = youtube(req);
    const result = await yt.thumbnails.set({ videoId, media: { mimeType: file.mimetype, body: file.buffer } });
    res.json({ ok: true, thumbnail: result.data });
  } catch (e) { const x = apiError(e); res.status(x.status).json(x.body); }
});

const port = Number(process.env.PORT || 8787);
app.listen(port, () => console.log(`IBD Command Center API listening on ${port}`));

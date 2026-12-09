import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User, GoogleAuthProvider } from "firebase/auth";
import { Activity, Aperture, BarChart3, CalendarDays, Image as ImageIcon, MessageCircle, Search, RefreshCw, LogOut, Sparkles, ShieldCheck, Youtube, ArrowUpRight, Clock3, Eye, Users, PlayCircle, UploadCloud, WandSparkles, ChevronRight, Video as VideoIcon } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { auth, firebaseConfigured, googleProvider } from "./firebase";
import { api } from "./api";
import PromptStudio from "./PromptStudio";
import PwaInstall from "./PwaInstall";
import UltraProPromptDirector from "./UltraProPromptDirector";

type Tab = "director" | "studio" | "pulse" | "content" | "seo" | "radar" | "thumbnails" | "comments";
type ReportMetric = "views" | "watchHours" | "avgDuration" | "subscribers";
type Video = { id: string; title: string; description?: string; publishedAt?: string; duration?: string; thumbnail?: string; views?: string; categoryId?: string };
const nav: { id: Tab; label: string; icon: typeof Activity; sub: string }[] = [
  { id: "director", label: "Ultra-Pro Prompt Director", icon: Aperture, sub: "10 images, videos & carousels" },
  { id: "studio", label: "Visual Prompt Studio", icon: WandSparkles, sub: "Prompts & PNG compositor" },
  { id: "pulse", label: "Channel Pulse", icon: Activity, sub: "Performance & intelligence" },
  { id: "content", label: "Content Library", icon: VideoIcon, sub: "Search and manage uploads" },
  { id: "seo", label: "SEO Refresh Studio", icon: Search, sub: "Titles, descriptions & tags" },
  { id: "radar", label: "Bhakti Growth Radar", icon: CalendarDays, sub: "Festivals & publishing windows" },
  { id: "thumbnails", label: "AI Thumbnail Lab", icon: ImageIcon, sub: "Creative testing & publishing" },
  { id: "comments", label: "Direct Comment Studio", icon: MessageCircle, sub: "Community & replies" },
];
const sampleTrend = [{ day: "Mon", views: 0 }, { day: "Tue", views: 0 }, { day: "Wed", views: 0 }, { day: "Thu", views: 0 }, { day: "Fri", views: 0 }, { day: "Sat", views: 0 }, { day: "Sun", views: 0 }];
const reportMetricLabels: Record<ReportMetric, string> = { views: "Views", watchHours: "Watch hours", avgDuration: "Avg. view duration", subscribers: "Net subscribers" };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState("");
  const [tab, setTab] = useState<Tab>("director");
  const [videos, setVideos] = useState<Video[]>([]);
  const [videoQuery, setVideoQuery] = useState("");
  const [reportMetric, setReportMetric] = useState<ReportMetric>("views");
  const [channel, setChannel] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [activationUrl, setActivationUrl] = useState("");
  const [period, setPeriod] = useState("28");
  const [selectedVideo, setSelectedVideo] = useState("");
  const [seoResult, setSeoResult] = useState<any>(null);
  const [prompt, setPrompt] = useState("");
  const [chatAnswer, setChatAnswer] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [reply, setReply] = useState<Record<string, string>>({});
  const [quota, setQuota] = useState({ used: 0, limit: 10000 });

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, u => { setUser(u); if (!u) { setAccessToken(""); setChannel(null); setVideos([]); } });
  }, []);

  const trend = analytics?.daily || sampleTrend;
  const selected = useMemo(() => videos.find(v => v.id === selectedVideo), [videos, selectedVideo]);
  const filteredVideos = useMemo(() => {
    const query = videoQuery.trim().toLocaleLowerCase();
    return query ? videos.filter(v => v.title.toLocaleLowerCase().includes(query)) : videos;
  }, [videos, videoQuery]);
  const reportChartData = useMemo(() => trend.map((row: any) => ({
    ...row,
    value: reportMetric === "watchHours" ? Number(row.watchMinutes || 0) / 60
      : reportMetric === "avgDuration" ? Number(row.avgDuration || 0)
      : reportMetric === "subscribers" ? Number(row.subscribersGained || 0) - Number(row.subscribersLost || 0)
      : Number(row.views || 0),
  })), [trend, reportMetric]);

  async function login() {
    if (!auth) { setError("Firebase is not configured. Complete the Firebase integration and add its generated client configuration."); return; }
    setBusy(true); setError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) throw new Error("Google did not return a YouTube access token. Reconnect and approve the requested scopes.");
      setAccessToken(credential.accessToken);
      await loadChannel(result.user, credential.accessToken);
    } catch (e: any) { setError(e.message || "Sign-in failed."); }
    finally { setBusy(false); }
  }
  async function loadChannel(u = user, token = accessToken) {
    if (!u || !token) return;
    setBusy(true); setError(""); setActivationUrl("");
    try {
      const result = await api<any>("/api/youtube/channel", u, token);
      setChannel(result.channel); setVideos(result.videos || []);
      if (result.videos?.[0]) setSelectedVideo(result.videos[0].id);
      setQuota(result.quota || quota);
      await loadAnalytics(u, token, period);
    } catch (e: any) { setError(e.message); setActivationUrl(e.activationUrl || ""); if (e.status === 401) setAccessToken(""); }
    finally { setBusy(false); }
  }
  async function loadAnalytics(u = user, token = accessToken, days = period) {
    if (!u || !token) return;
    try { const a = await api<any>(`/api/youtube/analytics?days=${days}`, u, token); setAnalytics(a); setQuota(a.quota || quota); }
    catch (e: any) { setError(e.message); setActivationUrl(e.activationUrl || ""); }
  }
  async function refreshSession() { await login(); }
  async function makeSummary() {
    if (!user || !accessToken) return;
    setBusy(true);
    try { const r = await api<any>("/api/ai/channel-pulse", user, accessToken, { method: "POST", body: JSON.stringify({ channel, videos, analytics }) }); setSummary(r.summary); }
    catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function optimize() {
    if (!user || !accessToken || !selected) return;
    setBusy(true);
    try { const r = await api<any>("/api/ai/seo", user, accessToken, { method: "POST", body: JSON.stringify({ video: selected, format: selected.duration && selected.duration.startsWith("PT") ? "video" : "short" }) }); setSeoResult(r); }
    catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function pushSeo() {
    if (!user || !accessToken || !selected || !seoResult) return;
    const title = seoResult.titles?.[0]?.title || seoResult.title;
    const description = seoResult.description || selected.description || "";
    if (!window.confirm(`Push SEO changes to YouTube?\n\nVideo: ${selected.title}\n\nNew title: ${title}\n\nA rollback backup will be saved first.`)) return;
    setBusy(true);
    try {
      await api("/api/youtube/videos/seo", user, accessToken, { method: "POST", body: JSON.stringify({ videoId: selected.id, snippet: { title, description, tags: seoResult.tags || [] } }) });
      setError(""); alert("YouTube update completed. Firestore rollback backup was created before the update.");
      await loadChannel();
    } catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function loadComments() {
    if (!user || !accessToken) return;
    setBusy(true);
    try { const r = await api<any>("/api/youtube/comments", user, accessToken); setComments(r.comments || []); }
    catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function postReply(commentId: string) {
    if (!user || !accessToken) return;
    const text = reply[commentId] || "";
    if (!text.trim() || !window.confirm("Post this reply to YouTube?")) return;
    setBusy(true);
    try { await api("/api/youtube/comments/reply", user, accessToken, { method: "POST", body: JSON.stringify({ parentId: commentId, text }) }); setComments(c => c.filter(x => x.id !== commentId)); }
    catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function askGemini() {
    if (!user || !accessToken || !prompt.trim()) return;
    setBusy(true);
    try { const r = await api<any>("/api/ai/ask", user, accessToken, { method: "POST", body: JSON.stringify({ question: prompt, channel, videos, analytics }) }); setChatAnswer(r.answer); }
    catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  }
  function downloadAnalyticsReport() {
    if (!analytics?.daily?.length) return;
    const rows: (string | number | null | undefined)[][] = [
      ["Date", "Views", "Watch hours", "Average view duration (seconds)", "Subscribers gained", "Subscribers lost", "Net subscribers"],
      ...analytics.daily.map((row: any) => [
        row.day, row.views, (Number(row.watchMinutes || 0) / 60).toFixed(2), row.avgDuration,
        row.subscribersGained, row.subscribersLost, Number(row.subscribersGained || 0) - Number(row.subscribersLost || 0),
      ]),
    ];
    const csv = rows.map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `indian-bhakti-dhara-analytics-${period}d.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const hasConnection = Boolean(user && accessToken && channel);
  const metrics = analytics?.summary || {};

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">ॐ</div><div><div className="brand-name">INDIAN BHAKTI DHARA</div><div className="brand-caption">CREATOR COMMAND CENTER</div></div></div>
      <a className="channel-chip" href={`https://www.youtube.com/channel/${channel?.id || "UCzzSIieprFvZI8Tt2_1joQQ"}`} target="_blank" rel="noreferrer"><div className="channel-avatar">IBD</div><div className="min-w-0"><div className="channel-name">{channel?.title || "IndianBhakti Dhara"}</div><div className="channel-status">{hasConnection ? "Channel connected · View channel" : "Awaiting connection · View channel"}</div></div><span className={`status-dot ${hasConnection ? "live" : ""}`} /></a>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(n => <button key={n.id} className={`nav-item ${tab === n.id ? "active" : ""}`} onClick={() => setTab(n.id)}><n.icon size={18}/><span>{n.label}<small>{n.sub}</small></span>{tab === n.id && <ChevronRight size={15}/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="quota-mini"><div className="flex-between"><span>Daily API estimate</span><b>{quota.used.toLocaleString()} / {quota.limit.toLocaleString()}</b></div><div className="progress"><i style={{ width: `${Math.min(100, quota.used / quota.limit * 100)}%` }}/></div><small>Estimated units · resets daily</small></div><div className="sidebar-foot"><ShieldCheck size={15}/> Private workspace</div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div><div className="eyebrow">INDIAN BHAKTI DHARA <span>/</span> CREATOR STUDIO</div><h1>{nav.find(n => n.id === tab)?.label}</h1></div><div className="top-actions"><div className="ist-clock"><span className="live-dot"/> IST · {new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"}).format(new Date())}</div><PwaInstall />{user ? <><button className="icon-btn" title="Refresh YouTube session" onClick={refreshSession}><RefreshCw size={16}/></button><div className="user-pill"><img src={user.photoURL || ""} onError={e => (e.currentTarget.style.display="none")} /><span>{user.displayName || user.email}</span></div><button className="icon-btn" title="Sign out" onClick={() => auth && signOut(auth)}><LogOut size={16}/></button></> : <button className="btn-primary" onClick={login} disabled={busy}><Youtube size={16}/> Connect YouTube</button>}</div></header>
      {error && <div className="alert"><div><b>Connection / API notice</b><p>{error}</p>{activationUrl && <a href={activationUrl} target="_blank" rel="noreferrer">Enable required Google API <ArrowUpRight size={13}/></a>}{user && !accessToken && <button className="text-action" onClick={refreshSession}>Refresh YouTube Session</button>}</div><button onClick={() => setError("")}>×</button></div>}
      {!firebaseConfigured && tab !== "studio" && tab !== "director" && <div className="setup-banner"><ShieldCheck size={18}/><div><b>Firebase setup required</b><span>Enable AI Studio's Firebase integration or populate the generated Firebase client configuration. No channel data is simulated.</span></div></div>}
      {!hasConnection && tab !== "studio" && tab !== "director" && <div className="welcome-panel"><div className="welcome-art"><div className="sun-disc"/><div className="temple-line">ॐ</div></div><div className="welcome-copy"><div className="eyebrow gold">YOUR CHANNEL. YOUR COMMAND CENTER.</div><h2>Devotion deserves<br/><em>intelligent growth.</em></h2><p>Connect the Google account that manages IndianBhakti Dhara. The dashboard will load real channel data after permissions are verified.</p><button className="btn-primary" onClick={login} disabled={busy}><Youtube size={17}/> {busy ? "Connecting…" : "Connect IndianBhakti Dhara"} <ArrowUpRight size={15}/></button><div className="secure-note"><ShieldCheck size={14}/> Google sign-in · YouTube scopes · Token held in memory</div></div></div>}
      {tab === "director" && <UltraProPromptDirector />}
      {tab === "studio" && <PromptStudio />}
      {hasConnection && <>
        {tab === "content" && <section className="content-grid">
          <div className="section-head"><div><div className="eyebrow">YOUR CHANNEL</div><h2>Content library</h2><p>Search your uploads and jump straight into an SEO refresh.</p></div><span className="count-pill">{videos.length} uploads</span></div>
          <div className="panel content-library-panel">
            <div className="library-toolbar"><div className="library-search"><Search size={16}/><input aria-label="Search videos" value={videoQuery} onChange={e=>setVideoQuery(e.target.value)} placeholder="Search videos by title"/></div><span className="muted">{filteredVideos.length} results</span></div>
            {filteredVideos.length ? <div className="content-table-wrap"><table className="content-table"><thead><tr><th>Video</th><th>Published</th><th>Views</th><th>Duration</th><th></th></tr></thead><tbody>{filteredVideos.map(v=><tr key={v.id}><td><div className="content-video"><img src={v.thumbnail} alt=""/><span><b>{v.title}</b><small>{v.description ? `${v.description.slice(0, 100)}${v.description.length > 100 ? "…" : ""}` : "No description available"}</small></span></div></td><td>{v.publishedAt ? new Date(v.publishedAt).toLocaleDateString("en-IN") : "—"}</td><td>{v.views ? Number(v.views).toLocaleString() : "—"}</td><td>{v.duration || "—"}</td><td><button className="table-action" onClick={()=>{setSelectedVideo(v.id);setSeoResult(null);setTab("seo")}}>Optimize <ArrowUpRight size={14}/></button></td></tr>)}</tbody></table></div> : <div className="empty-state"><VideoIcon size={28}/><b>{videos.length ? "No videos match that search" : "No uploads found"}</b><p>{videos.length ? "Try a different title or clear your search." : "Your channel uploads will appear here after the YouTube connection succeeds."}</p></div>}
          </div>
        </section>}
        {tab === "pulse" && <section className="content-grid">
          <div className="section-head"><div><div className="eyebrow">PERFORMANCE OVERVIEW</div><h2>Channel at a glance</h2><p>Live metrics from YouTube Analytics. No estimated or fabricated figures.</p></div><div className="report-actions"><div className="segmented">{["7","28","90"].map(d=><button className={period===d?"chosen":""} onClick={()=>{setPeriod(d);loadAnalytics(user,accessToken,d)}} key={d}>{d}D</button>)}</div><button className="btn-secondary" onClick={downloadAnalyticsReport} disabled={!analytics?.daily?.length}>Export report</button></div></div>
          <div className="kpi-grid">
            <Kpi icon={Eye} label="Views" value={metrics.views} change={metrics.viewsChange}/>
            <Kpi icon={Clock3} label="Watch time" value={metrics.watchHours ? `${Number(metrics.watchHours).toFixed(1)}h` : undefined} change={metrics.watchHoursChange}/>
            <Kpi icon={PlayCircle} label="Avg. view duration" value={metrics.avgViewDuration}/>
            <Kpi icon={Users} label="Net subscribers" value={metrics.subscribers}/>
            {metrics.estimatedRevenue != null && <Kpi icon={BarChart3} label="Est. revenue" value={`₹${metrics.estimatedRevenue}`}/>}
          </div>
          <div className="panel chart-panel"><div className="panel-title"><div><h3>{reportMetricLabels[reportMetric]} over time</h3><p>{period} day reporting window · YouTube Analytics</p></div><div className="segmented metric-switch">{(Object.keys(reportMetricLabels) as ReportMetric[]).map(metric=><button key={metric} className={reportMetric===metric?"chosen":""} onClick={()=>setReportMetric(metric)}>{reportMetricLabels[metric]}</button>)}</div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={reportChartData}><defs><linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d99b39" stopOpacity={.28}/><stop offset="100%" stopColor="#d99b39" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#e8eaec" vertical={false}/><XAxis dataKey="day" stroke="#858a90" tickLine={false} axisLine={false}/><YAxis stroke="#858a90" tickLine={false} axisLine={false}/><Tooltip formatter={(value: number | string | Array<number | string>) => { const numberValue = Number(Array.isArray(value) ? value[0] : value); return [reportMetric === "watchHours" ? `${numberValue.toFixed(1)} h` : numberValue, reportMetricLabels[reportMetric]]; }} contentStyle={{background:"#fff",border:"1px solid #e1e3e5",borderRadius:10}}/><Area type="monotone" dataKey="value" stroke="#dca64d" strokeWidth={2.5} fill="url(#viewsFill)"/></AreaChart></ResponsiveContainer></div></div>
          <div className="panel insights-panel"><div className="panel-title"><div><div className="eyebrow gold">GEMINI INTELLIGENCE</div><h3>Channel Pulse Brief</h3></div><Sparkles size={19} className="gold-text"/></div><p className="muted">Turn your channel data into a concise editorial and growth brief.</p><button className="btn-secondary" onClick={makeSummary} disabled={busy}><WandSparkles size={15}/> Generate Channel Pulse</button>{summary && <div className="ai-output">{summary}</div>}<div className="chat-row"><input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Ask: Which topic brought the most subscribers?"/><button onClick={askGemini} disabled={busy}><ArrowUpRight size={16}/></button></div>{chatAnswer && <div className="ai-output">{chatAnswer}</div>}</div>
          <div className="panel daily-report-panel"><div className="panel-title"><div><h3>Daily performance report</h3><p>Daily totals for the selected {period}-day window</p></div><span className="count-pill">{analytics?.daily?.length || 0} days</span></div>{analytics?.daily?.length ? <div className="daily-report-wrap"><table className="daily-report-table"><thead><tr><th>Date</th><th>Views</th><th>Watch hours</th><th>Avg. duration</th><th>Net subscribers</th></tr></thead><tbody>{analytics.daily.map((row: any)=><tr key={row.day}><td>{row.day}</td><td>{Number(row.views || 0).toLocaleString()}</td><td>{(Number(row.watchMinutes || 0) / 60).toFixed(1)} h</td><td>{Number(row.avgDuration || 0)} sec</td><td>{Number(row.subscribersGained || 0) - Number(row.subscribersLost || 0)}</td></tr>)}</tbody></table></div> : <div className="empty-state compact-empty"><BarChart3 size={24}/><b>No daily report available</b><p>Daily report rows appear when YouTube Analytics returns data for this period.</p></div>}</div>
          <div className="panel videos-panel"><div className="panel-title"><div><h3>Recent uploads</h3><p>{videos.length} videos loaded from uploads playlist</p></div><button className="subtle-btn" onClick={()=>loadChannel()}><RefreshCw size={14}/> Refresh</button></div><div className="video-list">{videos.slice(0,6).map(v=><div className="video-row" key={v.id}><img src={v.thumbnail} /><div className="video-meta"><b>{v.title}</b><small>{v.publishedAt ? new Date(v.publishedAt).toLocaleDateString("en-IN") : ""} · {v.duration || "Duration unavailable"}</small></div><span className="video-views">{v.views ? Number(v.views).toLocaleString() : "—"} views</span></div>)}</div></div>
        </section>}
        {tab === "seo" && <section className="content-grid"><div className="section-head"><div><div className="eyebrow">DISCOVERABILITY WORKBENCH</div><h2>Refresh your content library</h2><p>Choose a video, generate suggestions, review the diff, then confirm before publishing.</p></div><span className="count-pill">{videos.length} uploads</span></div><div className="seo-layout"><div className="panel library-panel"><h3>Video library</h3><div className="filter-row"><span>All uploads</span><span>Shorts / Long-form classification needs duration</span></div>{videos.map(v=><button key={v.id} className={`library-item ${selectedVideo===v.id?"selected":""}`} onClick={()=>{setSelectedVideo(v.id);setSeoResult(null)}}><img src={v.thumbnail}/><span><b>{v.title}</b><small>{v.publishedAt ? new Date(v.publishedAt).toLocaleDateString("en-IN") : ""} · {v.duration}</small></span></button>)}</div><div className="panel editor-panel"><div className="panel-title"><div><div className="eyebrow gold">AI SEO OPTIMIZER</div><h3>{selected?.title || "Select a video"}</h3></div><Search size={18} className="gold-text"/></div>{selected ? <><div className="current-box"><label>CURRENT TITLE</label><p>{selected.title}</p><label>CURRENT DESCRIPTION</label><p className="desc-preview">{selected.description || "No description returned."}</p></div><button className="btn-primary full" onClick={optimize} disabled={busy}><Sparkles size={16}/> Generate SEO recommendations</button>{seoResult && <div className="proposed-box"><label>PROPOSED TITLE OPTIONS</label>{seoResult.titles?.map((t:any,i:number)=><div className="title-option" key={i}><b>{i+1}. {t.title || t}</b><small>{t.language || "Suggested"}</small></div>)}<label>PROPOSED DESCRIPTION</label><p>{seoResult.description}</p><label>RANKED TAGS</label><p>{(seoResult.tags || []).join(", ")}</p><button className="btn-primary full" onClick={pushSeo} disabled={busy}>Confirm & Push Live <ArrowUpRight size={15}/></button></div>}</> : <p className="muted">Choose a video from the library to begin.</p>}</div></div></section>}
        {tab === "radar" && <section className="content-grid"><div className="section-head"><div><div className="eyebrow">INDIA · ASIA/KOLKATA</div><h2>Bhakti Growth & Festival Radar</h2><p>Festival dates must be source-verified; no generated calendar dates are presented as facts.</p></div><span className="count-pill">30-day horizon</span></div><div className="radar-grid"><div className="panel"><div className="panel-title"><h3>Upcoming observances</h3><CalendarDays className="gold-text"/></div><div className="empty-state"><CalendarDays size={30}/><b>Calendar source not connected</b><p>Connect a verified panchang/search source before displaying Ekadashi, Pradosh, Purnima, Amavasya or festival dates.</p></div></div><div className="panel"><div className="panel-title"><h3>IST Puja-time analysis</h3><Clock3 className="gold-text"/></div><div className="time-band"><span>Morning Puja</span><b>05:00 – 09:30</b></div><div className="time-band"><span>Evening Sandhya Aarti</span><b>17:30 – 21:30</b></div><p className="muted tiny">Requires historical first-48-hour video analytics snapshots. Lifetime views are not substituted.</p></div><div className="panel"><div className="panel-title"><h3>Shorts-to-long funnel</h3><PlayCircle className="gold-text"/></div><div className="empty-state"><BarChart3 size={28}/><b>Awaiting video-level analytics</b><p>Subscriber attribution and conversion suggestions appear when the required metrics are available.</p></div></div></div></section>}
        {tab === "thumbnails" && <section className="content-grid"><div className="section-head"><div><div className="eyebrow">VISUAL CREATIVE WORKBENCH</div><h2>AI Thumbnail Lab</h2><p>Upload, preview and publish an approved thumbnail. Image generation depends on model availability.</p></div></div><div className="thumbnail-grid"><div className="panel"><div className="panel-title"><h3>Upload thumbnail</h3><UploadCloud className="gold-text"/></div><label className="upload-zone"><UploadCloud size={30}/><b>Choose JPG or PNG</b><span>Maximum 2 MB · 16:9 recommended</span><input type="file" accept="image/jpeg,image/png" onChange={e=>{const f=e.target.files?.[0]; if(f && f.size>2*1024*1024) setError("Thumbnail must be smaller than 2 MB."); else if(f) setError("Thumbnail selected. Live upload endpoint is available after selecting a video and confirming.");}}/></label><p className="muted tiny">The live publishing workflow must verify file signature and YouTube processing result.</p></div><div className="panel"><div className="panel-title"><h3>Mobile feed preview</h3><span className="count-pill">16:9</span></div><div className="mobile-preview"><div className="preview-image"><span>THUMBNAIL PREVIEW</span><small>12:34</small></div><b>{selected?.title || "Your devotional video title"}</b><small>IndianBhakti Dhara · Video preview</small></div></div><div className="panel"><div className="panel-title"><h3>Concept brief</h3><WandSparkles className="gold-text"/></div><textarea placeholder="Describe the deity, devotional moment, exact title text and visual mood. Keep supplied mantras and titles unchanged."/><button className="btn-secondary full" onClick={()=>setError("Prompt generation can be connected to the configured Gemini model. Image output is not claimed until the model returns an image.")}>Prepare thumbnail concept</button></div></div></section>}
        {tab === "comments" && <section className="content-grid"><div className="section-head"><div><div className="eyebrow">DEVOTEE COMMUNITY</div><h2>Direct Comment Studio</h2><p>Review recent comments, draft respectful replies and approve each post individually.</p></div><button className="btn-primary" onClick={loadComments} disabled={busy}><RefreshCw size={15}/> Fetch latest comments</button></div><div className="panel comments-panel">{comments.length ? comments.map(c=><div className="comment-card" key={c.id}><div className="comment-head"><b>{c.author || "Viewer"}</b><span>{c.category || "Unclassified"}</span></div><p>{c.text}</p><small>{c.videoTitle}</small><textarea value={reply[c.id] || c.suggestedReply || ""} onChange={e=>setReply(r=>({...r,[c.id]:e.target.value}))} placeholder="Write a respectful reply…"/><button className="btn-secondary" onClick={()=>postReply(c.id)}>Approve & post reply</button></div>) : <div className="empty-state"><MessageCircle size={30}/><b>No comments loaded</b><p>Fetch the latest accessible comments from your recent uploads. Each reply requires your approval.</p></div>}</div></section>}
      </>}
      <footer><span>INDIAN BHAKTI DHARA <i>·</i> COMMAND CENTER</span><span>Private creator workspace <i>·</i> {new Date().getFullYear()}</span></footer>
    </main>
  </div>;
}

function Kpi({icon:Icon,label,value,change}:any) { return <div className="panel kpi-card"><div className="kpi-top"><span>{label}</span><Icon size={17}/></div><strong>{value ?? "—"}</strong><small>{change != null ? `${change>0?"+":""}${change}% vs previous period` : "Waiting for analytics"}</small></div>; }

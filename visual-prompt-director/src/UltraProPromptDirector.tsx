import { useMemo, useState } from "react";
import { Check, Copy, Download, Film, Image, Layers3, Sparkles } from "lucide-react";
import { defaultDirectorOptions, generateUltraProPrompts, renderPromptBlocks, type DirectorChannel, type DirectorOptions, type DirectorPrompt } from "./promptDirector";

const channels: { id: DirectorChannel; title: string; short: string; accent: string }[] = [
  { id: "IBD", title: "Indian Bhakti Dhara", short: "IBD", accent: "Saffron · Gold" },
  { id: "ASP", title: "Anupam Shiv Parivar", short: "ASP", accent: "Kailash · Silver" },
  { id: "TWT", title: "The Wrong Train", short: "TWT", accent: "Signal · Red" },
  { id: "CI", title: "Corporate Insights", short: "CI", accent: "Electric · Cyan" },
  { id: "RKM", title: "Ramdoot Ki Mahima", short: "RKM", accent: "Hanuman · Saffron" },
];

export default function UltraProPromptDirector() {
  const [channel, setChannel] = useState<DirectorChannel>("IBD");
  const [topic, setTopic] = useState("");
  const [prompts, setPrompts] = useState<DirectorPrompt[]>([]);
  const [error, setError] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "all" | number>("idle");
  const [filter, setFilter] = useState<"All" | DirectorPrompt["category"]>("All");
  const [options, setOptions] = useState<DirectorOptions>(defaultDirectorOptions);
  const selectedChannel = channels.find(item => item.id === channel)!;
  const rendered = useMemo(() => renderPromptBlocks(prompts), [prompts]);
  const visiblePrompts = prompts.filter(item => filter === "All" || item.category === filter);

  function generate() {
    try {
      setPrompts(generateUltraProPrompts(channel, topic, options));
      setError("");
      setFilter("All");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not generate the prompt set.");
    }
  }

  async function copyText(text: string, index: "all" | number) {
    setError("");
    try {
      await navigator.clipboard.writeText(text);
      setCopyState(index);
      window.setTimeout(() => setCopyState("idle"), 1600);
    } catch {
      setError("Clipboard access is unavailable in this browser. Use Export .txt to save the prompts.");
    }
  }

  function download() {
    if (!rendered) return;
    const url = URL.createObjectURL(new Blob([rendered], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedChannel.short}_${topic.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}_10-prompts.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section className="ultra-director">
    <div className="ultra-hero">
      <div className="ultra-hero-content">
        <div className="ultra-kicker"><span/> ULTRA-PRO VISUAL & MOTION PROMPT DIRECTOR <b>V1–V5</b></div>
        <h2>One topic.<br/><em>Ten cinematic directions.</em></h2>
        <p>Build a coordinated set of image, motion and carousel prompts tuned to your channel identity.</p>
        <div className="ultra-hero-stats"><span><Image size={13}/> 3 IMAGES</span><span><Film size={13}/> 4 VIDEOS</span><span><Layers3 size={13}/> 3 CAROUSELS</span></div>
      </div>
      <div className={`ultra-orbit ultra-orbit-${channel.toLowerCase()}`}><div className="ultra-orbit-ring"/><div className="ultra-orbit-core">{selectedChannel.short}</div><span className="ultra-orbit-label">BEYOND OTT</span></div>
    </div>

    <div className="ultra-controls panel">
      <div className="ultra-control-heading"><div><small>01 / CREATIVE INPUT</small><h3>Choose your channel & topic</h3></div><span className="ultra-ready"><i/> PROMPT ENGINE READY</span></div>
      <div className="ultra-channel-grid">{channels.map(item=><button key={item.id} className={`ultra-channel-card ${channel === item.id ? "selected" : ""} ultra-card-${item.id.toLowerCase()}`} onClick={()=>setChannel(item.id)} aria-pressed={channel === item.id}><span className="ultra-channel-monogram">{item.short}</span><span className="ultra-channel-copy"><b>{item.title}</b><small>{item.accent}</small></span>{channel === item.id && <Check size={15}/>}</button>)}</div>
      <label className="ultra-topic-label">TOPIC, STORY OR CAMPAIGN<input value={topic} onChange={event=>setTopic(event.target.value)} onKeyDown={event=>{if(event.key==="Enter")generate();}} placeholder={channel === "IBD" || channel === "ASP" || channel === "RKM" ? "e.g. Mahadev at Kailash, Hanuman’s devotion, Ganga aarti" : "e.g. a story of missed connections, strategic leadership"}/></label>
      <div className="omega-controls">
        <div className="omega-heading"><div><small>V5 / OMEGA PREMIUM</small><b>Display, syntax & artifact control</b></div><span>ALL SETTINGS APPLY TO EVERY PROMPT</span></div>
        <div className="omega-options">
          <label><input type="checkbox" checked={options.syntaxWeighting} onChange={event=>setOptions(current=>({...current,syntaxWeighting:event.target.checked}))}/><span><b>Syntax weighting</b><small>Weighted optics & render priorities</small></span></label>
          <label><input type="checkbox" checked={options.mobileOled} onChange={event=>setOptions(current=>({...current,mobileOled:event.target.checked}))}/><span><b>Mobile OLED</b><small>Center focus, high micro-contrast</small></span></label>
          <label><input type="checkbox" checked={options.artifactElimination} onChange={event=>setOptions(current=>({...current,artifactElimination:event.target.checked}))}/><span><b>Artifact elimination</b><small>Append explicit --no constraints</small></span></label>
          <label><input type="checkbox" checked={options.rhythmPacing} onChange={event=>setOptions(current=>({...current,rhythmPacing:event.target.checked}))}/><span><b>Rhythmic pacing</b><small>Implied bass-drop / fluid momentum</small></span></label>
          <label className="omega-grade">Color grade<select value={options.colorGrade} onChange={event=>setOptions(current=>({...current,colorGrade:event.target.value as DirectorOptions["colorGrade"]}))}><option value="auto">Channel adaptive</option><option value="teal-amber">Teal / amber</option><option value="monochrome-accent">Monochrome + channel accent</option></select></label>
        </div>
      </div>
      {error && <p className="ultra-error" role="alert">{error}</p>}
      <div className="ultra-generate-row"><p>Standalone visual app · exactly 10 prompts · no YouTube Studio connection or AI API required</p><button className="ultra-generate-button" onClick={generate} disabled={!topic.trim()}><Sparkles size={16}/> Generate 10 prompts</button></div>
    </div>

    {prompts.length > 0 ? <div className="ultra-results">
      <div className="ultra-results-heading"><div><small>02 / DIRECTOR’S PROMPT DECK</small><h3>Ten prompts for {selectedChannel.title}</h3><p>Each card is a standalone prompt. Export produces exactly ten fenced text blocks.</p></div><div className="ultra-result-actions"><button onClick={()=>copyText(rendered,"all")}><Copy size={14}/>{copyState==="all"?"Copied":"Copy all 10"}</button><button className="ultra-download" onClick={download}><Download size={14}/> Export .txt</button></div></div>
      <div className="ultra-filter-row">{(["All","Image","Video","Carousel"] as const).map(item=><button key={item} className={filter===item?"active":""} onClick={()=>setFilter(item)}>{item}<small>{item==="All"?10:item==="Image"?3:item==="Video"?4:3}</small></button>)}</div>
      {visiblePrompts.map(item=>{const index=prompts.indexOf(item); return <article className={`ultra-prompt-card ultra-prompt-${item.category.toLowerCase()}`} key={item.title}>
        <div className="ultra-prompt-meta"><span className="ultra-prompt-number">{String(index+1).padStart(2,"0")}</span><span className="ultra-prompt-type">{item.category}</span><h4>{item.title.replace(/^(Image|Video|Carousel) \d+ — /,"")}</h4><span className="ultra-prompt-ratio">{item.ratio}</span><button aria-label={`Copy ${item.title}`} onClick={()=>copyText(item.prompt,index)}><Copy size={14}/>{copyState===index?"Copied":"Copy"}</button></div>
        <pre className="ultra-prompt-text"><code>{item.prompt}</code></pre>
      </article>;})}
    </div> : <div className="ultra-empty panel"><div className="ultra-empty-mark">10</div><b>Your prompt deck starts here</b><p>Select a channel brand, enter a topic, and generate the complete image, video and carousel set.</p><div className="ultra-empty-steps"><span>01 <b>Choose</b></span><i/><span>02 <b>Describe</b></span><i/><span>03 <b>Generate & export</b></span></div></div>}
  </section>;
}

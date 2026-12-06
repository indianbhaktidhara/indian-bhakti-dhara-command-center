import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Download, ImagePlus, WandSparkles } from "lucide-react";

type Engine = "NL1" | "NL2" | "NL3" | "NL4" | "NL5";
type Format = "Standard / Katha" | "Aarti" | "Mantra & Dhun" | "Bhajan / Music Video";
type Ratio = "16:9" | "9:16" | "4:5" | "2.39:1";

type Subject = { name: string; engine: Engine; iconography: string };
const subjects: Subject[] = [
  { name: "Surya Dev", engine: "NL4", iconography: "seven-horse golden chariot, crimson lotuses, Konark wheel arch" },
  { name: "Maa Ganga", engine: "NL4", iconography: "Makara Vahan, Har Ki Pauri deepdaan and physically accurate river caustics" },
  { name: "Chhathi Maiya", engine: "NL4", iconography: "Sandhya/Usha Arghya, bamboo soop, thekua and sugarcane" },
  { name: "Lord Maha Vishnu", engine: "NL4", iconography: "Shankha, Chakra, Gada and Padma; Ksheer Sagar and Sheshnag" },
  { name: "Lakshmi-Narayan", engine: "NL4", iconography: "Yugal Jodi with distinct faces and crowns; lotus, Shankha, Chakra and traditional attributes" },
  { name: "Maa Durga", engine: "NL4", iconography: "Simha lion Vahan and Himalayan Shakti Peetha atmosphere" },
  { name: "Lord Shiva / Mahadev", engine: "NL2", iconography: "Jatamukut, crescent moon, Ganga, Trishul, Damaru and Nandi in authentic Kashi/Kailash stone" },
  { name: "Lord Hanuman", engine: "NL2", iconography: "golden Gada, saffron sindoor and Sankat Mochan oil-lamp walls" },
  { name: "Lord Ganesha", engine: "NL5", iconography: "four arms with Ankusha, Pasha, Modak and Abhaya; Mushaka and Siddhivinayak marble" },
  { name: "Maa Kali", engine: "NL2", iconography: "Dakshineswar midnight marble, red Java hibiscus, Khadga and Abhaya" },
  { name: "Lord Jagannath", engine: "NL5", iconography: "authentic dark Neem-wood patina, wide circular lotus eyes, Suna Besha and Puri Kalinga sanctum" },
  { name: "Rukmini-Vitthal", engine: "NL5", iconography: "Yugal Jodi with distinct faces, Pandharpur dark Swayambhu stone on brick, Bukka-Gopichandan tilak and Paithani sari" },
  { name: "Shri Ram", engine: "NL1", iconography: "Kodanda bow and Ayodhya Saryu Deepotsav" },
  { name: "Shri Sita-Ram", engine: "NL1", iconography: "Yugal Jodi with distinct faces and crowns, traditional attire and Ayodhya Saryu Deepotsav" },
  { name: "Lord Krishna", engine: "NL1", iconography: "Mor-Pankh, golden Bansuri, Vrindavan Kadamba trees and Yamuna" },
  { name: "Maa Radha Rani", engine: "NL1", iconography: "Barsana pink sandstone, refined traditional adornment and devotional gaze" },
  { name: "Shri Radha-Krishna", engine: "NL1", iconography: "Yugal Jodi with distinct faces and crowns in Nidhivan Raas-Mandapa" },
  { name: "Maa Sita", engine: "NL1", iconography: "Janakpur Mithila sandstone, lotus pool and culturally grounded adornment" },
  { name: "Maa Parvati / Gauri", engine: "NL1", iconography: "Gauri Kund pine mist and graceful traditional adornment" },
  { name: "Shiv-Parvati", engine: "NL1", iconography: "Yugal Jodi with distinct faces, crowns and sacred attributes in a Kailash setting" },
  { name: "Maa Lakshmi", engine: "NL1", iconography: "Deepavali lotus pond, white elephants and lotus iconography" },
  { name: "Maa Saraswati", engine: "NL1", iconography: "Kacchapi Veena, white Hansa and Vedic sunrise ashram" },
  { name: "Maa Gayatri", engine: "NL1", iconography: "Vedamata and a sunrise Havan kund" },
  { name: "Baba Khatu Shyam Ji", engine: "NL5", iconography: "Sheesh Swaroop, Mor-Pankh diamond Mukut, rose and mogra garlands, Makrana marble" },
  { name: "Sant Kabir Das", engine: "NL5", iconography: "Kashi handloom, unbleached khadi and Ektara" },
  { name: "Sant Ravidas", engine: "NL5", iconography: "Govardhanpur Ganga ashram and Kartal" },
  { name: "Guru Nanak Dev Ji", engine: "NL5", iconography: "Amrit Vela Sarovar, saffron-ivory Dastar, Abhaya and Simran mala" },
  { name: "Sant Tukaram", engine: "NL5", iconography: "Dehu basalt mandapa, Taal-chipli cymbals and Bukka tilak" },
  { name: "Mahakavi Vidyapati", engine: "NL5", iconography: "Bisfi Mithila courtyard, ivory-gold Paag, reed kalam, palm-leaf Padavali and Deepstambh lamps" },
  { name: "Somnath", engine: "NL2", iconography: "authentic Chalukya golden-buff sandstone shrine, Arabian Sea twilight and Chandrakor crescent" },
  { name: "Mallikarjuna Srisailam", engine: "NL2", iconography: "authentic Vijayanagara granite shrine and Mallika white jasmine strands" },
  { name: "Mahakaleshwar Ujjain", engine: "NL2", iconography: "authentic Dakshinamukhi Jyotirlinga, Bhasma-Aarti ash smoke and silver Nag-Mukut" },
  { name: "Omkareshwar", engine: "NL4", iconography: "Mandhata island and natural rough Narmadeshwar stone at the Narmada" },
  { name: "Kedarnath", engine: "NL2", iconography: "authentic triangular bull-hump asymmetric rough grey granite rock crest, snowy Garhwal Katyuri stone sanctum; never a round cylinder" },
  { name: "Bhimashankar", engine: "NL2", iconography: "recessed basalt Yoni-peetham, Ardhanarishwara fold and Sahyadri monsoon forest" },
  { name: "Kashi Vishwanath", engine: "NL2", iconography: "authentic square silver Argha pit in the sanctum floor and Saptarishi Aarti fire" },
  { name: "Trimbakeshwar Nashik", engine: "NL2", iconography: "authentic recessed hollow circular pit containing three small thumb-sized Brahma-Vishnu-Mahesh Lingams, never a tall spire, Godavari spring" },
  { name: "Baidyanath Deoghar", engine: "NL2", iconography: "Kamna Linga, Kanwar Ganga-jal and Panchashul spire silhouette" },
  { name: "Nageshwar Dwarka", engine: "NL2", iconography: "Dwarkashila concentric chakra-striated stone beneath a five-hooded silver Sheshnag" },
  { name: "Ramanathaswamy Rameswaram", engine: "NL2", iconography: "authentic 1000-pillar Chola-Pandya stone corridor and golden Ramalinga Kavacham" },
  { name: "Grishneshwar Ellora", engine: "NL2", iconography: "east-facing red-basalt Maratha-Nagara sanctum and antique brass Samai" },
];

const playlists = [
  "Bhakti Katha in Hindi (भक्ति कथाएँ) · #BhaktiKatha",
  "Mahabharata Katha (महाभारत: युद्ध क्यों हुआ?) · #MahabharataKatha",
  "Krishna Katha (कृष्ण कथा) · #KrishnaKatha",
  "Festival & Vrat Katha (त्योहारों और व्रत की कथाएँ) · #VratKatha",
  "Ramayana Yatra (रामायण यात्रा) · #RamayanaYatra",
  "Bhakti & Life Katha (भक्ति और जीवन) · #BhaktiAurJeevan",
  "Scripture Katha (ग्रंथों की जिज्ञासा) · #GranthKatha",
  "12 Jyotirlinga Katha (द्वादश ज्योतिर्लिंग) · #DwadashJyotirlinga",
  "Mantra & Aarti (मंत्र और आरती) · #MantraAurAarti",
  "Mithila Geet, Vivah & Bhajan Sangrah (मिथिला गीत, विवाह एवं भजन संग्रह) · #MithilaGeetSangrah #MithilaBhajan",
];
const coverTitles = [
  ["सियाराम जय राम जय जय राम", "SIYARAM JAI RAM JAI JAI RAM"],
  ["श्री सीताराम पावन भजन", "SHRI SITARAM BHAJAN"],
  ["हर हर महादेव", "HAR HAR MAHADEV"],
  ["ॐ नमः शिवाय", "OM NAMAH SHIVAY DHUN"],
  ["मिथिला विवाह एवं गारी गीत", "MITHILA VIVAH & GAARI"],
  ["मिथिला गीत संग्रह", "MITHILA GEET SANGRAH"],
  ["संपूर्ण आरती संग्रह", "SAMPURNA AARTI SANGRAH"],
  ["श्री हनुमान चालीसा व आरती", "SHRI HANUMAN CHALISA"],
  ["श्री कृष्ण गोविंद हरे मुरारी", "KRISHNA GOVIND HARE MURARI"],
  ["राधे राधे जपो चले आएंगे बिहारी", "RADHE RADHE VRINDAVAN"],
  ["द्वादश ज्योतिर्लिंग दर्शन", "DWADASH JYOTIRLINGA"],
  ["छठी मैया पावन लोक गीत", "CHHATHI MAIYA LOK GEET"],
  ["श्री रुद्राष्टकम्", "SHRI RUDRASHTAKAM"],
  ["श्री शिव पंचाक्षर स्तोत्रम्", "SHIV PANCHAKSHARA STOTRAM"],
  ["श्री लिंगाष्टकम्", "SHRI LINGASHTAKAM"],
  ["शिव तांडव स्तोत्रम्", "SHIV TANDAVA STOTRAM"],
  ["श्री बिल्वाष्टकम्", "SHRI BILVASHTAKAM"],
  ["महामृत्युंजय मंत्र १०८", "MAHA MRITYUNJAYA MANTRA"],
  ["मिथिला भजन संग्रह", "MITHILA BHAJAN SANGRAH"],
];
const engines: Record<Engine, { name: string; optics: string; setup: string; lut: string; grade: string }> = {
  NL1: { name: "L30 + Master V2 — Cinematic Storytelling", optics: "ARRI Alexa 65 + Sony VENICE 2, Cooke Anamorphic 35mm/50mm, f/1.4, ISO 100, 1/125 shutter, subtle Kodak Vision3 500T grain (0.15), volumetric god-rays, golden-hour glow, 8K HDR.", setup: "L30 Infinity · 80 steps · DPM++ 2M Karras · CFG 7.5 · denoise 0.55 · Clip Skip 2 · SDXL VAE · 4x-UltraSharp.", lut: "Kodak 2383 Print Film Emulation, warm organic golden-hour roll-off.", grade: "IBD Sovereign Gold · ACEScg 16-bit LogC4; restrained Dolby Vision 1000-nit gold highlight roll-off." },
  NL2: { name: "Theatrical Key Art 10/10 — IMAX Poster Depth", optics: "IMAX 70mm framing, 85mm portrait + 35mm wide, f/1.2, dramatic foreground-to-background depth, wet stone diya reflections, carved pillars, incense smoke, floating gold particles, 8K HDR.", setup: "Theatrical Key Art · 100 steps · Euler a · CFG 8.0 · denoise 0.60 · VFX max · 4x-UltraSharp.", lut: "IMAX Dual-Laser Theatrical Print; obsidian shadows, radiant amber flames.", grade: "Disney+ IMAX Enhanced · expansive scale, saffron god-rays, jewel-tone silk." },
  NL3: { name: "Beyond Beyond OTT — IBD Sovereign Cover Lock", optics: "Clean eye-level hero framing, 50mm prime, f/1.8, soft volumetric cinematic light, editorial safe zones and mobile-feed legibility.", setup: "Beyond Beyond OTT · 60 steps · UniPC · CFG 7.0 · SDXL VAE · 4x-UltraSharp.", lut: "Kodak 2383 Print Film Emulation, balanced cover contrast and legible gold foil.", grade: "IBD Sovereign Gold · ACEScg 16-bit LogC4 with natural highlight roll-off." },
  NL4: { name: "Cosmic Mythic Spectacle — Celestial IMAX 3D Depth", optics: "Panavision System 65mm + Hasselblad medium-format cinema, 28mm/40mm anamorphic, f/1.4, monumental celestial depth, twilight cloudscapes, physically rendered water caustics and multi-plane saffron god-rays, 8K HDR.", setup: "Cosmic Mythic 65mm · 110 steps · DPM++ 2M SDE Karras · CFG 8.0 · denoise 0.58 · Clip Skip 2 · SDXL VAE · 4x-UltraSharp.", lut: "Teal-and-saffron cinematic contrast, warm gold over cosmic twilight.", grade: "NatGeo / BBC Sacred Earth · natural atmospheric scattering and realistic water." },
  NL5: { name: "Hyper-Tactile Temple Relic — Anti-CGI Macro Realism", optics: "ARRI Alexa 65 + Leica Summilux-C 50mm and 85mm macro, f/1.4; tactile sandstone pores, woven silk zari, antique gold patina, natural skin/chandan texture, diya subsurface scattering, 8K RAW.", setup: "Tactile Relic RAW · 90 steps · DPM++ 3M SDE Exponential · CFG 6.5 · denoise 0.50 · Clip Skip 1 · SDXL VAE · 4x-UltraSharp.", lut: "Neutral natural-history LUT; no artificial saturation boost.", grade: "HBO Prestige Chiaroscuro · sculpted Rembrandt shadows, warm tungsten-amber key." },
};
const palette = "Deep Obsidian Black #000000, Royal Gold #D4AF37, Warm Saffron #FF9933, Temple Amber #FFBF00, Ivory White #FAF7F0.";
const angles = ["eye-level hero, gaze anchored to viewer", "low 35mm sanctum arrival, gaze toward the sacred flame", "three-quarter 50mm darshan, gaze toward the offering", "85mm intimate portrait, serene gaze just off-camera", "wide architectural reveal, gaze anchored toward the sanctum", "macro devotional detail, face and tilak razor-sharp"];

function chooseEngine(subject: Subject, frame: number, total: number) {
  if (frame === 1) return ["Maa Durga", "Lord Shiva / Mahadev", "Lord Hanuman", "Maa Kali", "Somnath", "Mahakaleshwar Ujjain", "Kashi Vishwanath", "Ramanathaswamy Rameswaram"].includes(subject.name) ? "NL2" : "NL3";
  if (frame > total - 3) return "NL5";
  if (frame <= 5) return subject.engine;
  return frame % 2 === 0 ? "NL2" : "NL4";
}

function formatDirection(format: Format) {
  if (format === "Aarti") return "Blazing multi-tier brass Panchaarti in foreground, clean white camphor flame around 1900K, gently swinging bells, loban smoke, marigold drift and wet-floor flame reflections.";
  if (format === "Mantra & Dhun") return "Serene Dhyana mood, luminous geometric gold-amber Prabhavali mandala, foreground Rudraksha/Sphatik Japamala and diya bokeh, tranquil obsidian contrast.";
  if (format === "Bhajan / Music Video") return "IMAX devotional key-art drama, sweeping saffron volumetric rays, gold embers, Banarasi silk zari shimmer and clear mobile-feed silhouette separation.";
  return "Narrative devotional atmosphere with culturally grounded set dressing, respectful darshan and natural cinematic light.";
}

type Config = {
  subject: Subject; customSubject: string; topic: string; hindiTitle: string; englishTitle: string;
  format: Format; ratio: Ratio; platform: string; mode: "AI-rendered text" | "Clean cover BG for PNG compositor";
  playlist: string; purpose: string; count: number; productionCredit: boolean; shortsHook: boolean; motion: boolean;
};

function generatePack(c: Config) {
  const subjectName = c.customSubject.trim() || c.subject.name;
  const displaySubject = c.customSubject.trim() ? { ...c.subject, name: subjectName } : c.subject;
  const frames = c.purpose === "Cover thumbnail" ? 1 : c.purpose === "108x Mantra & Dhun" ? 1 : c.count;
  const size = c.ratio === "16:9" ? "1920×1080" : c.ratio === "9:16" ? "1080×1920" : c.ratio === "4:5" ? "1080×1350" : "2560×1072";
  const platformHeader = c.platform === "Midjourney v6.1" ? `MIDJOURNEY v6.1 · --ar ${c.ratio.replace(":", ":")} · --style raw · --stylize 750 · --weird 0`
    : c.platform === "Ideogram 3.0" ? `IDEOGRAM 3.0 · Ratio ${c.ratio} · 3D/Design · Magic Prompt OFF`
    : c.platform === "Google Flow / Veo" ? `GOOGLE FLOW / VEO · temporal coherence and motion physics enabled · ${c.ratio}`
    : c.platform === "Local SD / ComfyUI" ? `LOCAL SD / COMFYUI · ${c.ratio} · use the engine-specific sampler and technical block below`
    : `UNIVERSAL BACKUP PROMPT · ${c.ratio}`;
  const playlistName = c.playlist.split(" · ")[0];
  const hashtag = c.playlist.match(/#[A-Za-z0-9]+/g)?.join(" ") || "#IndianBhaktiDhara";
  const subjectSlug = subjectName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "devotional_subject";
  const formatSlug = c.format.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const isMithila = /mithila|janakpur|vivah|gaari/i.test(`${subjectName} ${c.topic}`);
  const engineName = (id: Engine) => `${id} — ${engines[id].name}`;
  const titleHindi = c.hindiTitle.trim() || c.topic;
  const titleEnglish = c.englishTitle.trim() || c.topic;
  const output: string[] = [platformHeader, "", `PROJECT: ${c.topic}`, `SUBJECT / SHRINE: ${subjectName}`, `FORMAT: ${c.format} · ${c.purpose} · ${c.ratio}`, `SERIES: ${playlistName}`, `COVER TYPOGRAPHY MODE: ${c.mode}`, ""];

  for (let frame = 1; frame <= frames; frame++) {
    const engine = chooseEngine(displaySubject, frame, frames) as Engine;
    const isCover = frame === 1;
    const finalFrames = frame > frames - 3;
    const act = isCover ? "ACT I — Hero Cover" : frame <= 5 ? "ACT II — Sanctum Arrival" : finalFrames ? "ACT IV — Intimate Darshan Blessing" : "ACT III — Sacred Aarti Peak";
    const angle = angles[(frame - 1) % angles.length];
    const branding = isCover
      ? `Top-left discreet identical 3D metallic-gold upright Trishul integrated with clean letters IBD, exactly 5% frame width and generous margin. Bottom-center understated luxury-serif credit “Indian Bhakti Dhara${c.productionCredit ? " Production" : ""}”, tiny equivalent of 18pt and under 22% frame width. Never crop or relocate.`
      : `Top-left discreet IBD gold Trishul signature at 5% frame width; bottom-center “Indian Bhakti Dhara${c.productionCredit ? " Production" : ""}” understated serif credit under 22% width. No other typography.`;
    const textRule = isCover
      ? c.mode === "AI-rendered text"
        ? `Render only this exact Hindi title in gold-foil Devanagari calligraphy: “${titleHindi}”. Add exact English luxury-serif subtitle: “${titleEnglish}”. Preserve spelling. 16:9: deity left/center-left, titles upper-right and bottom-right 18% clear for timestamp. 9:16: face/crown inside top 60%, title upper-center, bottom and right rail clear.`
        : `Clean-cover compositor mode: keep the title safe-zone softly shadowed and entirely free of all embedded AI text. Reserve space for compositing the exact Hindi title “${titleHindi}” and English subtitle “${titleEnglish}” later.`
      : "STRICT ZERO-TEXT LOCK: no song title, headline, subtitle, caption, letters or watermarks in this internal frame.";
    const motionBlock = !isCover && c.motion
      ? `24fps ${frame % 2 ? "anamorphic 3% dolly push-in" : "15-degree parallax darshan arc"}; optional 120fps aarti-petal slow motion. Preserve identical face, crown, hands and sacred attributes across frames; no morphing. Real fluid dynamics for smoke/water and gravity for petals.`
      : "Static key art; keep anatomy, face, crown and sacred attributes geometrically consistent.";
    const scene = `${displaySubject.iconography}. Topic: ${c.topic}. ${formatDirection(c.format)} ${isMithila ? "Authentic Janakpur Mithila heritage: Madhubani Kohbar-Aripan motifs, bamboo Maur for wedding scenes, mango-leaf torans, painted earthen Kalsa-diyas, terracotta/sandstone arches, brass Deepstambh and Vidyapati ivory-gold Paag where appropriate." : ""}`;
    output.push(
      `${"=".repeat(76)}`,
      `FRAME #${String(frame).padStart(2, "0")} · ${act}`,
      `[1. VISUAL ENGINE & RATIO LOCK] ${engineName(engine)} | ${c.ratio} | ${isCover ? "cover-safe layout" : "internal frame; no text"}`,
      `[1B. BEYOND OTT MASTERING & LUT] ${engines[engine].grade} ${engines[engine].lut}`,
      `[2. CAMERA ANGLE & SAFE-ZONE GAZE LOCK] ${angle}; protect all important subjects within the selected ratio safe-zone.`,
      `[3. CAMERA & OPTICS] ${engines[engine].optics}`,
      `[3B. ENVIRONMENTAL & V3.0 MATERIAL PHYSICS] Tyndall scattering through real dhoop particulates; multi-bounce water caustics only where present; natural sandstone mineral pores. Gold anisotropic highlights and Fresnel 1.5, visible Banarasi zari weave with 0.5mm SSS, stone/skin micro-displacement without skin blur, diya blackbody radiation 1800K–2200K.`,
      `[4. SUBJECT, YUGAL JODI, SERIES & SCENE LOCKS] ${scene} Keep each member of a Yugal Jodi as a distinct individual; never merge faces/crowns. Series: ${playlistName}.`,
      `[4B. VEO / FLOW MOTION & TEMPORAL COHERENCE] ${motionBlock}`,
      `[4C. SHORTS 3-SECOND HOOK] ${c.shortsHook && c.ratio === "9:16" ? "Opening focus pull to eyes/tilak with subtle gold ember drift, not obscuring safe zones." : "Not requested."}`,
      `[4D. LIVING BREEZE & AARTI SHIMMER] ${isCover ? "Still image; no motion." : "Subtle silk and garland movement from diya warmth, sparse embers behind Prabhavali, heat shimmer localized above flames, eyes/tilak razor-sharp."}`,
      `[4E. FORMAT DIRECTION] ${formatDirection(c.format)}`,
      `[5. SILHOUETTE & MOBILE CTR SEPARATION] Temple Amber #FFBF00 and Warm Saffron #FF9933 rim separation against Deep Obsidian #000000; preserve readable subject silhouette at small size.`,
      `[6. ROLE & TYPOGRAPHY RULE] ${textRule}`,
      `[7. COMPACT SIGNATURE IBD BRANDING LOCK] ${branding}`,
      `[8. UNIFIED FRANCHISE PALETTE LOCK] ${palette}`,
      c.platform === "Local SD / ComfyUI" ? `[9. SD / COMFYUI TECHNICAL BLOCK] ${engines[engine].setup}` : "",
      `[10. V3.0 SYNESTHESIA & MICRO-MOVEMENT] Optional only when requested: subtle 432Hz halo shimmer; 120 BPM tabla micro-spark rhythm; low shankh/drone heat shimmer remains localized above flames.`,
      `[11. NEGATIVE PROMPT / EXCLUSIONS] no blur, cartoon, anime, extra fingers, anatomical distortion, wrong iconography, flat lighting, collage, changing logo shape/size, mixed brands, cropped branding, extra text, plastic skin, crushed shadows, clipped highlights or low quality.`,
      `[ASSET FILE] IBD_Visual_Universe/${c.ratio.replace(":", "x")}/${formatSlug}/${subjectSlug}/${isCover ? `01_Cover_Thumbnail_${engine}.png` : `${String(frame).padStart(2, "0")}_${angle.split(",")[0].toLowerCase().replace(/[^a-z0-9]+/g, "_")}_${engine}.png`}`,
      "",
    );
  }

  const title = c.ratio === "9:16"
    ? `${titleHindi} | ${c.topic} | ${titleEnglish} | #Shorts #IndianBhaktiDhara`
    : `${titleHindi} | ${c.topic} | ${titleEnglish} | ${playlistName} | Indian Bhakti Dhara`;
  output.push("--- YOUTUBE UPLOAD PACK ---", `YOUTUBE TITLE: ${title}`, "", "FULL YOUTUBE DESCRIPTION (READY TO PASTE):",
    `🙏 ${titleHindi} | ${titleEnglish}`,
    `${formatDirection(c.format)} In this devotional presentation, join Indian Bhakti Dhara for ${c.topic}, with a focus on ${subjectName}.`,
    `Series Playlist: ${playlistName}`,
    c.ratio === "9:16" ? "" : "📌 Chapters:\n00:00 — Sacred Invocation & Darshan\n00:45 — Devotional presentation\n03:00 — Central offering and reflection\n05:30 — Closing Blessing & Peace",
    `Subscribe: https://www.youtube.com/@indianbhaktidhara`,
    `Comment prompt: Share your prayers, reflections, and the next topic you would like to see.`,
    "© Indian Bhakti Dhara Production · All Rights Reserved",
    `Hashtags: ${hashtag} #IndianBhaktiDhara #Bhakti`,
  );
  if (c.mode === "Clean cover BG for PNG compositor") {
    output.push("", "--- THUMBNAIL COMPOSITOR STAMP SPEC ---", `Export canvas: ${size} PNG`, `Hindi Gold Foil Text: ${titleHindi}`, `English Serif Subtitle: ${titleEnglish}`, "Top-left 5% IBD Trishul; bottom-center brand credit; safe-zone layout for " + c.ratio);
  }
  output.push("", "--- ASSET FILING PATH ---", `IBD_Visual_Universe/${c.ratio.replace(":", "x")}/${formatSlug}/${subjectSlug}/01_Cover_Thumbnail_${chooseEngine(displaySubject, 1, frames)}.png`);
  return output.filter(Boolean).join("\n");
}

const formatOptions: Format[] = ["Standard / Katha", "Aarti", "Mantra & Dhun", "Bhajan / Music Video"];
const ratioOptions: Ratio[] = ["16:9", "9:16", "4:5", "2.39:1"];
const sizes: Record<Ratio, [number, number]> = { "16:9": [1920, 1080], "9:16": [1080, 1920], "4:5": [1080, 1350], "2.39:1": [2560, 1072] };

export default function PromptStudio() {
  const [subjectName, setSubjectName] = useState(subjects[6].name);
  const [customSubject, setCustomSubject] = useState("");
  const [topic, setTopic] = useState("Om Namah Shivay Dhun");
  const [hindiTitle, setHindiTitle] = useState("ॐ नमः शिवाय");
  const [englishTitle, setEnglishTitle] = useState("OM NAMAH SHIVAY DHUN");
  const [format, setFormat] = useState<Format>("Mantra & Dhun");
  const [ratio, setRatio] = useState<Ratio>("16:9");
  const [platform, setPlatform] = useState("Google Flow / Veo");
  const [mode, setMode] = useState<Config["mode"]>("Clean cover BG for PNG compositor");
  const [playlist, setPlaylist] = useState(playlists[8]);
  const [purpose, setPurpose] = useState("Cover thumbnail");
  const [count, setCount] = useState(10);
  const [productionCredit, setProductionCredit] = useState(false);
  const [shortsHook, setShortsHook] = useState(false);
  const [motion, setMotion] = useState(true);
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [activeTool, setActiveTool] = useState<"prompts" | "compositor">("prompts");
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [compositorHindi, setCompositorHindi] = useState("ॐ नमः शिवाय");
  const [compositorEnglish, setCompositorEnglish] = useState("OM NAMAH SHIVAY");
  const [compositorCredit, setCompositorCredit] = useState("Indian Bhakti Dhara");
  const [compositorMode, setCompositorMode] = useState<"16:9" | "9:16" | "4:5" | "2.39:1">("16:9");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const subject = useMemo(() => subjects.find(item => item.name === subjectName) || subjects[6], [subjectName]);

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  function makePrompt() {
    if (!topic.trim()) return;
    setResult(generatePack({ subject, customSubject, topic: topic.trim(), hindiTitle, englishTitle, format, ratio, platform, mode, playlist, purpose, count, productionCredit, shortsHook, motion }));
  }

  async function copyPrompt() {
    if (!result) return;
    setCopyError("");
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError("Clipboard access is unavailable. Select and copy the prompt text instead.");
    }
  }

  function onImageChange(file?: File) {
    setImageError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) { setImageError("Choose a valid image file."); return; }
    const nextUrl = URL.createObjectURL(file);
    setImageUrl(nextUrl);
  }

  function drawStamp(download: boolean) {
    const canvas = canvasRef.current;
    if (!canvas || !imageUrl) return;
    setExporting(true);
    const image = new Image();
    image.onload = () => {
      const [width, height] = sizes[compositorMode];
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { setImageError("This browser could not create a 2D canvas."); setExporting(false); return; }
      const scale = Math.max(width / image.width, height / image.height);
      const cropWidth = width / scale, cropHeight = height / scale;
      ctx.drawImage(image, (image.width - cropWidth) / 2, (image.height - cropHeight) / 2, cropWidth, cropHeight, 0, 0, width, height);
      const vertical = compositorMode === "9:16";
      const titleX = vertical ? width / 2 : width * 0.68;
      const titleY = vertical ? height * 0.36 : height * 0.38;
      const titleWidth = vertical ? width * 0.78 : width * 0.52;
      const fontSize = Math.round(width * (vertical ? 0.052 : 0.046));
      const shade = ctx.createLinearGradient(titleX - titleWidth / 2, 0, titleX + titleWidth / 2, 0);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(0.35, "rgba(0,0,0,0.42)");
      shade.addColorStop(1, "rgba(0,0,0,0.56)");
      ctx.fillStyle = shade;
      ctx.fillRect(vertical ? 0 : width * 0.44, height * 0.16, vertical ? width : width * 0.56, height * (vertical ? 0.39 : 0.42));
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,.92)";
      ctx.shadowBlur = width * .008;
      ctx.shadowOffsetY = width * .003;
      const gold = ctx.createLinearGradient(0, titleY - fontSize, 0, titleY + fontSize);
      gold.addColorStop(0, "#fff0a6"); gold.addColorStop(.38, "#e8c15d"); gold.addColorStop(.7, "#b8862b"); gold.addColorStop(1, "#fff0a6");
      ctx.fillStyle = gold;
      ctx.font = `700 ${fontSize}px "Noto Serif Devanagari", "Nirmala UI", serif`;
      ctx.fillText(compositorHindi || topic, titleX, titleY, titleWidth);
      ctx.shadowBlur = width * .004;
      ctx.fillStyle = "#fff8e9";
      ctx.font = `600 ${Math.round(fontSize * .42)}px Georgia, serif`;
      ctx.fillText(compositorEnglish || topic, titleX, titleY + fontSize * 1.45, titleWidth);
      const emblemX = width * .055, emblemY = height * .075, emblemSize = width * .05;
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#e7c56e";
      ctx.fillStyle = "#e7c56e";
      ctx.lineWidth = Math.max(2, width * .0014);
      ctx.beginPath();
      ctx.moveTo(emblemX, emblemY + emblemSize * .7);
      ctx.lineTo(emblemX, emblemY + emblemSize * .15);
      ctx.moveTo(emblemX - emblemSize * .17, emblemY + emblemSize * .22);
      ctx.lineTo(emblemX, emblemY + emblemSize * .02);
      ctx.lineTo(emblemX + emblemSize * .17, emblemY + emblemSize * .22);
      ctx.moveTo(emblemX - emblemSize * .24, emblemY + emblemSize * .38);
      ctx.lineTo(emblemX, emblemY + emblemSize * .49);
      ctx.lineTo(emblemX + emblemSize * .24, emblemY + emblemSize * .38);
      ctx.stroke();
      ctx.font = `700 ${Math.round(emblemSize * .21)}px Georgia, serif`;
      ctx.textAlign = "left";
      ctx.fillText("IBD", emblemX + emblemSize * .27, emblemY + emblemSize * .69);
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.font = `${Math.max(16, Math.round(width * .012))}px Georgia, serif`;
      ctx.fillText(compositorCredit, width / 2, height * .965, width * .22);
      ctx.shadowColor = "transparent";
      if (download) {
        canvas.toBlob(blob => {
          if (!blob) { setImageError("PNG export failed; try another image or browser."); setExporting(false); return; }
          const href = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = href;
          link.download = `IBD_Thumbnail_${compositorMode.replace(":", "x")}.png`;
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(href), 1000);
          setExporting(false);
        }, "image/png");
      } else setExporting(false);
    };
    image.onerror = () => { setImageError("The selected image could not be decoded."); setExporting(false); };
    image.src = imageUrl;
  }

  const coverIndex = coverTitles.findIndex(([hindi]) => hindi === hindiTitle);

  return <section className="prompt-studio">
    <div className="prompt-hero">
      <div className="prompt-hero-copy"><div className="prompt-kicker"><span className="prompt-kicker-dot"/> INDIAN BHAKTI DHARA · SOVEREIGN EDITION</div><h2>Visual universe,<br/><em>ready for production.</em></h2><p>Build structured devotional image and video prompts, upload-ready metadata, and broadcast-resolution cover art from one workspace.</p><div className="prompt-hero-tags"><span>41 deity & shrine locks</span><span>5 visual engines</span><span>4 export ratios</span></div></div>
      <div className="prompt-hero-art"><div className="prompt-halo"/><div className="prompt-om">ॐ</div><div className="prompt-art-caption">IBD · SOVEREIGN GOLD</div></div>
    </div>
    <div className="prompt-mode-tabs"><button className={activeTool === "prompts" ? "selected" : ""} onClick={() => setActiveTool("prompts")}><WandSparkles size={16}/> Prompt & Upload Pack</button><button className={activeTool === "compositor" ? "selected" : ""} onClick={() => { setCompositorHindi(hindiTitle); setCompositorEnglish(englishTitle); setCompositorCredit(`Indian Bhakti Dhara${productionCredit ? " Production" : ""}`); setCompositorMode(ratio); setActiveTool("compositor"); }}><ImagePlus size={16}/> PNG Thumbnail Compositor</button><span>LOCAL WORKSPACE · NO SIGN-IN REQUIRED</span></div>
    {activeTool === "prompts" ? <div className="prompt-workspace">
      <div className="prompt-form panel">
        <div className="prompt-section-title"><div><small>01 / CREATIVE BRIEF</small><h3>Set your production</h3></div><span className="prompt-section-mark">✦</span></div>
        <label>Deity, saint or shrine<select value={subjectName} onChange={event => setSubjectName(event.target.value)}>{subjects.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
        <label>Custom subject override <input value={customSubject} onChange={event => setCustomSubject(event.target.value)} placeholder="Optional subject or regional form"/></label>
        <label>Song, topic or episode<input value={topic} onChange={event => setTopic(event.target.value)} placeholder="e.g. Kedarnath darshan, Shiv Tandava"/></label>
        <div className="prompt-fields-two"><label>Hindi cover title<input value={hindiTitle} onChange={event => setHindiTitle(event.target.value)} placeholder="Optional Devanagari title"/></label><label>English subtitle<input value={englishTitle} onChange={event => setEnglishTitle(event.target.value)} placeholder="Optional English title"/></label></div>
        <div className="prompt-fields-two"><label>Production format<select value={format} onChange={event => setFormat(event.target.value as Format)}>{formatOptions.map(option => <option key={option}>{option}</option>)}</select></label><label>Series playlist<select value={playlist} onChange={event => setPlaylist(event.target.value)}>{playlists.map(option => <option key={option}>{option}</option>)}</select></label></div>
        <div className="prompt-fields-two"><label>Target platform<select value={platform} onChange={event => setPlatform(event.target.value)}>{["Universal Backup", "Google Flow / Veo", "Midjourney v6.1", "Ideogram 3.0", "Local SD / ComfyUI"].map(option => <option key={option}>{option}</option>)}</select></label><label>Aspect ratio<select value={ratio} onChange={event => setRatio(event.target.value as Ratio)}>{ratioOptions.map(option => <option key={option}>{option}</option>)}</select></label></div>
        <div className="prompt-fields-two"><label>Production request<select value={purpose} onChange={event => setPurpose(event.target.value)}><option>Cover thumbnail</option><option>Video frame sequence</option><option>108x Mantra & Dhun</option></select></label>{purpose === "Video frame sequence" && <label>Frame count<select value={count} onChange={event => setCount(Number(event.target.value))}>{[10, 20, 30].map(total => <option key={total} value={total}>{total} frames</option>)}</select></label>}</div>
        <label>Cover typography mode<select value={mode} onChange={event => setMode(event.target.value as Config["mode"])}><option>Clean cover BG for PNG compositor</option><option>AI-rendered text</option></select></label>
        <label>Locked channel cover<select value={coverIndex} onChange={event => { const selectedIndex = Number(event.target.value); if (selectedIndex >= 0) { const [hindi, english] = coverTitles[selectedIndex]; setHindiTitle(hindi); setEnglishTitle(english); } }}><option value={-1}>Custom title</option>{coverTitles.map(([hindi, english], index) => <option key={index} value={index}>T{String(index + 1).padStart(2, "0")} · {hindi} | {english}</option>)}</select></label>
        <div className="prompt-toggles"><label><input type="checkbox" checked={motion} onChange={event => setMotion(event.target.checked)}/> Motion choreography</label><label><input type="checkbox" checked={shortsHook} onChange={event => setShortsHook(event.target.checked)}/> Shorts 3-sec hook</label><label><input type="checkbox" checked={productionCredit} onChange={event => setProductionCredit(event.target.checked)}/> Add “Production” credit</label></div>
        <button className="btn-primary full prompt-generate" onClick={makePrompt} disabled={!topic.trim()}><WandSparkles size={16}/> Generate production pack</button>
      </div>
      <div className="prompt-output panel">
        <div className="prompt-section-title"><div><small>02 / READY-TO-USE DELIVERABLE</small><h3>Prompt & upload pack</h3>{copyError && <p className="copy-error" role="status">{copyError}</p>}</div><div className="prompt-output-actions"><button title="Copy output" onClick={copyPrompt} disabled={!result}><Copy size={15}/><span>{copied ? "Copied" : "Copy"}</span></button><button title="Download text file" disabled={!result} onClick={() => { const url = URL.createObjectURL(new Blob([result], { type: "text/plain;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = "IBD_Production_Prompt_Pack.txt"; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); }}><Download size={15}/><span>Export .txt</span></button></div></div>
        {result ? <pre className="prompt-result">{result}</pre> : <div className="prompt-empty"><div className="prompt-empty-icon">ॐ</div><b>Your production pack will appear here</b><p>Choose a subject and topic, then generate a detailed frame-by-frame prompt with matching upload metadata.</p><span>NO AI SERVICE OR CHANNEL CONNECTION REQUIRED</span></div>}
      </div>
    </div> : <div className="compositor-layout">
      <div className="panel compositor-controls"><div className="prompt-section-title"><div><small>LOCAL PNG TOOL</small><h3>Compose your cover</h3></div><ImagePlus className="gold-text"/></div>
        <p className="muted">Add exact cover typography and the IBD signature to a clean background. Your image is processed in this browser and is not uploaded.</p>
        <label className="compositor-upload"><ImagePlus size={22}/><b>{imageUrl ? "Background image selected" : "Choose clean background"}</b><span>PNG, JPG or WebP · local file only</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => onImageChange(event.target.files?.[0])}/></label>
        <label>Export canvas<select value={compositorMode} onChange={event => setCompositorMode(event.target.value as Ratio)}>{ratioOptions.map(option => <option key={option} value={option}>{option} · {sizes[option][0]} × {sizes[option][1]}</option>)}</select></label>
        <label>Hindi Gold Foil title<input value={compositorHindi} onChange={event => setCompositorHindi(event.target.value)}/></label>
        <label>English serif subtitle<input value={compositorEnglish} onChange={event => setCompositorEnglish(event.target.value)}/></label>
        <label>Footer credit<input value={compositorCredit} onChange={event => setCompositorCredit(event.target.value)}/></label>
        {imageError && <p className="compositor-error" role="alert">{imageError}</p>}
        <div className="compositor-actions"><button className="btn-secondary" onClick={() => drawStamp(false)} disabled={!imageUrl || exporting}>Preview stamp</button><button className="btn-primary" onClick={() => drawStamp(true)} disabled={!imageUrl || exporting}><Download size={15}/>{exporting ? "Preparing…" : "Export PNG"}</button></div>
        <p className="compositor-note">Text rendering and exact branding placement depend on browser font support. Check the preview and spelling before publishing.</p>
      </div>
      <div className="panel compositor-preview"><div className="prompt-section-title"><div><small>03 / BROADCAST CANVAS</small><h3>Thumbnail preview</h3></div><span className="count-pill">{sizes[compositorMode][0]} × {sizes[compositorMode][1]}</span></div><div className="compositor-canvas-wrap">{imageUrl ? <canvas ref={canvasRef} aria-label="Composited thumbnail preview"/> : <div className="compositor-empty"><ImagePlus size={30}/><b>Upload a clean cover background</b><span>Your local PNG preview will appear here.</span></div>}</div><div className="compositor-safe-note"><span>✦</span> Keep faces and sacred details clear of title and timestamp safe zones.</div></div>
    </div>}
  </section>;
}

export type DirectorChannel = "IBD" | "ASP" | "TWT" | "CI" | "RKM";
export type PromptCategory = "Image" | "Video" | "Carousel";
export type DirectorPrompt = { category: PromptCategory; title: string; ratio: string; prompt: string };
export type DirectorOptions = {
  syntaxWeighting: boolean;
  mobileOled: boolean;
  artifactElimination: boolean;
  rhythmPacing: boolean;
  colorGrade: "auto" | "teal-amber" | "monochrome-accent";
};

export const defaultDirectorOptions: DirectorOptions = {
  syntaxWeighting: true,
  mobileOled: true,
  artifactElimination: true,
  rhythmPacing: true,
  colorGrade: "auto",
};

const channelProfiles: Record<DirectorChannel, { name: string; brand: string; accent: string; visualDirection: string }> = {
  IBD: {
    name: "Indian Bhakti Dhara",
    brand: "IBD logo and Indian Bhakti Dhara",
    accent: "saffron-gold",
    visualDirection: "reverent devotional atmosphere, authentic Sanatan iconography, sacred light, dignified human expression, and culturally grounded temple detail",
  },
  ASP: {
    name: "Anupam Shiv Parivar",
    brand: "Anupam Shiv Parivar",
    accent: "Kailash silver-blue",
    visualDirection: "sacred Kailash grandeur, Shiva-family iconography, compassionate devotional mood, mountain air, and restrained silver-blue light",
  },
  TWT: {
    name: "The Wrong Train",
    brand: "The Wrong Train",
    accent: "signal-red",
    visualDirection: "suspenseful railway realism, human-scale journeys, uncertain destinations, tactile industrial detail, and emotionally restrained storytelling",
  },
  CI: {
    name: "Corporate Insights",
    brand: "Corporate Insights",
    accent: "electric-cyan",
    visualDirection: "precise contemporary business imagery, clean geometric systems, credible human details, analytical visual metaphors, and restrained corporate color",
  },
  RKM: {
    name: "Ramdoot Ki Mahima",
    brand: "Ramdoot Ki Mahima",
    accent: "Hanuman saffron-red",
    visualDirection: "devotional Hanuman imagery, courageous compassionate presence, sacred strength, authentic iconography, and uplifting saffron light",
  },
};

const technical = [
  "OPTICS: ARRI Alexa 65, Panavision Ultra Panatar 70mm or C-Series Anamorphic, horizontal anamorphic lens flares, creamy bokeh falloff, micro-contrast, zero-point perspective.",
  "RENDERING: 8K resolution, path-traced rendering, Unreal Engine 5.3 Nanite virtualized geometry, Lumen global illumination, multi-layered subsurface scattering (SSS), hyper-tangible textures.",
  "LIGHT & ATMOSPHERE: Ray-traced volumetric fog with Mie scattering, caustic light reflections, Kodak Vision3 500T film grain emulation.",
  "EXPOSURE: ISO 400, 180-degree shutter, cinematic teal/amber color grading with natural highlight roll-off.",
].join(" ");

const epicDirection = "Stage monumental devotional spectacle with operatic scale, bold brutalist framing, dynamic sacred light, and naturalistic contrast.";
const cosmicDirection = "Blend practical-feeling spectacle with ethereal naturalism, large-format clarity, and a continuous natural-light progression.";
const grittyDirection = "Use rigorous zero-point perspective, sterile tension, deep blacks, and underexposed textured shadows.";
const omegaNegatives = "--no plastic, glossy, artificial, oversaturated, generic glow, flat lighting, cartoon, smooth, watermark, text clutter, deformed, low resolution";

function directorLanguage(channel: DirectorChannel, format: string) {
  if (channel === "TWT" || channel === "CI") {
    return "David Fincher's zero-point perspective and Alex Garland's sterile tension; cinematography shaped by Jeff Cronenweth's deep blacks and Bradford Young's underexposed, textured shadows.";
  }
  if ((channel === "IBD" || channel === "RKM") && format.includes("ABSTRACT")) {
    return "Christopher Nolan's practical/CGI hybrid and Terrence Malick's ethereal naturalism; Hoyte van Hoytema's large-format clarity and Emmanuel Lubezki's continuous natural light.";
  }
  if (channel === "ASP" || channel === "IBD" || channel === "RKM") {
    return "S.S. Rajamouli's grand scale and Denis Villeneuve's brutalist framing; K.K. Senthil Kumar's dynamic lighting balanced with Greig Fraser's naturalistic contrast.";
  }
  return "Christopher Nolan's practical/CGI hybrid and Terrence Malick's ethereal naturalism; Hoyte van Hoytema's large-format clarity and Emmanuel Lubezki's continuous natural light.";
}

function brandLine(channel: DirectorChannel) {
  const profile = channelProfiles[channel];
  return `Minimalist branding: tiny, elegant serif typography, 5% screen height, bottom center, 80% opacity, subtle ${profile.accent} glow, reading exactly: '${profile.brand}'.`;
}

function technicalFor(channel: DirectorChannel, exposure: number, requestedGrade: DirectorOptions["colorGrade"]) {
  const grade = requestedGrade === "teal-amber"
    ? "cinematic teal/amber color grading with natural highlight roll-off"
    : requestedGrade === "monochrome-accent" || channel === "CI" || channel === "TWT"
    ? `monochromatic contrast with a single ${channelProfiles[channel].accent} chromatic accent`
    : "cinematic teal/amber color grading with natural highlight roll-off";
  return technical
    .replace("ISO 400", `ISO ${exposure}`)
    .replace("cinematic teal/amber color grading with natural highlight roll-off", grade);
}

function buildPrompt(
  channel: DirectorChannel,
  topic: string,
  format: string,
  direction: string,
  exposure: number,
  options: DirectorOptions,
  extra = "",
) {
  const weighting = options.syntaxWeighting
    ? "(path-traced rendering:1.3), (horizontal anamorphic lens flares:1.2)."
    : "";
  const display = options.mobileOled
    ? "DISPLAY OPTIMIZATION: center-weighted focal anchor, high micro-contrast tuned for mobile OLED screens, controlled highlight roll-off, legible silhouette at small scale."
    : "";
  const negative = options.artifactElimination ? omegaNegatives : "";
  const rhythm = options.rhythmPacing && format.startsWith("VIDEO")
    ? "Kinetic momentum with an implied sound-design rhythm; viscous fluid dynamics sync to an implied bass-drop rhythm."
    : "";
  return `${format} for ${channelProfiles[channel].name}, focused on “${topic}”. ${channelProfiles[channel].visualDirection}. ${directorLanguage(channel, format)} ${direction} ${technicalFor(channel, exposure, options.colorGrade)} ${weighting} ${display} ${extra} ${rhythm} ${negative} ${brandLine(channel)}`.replace(/\s+/g, " ").trim();
}

export function generateUltraProPrompts(channel: DirectorChannel, topicInput: string, options: DirectorOptions = defaultDirectorOptions): DirectorPrompt[] {
  const topic = topicInput.trim();
  if (!topic) throw new Error("Enter a channel topic before generating prompts.");
  const channelDirection = channel === "CI" || channel === "TWT" ? grittyDirection : epicDirection;

  const entries: DirectorPrompt[] = [
    {
      category: "Image",
      title: "Image 1 — Intimate Macro",
      ratio: "--ar 4:5 --style raw --v 6.0",
      prompt: buildPrompt(channel, topic, "IMAGE 1 · INTIMATE MACRO. Extreme close-up, tactile realism, fine micro-contrast, shallow focus with eyes or the topic's key detail tack-sharp.", channelDirection, 100, options, "Compose a singular portrait crop; let material texture carry the story; no collage, no extra lettering."),
    },
    {
      category: "Image",
      title: "Image 2 — Epic Spectacle",
      ratio: "--ar 16:9 --style raw --v 6.0",
      prompt: buildPrompt(channel, topic, "IMAGE 2 · EPIC SPECTACLE. Massive environmental scale, monumental brutalist or grand environmental framing selected for the topic, layered foreground-to-horizon depth, a distinct focal point.", channelDirection, 400, options, "Emphasize scale through architectural perspective and atmospheric depth; retain a clear central silhouette."),
    },
    {
      category: "Image",
      title: "Image 3 — Abstract Metaphor",
      ratio: "--ar 1:1 --style raw --v 6.0",
      prompt: buildPrompt(channel, topic, "IMAGE 3 · ABSTRACT METAPHOR. Non-literal symbolism for the topic: a precise field of suspended particles converges into one elegant geometric metaphor, a single-point chromatic accent against a disciplined near-monochrome field.", cosmicDirection, 800, options, "Keep one visual idea, one focal point and generous negative space; no literal collage or decorative text."),
    },
    {
      category: "Video",
      title: "Video 1 — Macro-to-Epic Scale Shift",
      ratio: "--ar 9:16 --motion 4",
      prompt: buildPrompt(channel, topic, "VIDEO 1 · MACRO-TO-EPIC SCALE SHIFT. Gimbal-stabilized dolly pull-back, one continuous shot, vertical composition.", channelDirection, 400, options, "[0-10s] Begin on an extreme tactile macro detail linked to the topic; controlled focus pull reveals its surface. [10-20s] Dolly smoothly backward as particles, environment and contextual forms enter frame; preserve subject continuity. [20-30s] Complete the pull-back into a monumental yet readable portrait tableau; settle into a composed final frame, no morphing, no cuts."),
    },
    {
      category: "Video",
      title: "Video 2 — High-Speed Environmental",
      ratio: "--ar 16:9 --motion 4",
      prompt: buildPrompt(channel, topic, "VIDEO 2 · HIGH-SPEED ENVIRONMENTAL. Fast but stabilized drone tracking with layered parallax depth, physically coherent wind, dust, water or other topic-matched fluid dynamics.", channel === "CI" || channel === "TWT" ? grittyDirection : cosmicDirection, 800, options, "[0-10s] Establish a wide geographic/environmental view and begin a forward drone track. [10-20s] Accelerate past layered foreground elements; simulate topic-appropriate liquid, smoke or airborne particles with realistic inertia and collisions. [20-30s] Arc toward the focal subject and decelerate into a strong wide reveal; maintain stable geometry and horizon."),
    },
    {
      category: "Video",
      title: "Video 3 — Abstract VFX Sequence",
      ratio: "--ar 16:9 --motion 4",
      prompt: buildPrompt(channel, topic, "VIDEO 3 · ABSTRACT VFX SEQUENCE. Non-literal symbolic forms, path-traced fluid simulation, fine particle advection, geometric coalescence.", cosmicDirection, 800, options, "[0-10s] Sparse particles emerge from darkness and trace a symbolic pattern related to the topic. [10-20s] A path-traced fluid ribbon moves through the geometry; particles follow coherent flow fields and resolve into precise forms. [20-30s] The geometry coalesces into one luminous metaphor, then holds; use single-point chromatic accent, physically motivated caustics, no arbitrary flashes."),
    },
    {
      category: "Video",
      title: "Video 4 — Seamless Loop / Transition",
      ratio: "--ar 9:16 --motion 4",
      prompt: buildPrompt(channel, topic, "VIDEO 4 · SEAMLESS LOOP / TRANSITION. Design a perfect 15-second loop and repeat its identical cycle twice across a 30-second deliverable. SnorriCam or smoothly controlled orbital perspective.", `${cosmicDirection} Use a circular camera path and match the first and last frame in position, exposure, particles, subject pose and motion vector.`, 400, options, "[0-10s] Start with a clear topic-linked composition; drift into a restrained orbit while one visual element begins a cyclical motion. [10-20s] At 15 seconds, return exactly to the opening composition and motion phase for the seamless loop boundary; repeat the 0-5 second cycle with phase-matched movement. [20-30s] Repeat the 5-15 second cycle; finish on the exact starting frame at 30 seconds. No jump, reset, morph or visible seam."),
    },
    {
      category: "Carousel",
      title: "Carousel 1 — Macro-Narrative",
      ratio: "--ar 4:5 --style raw --v 6.0",
      prompt: buildPrompt(channel, topic, "CAROUSEL 1 · MACRO-NARRATIVE. Create five visually cohesive portrait slides with the same subject, lens language, light direction and color grade; each slide is a distinct image, not a collage.", `${channelDirection} Slide 1 pattern-interrupt hook: an unexpected extreme macro detail and striking negative space. Slide 2 reveals the material and tactile context. Slide 3 introduces the human/sacred focal detail. Slide 4 expands into an intimate emotional beat. Slide 5 resolves on a calm, memorable close-up echoing Slide 1.`, 100, options, "Maintain exact continuity of subject, props, texture and palette across all five slides; leave typography out of the generated artwork."),
    },
    {
      category: "Carousel",
      title: "Carousel 2 — Epic-Narrative",
      ratio: "--ar 4:5 --style raw --v 6.0",
      prompt: buildPrompt(channel, topic, "CAROUSEL 2 · EPIC-NARRATIVE. Five portrait compositions expand in scale while preserving one environment, one horizon logic and consistent atmosphere.", epicDirection, 400, options, "Slide 1 pattern-interrupt hook: a dramatic close foreground against a vast unseen world. Slide 2 reveals the immediate environment. Slide 3 widens to reveal monumental architecture or landscape. Slide 4 places the topic's focal subject within the full scale. Slide 5 delivers the widest environmental resolution and a visually quiet ending. Keep sequential visual match-cuts and leave typography out of the artwork."),
    },
    {
      category: "Carousel",
      title: "Carousel 3 — Abstract-Narrative",
      ratio: "--ar 4:5 --style raw --v 6.0",
      prompt: buildPrompt(channel, topic, `CAROUSEL 3 · ABSTRACT-NARRATIVE. Five portrait images use a disciplined symbolic/data-driven visual system, repeated geometry and a single ${channelProfiles[channel].accent} chromatic accent.`, cosmicDirection, 800, options, "Slide 1 pattern-interrupt hook: one anomalous geometric signal interrupts a nearly monochrome field. Slide 2 turns the signal into a measurable pattern. Slide 3 reveals interacting systems and a fluid path. Slide 4 coalesces the patterns into a clear metaphor for the topic. Slide 5 resolves to one elegant symbol with generous negative space. Preserve identical geometric rules and no rendered copy."),
    },
  ];

  const signature = brandLine(channel);
  return entries.map(entry => {
    const body = entry.prompt.endsWith(signature)
      ? entry.prompt.slice(0, -signature.length).trim()
      : entry.prompt;
    return { ...entry, prompt: `${body} ${entry.ratio} ${signature}` };
  });
}

export function renderPromptBlocks(prompts: DirectorPrompt[]) {
  return prompts.map(item => `\`\`\`text\n${item.prompt}\n\`\`\``).join("\n\n");
}

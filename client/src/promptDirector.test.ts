import assert from "node:assert/strict";
import test from "node:test";
import { generateUltraProPrompts, renderPromptBlocks, type DirectorChannel } from "./promptDirector";

test("generates exactly ten branded prompts in the requested category order", () => {
  const prompts = generateUltraProPrompts("IBD", "Kedarnath dawn darshan");
  assert.equal(prompts.length, 10);
  assert.deepEqual(
    prompts.map(prompt => prompt.category),
    ["Image", "Image", "Image", "Video", "Video", "Video", "Video", "Carousel", "Carousel", "Carousel"],
  );
  assert.equal((renderPromptBlocks(prompts).match(/```text/g) || []).length, 10);
});

test("includes required technical language, aspect settings, choreography and exact brand text", () => {
  const prompts = generateUltraProPrompts("IBD", "Kedarnath dawn darshan");
  for (const prompt of prompts) {
    assert.match(prompt.prompt, /ARRI Alexa 65/);
    assert.match(prompt.prompt, /Panavision Ultra Panatar 70mm or C-Series Anamorphic/);
    assert.match(prompt.prompt, /horizontal anamorphic lens flares/);
    assert.match(prompt.prompt, /8K resolution, path-traced rendering, Unreal Engine 5\.3 Nanite virtualized geometry, Lumen global illumination, multi-layered subsurface scattering \(SSS\), hyper-tangible textures/);
    assert.match(prompt.prompt, /Ray-traced volumetric fog with Mie scattering, caustic light reflections, Kodak Vision3 500T film grain emulation/);
    assert.match(prompt.prompt, /180-degree shutter/);
    assert.ok(prompt.prompt.endsWith("Minimalist branding: tiny, elegant serif typography, 5% screen height, bottom center, 80% opacity, subtle saffron-gold glow, reading exactly: 'IBD logo and Indian Bhakti Dhara'."));
    assert.ok(prompt.prompt.includes(prompt.ratio));
  }
  for (const prompt of prompts.filter(item => item.category === "Video")) {
    assert.match(prompt.prompt, /\[0-10s\]/);
    assert.match(prompt.prompt, /\[10-20s\]/);
    assert.match(prompt.prompt, /\[20-30s\]/);
  }
  for (const prompt of prompts.filter(item => item.category === "Carousel")) {
    for (let slide = 1; slide <= 5; slide++) assert.match(prompt.prompt, new RegExp(`Slide ${slide}`));
  }
});

test("uses channel-specific exact branding and rejects empty topics", () => {
  const brands: Record<DirectorChannel, string> = {
    IBD: "IBD logo and Indian Bhakti Dhara",
    ASP: "Anupam Shiv Parivar",
    TWT: "The Wrong Train",
    CI: "Corporate Insights",
    RKM: "Ramdoot Ki Mahima",
  };
  for (const [channel, brand] of Object.entries(brands) as [DirectorChannel, string][]) {
    const prompts = generateUltraProPrompts(channel, "Sample topic");
    for (const prompt of prompts) assert.ok(prompt.prompt.includes(`reading exactly: '${brand}'`));
  }
  assert.throws(() => generateUltraProPrompts("IBD", "   "), /Enter a channel topic/);
});

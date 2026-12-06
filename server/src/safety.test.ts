import test from "node:test";
import assert from "node:assert/strict";

test("estimated quota percentage is bounded for display", () => {
  const pct = (used: number, limit: number) => Math.min(100, Math.max(0, used / limit * 100));
  assert.equal(pct(500, 10000), 5);
  assert.equal(pct(12000, 10000), 100);
  assert.equal(pct(-1, 10000), 0);
});

test("SEO snippet merge preserves category and language metadata", () => {
  const old = { title: "Old", description: "Description", categoryId: "10", defaultLanguage: "hi", defaultAudioLanguage: "hi", tags: ["old"] };
  const proposed = { title: "New", description: "New desc", tags: ["bhakti"] };
  const merged = { ...old, ...proposed, categoryId: old.categoryId, defaultLanguage: old.defaultLanguage, defaultAudioLanguage: old.defaultAudioLanguage };
  assert.equal(merged.categoryId, "10");
  assert.equal(merged.defaultLanguage, "hi");
  assert.equal(merged.defaultAudioLanguage, "hi");
  assert.equal(merged.title, "New");
});

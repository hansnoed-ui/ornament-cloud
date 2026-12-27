// Reel-Seite /reels/ (27. Dezember 2026): Seite und Menüpunkt gibt es genau dann, wenn src/b/reels.json einen Eintrag hat; nur deutsch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, root), "utf8");
const { reels } = JSON.parse(lies("src/b/reels.json"));
const menu = (p) => lies(p).match(/<nav class="hauptnav[\s\S]*?<\/nav>/)[0];

test("Reels: jeder Eintrag ist vollständig, Kennungen einmalig, Titelbild vorhanden", () => {
  assert.equal(new Set(reels.map((r) => r.id)).size, reels.length);
  for (const r of reels) {
    assert.match(r.id, /^z(0[1-9]|[1-4]\d)[abc]$/);
    assert.match(r.datum, /^\d{4}-\d{2}-\d{2}$/, r.id);
    assert.ok(r.titel && r.satz && r.bildAlt && r.dauer > 0 && Array.isArray(r.text) && r.text.length > 0, `${r.id}: Angaben fehlen`);
    assert.ok(!JSON.stringify(r).includes("ß"), `${r.id}: Schweizer Schreibweise`);
    assert.ok(existsSync(new URL(`b/bilder/reels/${r.id}.jpg`, root)), `${r.id}: Titelbild fehlt`);
  }
});

test("Reels: Seite, Menüpunkt und Sitemap erst mit dem ersten Eintrag, nur deutsch", () => {
  const da = reels.length > 0;
  assert.equal(existsSync(new URL("b/reels/index.html", root)), da);
  assert.equal(menu("b/index.html").includes('<a href="/reels/">Reels</a><a href="/ueber/">'), da);
  assert.equal(lies("sitemap.xml").includes("<loc>https://ornament.cloud/reels/</loc>"), da);
  for (const p of ["b/en/index.html", "b/zh/index.html"]) assert.ok(!menu(p).includes("reels/"), p);
  if (da) for (const r of reels) assert.ok(lies("b/reels/index.html").includes(`href="/b/reels/filme/${r.id}.mp4?v=${r.fassung || 1}"`), r.id);
});

test("Reels: die Filme sind nie in Git und überleben den Deploy", () => {
  for (const p of [".gitignore", "tools/hostpoint/ausschluss.txt"]) assert.match(lies(p), /^b\/reels\/filme\/$/m, p);
});

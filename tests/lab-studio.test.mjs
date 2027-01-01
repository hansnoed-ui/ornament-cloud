// Die Fachlogik des Studios läuft auch ohne Browser und ohne Live-Dienste.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { File } from "node:buffer";
import { studies } from "../alpha/lab/studio/studien.js";
import { auswahl, entscheiden, linkGueltig, markdown, variante } from "../alpha/lab/studio/modell.js";
import { pruefeRevision } from "../alpha/lab/studio/speicher.js";
import { projektLesen } from "../alpha/lab/studio/werkstatt.js";
import { neuesProjekt, fuegeMaterialHinzu } from "../alpha/lab/kern/projekt.js";
import { packe } from "../alpha/lab/kern/archiv.js";

test("Studio: keine öffentliche Verlinkung nötig, privates Tor und lokale Beispielbilder", () => {
  const root = new URL("../", import.meta.url);
  const lies = (p) => readFileSync(new URL(p, root), "utf8");
  const html = lies("alpha/lab/studio/index.html");
  assert.match(html, /name="robots" content="noindex"/);
  assert.doesNotMatch(html, /<(script|link) [^>]*(src|href)="https?:/);
  assert.ok(lies(".htaccess").includes("RewriteRule ^alpha/lab/studio/(.*)$ /privat/tor.php?bereich=studio&datei=$1 [L,B]"));
  assert.ok(lies("privat/tor.php").includes("'studio' => ['ordner' => 'alpha/lab/studio'"));
  for (const e of studies)
    for (const v of e.variants)
      for (const a of v.assets) assert.ok(existsSync(new URL("alpha/lab/studio/" + a.url, root)), a.url);
});

test("Studio: Projekt, Status, Typ, freie Suche und Linkprüfung", () => {
  assert.equal(auswahl(studies, { suche: "", project: "REA", status: "In Arbeit" }).length, 2);
  assert.equal(auswahl(studies, { suche: "DIAgonalE", type: "Animation" })[0].title, "Partikeldrift");
  assert.equal(auswahl(studies, { suche: "xyz", fav: true }).length, 0);
  assert.ok(linkGueltig("https://ornament.cloud/"));
  for (const falsch of ["javascript:void(0)", "file:///tmp", "//example.org", "https://"])
    assert.equal(linkGueltig(falsch), false);
});

test("Studio: Varianten bleiben unabhängig, Entscheidungen und Export halten den Bezug fest", () => {
  const e = structuredClone(studies[0]);
  const v = variante(e, e.variants[0]);
  v.assets.pop();
  assert.equal(e.variants[0].assets.length, 1);
  assert.notEqual(v.id, e.variants[0].id);
  e.variants.push(v);
  const a = { e, v: e.variants[0] },
    b = { e, v };
  const neu = entscheiden(a, b, "B", "Klarer Verlauf", true);
  assert.equal(neu.variants[0].id, v.id);
  assert.equal(neu.decisions[0].bezug[0].variante, a.v.id);
  assert.equal(e.decisions.length, 0);
  assert.match(markdown(neu), /Klarer Verlauf/);
  assert.throws(() => entscheiden(a, a, "A", "Grund", false));
  assert.throws(() => pruefeRevision({ rev: 1 }, e));
  assert.doesNotThrow(() => pruefeRevision(undefined, e));
});

test("Studio: liest unveränderte Werkstattarchive und meldet fehlende Medien", async () => {
  const p = neuesProjekt({ titel: "Muster" });
  const file = () => new File([packe(p, new Map())], "muster.ornalab.zip");
  const info = await projektLesen(file());
  assert.equal(info.id, p.id);
  assert.equal(info.titel, p.titel);
  assert.equal(info.version, p.formatVersion);
  fuegeMaterialHinzu(p, { titel: "Testbild", datei: "medien/test.png", breite: 2, hoehe: 2, mime: "image/png" });
  await assert.rejects(projektLesen(file()), /fehlen Medien/);
  await assert.rejects(projektLesen(new File(["kein Archiv"], "falsch.zip")), /ornalab/);
});

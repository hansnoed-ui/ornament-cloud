// Privater Bereich (privat/, 8. Dezember 2026): gemeinsame Anmeldung mit dem Passwort der Stimme, Cookie mit Unterschrift, Sperre nach
// Fehlversuchen, das Tor zum Hypertext (alpha/kunst/) und die Suche in Christians Texten (Korpus als Artefakt aus dem privaten Repository,
// hier von einem vorgetäuschten GitHub). Braucht php (CLI mit curl und zip); ohne php wird übersprungen.
//   node --test tests/privat-php.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, root), "utf8");
const php = spawnSync("php", ["-r", "echo function_exists('curl_init') && class_exists('ZipArchive') ? 'ja' : 'nein';"], { encoding: "utf8" });
const ohnePhp = php.status !== 0 || php.stdout !== "ja";

const HERKUNFT = "http://privat.test";
const PASSWORT = "ornament-probe-9";
const TOKEN = "github_pat_test_privat";
const geheim = mkdtempSync(join(tmpdir(), "ornament-geheim-"));
const hash = ohnePhp ? "" : spawnSync("php", ["-r", `echo password_hash(${JSON.stringify(PASSWORT)}, PASSWORD_DEFAULT);`], { encoding: "utf8" }).stdout;
const zugang = () => writeFileSync(join(geheim, "stimme.json"), JSON.stringify({ passwort_hash: hash, github_token: TOKEN, repo: "hansnoed-ui/ornament-studio" }));

// das Artefakt «korpus»: ein ZIP mit korpus.jsonl (erfundene Abschnitte)
const filme = join(geheim, "website-filme");   // steht für b/reels/filme/
const zipOrdner = mkdtempSync(join(tmpdir(), "korpus-zip-"));
const KORPUS = [
  { id: "a#0", datei: "raw/ornament/zettel-anschluss.md", titel: "Der Anschluss", abschnitt: "Der Anschluss", art: "eigen", adresse: "/zettel/3-der-anschluss/", text: "Ein Anschluss entsteht, wenn eine Operation an eine andere anschliesst." },
  { id: "b#0", datei: "wiki/konzepte/ornament.md", titel: "Ornament", abschnitt: "Definition", art: "wiki", adresse: "", text: "Das Ornament wiederholt eine Form. " + "Wiederholung ".repeat(80) },
  { id: "c#0", datei: "raw/chats/claude/2026-11-x.md", titel: "Gespräch über Medien", abschnitt: "Ideen", art: "gespraech", adresse: "", text: "Medien und Schrift; kein Anschluss an dieser Stelle? Doch, ein Anschluss." },
];
writeFileSync(join(zipOrdner, "korpus.jsonl"), KORPUS.map((e) => JSON.stringify(e)).join("\n") + "\n");
if (!ohnePhp) spawnSync("zip", ["-q", "-j", join(zipOrdner, "k.zip"), join(zipOrdner, "korpus.jsonl")]);

let gesendet = [], korpusDa = false;
const lauscher = (server) => new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server.address().port)));
let ghServer, phpServer, basis, ghPort;

test.before(async () => {
  if (ohnePhp) return;
  ghServer = createServer((req, res) => {
    gesendet.push({ pfad: req.url, auth: req.headers.authorization });
    const json = (s, d) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(d)); };
    if (req.url.startsWith("/repos/hansnoed-ui/ornament-studio/actions/workflows/korpus.yml/runs")) return json(200, { workflow_runs: korpusDa ? [{ id: 77, created_at: "2026-12-08T12:00:00Z" }] : [] });
    if (req.url === "/repos/hansnoed-ui/ornament-studio/actions/runs/77/artifacts") return json(200, { artifacts: [{ id: 5, name: "korpus", expired: false }] });
    if (req.url === "/repos/hansnoed-ui/ornament-studio/actions/artifacts/5/zip") { res.writeHead(302, { location: `http://localhost:${ghPort}/blob/k.zip` }); return res.end(); }
    if (req.url === "/blob/k.zip") { res.writeHead(200, { "content-type": "application/zip" }); return res.end(readFileSync(join(zipOrdner, "k.zip"))); }
    json(404, { message: "Not Found" });
  });
  ghPort = await lauscher(ghServer);
  const frei = createServer(), port = await lauscher(frei);
  await new Promise((ok) => frei.close(ok));
  phpServer = spawn("php", ["-S", `127.0.0.1:${port}`, "-t", fileURLToPath(root)], {
    env: { ...process.env, ORNAMENT_GEHEIM: geheim, ORNAMENT_GITHUB_API: `http://127.0.0.1:${ghPort}`, ORNAMENT_HERKUNFT: HERKUNFT, ORNAMENT_FILME: filme }, stdio: "ignore",
  });
  basis = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) { try { await fetch(basis + "/privat/zugang.php"); return; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  throw new Error("php -S startet nicht");
});
test.after(() => { phpServer?.kill(); ghServer?.close(); rmSync(geheim, { recursive: true, force: true }); rmSync(zipOrdner, { recursive: true, force: true }); });

let keks = "";
const holen = (pfad, mit = keks) => fetch(basis + pfad, { redirect: "manual", headers: mit ? { cookie: mit } : {} });
const schicken = (daten, { origin = HERKUNFT, typ = "application/json", pfad = "/privat/zugang.php" } = {}) =>
  fetch(basis + pfad, { method: "POST", headers: { ...(origin ? { origin } : {}), "content-type": typ, ...(keks ? { cookie: keks } : {}) }, body: JSON.stringify(daten) })
    .then(async (r) => { const c = r.headers.get("set-cookie"); if (c) keks = c.split(";")[0].endsWith("=") ? "" : c.split(";")[0]; return { status: r.status, json: await r.json(), cookie: c }; });

const ohne = { skip: ohnePhp && "kein php" };

test("zugang.php: ohne Zugang zu; mit Zugang bereit, ohne den Hash zu verraten; _zugang.php direkt: 404", ohne, async () => {
  assert.deepEqual(await holen("/privat/zugang.php").then((r) => r.json()), { bereit: false, angemeldet: false, grund: "Kein Zugang hinterlegt" });
  assert.equal((await schicken({ aktion: "anmelden", passwort: PASSWORT })).status, 503);
  zugang();
  const r = await holen("/privat/zugang.php"); const text = await r.text();
  assert.deepEqual(JSON.parse(text), { bereit: true, angemeldet: false });
  assert.ok(!text.includes(hash.slice(10)) && !text.includes(TOKEN));
  assert.match(r.headers.get("cache-control"), /no-store/);
  assert.match(r.headers.get("x-robots-tag"), /noindex/);
  assert.equal((await holen("/privat/_zugang.php")).status, 404);
});

test("zugang.php: nur Herkunft ornament.cloud und JSON; Sperre nach fünf Fehlversuchen; Cookie 30 Tage, HttpOnly", ohne, async () => {
  assert.equal((await schicken({ aktion: "anmelden", passwort: PASSWORT }, { origin: "https://fremd.example" })).status, 403);
  assert.equal((await schicken({ aktion: "anmelden", passwort: PASSWORT }, { typ: "text/plain" })).status, 415);
  for (let i = 0; i < 4; i++) assert.equal((await schicken({ aktion: "anmelden", passwort: "falsch" })).status, 401);
  const gut = await schicken({ aktion: "anmelden", passwort: PASSWORT });
  assert.equal(gut.status, 200);
  assert.match(keks, /^ornament_privat=\d{10}\.[a-f0-9]{64}$/);
  assert.match(gut.cookie, /HttpOnly/i); assert.match(gut.cookie, /path=\//i); assert.match(gut.cookie, /SameSite=Lax/i);
  const ablauf = Number(keks.split("=")[1].split(".")[0]);
  assert.ok(Math.abs(ablauf - (Date.now() / 1000 + 30 * 86400)) < 60, "30 Tage");
  assert.deepEqual(await holen("/privat/zugang.php").then((r) => r.json()), { bereit: true, angemeldet: true });
  const gut2 = keks; keks = "";
  assert.equal((await schicken({ aktion: "anmelden", passwort: "falsch" })).status, 401);
  assert.equal((await schicken({ aktion: "anmelden", passwort: PASSWORT })).status, 429, "gesperrt, auch mit dem richtigen Passwort");
  keks = gut2;
  const [, wert] = keks.split("=");
  const gefaelscht = `ornament_privat=${Number(wert.split(".")[0]) + 1}.${wert.split(".")[1]}`;
  assert.equal((await holen("/privat/zugang.php", gefaelscht).then((r) => r.json())).angemeldet, false, "längere Frist ohne passende Unterschrift");
});

test("tor.php: LAB Studio verlangt die Anmeldung auch für Module und Bilder", ohne, async () => {
  const pfad = "/privat/tor.php?bereich=studio&datei=";
  const r = await holen(pfad, "");
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "/privat/?weiter=%2Falpha%2Flab%2Fstudio%2F");
  for (const name of ["studio.js", "s1-0.webp"]) {
    assert.equal((await holen(pfad + name, "")).status, 401);
    assert.equal((await holen(pfad + name)).status, 200);
  }
  assert.match(await (await holen(pfad)).text(), /Ornament Cloud LAB Studio/);
});

test("tor.php: Hypertext nur angemeldet; die Seite leitet zum Anmelden weiter, Dateien sonst 401; keine Wege aus dem Ordner", ohne, async () => {
  let r = await holen("/privat/tor.php?bereich=kunst&datei=", "");
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "/privat/?weiter=%2Falpha%2Fkunst%2F");
  assert.equal((await holen("/privat/tor.php?bereich=kunst&datei=beitraege.js", "")).status, 401);
  r = await holen("/privat/tor.php?bereich=kunst&datei=");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /text\/html/);
  assert.match(r.headers.get("cache-control"), /private/);
  assert.ok((await r.text()).includes("kunst.js?v="));
  r = await holen("/privat/tor.php?bereich=kunst&datei=themen.js");
  assert.equal(r.status, 200); assert.match(r.headers.get("content-type"), /javascript/);
  for (const d of ["../index.html", "..%2F..%2F.htaccess", ".htaccess", "nichtda.js"]) assert.equal((await holen(`/privat/tor.php?bereich=kunst&datei=${d}`)).status, 404, d);
  assert.equal((await holen("/privat/tor.php?bereich=voice&datei=stimme.php")).status, 404, "nur bekannte Bereiche");
});

test("suche.php: nur angemeldet; ohne Korpus eine klare Meldung; dann BM25 mit Art und ganzem Text", ohne, async () => {
  assert.equal((await holen("/privat/suche.php?q=Anschluss", "")).status, 401);
  let r = await holen("/privat/suche.php?q=Anschluss");
  assert.equal(r.status, 503); assert.match((await r.json()).fehler, /Korpus/);
  rmSync(join(geheim, "privat", "korpus.index"), { force: true });
  korpusDa = true; gesendet = [];
  r = await holen("/privat/suche.php?q=Was%20ist%20ein%20Anschluss%3F");
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.abschnitte, 3); assert.equal(j.stand, "2026-12-08T12:00:00Z");
  assert.deepEqual(j.treffer.map((t) => t.id), ["a#0", "c#0"], "Titel zählt doppelt");
  assert.equal(j.treffer[0].art, "eigen"); assert.equal(j.treffer[0].adresse, "/zettel/3-der-anschluss/");
  assert.ok(gesendet.every((g) => g.pfad.startsWith("/blob/") ? g.auth === undefined : g.auth === `Bearer ${TOKEN}`), "Schlüssel nur an GitHub, nicht an die Weiterleitung");
  assert.deepEqual((await holen("/privat/suche.php?q=Anschluss&art=gespraech").then((x) => x.json())).treffer.map((t) => t.id), ["c#0"]);
  const lang = (await holen("/privat/suche.php?q=Ornament").then((x) => x.json())).treffer[0];
  assert.equal(lang.ganz, false); assert.ok(lang.text.endsWith(" …"));
  assert.equal((await holen(`/privat/suche.php?lies=${encodeURIComponent("b#0")}`).then((x) => x.json())).eintrag.text, KORPUS[1].text);
  assert.equal((await holen("/privat/suche.php?q=")).status, 400);
  gesendet = [];
  await holen("/privat/suche.php?q=Anschluss");
  assert.equal(gesendet.length, 0, "höchstens einmal am Tag bei GitHub nachsehen");
  assert.ok(existsSync(join(geheim, "privat", "korpus.index")) && !existsSync(join(geheim, "privat", "korpus.zip")));
});

test("film.php: nur angemeldet; ein Film kommt in Stücken, lässt sich fortsetzen und liegt erst vollständig auf der Website", ohne, async () => {
  const film = Buffer.alloc(5 * 1024 * 1024, 7); film.write("ftyp", 4);
  const wo = (id = "z01a", gesamt = film.length) => `/privat/film.php?id=${id}&gesamt=${gesamt}&marke=0123456789abcdef`;
  const post = (ab, body, { origin = HERKUNFT, typ = "application/octet-stream", url = wo(), mit = keks } = {}) =>
    fetch(`${basis}${url}&ab=${ab}`, { method: "POST", headers: { origin, "content-type": typ, cookie: mit }, body }).then(async (r) => ({ status: r.status, json: await r.json() }));
  assert.equal((await holen("/privat/film.php", "")).status, 401);
  assert.equal((await post(0, film.subarray(0, 100), { mit: "" })).status, 401);
  assert.equal((await post(0, film.subarray(0, 100), { origin: "https://fremd.example" })).status, 403);
  assert.equal((await post(0, film.subarray(0, 100), { typ: "text/plain" })).status, 415);
  for (const id of ["z00a", "z50a", "z01d", "../z01a", "z01a.php"]) assert.equal((await post(0, film.subarray(0, 100), { url: wo(encodeURIComponent(id)) })).status, 400, id);
  assert.equal((await post(0, film.subarray(0, 100), { url: wo("z01a", 81 * 1024 * 1024) })).status, 413, "über 80 MB");
  assert.equal((await post(0, Buffer.from("<?php echo 1; ?>"))).status, 415, "kein MP4");
  assert.equal((await post(0, Buffer.alloc(2 * 1024 * 1024 + 1, 1))).status, 413, "Stück zu gross");

  const ziel = join(filme, "z01a.mp4");
  assert.deepEqual((await post(0, film.subarray(0, 2 * 1024 * 1024))).json, { da: 2 * 1024 * 1024, fertig: false });
  assert.ok(!existsSync(ziel), "halbe Filme sind nie auf der Website");
  assert.deepEqual(await post(0, film.subarray(0, 100)).then((r) => [r.status, r.json.da]), [409, 2 * 1024 * 1024], "falsche Stelle");
  const { lade } = await import("../privat/film.js");
  let bruch = true;
  const hole = (url, opt = {}) => {
    if (bruch && opt.method === "POST") { bruch = false; return Promise.reject(new Error("Netz weg")); }
    return fetch(`${basis}/privat/${url}`, { ...opt, headers: { ...opt.headers, cookie: keks, origin: HERKUNFT } });
  };
  const stand = [];
  await lade(new Blob([film]), "z01a", { marke: "0123456789abcdef", hole, warte: async () => {}, melde: (t) => stand.push(t) });
  assert.equal(stand[0], 0.4, "macht dort weiter, wo der erste Versuch aufhörte"); assert.equal(stand.at(-1), 1);
  assert.ok(readFileSync(ziel).equals(film));
  assert.deepEqual(await holen("/privat/film.php").then((r) => r.json()).then((j) => j.filme.map((f) => [f.id, f.bytes])), [["z01a", film.length]]);
});

test("film.js: Zettel und Reel aus dem Dateinamen", async () => {
  const { kennung } = await import("../privat/film.js");
  assert.deepEqual(kennung("Z01a_der-drachen_reel.mp4"), { zettel: "01", reel: "a" });
  assert.deepEqual(kennung("reel-z49c.mp4"), { zettel: "49", reel: "c" });
  for (const n of ["film.mp4", "z50a.mp4", "z01abc.mp4", "xz01a.mp4"]) assert.equal(kennung(n), null, n);
});

test("stimme.php: wer im privaten Bereich angemeldet ist, ist es auch bei der Stimme; Abmelden dort meldet überall ab", ohne, async () => {
  assert.deepEqual(await holen("/alpha/voice/stimme.php").then((r) => r.json()), { bereit: true, angemeldet: true });
  assert.deepEqual(await holen("/alpha/voice/stimme.php", "").then((r) => r.json()), { bereit: true, angemeldet: false });
  const r = await schicken({ aktion: "abmelden" }, { pfad: "/alpha/voice/stimme.php" });
  assert.match(r.cookie, /ornament_privat=(deleted)?;/);
  keks = "";
  assert.deepEqual(await holen("/privat/zugang.php").then((r) => r.json()), { bereit: true, angemeldet: false });
});

test("Abmelden löscht das Cookie", ohne, async () => {
  await schicken({ aktion: "anmelden", passwort: PASSWORT }).catch(() => {});
  // die Sperre aus dem Test oben gilt noch: neue Adresse gibt es im Test nicht, also Sperrdatei leeren
  rmSync(join(geheim, "privat", "sperre.json"), { force: true });
  assert.equal((await schicken({ aktion: "anmelden", passwort: PASSWORT })).status, 200);
  const r = await schicken({ aktion: "abmelden" });
  assert.equal(r.status, 200); assert.match(r.cookie, /ornament_privat=(deleted)?;/);
});

test("Seite und Regeln: privat/ noindex, nicht gezählt, nicht in der Sitemap; .htaccess schickt alpha/kunst/ durchs Tor; Hypertext nicht mehr im Atelier", () => {
  const html = lies("privat/index.html");
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(!html.includes("goatcounter"), "nicht gezählt");
  assert.ok(html.includes('href="/alpha/voice/"') && html.includes('href="/alpha/kunst/"') && html.includes("X-Zettelkasten"));
  assert.match(html, /privat\.js\?v=\d+/);
  assert.ok(!lies("sitemap.xml").includes("/privat/"));
  const h = lies(".htaccess");
  assert.match(h, /RewriteRule \^alpha\/kunst\/\(\.\*\)\$ \/privat\/tor\.php\?bereich=kunst&datei=\$1 \[L,B\]/);
  for (const a of ["b/atelier/index.html", "b/en/atelier/index.html"]) assert.ok(!lies(a).includes("/alpha/kunst/"), `${a}: ohne Hypertext`);
  for (const f of ["privat/privat.js", "privat/index.html", "privat/zugang.php", "privat/suche.php", "privat/tor.php", "privat/_zugang.php", "privat/film.php", "privat/film.js"]) {
    assert.ok(!/github_pat_|ghp_[A-Za-z0-9]{20}/.test(lies(f)), `${f}: kein Schlüssel`);
  }
});

test("privat.js: «weiter» nur auf Wege dieser Website", async () => {
  globalThis.document = undefined;
  const { weiterZiel } = await import("../privat/privat.js");
  assert.equal(weiterZiel("?weiter=%2Falpha%2Fkunst%2F"), "/alpha/kunst/");
  for (const w of ["https://fremd.example/", "//fremd.example/", "/\\fremd.example", "javascript:alert(1)", "/a/../../x", ""]) assert.equal(weiterZiel(`?weiter=${encodeURIComponent(w)}`), "", w);
});

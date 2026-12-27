// Privater Bereich: einen Film für die Reel-Seite in Stücken hochladen (film.php). Bricht das Netz ab, fragt der nächste Versuch nach, wie viel
// schon da ist, und macht dort weiter; die Marke aus Name, Grösse und Änderungszeit sagt, dass es dieselbe Datei ist.
const STUECK = 2 * 1024 * 1024, MAX = 80 * 1024 * 1024;
const $ = (id) => document.getElementById(id);

/** Kennung aus dem Dateinamen: «Z01a_reel.mp4» → { zettel: "01", reel: "a" } */
export function kennung(name) {
  const m = /(?:^|[^a-z0-9])z(0[1-9]|[1-4]\d)([abc])(?![a-z0-9])/i.exec(name);
  return m ? { zettel: m[1], reel: m[2].toLowerCase() } : null;
}

async function markeVon(datei) {
  const roh = new TextEncoder().encode(`${datei.name}|${datei.size}|${datei.lastModified}`);
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", roh))].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function lade(datei, id, { marke, melde = () => {}, hole = fetch, warte = (ms) => new Promise((ok) => setTimeout(ok, ms)) }) {
  const basis = `film.php?id=${id}&gesamt=${datei.size}&marke=${marke}`;
  const frage = async (url, opt) => { const r = await hole(url, { credentials: "same-origin", ...opt }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
  let da = null, fehl = 0;
  while (true) {
    let r;
    try {
      if (da === null) { r = await frage(basis); if (r.status === 200) { da = r.json.da; melde(da / datei.size); continue; } }
      else r = await frage(`${basis}&ab=${da}`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: datei.slice(da, da + STUECK) });
    } catch { r = { status: 0, json: {} }; }
    if (r.status === 200) { da = r.json.da; fehl = 0; melde(da / datei.size); if (r.json.fertig) return; continue; }
    if (r.status === 409) { da = r.json.da; if (++fehl > 4) throw new Error("Der Upload kam durcheinander. Bitte noch einmal auf «Hochladen» tippen."); continue; }
    if (r.status && r.status < 500) throw Object.assign(new Error(r.json.fehler ?? "Das Hochladen ging nicht."), { status: r.status });
    if (++fehl > 4) throw new Error(r.json.fehler ?? "Das Netz ist weg. Später noch einmal auf «Hochladen» tippen, es geht dort weiter.");
    da = null;   // nachfragen, was angekommen ist
    await warte(1000 * 2 ** (fehl - 1));
  }
}

async function liste() {
  const r = await fetch("film.php", { credentials: "same-origin" }).then((x) => (x.ok ? x.json() : { filme: [] })).catch(() => ({ filme: [] }));
  $("filmliste").replaceChildren(...r.filme.map((f) => {
    const li = document.createElement("li"), a = document.createElement("a");
    a.href = `/b/reels/filme/${f.id}.mp4?v=${Date.parse(f.zeit)}`; a.target = "_blank"; a.rel = "noopener"; a.textContent = f.id.replace("z", "Z");
    const zeile = document.createElement("span"); zeile.append(a, ` · ${(f.bytes / 1048576).toFixed(1)} MB · ${new Date(f.zeit).toLocaleDateString("de-CH")}`); li.append(zeile);
    return li;
  }));
}

function verbinden() {
  document.addEventListener("privat-offen", liste);
  $("film").addEventListener("change", () => {
    const k = kennung($("film").files[0]?.name ?? "");
    if (k) { $("filmzettel").value = k.zettel; $("filmreel").value = k.reel; }
  });
  $("filmform").addEventListener("submit", async (e) => {
    e.preventDefault();
    const datei = $("film").files[0]; if (!datei) return;
    const st = $("filmstand"), balken = $("filmbalken"), knopf = e.target.querySelector("button");
    const id = `z${$("filmzettel").value}${$("filmreel").value}`, name = id.replace("z", "Z");
    const sage = (t, fehler = false) => { st.textContent = t; st.classList.toggle("fehler", fehler); };
    if (datei.size > MAX) { sage("Der Film ist grösser als 80 MB. Bitte die Download-Fassung nehmen.", true); return; }
    knopf.disabled = true; balken.hidden = false; balken.value = 0; sage(`${name} wird hochgeladen. Bitte die Seite offen lassen.`);
    try {
      await lade(datei, id, { marke: await markeVon(datei), melde: (t) => { balken.value = Math.round(t * 100); } });
      sage(`${name} ist auf dem Webspace.`); e.target.reset();
    } catch (f) { sage(f.status === 401 ? "Bitte die Seite neu laden und wieder anmelden." : f.message, true); }
    knopf.disabled = false; balken.hidden = true;
    liste();
  });
}

if (typeof document !== "undefined" && document.getElementById("filmform")) verbinden();

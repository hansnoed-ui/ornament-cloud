// Serverseitige Ablage. Nur beim ausdrücklichen Kopieren wechselt eine Karte ihren Speicherort.
const basis = "/privat/lab-studio.php";
const schritt = 1024 * 1024;
const max = 512 * schritt;

async function antwort(pfad, body, typ) {
  const r = await fetch(basis + pfad, {
    credentials: "same-origin",
    cache: "no-store",
    ...(body ? { method: "POST", headers: { "Content-Type": typ }, body } : {}),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok || !data)
    throw new Error(data?.fehler || "Hostpoint ist nicht erreichbar. Bitte Verbindung und Anmeldung prüfen.");
  return data;
}
export function mediumURL(a) {
  return basis + "?" + new URLSearchParams({ karte: a.karte, datei: a.blob });
}

export async function dateiHolen(a) {
  if (a.file) return a.file;
  const res = await fetch(a.blob ? mediumURL(a) : a.url, { cache: "no-store" });
  if (!res.ok || res.redirected || res.headers.get("content-type")?.startsWith("text/html"))
    throw new Error("Medium nicht verfügbar. Bitte Anmeldung prüfen.");
  const blob = await res.blob();
  if (a.blob && blob.size !== a.size) throw new Error("Medium unvollständig.");
  const beispiel = a.url && /\.webp$/.test(a.url);
  return new File([blob], beispiel ? a.name + ".webp" : a.name, { type: beispiel ? "image/webp" : a.mime || blob.type });
}

async function hochladen(karte, file, art, melden) {
  if (!file.size || file.size > max) throw new Error("Hostpoint übernimmt Dateien von 1 Byte bis 512 MB.");
  let datei = "";
  for (let teil = 0; teil < file.size; teil += schritt) {
    const pfad = "?" + new URLSearchParams({ karte, teil, datei });
    const ende = Math.min(file.size, teil + schritt);
    const r = await antwort(pfad, file.slice(teil, ende), "application/octet-stream");
    datei = r.datei;
    melden("Übertragung · " + Math.floor((100 * ende) / file.size) + " %");
  }
  return { blob: datei, size: file.size, mime: art === "archive" ? "application/zip" : file.type };
}
function mitKarte(e) {
  for (const v of e.variants) for (const a of v.assets) if (a.blob) a.karte = e.id;
  return e;
}
export function hostpoint(beispiele, melden = () => {}) {
  return {
    async liste() {
      const { karten } = await antwort("");
      const m = new Map(beispiele.map((e) => [e.id, e]));
      for (const e of karten) {
        if (e.deleted) m.delete(e.id);
        else m.set(e.id, mitKarte(e));
      }
      return [...m.values()];
    },
    async speichern(e, loeschen = false) {
      const payload = { rev: e.rev, loeschen };
      if (!loeschen) {
        const gesendet = new Map();
        const variants = [];
        for (const v of e.variants) {
          const assets = [];
          for (const { file, karte, ...a } of v.assets) {
            if (file) {
              if (!gesendet.has(file)) gesendet.set(file, await hochladen(e.id, file, a.kind, melden));
              Object.assign(a, gesendet.get(file));
            }
            assets.push(a);
          }
          variants.push({ ...v, assets });
        }
        payload.eintrag = { ...e, variants };
      }
      melden("Wird gespeichert …");
      const data = await antwort("?karte=" + encodeURIComponent(e.id), JSON.stringify(payload), "application/json");
      return data.deleted ? undefined : mitKarte(data);
    },
  };
}

// Eine Kopie erhält eigene Kennungen. So bleiben spätere Änderungen und Löschungen unabhängig.
export async function kopie(e) {
  const id = crypto.randomUUID(),
    neu = structuredClone(e),
    ids = new Map(),
    geladen = new Map();
  neu.id = id;
  neu.rev = 0;
  neu.title = e.title.slice(0, 151) + " · Kopie";
  for (const v of neu.variants) {
    ids.set(v.id, crypto.randomUUID());
    v.id = ids.get(v.id);
    for (const a of v.assets)
      if (a.blob) {
        if (!geladen.has(a.blob)) geladen.set(a.blob, await dateiHolen(a));
        a.file = geladen.get(a.blob);
        for (const k of ["blob", "size", "karte", "mime"]) delete a[k];
      }
  }
  for (const d of neu.decisions)
    for (const b of d.bezug || []) {
      if (b.eintrag === e.id) {
        b.eintrag = id;
        b.variante = ids.get(b.variante) || b.variante;
      }
    }
  return neu;
}

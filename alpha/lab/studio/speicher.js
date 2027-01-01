// Etappe 1. Nur diese Schnittstelle kennt IndexedDB. Dateien bleiben als Blobs im Datensatz.
// Jeder Schreibvorgang prüft die Revision und schreibt alle Änderungen in einer Transaktion.
export function pruefeRevision(alt, neu) {
  if ((alt?.rev ?? 0) !== neu.rev)
    throw new Error("Der Eintrag wurde in einem anderen Tab geändert. Bitte Notizen sichern und neu laden.");
}

export async function oeffnen(beispiele) {
  const db = await new Promise((ok, fehler) => {
    const r = indexedDB.open("ornament-lab-studio", 1);
    r.onupgradeneeded = () => {
      const t = r.result.createObjectStore("eintraege", { keyPath: "id" });
      for (const e of beispiele) t.add(e);
    };
    r.onerror = () => fehler(r.error);
    r.onsuccess = () => ok(r.result);
  });
  db.onversionchange = () => db.close();
  function aktion(modus, arbeit) {
    return new Promise((ok, fehler) => {
      const tx = db.transaction("eintraege", modus);
      let wert, grund;
      tx.oncomplete = () => ok(wert);
      tx.onabort = () => fehler(grund || tx.error || new Error("Speichern fehlgeschlagen."));
      const stop = (e) => {
        grund = e;
        tx.abort();
      };
      arbeit(
        tx.objectStore("eintraege"),
        (x) => {
          wert = x;
        },
        stop,
      );
    });
  }
  return {
    liste: () =>
      aktion("readonly", (t, fertig) => {
        const r = t.getAll();
        r.onsuccess = () => fertig(r.result);
      }),
    speichern: (e, entfernen = false) =>
      aktion("readwrite", (t, fertig, stop) => {
        const r = t.get(e.id);
        r.onsuccess = () => {
          try {
            pruefeRevision(r.result, e);
            if (entfernen) {
              t.delete(e.id);
              return;
            }
            const neu = { ...e, rev: e.rev + 1, updated: Date.now() };
            t.put(neu);
            fertig(neu);
          } catch (err) {
            stop(err);
          }
        };
      }),
  };
}

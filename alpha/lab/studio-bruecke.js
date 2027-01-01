// Die Werkstatt bekommt nur das gewählte Material. Ein eigener Nachrichtenkanal
// verbindet genau diese zwei Fenster. Es gibt keine Projekt- oder Medien-URL im Link.
export function werkstattStarten(laden, empfangen, fehler) {
  const id = crypto.randomUUID();
  const tab = window.open("../#studio-" + id, "_blank");
  if (!tab) return fehler(new Error("Bitte für das Studio einen neuen Tab erlauben."));
  const warten = setTimeout(() => {
    removeEventListener("message", bereit);
    fehler(new Error("Die Werkstatt hat nicht geantwortet. Bitte erneut öffnen."));
  }, 30000);
  async function bereit(ev) {
    if (ev.origin !== location.origin || ev.source !== tab || ev.data?.studio !== id) return;
    clearTimeout(warten);
    removeEventListener("message", bereit);
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = async ({ data }) => {
      if (!(data?.archiv instanceof File)) return;
      try {
        await empfangen(data);
        port1.postMessage({ ok: true });
      } catch (err) {
        port1.postMessage({ fehler: err.message });
      }
    };
    try {
      const start = await laden();
      tab.postMessage({ studio: id, start }, location.origin, [port2]);
    } catch (err) {
      port1.close();
      tab.postMessage({ studio: id, fehler: err.message }, location.origin);
      fehler(err);
    }
  }
  addEventListener("message", bereit);
}

export function studioAnschluss({ starten, packen, status }) {
  const id = location.hash.match(/^#studio-([a-f0-9-]{36})$/)?.[1];
  if (!id || !window.opener) return;
  history.replaceState(null, "", location.pathname + location.search);
  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.className = "knopf voll";
  knopf.disabled = true;
  knopf.textContent = "Studio wird verbunden …";
  document.querySelector(".projekt").append(knopf);
  const frist = setTimeout(() => {
    removeEventListener("message", annehmen);
    knopf.remove();
    status("Studio nicht erreichbar. Du kannst das Projekt lokal speichern.", null, true);
  }, 60000);
  async function annehmen(ev) {
    if (ev.origin !== location.origin || ev.source !== window.opener || ev.data?.studio !== id) return;
    clearTimeout(frist);
    removeEventListener("message", annehmen);
    const kanal = ev.ports[0];
    try {
      if (ev.data.fehler || !kanal) throw new Error(ev.data.fehler || "Studio nicht verbunden.");
      await starten(ev.data.start);
    } catch (err) {
      knopf.remove();
      status(err.message, null, true);
      return;
    }
    knopf.textContent = "Als Variante ins Studio";
    knopf.disabled = false;
    let zeit;
    const ende = (fehler) => {
      clearTimeout(zeit);
      knopf.disabled = false;
      status(fehler || "Entwurf im Studio geöffnet. Bitte dort prüfen und speichern.", null, Boolean(fehler));
    };
    kanal.onmessage = ({ data }) => ende(data.fehler);
    knopf.onclick = async () => {
      knopf.disabled = true;
      try {
        if (!window.opener || window.opener.closed)
          throw new Error("Das Studio ist geschlossen. Projekt lokal speichern und im Studio anhängen.");
        const daten = await packen();
        kanal.postMessage(daten);
        zeit = setTimeout(
          () => ende("Keine Bestätigung. Bitte den Studio-Tab prüfen oder das Projekt lokal speichern."),
          60000,
        );
        status("Zum Studio-Tab wechseln und dort die Variante speichern.");
        window.opener.focus();
      } catch (err) {
        ende(err.message);
      }
    };
  }
  addEventListener("message", annehmen);
  window.opener.postMessage({ studio: id }, location.origin);
}

// Hell oder dunkel (8. Dezember 2026, Christian: «Flieder, live»). Seit 10. Dezember 2026 ist hell (Flieder) der Standard (Christian: «bitte die
// helle version der website als default»), vorher Nachtblau. Wer im Kopf auf den Schalter tippt, bekommt Nachtblau, und die Wahl bleibt in diesem
// Browser gespeichert; eine früher gespeicherte Wahl gilt weiter. Die Seiten kommen schon hell aus dem Bau (data-theme="light" auf <html>, dunkle
// Bildquellen mit media="not all"), darum blitzt ohne Wahl nichts auf. Läuft im <head> vor dem ersten Bild, damit auch «dunkel» nicht hell aufblitzt,
// darum ein gewöhnliches Skript, kein Modul. Bilder mit heller und dunkler Fassung (<picture><source srcset="…-dunkel…">) zeigen im Hellen die helle:
// eine <source> mit media="not all" trifft nie zu, dann nimmt der Browser das <img>.
(() => {
  const SCHLUESSEL = "ornament-thema", FARBE = { hell: "#e9e2f7", dunkel: "#121b30" };
  const html = document.documentElement;
  const gespeichert = () => { try { return localStorage.getItem(SCHLUESSEL); } catch { return null; } };
  const bilder = (hell) => {
    for (const q of document.querySelectorAll('picture > source[srcset*="-dunkel"]')) hell ? q.setAttribute("media", "not all") : q.removeAttribute("media");
  };
  const setzen = (thema) => {
    const hell = thema === "hell";
    hell ? html.setAttribute("data-theme", "light") : html.removeAttribute("data-theme");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", FARBE[hell ? "hell" : "dunkel"]);
    bilder(hell);
    for (const k of document.querySelectorAll("button.thema")) k.setAttribute("aria-pressed", String(hell));
  };
  const thema = () => (gespeichert() === "dunkel" ? "dunkel" : "hell");
  setzen(thema());
  document.addEventListener("DOMContentLoaded", () => {
    setzen(thema());
    for (const k of document.querySelectorAll("button.thema")) k.addEventListener("click", () => {
      const neu = html.getAttribute("data-theme") === "light" ? "dunkel" : "hell";
      try { localStorage.setItem(SCHLUESSEL, neu); } catch {}
      setzen(neu);
    });
  });
})();

// Reels (/reels/, 27. Dezember 2026): Ein Tipp auf das Titelbild setzt den Film an seine Stelle und spielt ihn ab. Ohne Skript öffnet der Link die Datei.
// Es läuft immer nur ein Film; die Karte des laufenden Films nimmt die ganze Breite ein.
const buehne = document.querySelector(".reels");

function spiele(a) {
  const karte = a.closest(".reel"), bild = a.querySelector("img");
  const film = document.createElement("video");
  Object.assign(film, { src: a.href, poster: bild.currentSrc || bild.src, controls: true, playsInline: true, width: 1080, height: 1350 });
  film.setAttribute("aria-label", karte.querySelector(".reel-titel").textContent);
  film.addEventListener("play", () => { for (const v of buehne.querySelectorAll("video")) if (v !== film) v.pause(); });
  film.addEventListener("error", () => { karte.querySelector(".reel-meldung").hidden = false; });
  karte.classList.add("offen");
  a.replaceWith(film);
  film.play().catch(() => {});   // verweigert der Browser den Start, bleiben die Bedienknöpfe
  film.focus({ preventScroll: true });
  karte.scrollIntoView({ block: "nearest" });
}

buehne?.addEventListener("click", (e) => {
  const a = e.target.closest?.("a.reel-bild");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  spiele(a);
});

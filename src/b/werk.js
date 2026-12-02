// Werkseite (tools/b-werke.mjs, 2. Dezember 2026): Bilder wechseln, Reservation anzeigen, Anfrage senden.
// Die Anfrage geht an /werke/anfrage.php (b/werke/anfrage.php); klappt das nicht, öffnet sich die Mail mit denselben Angaben.
const galerie = document.querySelector("[data-werk-galerie]");
if (galerie) {
  const haupt = galerie.querySelector(".werk-haupt"), img = haupt.querySelector("img");
  galerie.querySelectorAll(".werk-daumen button").forEach((b) => b.addEventListener("click", () => {
    img.removeAttribute("srcset");
    img.src = b.dataset.klein; img.alt = b.dataset.alt; haupt.href = b.dataset.gross;
    galerie.querySelectorAll(".werk-daumen button").forEach((x) => x.setAttribute("aria-current", x === b ? "true" : "false"));
  }));
}

const form = document.querySelector(".werk-anfrage");
if (form) {
  const de = form.dataset.sprache !== "en";
  const T = de
    ? { sendet: "Wird gesendet …", gesendet: "Danke. Die Anfrage ist angekommen; du hörst innert eines Tages von mir.", res: (bis) => `Danke. Das Werk ist bis ${bis} für dich reserviert; du hörst innert eines Tages von mir.`, fehler: "Das hat nicht geklappt. Schick die Anfrage bitte per Mail: ", mail: "Per Mail schicken", reserviert: "Reserviert" }
    : { sendet: "Sending …", gesendet: "Thank you. Your enquiry has arrived; you will hear from me within a day.", res: (bis) => `Thank you. The work is reserved for you until ${bis}; you will hear from me within a day.`, fehler: "That did not work. Please send your enquiry by email: ", mail: "Send by email", reserviert: "Reserved" };
  const antwort = form.querySelector(".werk-antwort"), knopf = form.querySelector('button[type="submit"]');
  const zeit = (iso) => new Date(iso).toLocaleString(de ? "de-CH" : "en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const zeigeReserviert = () => {
    form.querySelector("[data-reserviert-hinweis]").hidden = false;
    const s = document.querySelector(".werk-status");
    if (s && s.dataset.status === "verfuegbar") { s.dataset.status = "reserviert"; s.querySelector(".werk-status-text").textContent = T.reserviert; }
  };
  fetch(`/werke/anfrage.php?status=${encodeURIComponent(form.dataset.werk)}`, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.reserviert) zeigeReserviert(); }).catch(() => {});

  const mailto = () => {
    const d = new FormData(form);
    const text = `${d.get("nachricht")}\n\n${d.get("name")}\n${d.get("land")}${d.get("reservieren") ? (de ? "\n\nBitte für 48 Stunden reservieren." : "\n\nPlease reserve for 48 hours.") : ""}`;
    return form.dataset.mailto.replace(/&body=.*$/, `&body=${encodeURIComponent(text)}`);
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    knopf.disabled = true; antwort.textContent = T.sendet;
    const d = Object.fromEntries(new FormData(form));
    try {
      const r = await fetch("/werke/anfrage.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, werk: form.dataset.werk, sprache: form.dataset.sprache }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.fehler || r.status);
      antwort.textContent = j.reserviertBis ? T.res(zeit(j.reserviertBis)) : T.gesendet;
      if (j.reserviertBis) zeigeReserviert();
      form.querySelectorAll("input, textarea").forEach((x) => { x.disabled = true; });
    } catch {
      antwort.textContent = T.fehler;
      const a = document.createElement("a"); a.href = mailto(); a.textContent = T.mail; antwort.append(a);
      knopf.disabled = false;
    }
  });
}

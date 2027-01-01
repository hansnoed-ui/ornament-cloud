// Gemeinsame Funktionen für Übersicht, Vergleich und Export.
export const datum = (n) => new Date(n).toLocaleDateString("de-CH", { day: "2-digit", month: "long", year: "numeric" });
export const eindeutig = (a) => [...new Set(a.map((s) => s.trim()).filter(Boolean))];
export const links = (v) => eindeutig(v.links.split("\n"));
export function linkGueltig(s) {
  try {
    return /^https?:\/\//i.test(s) && ["https:", "http:"].includes(new URL(s).protocol);
  } catch {
    return false;
  }
}
export function auswahl(alle, f) {
  const q = f.suche.trim().toLowerCase();
  return alle
    .filter((e) => {
      if ((f.fav && !e.fav) || ["project", "status", "type"].some((k) => f[k] && f[k] !== e[k])) return false;
      return (
        !q ||
        [
          e.title,
          e.description,
          e.project,
          e.status,
          e.type,
          ...e.tools,
          ...e.variants.flatMap((v) => [
            v.name,
            v.notes,
            v.questions,
            v.steps,
            v.links,
            ...v.assets.flatMap((a) => [a.name, a.projekt?.titel]),
          ]),
          ...e.decisions.flatMap((d) => [d.choice, d.reason, d.context]),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    })
    .sort((a, b) =>
      f.sort === "Titel A–Z"
        ? a.title.localeCompare(b.title, "de")
        : f.sort === "Projekt"
          ? a.project.localeCompare(b.project, "de")
          : b.updated - a.updated,
    );
}
export function variante(e, v) {
  let n = e.variants.length + 1;
  while (e.variants.some((x) => x.name === "Variante " + n)) n++;
  return { ...v, id: crypto.randomUUID(), name: "Variante " + n, assets: [...v.assets] };
}
export function entscheiden(a, b, wahl, grund, zeigen) {
  if (!grund.trim() || !wahl || a.v.id === b.v.id)
    throw new Error("Zwei Varianten, Auswahl und Begründung sind erforderlich.");
  const { e, v } = wahl === "B" ? b : a;
  const einzeln = ["A", "B"].includes(wahl);
  const d = {
    date: Date.now(),
    id: crypto.randomUUID(),
    reason: grund.trim(),
    context: `A: ${a.e.title} · ${a.v.name} / B: ${b.e.title} · ${b.v.name}`,
    choice: einzeln ? `Weiter mit ${wahl} · ${v.name}` : wahl,
    auswahl: wahl,
    bezug: [a, b].map((p) => ({ eintrag: p.e.id, variante: p.v.id, revision: p.e.rev })),
  };
  return {
    ...e,
    decisions: [d, ...e.decisions],
    variants: zeigen && einzeln ? [v, ...e.variants.filter((x) => x !== v)] : e.variants,
  };
}
export function markdown(e) {
  const t = ["# " + e.title, [e.project, e.type, e.status].join(" · "), e.description, "Werkzeuge: " + e.tools.join(", ")];
  for (const v of e.variants)
    t.push(
      "## " + v.name,
      v.notes,
      "### Nächste Schritte",
      v.steps,
      "### Offene Fragen",
      v.questions,
      "### Medien und Links",
      ...v.assets.map((a) => "- " + a.name + (a.projekt ? " (LAB-Projekt " + a.projekt.id + ")" : "")),
      ...links(v),
    );
  if (e.decisions.length)
    t.push("## Entscheidungen", ...e.decisions.map((d) => [datum(d.date), d.context, d.choice, d.reason].join("\n\n")));
  return t.filter(Boolean).join("\n\n");
}

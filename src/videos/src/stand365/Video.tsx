// «Stand 365»: Erklärvideo zum Arbeitsstand von ornament.cloud/365 (24. Dezember 2026), 4:5 und 9:16, mit Musik.
// Alles läuft im Takt von «Low Tide Dub»: 153,85 Schläge je Minute, ein Takt = 1,56 s = 46,8 Bilder.
// Anfang und Schluss gehören zum Projekt (Christian, 24.12.2026): Am Anfang zeichnet sich das Zeichen der Sammlung, am Schluss stehen 365 davon.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Grund, klemm, weich } from "../vorlage/Bausteine";
import { SANS, SERIF } from "../vorlage/stil";
import DATEN from "./data/stand.json";

export const TAKT = 46.8;
const t = (takte: number) => Math.round(takte * TAKT);
const PLAN = { titel: 2, idee: 7, sand: 12, druck: 20, uebung: 28, zahlen: 38, finden: 46, buecher: 52, neu: 58, weiter: 64, adresse: 71, outro: 75, ende: 80 };
export const T = { ende: t(PLAN.ende) };

// ---------- Masse je Format (Breite immer 1080) ----------
const HOCH = {
  h: 1920, oben: 170, fenster: 560, titelFenster: 720, sandOben: -330, druckOben: 0,
  intro: { mitte: 760, groesse: 600, text: 1200 },
  linie: { y: 1010, reihe: 1380, abstand: 190 },
  uebung: { titel: 92, schritt: 62, arm: 1040, blatt: 1180, unten: 1800, reihe: 1290, abstand: 132 },
  zahlen: { spalten: 77, oben: 700, zahl: 210, text: 66 },
  buecher: { y: 912, abstand: 124, hoch: 70, streuung: 40 },
  neu: { vorher: 720, heute: 1050, polster: 80, gross: 80 },
  weiter: { y: 330, abstand: 440 },
  adresse: { bild: 60, feld: 1160, polster: 90 },
  outro: { mitte: 740, radius: 440, text: 1330 },
};
const VIER: typeof HOCH = {
  h: 1350, oben: 90, fenster: 430, titelFenster: 640, sandOben: -650, druckOben: -40,
  intro: { mitte: 520, groesse: 560, text: 880 },
  linie: { y: 700, reihe: 1010, abstand: 140 },
  uebung: { titel: 80, schritt: 56, arm: 770, blatt: 880, unten: 1310, reihe: 960, abstand: 90 },
  zahlen: { spalten: 88, oben: 530, zahl: 180, text: 60 },
  buecher: { y: 700, abstand: 86, hoch: 46, streuung: 28 },
  neu: { vorher: 440, heute: 700, polster: 56, gross: 76 },
  weiter: { y: 230, abstand: 380 },
  adresse: { bild: -50, feld: 900, polster: 70 },
  outro: { mitte: 505, radius: 410, text: 1010 },
};
export const MASSE = { vier: VIER, hoch: HOCH };
export type Format = keyof typeof MASSE;
const Mass = React.createContext(VIER);
const useMass = () => React.useContext(Mass);

// Farbfelder der Website (365/zeichen.js, 365/stil.css)
const NACHT = "#121b30", FLIEDER = "#cbb9f2", PAPIER = "#e9e2f7", HELL = "#f6f2fd", TINTE = "#1a2442", FADEN = "#3a3fc8", WEIN = "#8f2039";
const ABT: Record<string, string> = {
  ankommen: "#cbb9f2", ornament: "#5a60d8", bedeutung: "#f3eefd", sprache: "#93c4de", farbe: "#cb5038", material: "#a5806a", bewegung: "#e4bb48",
  koerper: "#f0b9c8", klang: "#6f86c4", geruch: "#3f9a85", traum: "#7a6cd0", anteile: "#c44a66", zuzweit: "#a9d8c5", gruppe: "#f0cf78", ort: "#5fa67f",
  schauen: "#dd6a50", medien: "#c1dfee", schwere: "#8c92b4", kindheit: "#ee9379", lagen: "#b2a0e4", team: "#dad5e8",
};
const bild = (n: string) => staticFile(`stand365/${n}`);
const ein = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { ...klemm, easing: weich });

// ---------- Das Zeichen der Sammlung: das erste Vorlagezeichen der Website (wie auf der Vorschaukarte, website/karte/sand.js) ----------
const ZEICHEN: [number, number][][] = [
  [[0.12, 0.86], [0.16, 0.5], [0.36, 0.22], [0.64, 0.2], [0.8, 0.4], [0.7, 0.6], [0.5, 0.58], [0.46, 0.42]],
  [[0.3, 0.9], [0.52, 0.8], [0.86, 0.84]],
];
/** Glatte Linie durch die Punkte (Catmull-Rom), um die Mitte des Zeichens gelegt und auf g Pixel vergrössert */
const zeichenPfad = (g: number) => ZEICHEN.map((p) => {
  const r: string[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j <= 14; j++) {
      const u = j / 14, u2 = u * u, u3 = u2 * u;
      const q = [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3));
      r.push(`${((q[0] - 0.49) * g).toFixed(1)} ${((q[1] - 0.55) * g).toFixed(1)}`);
    }
  }
  return "M" + r.join("L");
});
/** Linie, die sich zeichnet (p von 0 bis 1) */
const Strich: React.FC<{ d: string; p: number; farbe: string; breite: number }> = ({ d, p, farbe, breite }) => (
  p <= 0 ? null : <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={farbe} strokeWidth={breite} strokeLinecap="round" strokeLinejoin="round" />
);

/** Szene: ein Farbfeld, das sich von unten über das vorige schiebt */
const Szene: React.FC<{ von: number; bis: number; grund: string; tinte: string; children: React.ReactNode }> = ({ von, bis, grund, tinte, children }) => (
  <Sequence from={t(von)} durationInFrames={t(bis) - t(von) + 16} layout="none">
    <Feld grund={grund} tinte={tinte}>{children}</Feld>
  </Sequence>
);
const Feld: React.FC<{ grund: string; tinte: string; children: React.ReactNode }> = ({ grund, tinte, children }) => {
  const f = useCurrentFrame();
  const zu = interpolate(f, [0, 16], [100, 0], { ...klemm, easing: Easing.inOut(Easing.cubic) });
  return <AbsoluteFill style={{ backgroundColor: grund, color: tinte, clipPath: `inset(${zu}% 0 0 0)` }}>{children}</AbsoluteFill>;
};
/** Satz in Newsreader, steigt beim Erscheinen leicht auf */
const Satz: React.FC<{ ab: number; bis?: number; groesse?: number; stil?: React.CSSProperties; children: React.ReactNode }> = ({ ab, bis, groesse = 88, stil, children }) => {
  const f = useCurrentFrame(), o = ein(f, ab), weg = bis ? interpolate(f, [bis - 10, bis], [1, 0], klemm) : 1;
  return (
    <div style={{ fontFamily: SERIF, fontWeight: 350, fontSize: groesse, lineHeight: 1.1, letterSpacing: "-0.015em", textWrap: "balance", opacity: o * weg, translate: `0 ${(1 - o) * 30}px`, ...stil }}>{children}</div>
  );
};
const Oben: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top: useMass().oben, display: "flex", flexDirection: "column", gap: 34 }}>{children}</div>
);
/** Bild unter dem Text, ganze Breite */
const Fenster: React.FC<{ oben: number; children: React.ReactNode }> = ({ oben, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: oben, bottom: 0, overflow: "hidden" }}>{children}</div>
);
const Flaeche: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={useMass().h} style={{ position: "absolute" }}>{children}</svg>;
const marke: React.CSSProperties = { fontFamily: SANS, fontWeight: 500, letterSpacing: 0 };

// ---------- Anfang und Schluss ----------
/** Anfang: Das Zeichen der Sammlung zeichnet sich, darunter der Name */
const Anfang: React.FC = () => {
  const f = useCurrentFrame(), m = useMass().intro, [a, b] = React.useMemo(() => zeichenPfad(m.groesse), [m.groesse]);
  return (
    <AbsoluteFill style={{ backgroundColor: PAPIER, color: TINTE }}>
      <Flaeche>
        <g transform={`translate(540 ${m.mitte})`}>
          <Strich d={a} p={interpolate(f, [6, 46], [0, 1], { ...klemm, easing: Easing.inOut(Easing.quad) })} farbe={TINTE} breite={20} />
          <Strich d={b} p={interpolate(f, [48, 60], [0, 1], { ...klemm, easing: Easing.out(Easing.quad) })} farbe={TINTE} breite={20} />
        </g>
      </Flaeche>
      <div style={{ position: "absolute", left: 0, right: 0, top: m.text, textAlign: "center" }}>
        <Satz ab={34} groesse={104}>365 Interventionen</Satz>
        <Satz ab={46} groesse={40} stil={{ ...marke, marginTop: 26, color: FADEN }}>Arbeitsstand vom 24. Dezember 2026</Satz>
      </div>
    </AbsoluteFill>
  );
};

/** Schluss: 365 Zeichen, je Hauptübung eines, in der Farbe ihrer Abteilung, von innen nach aussen gelegt wie die Kerne einer Sonnenblume */
const KERN = DATEN.punkte.filter((p) => p >= 100).map((p) => ABT[DATEN.abteilungen[p % 100]]);
const KLEIN = zeichenPfad(42);
const Schluss: React.FC = () => {
  const f = useCurrentFrame(), m = useMass().outro, c = m.radius / Math.sqrt(KERN.length);
  return (
    <>
      <Flaeche>
        <g transform={`translate(540 ${m.mitte}) rotate(${(f * 0.035).toFixed(3)})`}>
          {KERN.map((farbe, i) => {
            const k = interpolate(f, [10 + (i / KERN.length) ** 0.75 * 105, 22 + (i / KERN.length) ** 0.75 * 105], [0, 1], { ...klemm, easing: weich });
            if (k === 0) return null;
            const w = i * 2.39996323, r = c * Math.sqrt(i + 0.5);
            return (
              <g key={i} transform={`translate(${(Math.cos(w) * r).toFixed(1)} ${(Math.sin(w) * r).toFixed(1)}) rotate(${((w * 180) / Math.PI + 90).toFixed(1)}) scale(${k.toFixed(3)})`} fill="none" stroke={farbe} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
                <path d={KLEIN[0]} /><path d={KLEIN[1]} />
              </g>
            );
          })}
        </g>
      </Flaeche>
      <div style={{ position: "absolute", left: 0, right: 0, top: m.text, textAlign: "center" }}>
        <Satz ab={96} groesse={104}>365 Interventionen</Satz>
        <Satz ab={116} groesse={42} stil={{ ...marke, marginTop: 30, letterSpacing: "0.08em", color: FLIEDER }}>ornament.cloud</Satz>
      </div>
    </>
  );
};

// ---------- Szenen ----------
const Titel: React.FC = () => {
  const f = useCurrentFrame(), m = useMass();
  return (
    <>
      <Fenster oben={m.titelFenster}><Img src={bild("druck-03.png")} style={{ width: 1080, scale: String(1.02 + f * 0.0004), opacity: ein(f, 6, 24) }} /></Fenster>
      <Oben>
        <Satz ab={12} groesse={104} stil={{ lineHeight: 1.02 }}>Wo die Sammlung heute steht</Satz>
        <Satz ab={28} groesse={50} stil={{ lineHeight: 1.28 }}>«365 Interventionen» ist eine Sammlung von Übungen der Kunst- und Gestaltungstherapie. Dieses Video zeigt dir, was schon da ist.</Satz>
      </Oben>
    </>
  );
};

/** Eine Linie verknäuelt sich, bleibt stehen und findet dann als Ornament weiter */
const linie = (m: typeof HOCH.linie) => {
  const p: [number, number][] = [];
  for (let i = 0; i <= 60; i++) p.push([-20 + i * 6.4, m.y + Math.sin(i / 9) * 16]);
  const [sx, sy] = p[p.length - 1];
  for (let i = 1; i <= 420; i++) {
    const w = i / 420, r = 150 * Math.sin(Math.PI * Math.min(1, w * 1.02)) + 8;
    p.push([sx + 170 * Math.min(1, w * 3) + Math.sin(i * 0.115) * r * Math.cos(i * 0.021), sy + Math.sin(i * 0.083 + 0.4) * r]);
  }
  const knoten = p.length, [kx, ky] = p[p.length - 1];
  for (let i = 1; i <= 40; i++) { const w = i / 40; p.push([kx + (1130 - kx) * w, ky + (m.y - ky) * w - Math.sin(w * Math.PI) * 40]); }
  for (let reihe = 0; reihe < 3; reihe++) {
    const y = m.reihe + reihe * m.abstand, hin = reihe % 2 ? 1 : -1;
    for (let i = 0; i <= 300; i++) {
      const w = i / 300, a = w * Math.PI * 2 * 7;
      p.push([540 + hin * (-600 + 1200 * w) + Math.sin(a) * 74 * hin, y - (1 - Math.cos(a)) * 62]);
    }
  }
  return { p, knoten };
};
const Idee: React.FC = () => {
  const f = useCurrentFrame(), b = t(2.5), m = useMass().linie, L = React.useMemo(() => linie(m), [m]);
  const n = f < b ? interpolate(f, [4, b - 14], [2, L.knoten], { ...klemm, easing: Easing.out(Easing.quad) })
    : interpolate(f, [b, t(5)], [L.knoten, L.p.length], { ...klemm, easing: Easing.inOut(Easing.quad) });
  const d = "M" + L.p.slice(0, Math.floor(n)).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  return (
    <>
      <Flaeche><path d={d} fill="none" stroke="#343ab8" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" /></Flaeche>
      <Oben>
        <div style={{ position: "relative" }}>
          <Satz ab={8} bis={b + 2}>Manchmal geht es nicht weiter, weil kein nächster Schritt mehr passt.</Satz>
          <Satz ab={b + 2} stil={{ position: "absolute", top: 0, left: 0, right: 0 }}>Eine Übung kann so ein nächster Schritt sein.</Satz>
        </div>
      </Oben>
    </>
  );
};

const SANDBILDER = 112;   // so viele Bilder schreibt aufnahmen.mjs
const Sand: React.FC = () => {
  const f = useCurrentFrame(), m = useMass();
  const n = Math.round(interpolate(f, [t(1.5), t(6.5)], [0, SANDBILDER - 1], klemm));
  return (
    <>
      <Fenster oben={m.fenster}><Img src={bild(`sand-${String(n).padStart(3, "0")}.jpg`)} style={{ width: 1080, position: "absolute", top: m.sandOben }} /></Fenster>
      <Oben><Satz ab={8}>Auf der Website zeichnest du zuerst ein Zeichen in den Sand.</Satz></Oben>
    </>
  );
};

const DRUCKE = ["10", "01", "12", "02", "03", "00", "10"];
const Drucke: React.FC = () => {
  const f = useCurrentFrame(), m = useMass();
  return (
    <>
      <Fenster oben={m.fenster}>
        {DRUCKE.map((d, i) => {
          const a = i === 0 ? -20 : t(i * 1.15), w = interpolate(f, [a, a + 12], [100, 0], { ...klemm, easing: Easing.inOut(Easing.cubic) });
          if (w === 100 || f > a + t(2.4) && i < DRUCKE.length - 1) return null;
          return <Img key={i} src={bild(`druck-${d}.png`)} style={{ position: "absolute", width: 1080, top: m.druckOben, clipPath: i % 2 ? `inset(0 ${w}% 0 0)` : `inset(0 0 0 ${w}%)` }} />;
        })}
      </Fenster>
      <Oben><Satz ab={8}>Danach verwandelt sich dein Zeichen in immer neue Muster.</Satz></Oben>
    </>
  );
};

/** Wellenlinie von x0 bis x1: das einfache Muster der Übung */
const welle = (x0: number, x1: number, y: number, hub: number, wellen: number, phase = 0, zittern = 0) =>
  Array.from({ length: 121 }, (_, i) => {
    const u = i / 120;
    return [x0 + (x1 - x0) * u, y + Math.sin(u * Math.PI * 2 * wellen + phase) * hub * (1 + zittern * Math.sin(u * 17 + phase))] as [number, number];
  });
const alsPfad = (p: [number, number][]) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
/** «Zeichnung auf der Haut»: Das Muster wird dreimal auf den Unterarm getupft, kommt als Linie aufs Papier und wächst dort weiter */
const Uebung: React.FC = () => {
  const f = useCurrentFrame(), m = useMass().uebung, a = [t(1.7), t(5.2), t(7.2), t(10) + 30];
  const arm = React.useMemo(() => welle(270, 830, m.arm, 24, 3).filter((_, i) => i % 3 === 0), [m.arm]);
  const reihen = React.useMemo(() => [
    alsPfad(welle(160, 920, m.reihe, 30, 3, 0, 0.18)),
    alsPfad(welle(160, 920, m.reihe + m.abstand, 30, 3, Math.PI, 0.18)),
    alsPfad(welle(160, 920, m.reihe + 2 * m.abstand, 22, 6, 0, 0.12)),
    alsPfad(welle(160, 920, m.reihe + 3 * m.abstand, 30, 3, 0, 0.18)),
  ], [m.reihe, m.abstand]);
  const mal = interpolate(f, [a[0] + 20, a[1] - 10], [0, 3], klemm), blatt = ein(f, a[1] - 6, 18);
  return (
    <>
      <Flaeche>
        <path d={`M170 ${m.arm - 64}L910 ${m.arm - 48}A48 48 0 0 1 910 ${m.arm + 48}L170 ${m.arm + 64}A64 64 0 0 1 170 ${m.arm - 64}Z`} fill="#e8a8ba" opacity={ein(f, a[0] - 10)} />
        {arm.map(([x, y], i) => {
          const u = i / arm.length, gang = Math.floor(Math.min(mal, 2.999)), da = mal - gang > u || gang > 0;
          return da ? <circle key={i} cx={x} cy={y} r={mal - gang > u ? 7 : 5} fill={WEIN} opacity={mal - gang > u ? 0.95 : 0.4} /> : null;
        })}
        <rect x={90} y={m.blatt} width={900} height={m.unten - m.blatt} fill={HELL} style={{ clipPath: `inset(0 ${(1 - blatt) * 100}% 0 0)` }} />
        <Strich d={reihen[0]} p={interpolate(f, [a[1] + 8, a[2] - 16], [0, 1], { ...klemm, easing: Easing.inOut(Easing.quad) })} farbe={WEIN} breite={8} />
        {[1, 2, 3].map((i) => <Strich key={i} d={reihen[i]} p={interpolate(f, [a[2] + 6 + (i - 1) * 30, a[2] + 40 + (i - 1) * 30], [0, 1], { ...klemm, easing: Easing.inOut(Easing.quad) })} farbe={i === 2 ? "#343ab8" : WEIN} breite={8} />)}
      </Flaeche>
      <Oben>
        <Satz ab={6} groesse={40} stil={marke}>Das ist eine der Übungen:</Satz>
        <Satz ab={12} groesse={m.titel} stil={{ whiteSpace: "nowrap" }}>{DATEN.uebung.titel}</Satz>
        <div style={{ position: "relative", marginTop: 20 }}>
          {DATEN.uebung.schritte.map((s, i) => (
            <Satz key={i} ab={a[i]} bis={a[i + 1]} groesse={m.schritt} stil={{ position: "absolute", top: 0, lineHeight: 1.22, display: "flex", gap: 34, textWrap: "wrap", letterSpacing: "-0.005em" }}>
              <span style={{ fontSize: m.schritt * 2, lineHeight: 0.85, color: "#343ab8", minWidth: m.schritt }}>{i + 1}</span><span>{s}</span>
            </Satz>
          ))}
        </div>
      </Oben>
    </>
  );
};

/** 6776 Felder, je Übung eines, in der Farbe ihrer Abteilung */
const Punkte: React.FC<{ f: number }> = ({ f }) => {
  const r = React.useRef<HTMLCanvasElement>(null), m = useMass().zahlen, P = 900 / m.spalten, hoehe = Math.ceil((DATEN.punkte.length / m.spalten) * P);
  React.useLayoutEffect(() => {
    const c = r.current!.getContext("2d")!, n = interpolate(f, [10, t(3)], [0, DATEN.punkte.length], { ...klemm, easing: Easing.inOut(Easing.quad) }), leise = interpolate(f, [t(4), t(4) + 16], [1, 0.16], klemm);
    c.clearRect(0, 0, 900, hoehe);
    DATEN.punkte.forEach((p, i) => {
      if (i > n) return;
      c.globalAlpha = p >= 100 ? 1 : leise; c.fillStyle = ABT[DATEN.abteilungen[p % 100]];
      c.fillRect((i % m.spalten) * P, Math.floor(i / m.spalten) * P, P - 2.2, P - 2.2);
    });
  }, [f, m, P, hoehe]);
  return <canvas ref={r} width={900} height={hoehe} style={{ position: "absolute", left: 90, top: m.oben }} />;
};
const Zahlen: React.FC = () => {
  const f = useCurrentFrame(), m = useMass().zahlen, b = t(4), n = Math.round(interpolate(f, [10, t(3)], [0, DATEN.punkte.length], { ...klemm, easing: Easing.inOut(Easing.quad) }));
  const zahl: React.CSSProperties = { fontSize: m.zahl, lineHeight: 0.95, fontVariantNumeric: "lining-nums tabular-nums" };
  return (
    <>
      <Punkte f={f} />
      <Oben>
        <div style={{ position: "relative" }}>
          <Satz ab={4} bis={b}><div style={zahl}>{n}</div><div style={{ marginTop: 18, fontSize: m.text }}>Übungen stehen heute auf der Website.</div></Satz>
          <Satz ab={b} stil={{ position: "absolute", top: 0 }}><div style={zahl}>365</div><div style={{ marginTop: 18, fontSize: m.text }}>davon sind die Hauptübungen. Sie bilden den Kern der Sammlung.</div></Satz>
        </div>
      </Oben>
    </>
  );
};

const Finden: React.FC = () => {
  const f = useCurrentFrame(), m = useMass(), n = Math.round(interpolate(f, [t(1.5), t(3.8)], [0, 21], klemm));
  return (
    <>
      <Fenster oben={m.fenster + 50}><Img src={bild(`suche-${String(n).padStart(2, "0")}.png`)} style={{ width: 1080, position: "absolute", top: 0 }} /></Fenster>
      <Oben><Satz ab={8}>Du schreibst, was du suchst, und findest eine Übung, die dazu passt.</Satz></Oben>
    </>
  );
};

const ZUFALL = Array.from({ length: 400 }, (_, i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1);
const Buecher: React.FC = () => {
  const f = useCurrentFrame(), m = useMass().buecher, { alle, gelesen } = DATEN.buecher, b = t(2.4);
  const n = interpolate(f, [8, b], [0, alle], klemm), g = interpolate(f, [b, t(4.4)], [0, gelesen], { ...klemm, easing: Easing.inOut(Easing.quad) });
  return (
    <>
      <Flaeche>
        {Array.from({ length: Math.ceil(alle / 48) }, (_, r) => <rect key={r} x={90} y={m.y + r * m.abstand} width={900} height={4} fill="#b9e2d0" opacity={0.5} />)}
        {Array.from({ length: alle }, (_, i) => {
          if (i > n) return null;
          const r = Math.floor(i / 48), h = m.hoch + ZUFALL[i] * m.streuung, voll = i < g;
          return <rect key={i} x={91.5 + (i % 48) * 18.75} y={m.y + r * m.abstand - h} width={14.5} height={h} fill={voll ? ["#f0cf78", "#b9e2d0", "#f0b9c8", "#cbb9f2"][(i * 7) % 4] : "none"} stroke="#b9e2d0" strokeOpacity={voll ? 0 : 0.55} strokeWidth={2} />;
        })}
      </Flaeche>
      <Oben>
        <Satz ab={8}>Viele Übungen sind aus Büchern und Fachtexten entstanden.</Satz>
        <Satz ab={b} groesse={56}>Von {alle} Titeln auf der Leseliste sind {gelesen} ganz gelesen.</Satz>
      </Oben>
    </>
  );
};

const Neu: React.FC = () => {
  const f = useCurrentFrame(), m = useMass().neu, strich = interpolate(f, [t(2.6), t(2.6) + 16], [0, 100], klemm);
  return (
    <>
      <Oben><Satz ab={8}>Fast alle Übungen sind neu geschrieben, damit du sie sofort verstehst.</Satz></Oben>
      <div style={{ position: "absolute", left: 90, right: 90, top: m.vorher }}>
        <Satz ab={t(1.5)} groesse={40} stil={marke}>Vorher</Satz>
        <Satz ab={t(1.5)} groesse={68} stil={{ marginTop: 16, lineHeight: 1.2 }}>
          <span style={{ background: "linear-gradient(#16213d,#16213d) 0 58%/0 5px no-repeat", backgroundSize: `${strich}% 5px`, opacity: 1 - strich / 220, WebkitBoxDecorationBreak: "slice" }}>{DATEN.alt}</span>
        </Satz>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: m.heute, bottom: 0, background: "#16213d", color: "#e3f1f8", padding: `${m.polster}px 90px`, clipPath: `inset(${(1 - ein(f, t(2.6), 20)) * 100}% 0 0 0)` }}>
        <Satz ab={t(2.8)} groesse={40} stil={marke}>Heute</Satz>
        <Satz ab={t(2.8)} groesse={m.gross} stil={{ marginTop: 20, lineHeight: 1.17, textWrap: "pretty" }}>{DATEN.neu}</Satz>
      </div>
    </>
  );
};

const SCHRITTE = [
  { ab: 0.3, voll: 1, text: "Die Website ist öffentlich. In der Google-Suche soll sie noch nicht erscheinen." },
  { ab: 2.5, voll: 0.5, text: "Als Nächstes wird jede Übung einzeln durchgesehen." },
  { ab: 4.5, voll: 0, text: "Später soll daraus auch eine App werden." },
];
const Weiter: React.FC = () => {
  const f = useCurrentFrame(), m = useMass().weiter;
  return (
    <>
      {SCHRITTE.map((s, i) => {
        const a = t(s.ab), y = m.y + i * m.abstand, zug = ein(f, a + 6, 30);
        return (
          <React.Fragment key={i}>
            <svg width={1080} height={1920} style={{ position: "absolute", opacity: ein(f, a) }}>
              {i > 0 && <line x1={150} x2={150} y1={y - m.abstand + 62} y2={y - m.abstand + 62 + (m.abstand - 124) * zug} stroke={TINTE} strokeWidth={5} />}
              <circle cx={150} cy={y} r={56} fill="none" stroke={TINTE} strokeWidth={6} />
              {s.voll === 1 && <circle cx={150} cy={y} r={42 * zug} fill="#343ab8" />}
              {s.voll === 0.5 && <path d={`M150 ${y - 42 * zug}A${42 * zug} ${42 * zug} 0 0 0 150 ${y + 42 * zug}Z`} fill="#343ab8" />}
            </svg>
            <div style={{ position: "absolute", left: 260, right: 90, top: y - 44 }}><Satz ab={a} groesse={72} stil={{ lineHeight: 1.14 }}>{s.text}</Satz></div>
          </React.Fragment>
        );
      })}
    </>
  );
};

const Adresse: React.FC = () => {
  const f = useCurrentFrame(), m = useMass().adresse;
  return (
    <>
      <Fenster oben={0}><Img src={bild("druck-10.png")} style={{ width: 1080, position: "absolute", top: m.bild, transformOrigin: "50% 28.5%", scale: String(1.14 + f * 0.0012) }} /></Fenster>
      <div style={{ position: "absolute", left: 0, right: 0, top: m.feld, bottom: 0, background: NACHT, padding: `${m.polster}px 90px` }}>
        <Satz ab={8} groesse={58}>Du findest die Sammlung hier:</Satz>
        <Satz ab={14} groesse={102} stil={{ marginTop: 26, whiteSpace: "nowrap" }}>ornament.cloud/365</Satz>
      </div>
    </>
  );
};

export const Stand365Video: React.FC<{ format?: Format; musik?: boolean }> = ({ format = "vier", musik = true }) => (
  <Mass.Provider value={MASSE[format]}>
    <Grund>
      {musik && <Audio src={bild("musik.wav")} />}
      <Sequence durationInFrames={t(PLAN.titel) + 16}><Anfang /></Sequence>
      <Szene von={PLAN.titel} bis={PLAN.idee} grund={NACHT} tinte={HELL}><Titel /></Szene>
      <Szene von={PLAN.idee} bis={PLAN.sand} grund={FLIEDER} tinte={TINTE}><Idee /></Szene>
      <Szene von={PLAN.sand} bis={PLAN.druck} grund="#f0cf78" tinte={TINTE}><Sand /></Szene>
      <Szene von={PLAN.druck} bis={PLAN.uebung} grund={NACHT} tinte={HELL}><Drucke /></Szene>
      <Szene von={PLAN.uebung} bis={PLAN.zahlen} grund="#f0b9c8" tinte={WEIN}><Uebung /></Szene>
      <Szene von={PLAN.zahlen} bis={PLAN.finden} grund={NACHT} tinte={HELL}><Zahlen /></Szene>
      <Szene von={PLAN.finden} bis={PLAN.buecher} grund="#343ab8" tinte="#f3eefd"><Finden /></Szene>
      <Szene von={PLAN.buecher} bis={PLAN.neu} grund="#1f6656" tinte="#e6f5ee"><Buecher /></Szene>
      <Szene von={PLAN.neu} bis={PLAN.weiter} grund="#93c4de" tinte="#16213d"><Neu /></Szene>
      <Szene von={PLAN.weiter} bis={PLAN.adresse} grund={FLIEDER} tinte={TINTE}><Weiter /></Szene>
      <Szene von={PLAN.adresse} bis={PLAN.outro} grund={NACHT} tinte={HELL}><Adresse /></Szene>
      <Szene von={PLAN.outro} bis={PLAN.ende} grund={NACHT} tinte={HELL}><Schluss /></Szene>
    </Grund>
  </Mass.Provider>
);

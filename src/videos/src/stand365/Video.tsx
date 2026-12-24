// «Stand 365»: Erklärvideo zum Arbeitsstand von ornament.cloud/365 (24. Dezember 2026), 9:16, mit Musik.
// Alles läuft im Takt von «Low Tide Dub»: 153,85 Schläge je Minute, ein Takt = 1,56 s = 46,8 Bilder.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Grund, INTRO, Intro, Outro, klemm, weich } from "../vorlage/Bausteine";
import { SANS, SERIF } from "../vorlage/stil";
import DATEN from "./data/stand.json";

export const TAKT = 46.8;
const t = (takte: number) => Math.round(takte * TAKT);
const PLAN = { titel: 2, idee: 7, sand: 12, druck: 20, uebung: 28, zahlen: 38, finden: 46, buecher: 52, neu: 58, weiter: 64, adresse: 71, outro: 75, ende: 80 };
export const T = { ende: t(PLAN.ende) };

// Farbfelder der Website (365/zeichen.js, 365/stil.css)
const NACHT = "#121b30", FLIEDER = "#cbb9f2", HELL = "#f6f2fd", TINTE = "#1a2442";
const ABT: Record<string, string> = {
  ankommen: "#cbb9f2", ornament: "#5a60d8", bedeutung: "#f3eefd", sprache: "#93c4de", farbe: "#cb5038", material: "#a5806a", bewegung: "#e4bb48",
  koerper: "#f0b9c8", klang: "#6f86c4", geruch: "#3f9a85", traum: "#7a6cd0", anteile: "#c44a66", zuzweit: "#a9d8c5", gruppe: "#f0cf78", ort: "#5fa67f",
  schauen: "#dd6a50", medien: "#c1dfee", schwere: "#8c92b4", kindheit: "#ee9379", lagen: "#b2a0e4", team: "#dad5e8",
};
const bild = (n: string) => staticFile(`stand365/${n}`);
const ein = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { ...klemm, easing: weich });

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
  <div style={{ position: "absolute", left: 90, right: 90, top: 170, display: "flex", flexDirection: "column", gap: 34 }}>{children}</div>
);
/** Bild unter dem Text, ganze Breite */
const Fenster: React.FC<{ oben: number; children: React.ReactNode }> = ({ oben, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: oben, bottom: 0, overflow: "hidden" }}>{children}</div>
);

// ---------- Szenen ----------
const Titel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Fenster oben={720}><Img src={bild("druck-03.png")} style={{ width: 1080, scale: String(1.02 + f * 0.0004), opacity: ein(f, 6, 24) }} /></Fenster>
      <Oben>
        <Satz ab={12} groesse={142} stil={{ lineHeight: 0.98 }}>365<br />Interventionen</Satz>
        <Satz ab={28} groesse={50} stil={{ lineHeight: 1.28 }}>Das ist eine Sammlung von Übungen der Kunst- und Gestaltungstherapie. Hier siehst du den Stand vom 24. Dezember 2026.</Satz>
      </Oben>
    </>
  );
};

/** Eine Linie verknäuelt sich, bleibt stehen und findet dann als Ornament weiter */
const LINIE = (() => {
  const p: [number, number][] = [];
  for (let i = 0; i <= 60; i++) p.push([-20 + i * 6.4, 1010 + Math.sin(i / 9) * 16]);
  const [sx, sy] = p[p.length - 1];
  for (let i = 1; i <= 420; i++) {
    const w = i / 420, r = 150 * Math.sin(Math.PI * Math.min(1, w * 1.02)) + 8;
    p.push([sx + 170 * Math.min(1, w * 3) + Math.sin(i * 0.115) * r * Math.cos(i * 0.021), sy + Math.sin(i * 0.083 + 0.4) * r]);
  }
  const knoten = p.length, [kx, ky] = p[p.length - 1];
  for (let i = 1; i <= 40; i++) { const w = i / 40; p.push([kx + (1130 - kx) * w, ky + (1010 - ky) * w - Math.sin(w * Math.PI) * 40]); }
  for (let reihe = 0; reihe < 3; reihe++) {
    const y = 1330 + reihe * 190, hin = reihe % 2 ? 1 : -1;
    for (let i = 0; i <= 300; i++) {
      const w = i / 300, a = w * Math.PI * 2 * 7;
      p.push([540 + hin * (-600 + 1200 * w) + Math.sin(a) * 74 * hin, y - (1 - Math.cos(a)) * 62 + 50]);
    }
  }
  return { p, knoten };
})();
const Idee: React.FC = () => {
  const f = useCurrentFrame(), b = t(2.5);
  const n = f < b ? interpolate(f, [4, b - 14], [2, LINIE.knoten], { ...klemm, easing: Easing.out(Easing.quad) })
    : interpolate(f, [b, t(5)], [LINIE.knoten, LINIE.p.length], { ...klemm, easing: Easing.inOut(Easing.quad) });
  const d = "M" + LINIE.p.slice(0, Math.floor(n)).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute" }}><path d={d} fill="none" stroke="#343ab8" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" /></svg>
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
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [t(1.5), t(6.5)], [0, SANDBILDER - 1], klemm));
  return (
    <>
      <Fenster oben={560}><Img src={bild(`sand-${String(n).padStart(3, "0")}.jpg`)} style={{ width: 1080, position: "absolute", top: -330 }} /></Fenster>
      <Oben><Satz ab={8}>Auf der Website zeichnest du zuerst ein Zeichen in den Sand.</Satz></Oben>
    </>
  );
};

const DRUCKE = ["10", "01", "12", "02", "03", "00", "10"];
const Drucke: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Fenster oben={560}>
        {DRUCKE.map((d, i) => {
          const a = i === 0 ? -20 : t(i * 1.15), w = interpolate(f, [a, a + 12], [100, 0], { ...klemm, easing: Easing.inOut(Easing.cubic) });
          if (w === 100 || f > a + t(2.4) && i < DRUCKE.length - 1) return null;
          return <Img key={i} src={bild(`druck-${d}.png`)} style={{ position: "absolute", width: 1080, top: 0, clipPath: i % 2 ? `inset(0 ${w}% 0 0)` : `inset(0 0 0 ${w}%)` }} />;
        })}
      </Fenster>
      <Oben><Satz ab={8}>Danach verwandelt sich dein Zeichen in immer neue Muster.</Satz></Oben>
    </>
  );
};

const Boden: React.FC = () => {
  const f = useCurrentFrame(), a = [t(1.7), t(5), t(7.4), t(10) + 30];
  const atem = 0.5 - 0.5 * Math.cos((f / t(4)) * Math.PI * 2);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 15 }, (_, i) => {
          const y = 1290 + i * 42 + (1 - i / 15) * atem * 70, h = (14 + 46 * atem) * (1 - i / 18);
          const d = "M" + Array.from({ length: 56 }, (_, k) => `${k * 20 - 10} ${(y - h * Math.exp(-(((k - 27) / 11) ** 2)) * 2.2 + Math.sin(k / 4 + i * 0.7 + f / 40) * 6).toFixed(1)}`).join("L");
          return <path key={i} d={d} fill="none" stroke="#16213d" strokeWidth={4} />;
        })}
      </svg>
      <Oben>
        <Satz ab={6} groesse={40} stil={{ fontFamily: SANS, fontWeight: 500, letterSpacing: 0 }}>Das ist eine der Übungen:</Satz>
        <Satz ab={12} groesse={92}>{DATEN.boden.titel}</Satz>
        <div style={{ position: "relative", marginTop: 30 }}>
          {DATEN.boden.schritte.map((s, i) => (
            <Satz key={i} ab={a[i]} bis={a[i + 1]} groesse={62} stil={{ position: "absolute", top: 0, lineHeight: 1.22, display: "flex", gap: 34, textWrap: "wrap", letterSpacing: "-0.005em" }}>
              <span style={{ fontSize: 124, lineHeight: 0.85, color: "#9b2742", minWidth: 62 }}>{i + 1}</span><span>{s}</span>
            </Satz>
          ))}
        </div>
      </Oben>
    </>
  );
};

/** 77 × 88 = 6776 Felder, je Übung eines, in der Farbe ihrer Abteilung */
const Punkte: React.FC<{ f: number }> = ({ f }) => {
  const r = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    const c = r.current!.getContext("2d")!, P = 900 / 77, n = interpolate(f, [10, t(3)], [0, DATEN.punkte.length], { ...klemm, easing: Easing.inOut(Easing.quad) }), leise = interpolate(f, [t(4), t(4) + 16], [1, 0.16], klemm);
    c.clearRect(0, 0, 900, 1030);
    DATEN.punkte.forEach((p, i) => {
      if (i > n) return;
      const kern = p >= 100;
      c.globalAlpha = kern ? 1 : leise; c.fillStyle = ABT[DATEN.abteilungen[p % 100]];
      c.fillRect((i % 77) * P, Math.floor(i / 77) * P, P - 2.4, P - 2.4);
    });
  }, [f]);
  return <canvas ref={r} width={900} height={1030} style={{ position: "absolute", left: 90, top: 700 }} />;
};
const Zahlen: React.FC = () => {
  const f = useCurrentFrame(), b = t(4), n = Math.round(interpolate(f, [10, t(3)], [0, DATEN.punkte.length], { ...klemm, easing: Easing.inOut(Easing.quad) }));
  const zahl: React.CSSProperties = { fontSize: 210, lineHeight: 0.95, fontVariantNumeric: "lining-nums tabular-nums" };
  return (
    <>
      <Punkte f={f} />
      <Oben>
        <div style={{ position: "relative" }}>
          <Satz ab={4} bis={b}><div style={zahl}>{n}</div><div style={{ marginTop: 18, fontSize: 66 }}>Übungen stehen heute auf der Website.</div></Satz>
          <Satz ab={b} stil={{ position: "absolute", top: 0 }}><div style={zahl}>365</div><div style={{ marginTop: 18, fontSize: 66 }}>davon sind die Hauptübungen. Sie bilden den Kern der Sammlung.</div></Satz>
        </div>
      </Oben>
    </>
  );
};

const Finden: React.FC = () => {
  const f = useCurrentFrame(), n = Math.round(interpolate(f, [t(1.5), t(3.8)], [0, 21], klemm));
  return (
    <>
      <Fenster oben={630}><Img src={bild(`suche-${String(n).padStart(2, "0")}.png`)} style={{ width: 1080, position: "absolute", top: 0 }} /></Fenster>
      <Oben><Satz ab={8}>Du schreibst, was du suchst, und findest eine Übung, die dazu passt.</Satz></Oben>
    </>
  );
};

const HOEHEN = Array.from({ length: 400 }, (_, i) => 70 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 40);
const Buecher: React.FC = () => {
  const f = useCurrentFrame(), { alle, gelesen } = DATEN.buecher, b = t(2.4);
  const n = interpolate(f, [8, b], [0, alle], klemm), g = interpolate(f, [b, t(4.4)], [0, gelesen], { ...klemm, easing: Easing.inOut(Easing.quad) });
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: Math.ceil(alle / 48) }, (_, r) => <rect key={r} x={90} y={912 + r * 124} width={900} height={4} fill="#b9e2d0" opacity={0.5} />)}
        {Array.from({ length: alle }, (_, i) => {
          if (i > n) return null;
          const r = Math.floor(i / 48), h = HOEHEN[i], voll = i < g;
          return <rect key={i} x={91.5 + (i % 48) * 18.75} y={912 + r * 124 - h} width={14.5} height={h} fill={voll ? ["#f0cf78", "#b9e2d0", "#f0b9c8", "#cbb9f2"][(i * 7) % 4] : "none"} stroke="#b9e2d0" strokeOpacity={voll ? 0 : 0.55} strokeWidth={2} />;
        })}
      </svg>
      <Oben>
        <Satz ab={8}>Viele Übungen sind aus Büchern und Fachtexten entstanden.</Satz>
        <Satz ab={b} groesse={56}>Von {alle} Titeln auf der Leseliste sind {gelesen} ganz gelesen.</Satz>
      </Oben>
    </>
  );
};

const Neu: React.FC = () => {
  const f = useCurrentFrame(), strich = interpolate(f, [t(2.6), t(2.6) + 16], [0, 100], klemm);
  const marke: React.CSSProperties = { fontFamily: SANS, fontWeight: 500, letterSpacing: 0 };
  return (
    <>
      <Oben><Satz ab={8}>Fast alle Übungen sind neu geschrieben, damit du sie sofort verstehst.</Satz></Oben>
      <div style={{ position: "absolute", left: 90, right: 90, top: 720 }}>
        <Satz ab={t(1.5)} groesse={40} stil={marke}>Vorher</Satz>
        <Satz ab={t(1.5)} groesse={68} stil={{ marginTop: 16, lineHeight: 1.2 }}>
          <span style={{ background: "linear-gradient(#8f2039,#8f2039) 0 58%/0 5px no-repeat", backgroundSize: `${strich}% 5px`, opacity: 1 - strich / 220, WebkitBoxDecorationBreak: "slice" }}>{DATEN.alt}</span>
        </Satz>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1050, bottom: 0, background: "#8f2039", color: "#fbe9ee", padding: "80px 90px", clipPath: `inset(${(1 - ein(f, t(2.6), 20)) * 100}% 0 0 0)` }}>
        <Satz ab={t(2.8)} groesse={40} stil={marke}>Heute</Satz>
        <Satz ab={t(2.8)} groesse={80} stil={{ marginTop: 20, lineHeight: 1.17, textWrap: "pretty" }}>{DATEN.neu}</Satz>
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
  const f = useCurrentFrame();
  return (
    <>
      {SCHRITTE.map((s, i) => {
        const a = t(s.ab), y = 330 + i * 440, linie = ein(f, a + 6, 30);
        return (
          <React.Fragment key={i}>
            <svg width={1080} height={1920} style={{ position: "absolute", opacity: ein(f, a) }}>
              {i > 0 && <line x1={150} x2={150} y1={y - 440 + 62} y2={y - 440 + 62 + (440 - 124) * linie} stroke={TINTE} strokeWidth={5} />}
              <circle cx={150} cy={y} r={56} fill="none" stroke={TINTE} strokeWidth={6} />
              {s.voll === 1 && <circle cx={150} cy={y} r={42 * linie} fill="#343ab8" />}
              {s.voll === 0.5 && <path d={`M150 ${y - 42 * linie}A${42 * linie} ${42 * linie} 0 0 0 150 ${y + 42 * linie}Z`} fill="#343ab8" />}
            </svg>
            <div style={{ position: "absolute", left: 260, right: 90, top: y - 44 }}><Satz ab={a} groesse={72} stil={{ lineHeight: 1.14 }}>{s.text}</Satz></div>
          </React.Fragment>
        );
      })}
    </>
  );
};

const Adresse: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Fenster oben={0}><Img src={bild("druck-10.png")} style={{ width: 1080, position: "absolute", top: 60, transformOrigin: "50% 28.5%", scale: String(1.14 + f * 0.0012) }} /></Fenster>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1160, bottom: 0, background: NACHT, padding: "90px 90px" }}>
        <Satz ab={8} groesse={58}>Du findest die Sammlung hier:</Satz>
        <Satz ab={14} groesse={102} stil={{ marginTop: 26, whiteSpace: "nowrap" }}>ornament.cloud/365</Satz>
      </div>
    </>
  );
};

export const Stand365Video: React.FC<{ musik?: boolean }> = ({ musik = true }) => (
  <Grund>
    {musik && <Audio src={bild("musik.wav")} />}
    <Sequence durationInFrames={INTRO + 20}><Intro kopf={{ titel: "365", unter: ["übungen", "arbeitsstand"] }} /></Sequence>
    <Szene von={PLAN.titel} bis={PLAN.idee} grund={NACHT} tinte={HELL}><Titel /></Szene>
    <Szene von={PLAN.idee} bis={PLAN.sand} grund={FLIEDER} tinte={TINTE}><Idee /></Szene>
    <Szene von={PLAN.sand} bis={PLAN.druck} grund="#f0cf78" tinte={TINTE}><Sand /></Szene>
    <Szene von={PLAN.druck} bis={PLAN.uebung} grund={NACHT} tinte={HELL}><Drucke /></Szene>
    <Szene von={PLAN.uebung} bis={PLAN.zahlen} grund="#93c4de" tinte="#16213d"><Boden /></Szene>
    <Szene von={PLAN.zahlen} bis={PLAN.finden} grund={NACHT} tinte={HELL}><Zahlen /></Szene>
    <Szene von={PLAN.finden} bis={PLAN.buecher} grund="#343ab8" tinte="#f3eefd"><Finden /></Szene>
    <Szene von={PLAN.buecher} bis={PLAN.neu} grund="#1f6656" tinte="#e6f5ee"><Buecher /></Szene>
    <Szene von={PLAN.neu} bis={PLAN.weiter} grund="#f0b9c8" tinte="#8f2039"><Neu /></Szene>
    <Szene von={PLAN.weiter} bis={PLAN.adresse} grund={FLIEDER} tinte={TINTE}><Weiter /></Szene>
    <Szene von={PLAN.adresse} bis={PLAN.outro} grund={NACHT} tinte={HELL}><Adresse /></Szene>
    <Sequence from={t(PLAN.outro)}><Outro /></Sequence>
  </Grund>
);

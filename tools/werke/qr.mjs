// QR-Code ohne fremde Bibliothek (2. Dezember 2026, für Zertifikat und Etikett der Werke: der Code führt zum Eintrag im Echtheitsregister).
// Byte-Modus, Fehlerkorrektur M (15 %), Version 1 bis 10 (bis 213 Zeichen), Maske nach der Strafpunkt-Regel der Norm ISO/IEC 18004.
// Aufbau wie bei Project Nayuki (QR Code generator, MIT): Funktionsmuster, Reed-Solomon in GF(256), Verschachtelung der Blöcke, Zickzack.
//
//   import { qr, qrSvg } from "./qr.mjs";
//   qr("https://ornament.cloud/werke/echtheit/CS-2026-001/")  → { groesse, dunkel(x, y) }
//   qrSvg(text, { rand: 4, farbe: "#1b1b19" })                → <svg …> mit einem Pfad, skalierbar

// Fehlerkorrektur M: je Version [EC-Wörter je Block, Blöcke]; Blöcke der zweiten Gruppe haben ein Datenwort mehr
const EC_M = [null, [10, 1], [16, 1], [26, 1], [18, 2], [24, 2], [16, 4], [18, 4], [22, 4], [22, 5], [26, 5]];
const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

/** Anzahl Module für Daten und Fehlerkorrektur (ohne Funktionsmuster), in Bit */
export function rohModule(v) {
  let n = (16 * v + 128) * v + 64;
  if (v >= 2) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v >= 7) n -= 36; }
  return n;
}
const codewoerter = (v) => Math.floor(rohModule(v) / 8);
const datenwoerter = (v) => codewoerter(v) - EC_M[v][0] * EC_M[v][1];

/* ---------- Reed-Solomon in GF(2^8), Polynom 0x11D ---------- */
function mal(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
  return z;
}
export function rsTeiler(grad) {
  const r = new Array(grad).fill(0); r[grad - 1] = 1;
  let wurzel = 1;
  for (let i = 0; i < grad; i++) {
    for (let j = 0; j < r.length; j++) { r[j] = mal(r[j], wurzel); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
    wurzel = mal(wurzel, 0x02);
  }
  return r;
}
export function rsRest(daten, teiler) {
  const r = teiler.map(() => 0);
  for (const b of daten) {
    const f = b ^ r.shift(); r.push(0);
    teiler.forEach((t, i) => { r[i] ^= mal(t, f); });
  }
  return r;
}

/* ---------- Kodieren ---------- */
function bitsAus(text) {
  const bytes = [...new TextEncoder().encode(text)];
  let v = 1;
  for (; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= datenwoerter(v) * 8) break;
  if (v > 10) throw new Error(`QR: Text zu lang (${bytes.length} Byte, höchstens 213)`);
  const bits = [];
  const hin = (wert, n) => { for (let i = n - 1; i >= 0; i--) bits.push((wert >>> i) & 1); };
  hin(0b0100, 4); hin(bytes.length, v < 10 ? 8 : 16); bytes.forEach((b) => hin(b, 8));
  const platz = datenwoerter(v) * 8;
  hin(0, Math.min(4, platz - bits.length));
  hin(0, (8 - (bits.length % 8)) % 8);
  for (let p = 0xec; bits.length < platz; p ^= 0xec ^ 0x11) hin(p, 8);
  const woerter = [];
  for (let i = 0; i < bits.length; i += 8) woerter.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  return { v, woerter };
}

function mitFehlerkorrektur(v, daten) {
  const [ec, bloecke] = EC_M[v], gesamt = codewoerter(v);
  const kurz = bloecke - (gesamt % bloecke), kurzLaenge = Math.floor(gesamt / bloecke);
  const teiler = rsTeiler(ec), teile = [];
  for (let i = 0, k = 0; i < bloecke; i++) {
    const n = kurzLaenge - ec + (i < kurz ? 0 : 1);
    const d = daten.slice(k, k + n); k += n;
    teile.push({ d, e: rsRest(d, teiler) });
  }
  const aus = [];
  for (let i = 0; i <= kurzLaenge - ec; i++) for (const t of teile) if (i < t.d.length) aus.push(t.d[i]);
  for (let i = 0; i < ec; i++) for (const t of teile) aus.push(t.e[i]);
  return aus;
}

/* ---------- Matrix ---------- */
const MASKEN = [
  (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function matrix(v, woerter, maske) {
  const n = 4 * v + 17;
  const m = Array.from({ length: n }, () => new Array(n).fill(false));
  const fest = Array.from({ length: n }, () => new Array(n).fill(false));
  const setze = (x, y, d) => { m[y][x] = d; fest[y][x] = true; };
  // Taktlinien
  for (let i = 0; i < n; i++) { setze(6, i, i % 2 === 0); setze(i, 6, i % 2 === 0); }
  // Suchmuster mit Trennrand
  const such = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < n && y >= 0 && y < n) setze(x, y, d !== 2 && d !== 4); } };
  such(3, 3); such(n - 4, 3); such(3, n - 4);
  // Ausrichtungsmuster
  const a = ALIGN[v];
  for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === a.length - 1) || (i === a.length - 1 && j === 0)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setze(a[i] + dx, a[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  // Formatinformation (M = 00) und dunkles Modul
  const daten5 = (0 << 3) | maske;
  let rest = daten5;
  for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
  const f = ((daten5 << 10) | rest) ^ 0x5412, bit = (i) => ((f >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) setze(8, i, bit(i));
  setze(8, 7, bit(6)); setze(8, 8, bit(7)); setze(7, 8, bit(8));
  for (let i = 9; i < 15; i++) setze(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) setze(n - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) setze(8, n - 15 + i, bit(i));
  setze(8, n - 8, true);
  // Versionsinformation ab Version 7
  if (v >= 7) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (v << 12) | r;
    for (let i = 0; i < 18; i++) { const d = ((b >>> i) & 1) === 1, p = n - 11 + (i % 3), q = Math.floor(i / 3); setze(p, q, d); setze(q, p, d); }
  }
  // Daten im Zickzack, von unten rechts, die Taktspalte 6 übersprungen
  let i = 0, frei = 0;
  for (let rechts = n - 1; rechts >= 1; rechts -= 2) {
    if (rechts === 6) rechts = 5;
    for (let s = 0; s < n; s++) for (let j = 0; j < 2; j++) {
      const x = rechts - j, hoch = ((rechts + 1) & 2) === 0, y = hoch ? n - 1 - s : s;
      if (fest[y][x]) continue;
      frei++;
      if (i < woerter.length * 8) { m[y][x] = ((woerter[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }
  if (frei !== rohModule(v)) throw new Error(`QR: ${frei} freie Module statt ${rohModule(v)}`);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fest[y][x] && MASKEN[maske](x, y)) m[y][x] = !m[y][x];
  return m;
}

/** Strafpunkte nach der Norm: Läufe, 2×2-Blöcke, Suchmuster-Ähnliches, Gleichgewicht */
function strafe(m) {
  const n = m.length; let s = 0;
  const zeile = (get) => {
    for (let a = 0; a < n; a++) {
      let lauf = 1;
      for (let b = 1; b <= n; b++) {
        if (b < n && get(a, b) === get(a, b - 1)) lauf++;
        else { if (lauf >= 5) s += lauf - 2; lauf = 1; }
      }
      for (let b = 0; b + 10 < n; b++) {
        const w = Array.from({ length: 11 }, (_, k) => get(a, b + k));
        const muster = [true, false, true, true, true, false, true];
        const gleich = (off) => muster.every((d, k) => w[off + k] === d);
        if ((gleich(0) && !w[7] && !w[8] && !w[9] && !w[10]) || (gleich(4) && !w[0] && !w[1] && !w[2] && !w[3])) s += 40;
      }
    }
  };
  zeile((a, b) => m[a][b]); zeile((a, b) => m[b][a]);
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const d = m[y][x]; if (d === m[y][x + 1] && d === m[y + 1][x] && d === m[y + 1][x + 1]) s += 3; }
  const dunkel = m.flat().filter(Boolean).length;
  s += Math.floor(Math.abs(dunkel * 20 - n * n * 10) / (n * n)) * 10;
  return s;
}

export function qr(text) {
  const { v, woerter } = bitsAus(text);
  const alle = mitFehlerkorrektur(v, woerter);
  let beste = null;
  for (let k = 0; k < 8; k++) { const m = matrix(v, alle, k), p = strafe(m); if (!beste || p < beste.p) beste = { m, p, k }; }
  return { version: v, maske: beste.k, groesse: beste.m.length, dunkel: (x, y) => beste.m[y][x], zeilen: beste.m };
}

export function qrSvg(text, { rand = 4, farbe = "currentColor", titel = "" } = {}) {
  const q = qr(text), n = q.groesse + 2 * rand;
  let d = "";
  q.zeilen.forEach((z, y) => z.forEach((an, x) => { if (an) d += `M${x + rand} ${y + rand}h1v1h-1z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"${titel ? ` role="img" aria-label="${titel.replace(/"/g, "&quot;")}"` : ' aria-hidden="true"'}><path fill="${farbe}" d="${d}"/></svg>`;
}

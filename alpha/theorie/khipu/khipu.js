// Theorie der Kunst · Khipu (Versuch, 28. November 2026). Das Khipu der Theorie als Zugang zu den Zetteln: je Zettel eine Schnur,
// in neun Gruppen (Bereiche) an einer Hauptschnur, die im Grundriss der Re-entry-Schlaufe des Signets folgt. Die Knoten tragen die
// Nummer in der Zählweise der Inka: oben einfache Knoten für den Bereich (Zehnerstelle), unten für den Zettel ein langer Knoten mit so
// vielen Windungen, bei 1 ein Achterknoten (Einerstelle). Je Verweis hängt eine dünnere Nebenschnur in der Farbe des Zielbereichs.
// Ein Finger dreht und neigt das Khipu, zwei Finger zoomen und verschieben, Antippen wählt eine Schnur: ihr Zettel erscheint unten,
// die Schnüre ihrer Verweise bleiben hell. Doppeltipp stellt die Ansicht zurück.
// Für das Telefon gebaut: einfache Körper statt gezwirnter Fäden (der Film dazu ist mit Blender gerechnet, src/videos/src/gpu/khipu.py).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BEREICHE, ZETTEL } from './daten.js?v=4';
// Englische Fassung (6. Dezember 2026, alpha/theorie/en/khipu/): die Seite lädt vorher ../daten.js (window.THEORIE_EN); Bereichsnamen,
// Kurztitel und Leitsätze kommen dann von dort, Aufbau und Verweise weiter aus daten.js.
// Chinesische Fassung (7. Dezember 2026, alpha/theorie/zh/khipu/): gleich, mit ../daten.js (window.THEORIE_ZH).
// Italienische Fassung (7. Dezember 2026, alpha/theorie/it/khipu/): gleich, mit ../daten.js (window.THEORIE_IT).
const EN = window.THEORIE_IT || window.THEORIE_ZH || window.THEORIE_EN, rein = (t) => String(t).replace(/<[^>]+>/g, '');
if (EN) {
  for (const b of BEREICHE) if (EN.B[b.n]) b.name = EN.B[b.n].name;
  for (const z of ZETTEL) { const e = EN.Z[z.id]; if (e) { z.kurz = rein(e.kurz || e.lt); z.satz = rein(e.satz); } }
}

const $ = (id) => document.getElementById(id);
const FARBE = { 1: '#cfc4b3', 2: '#ad9e87', 3: '#9c665e', 4: '#617082', 5: '#b09e73', 6: '#78826b', 7: '#5a4d46', 8: '#85707a', 9: '#a88066' };   // dezente Naturtöne
const NAME = Object.fromEntries(BEREICHE.map((b) => [b.n, b.name]));
const NR = Object.fromEntries(ZETTEL.map((z, i) => [z.id, i]));
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anker = (id) => '../#z-' + id.replace('/', '-');

// die Liste aller Zettel: für Lesehilfen und als Rückfall ohne WebGL
(function liste() {
  const nav = $('liste'); let b = 0;
  for (const z of ZETTEL) {
    if (z.b !== b) { b = z.b; const h = document.createElement('h2'); h.textContent = b + ' · ' + NAME[b]; nav.appendChild(h); }
    const a = document.createElement('a'); a.href = anker(z.id); a.innerHTML = '<span></span>'; a.firstChild.textContent = z.id; a.append(z.kurz); nav.appendChild(a);
  }
})();

const cv = $('khipu');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); } catch { renderer = null; }
if (!renderer) document.body.classList.add('ohne'); else start();

function start() {
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.body.classList.add('ohne'); });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2; renderer.outputColorSpace = T.SRGBColorSpace;
  const szene = new T.Scene(); szene.background = new T.Color(0x121315);
  const kamera = new T.PerspectiveCamera(30, 1, 0.05, 30);
  szene.add(new T.HemisphereLight(0xfff0dc, 0x2a241e, 1.9));
  const haupt = new T.DirectionalLight(0xffe6c8, 3.2); haupt.position.set(-2, 3, 3); szene.add(haupt);
  const kante = new T.DirectionalLight(0xcfe0ff, 1.1); kante.position.set(2.5, 1.5, -3); szene.add(kante);

  // Garn: schräge Faserlinien als gemeinsame Textur (Farbe leicht gestreift, dazu als Relief)
  const tc = document.createElement('canvas'); tc.width = tc.height = 64; const tg = tc.getContext('2d');
  tg.fillStyle = '#ffffff'; tg.fillRect(0, 0, 64, 64); tg.strokeStyle = '#b4b4b4'; tg.lineWidth = 7;
  for (let k = -64; k < 128; k += 21) { tg.beginPath(); tg.moveTo(k, 64); tg.lineTo(k + 64, 0); tg.stroke(); }
  const zwirn = new T.CanvasTexture(tc); zwirn.wrapS = zwirn.wrapT = T.RepeatWrapping; zwirn.colorSpace = T.SRGBColorSpace;
  const stoff = (b) => new T.MeshStandardMaterial({ color: new T.Color(FARBE[b]), map: zwirn, bumpMap: zwirn, bumpScale: 1.2, roughness: 0.92, metalness: 0 });

  // ein Stück Schnur: Zylinder von y0 nach y1 (lokal, hängt nach unten), UV entlang in Zentimetern (damit der Zwirn überall gleich dicht ist)
  function strang(r, y0, y1, seiten = 8) {
    const g = new T.CylinderGeometry(r, r, y0 - y1, seiten, 1, true); g.translate(0, (y0 + y1) / 2, 0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { uv.setX(i, uv.getX(i) * 2); uv.setY(i, uv.getY(i) * (y0 - y1) / (r * 7)); }
    return g;
  }
  function kugel(r, x, y, sx = 1, sy = 0.72) { const g = new T.SphereGeometry(r, 12, 8); g.scale(sx, sy, 1); g.translate(x, y, 0); return g; }
  // die Zahl 10·b + j als Knoten: b einfache Knoten ab «zehner», in der Einerstelle Achter (j = 1) oder langer Knoten mit j Windungen
  function knoten(b, j, r, zehner, einer) {
    const teile = [];
    for (let i = 0; i < b; i++) teile.push(kugel(r * 1.9, 0, -(zehner + i * 4.6 * r)));
    if (j === 1) { teile.push(kugel(r * 1.7, -r * 1.3, -einer, 1, 0.8), kugel(r * 1.7, r * 1.3, -einer - r * 2.2, 1, 0.8)); }
    else for (let k = 0; k < j; k++) teile.push(kugel(r * 1.75, 0, -(einer + k * 1.9 * r), 1, 0.62));   // die Windungen des langen Knotens
    return teile;
  }

  // Hauptschnur: Re-entry-Schlaufe (r = 0,45 + cos t) im Grundriss, nach Bogenlänge unterteilt
  const N = 1400, roh = [];
  for (let i = 0; i < N; i++) { const t = (i / N) * Math.PI * 2 + Math.PI, r = 0.45 + Math.cos(t); roh.push([1.2 * r * Math.cos(t), 1.2 * r * Math.sin(t), 0.012 * Math.sin(t - Math.PI)]); }
  const xs = roh.map((p) => p[0]), zs = roh.map((p) => p[1]); const mx = (Math.min(...xs) + Math.max(...xs)) / 2, mz = (Math.min(...zs) + Math.max(...zs)) / 2;
  let umfangRoh = 0; const bogen = [0];
  for (let i = 0; i < N; i++) { const a = roh[i], b = roh[(i + 1) % N]; umfangRoh += Math.hypot(b[0] - a[0], b[1] - a[1]); bogen.push(umfangRoh); }
  const ABSTAND = 0.042, LUECKE = 1.3, UMFANG = (ZETTEL.length + 9 * LUECKE) * ABSTAND, MASS = UMFANG / umfangRoh;
  function ort(s) {
    s = ((s % UMFANG) + UMFANG) % UMFANG / MASS; let lo = 0, hi = N;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (bogen[m] <= s) lo = m; else hi = m; }
    const a = roh[lo], b = roh[(lo + 1) % N], f = (s - bogen[lo]) / (bogen[lo + 1] - bogen[lo] || 1);
    return new T.Vector3((a[0] + (b[0] - a[0]) * f - mx) * MASS, a[2] + (b[2] - a[2]) * f, -(a[1] + (b[1] - a[1]) * f - mz) * MASS);
  }
  const khipu = new T.Group(); szene.add(khipu);
  const linie = new T.CatmullRomCurve3(Array.from({ length: 260 }, (_, i) => ort((i / 260) * UMFANG)), true);
  const hg = new T.TubeGeometry(linie, 520, 0.0058, 10, true); { const uv = hg.attributes.uv; for (let i = 0; i < uv.count; i++) { uv.setX(i, uv.getX(i) * UMFANG / 0.03); uv.setY(i, uv.getY(i) * 2); } }
  const hm = stoff(7); hm.map = hm.bumpMap = zwirn.clone(); hm.map.rotation = Math.PI / 2; hm.bumpMap = hm.map; khipu.add(new T.Mesh(hg, hm));

  // Schnüre und Nebenschnüre
  const RP = 0.003, RN = 0.002, schnuere = [], greifer = [];
  let platz = 0, vorher = 0;
  ZETTEL.forEach((z, nr) => {
    if (z.b !== vorher) { platz += LUECKE; vorher = z.b; }
    const s = (platz + 0.5) * ABSTAND; platz += 1;
    const p = ort(s), q = ort(s + 0.004), kurs = Math.atan2(q.x - p.x, q.z - p.z);
    const zuf = (k) => { const x = Math.sin(nr * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const L = 0.47 + 0.09 * zuf(1);
    const halter = new T.Group(); halter.position.copy(p); halter.rotation.y = kurs; khipu.add(halter);
    const schlinge = new T.TorusGeometry(0.0058 + RP * 0.8, RP * 0.8, 6, 14); schlinge.rotateY(Math.PI / 2);
    const geo = mergeGeometries([strang(RP, 0, -L), schlinge, ...knoten(z.b, z.j, RP, 0.10, 0.285), kugel(RP * 1.8, 0, -L)].map((g) => g.index ? g.toNonIndexed() : g));
    const mat = stoff(z.b), mesh = new T.Mesh(geo, mat); halter.add(mesh);
    const teile = [{ mat, b: z.b }];
    z.v.forEach((ziel, k) => {
      const zi = ZETTEL[NR[ziel]]; if (!zi) return;
      const Ln = 0.21 + 0.06 * zuf(5 + k), w = k ? zuf(9 + k) * Math.PI * 2 : Math.PI / 2 + (zuf(3) - 0.5), ab = 0.042 + k * 0.011, aus = 0.011 + 0.004 * zuf(7 + k);
      const g = mergeGeometries([strang(RN, 0, -Ln, 6), ...knoten(zi.b, zi.j, RN, 0.05, 0.135), kugel(RN * 1.8, 0, -Ln)].map((x) => x.index ? x.toNonIndexed() : x));
      const m = stoff(zi.b), neben = new T.Mesh(g, m);
      neben.position.set(Math.cos(w) * aus, -ab, Math.sin(w) * aus); neben.rotation.set(Math.sin(w) * 0.035, 0, -Math.cos(w) * 0.035); halter.add(neben);
      teile.push({ mat: m, b: zi.b });
    });
    const griff = new T.Mesh(new T.CylinderGeometry(0.019, 0.019, L, 6), new T.MeshBasicMaterial({ visible: false })); griff.position.y = -L / 2; griff.userData.nr = nr; halter.add(griff); greifer.push(griff);
    schnuere.push({ halter, kurs, teile, winkel: Math.atan2(p.x, p.z), phase: zuf(2) * 6.28, staerke: 0.7 + 0.6 * zuf(4), hell: 1 });
  });

  // Blick: frei beweglich (Christian: «Ich möchte die Installation in alle Richtungen bewegen können, und zoomen»).
  // Gedreht wird das Khipu selbst (dreh); die Kamera neigt sich (neig), kommt näher (zoom) und verschiebt den Blickpunkt (versatz).
  let nah = 0, nahZiel = 0, neig = 0.2, zoom = 1, vx = 0, vy = 0, vZurueck = false, abstand = 1;
  const NEIG0 = 0.2;
  function groesse() {
    const w = cv.clientWidth, h = cv.clientHeight; renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix();
  }
  function blick() {
    const hoch = kamera.aspect < 1, halb = Math.tan((kamera.fov / 2) * Math.PI / 180), breit = 0.40 / (halb * kamera.aspect), tief = 0.50 / halb;
    const d = (hoch ? breit : Math.max(breit, tief)) * (1 - (hoch ? 0.1 : -0.12) * nah) * zoom; abstand = d;
    // im Hochformat steht das Khipu im oberen Teil; ist ein Zettel gewählt, rückt es über das Blatt
    const yb = (hoch ? -0.27 - halb * d * (0.16 + 0.34 * nah) : -0.27 - halb * d * 0.3 * nah) * Math.cos(neig) ** 2;
    const c = Math.cos(neig), sn = Math.sin(neig), zx = vx, zy = yb + vy * c, zz = -vy * sn;      // Blickpunkt: Grundpunkt plus Verschiebung in der Bildebene
    kamera.position.set(zx, zy + d * sn, zz + d * c); kamera.up.set(0, c, -sn); kamera.lookAt(zx, zy, zz);
  }
  addEventListener('resize', groesse); groesse();

  // Wählen
  let gewaehlt = -1, dreh = 0.4, drehZiel = null, schwung = ruhig ? 0 : 0.1;
  function waehle(nr, ausHash) {
    gewaehlt = nr; const z = ZETTEL[nr], offen = nr >= 0;
    $('blatt').hidden = !offen; $('hinweis').style.opacity = 0; nahZiel = offen ? 1 : 0;
    const ziele = offen ? new Set(z.v.map((id) => NR[id])) : null;
    schnuere.forEach((s, i) => { s.hell = !offen ? 1 : i === nr ? 1.2 : ziele.has(i) ? 1.0 : 0.3; });
    if (!offen) { drehZiel = null; if (!ausHash) history.replaceState(null, '', location.pathname); return; }
    $('b-nr').textContent = z.id; $('b-bereich').textContent = '· ' + NAME[z.b]; $('b-kurz').textContent = z.kurz; $('b-satz').textContent = z.satz; $('b-link').href = anker(z.id);
    const v = $('b-verweise'); v.textContent = '';
    for (const id of z.v) { const kn = document.createElement('button'); kn.type = 'button'; kn.innerHTML = '<i></i>'; kn.firstChild.style.background = FARBE[ZETTEL[NR[id]].b]; kn.append(id + ' ' + ZETTEL[NR[id]].kurz); kn.addEventListener('click', () => waehle(NR[id])); v.appendChild(kn); }
    // die Schnur nach vorn drehen (auf dem kürzeren Weg)
    vZurueck = true;                       // die gewählte Schnur kommt in die Mitte
    let ziel = -schnuere[nr].winkel; while (ziel - dreh > Math.PI) ziel -= 2 * Math.PI; while (ziel - dreh < -Math.PI) ziel += 2 * Math.PI; drehZiel = ziel; schwung = 0;
    if (!ausHash) history.replaceState(null, '', '#z-' + z.id.replace('/', '-'));
  }
  $('zu').addEventListener('click', () => waehle(-1));
  $('lesen').addEventListener('click', () => { const l = $('legende'); l.hidden = !l.hidden; $('lesen').setAttribute('aria-expanded', String(!l.hidden)); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('legende').hidden) $('lesen').click(); else waehle(-1); } });

  // Ein Finger dreht und neigt, zwei Finger zoomen und verschieben, Antippen wählt, Doppeltipp stellt die Ansicht zurück.
  // Mit der Maus: Ziehen dreht und neigt, Rad zoomt, rechte Taste (oder Umschalt) verschiebt.
  const strahl = new T.Raycaster(), maus = new T.Vector2(), finger = new Map(); let zug = null, geste = null, letzterTipp = 0;
  const klemm = (x, a, b) => Math.max(a, Math.min(b, x));
  const schiebe = (dx, dy) => { const m = (2 * abstand * Math.tan((kamera.fov / 2) * Math.PI / 180)) / cv.clientHeight; vx = klemm(vx - dx * m, -0.7, 0.7); vy = klemm(vy + dy * m, -0.7, 0.7); vZurueck = false; };
  function zurueck() { neig = NEIG0; zoom = 1; vZurueck = true; }
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture?.(e.pointerId); cv.style.cursor = 'grabbing';
    if (finger.size === 1) zug = { x0: e.clientX, y0: e.clientY, t: performance.now(), mehr: false, schieben: e.button === 2 || e.shiftKey };
    else if (zug) zug.mehr = true;
    if (finger.size === 2) { const [p, q] = [...finger.values()]; geste = { weite: Math.hypot(p.x - q.x, p.y - q.y), mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 }; }
  });
  cv.addEventListener('pointermove', (e) => {
    const f = finger.get(e.pointerId); if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; $('hinweis').style.opacity = 0;
    if (finger.size === 1 && zug) {
      if (zug.schieben) schiebe(dx, dy);
      else { dreh += dx * 0.006; schwung = dx * 0.006 * 60; drehZiel = null; neig = klemm(neig + dy * 0.005, -0.45, 1.5); }
    } else if (finger.size === 2 && geste) {
      const [p, q] = [...finger.values()], weite = Math.hypot(p.x - q.x, p.y - q.y), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      if (weite > 10 && geste.weite > 10) zoom = klemm(zoom * geste.weite / weite, 0.22, 1.9);
      schiebe(mx - geste.mx, my - geste.my); geste = { weite, mx, my }; schwung = 0; drehZiel = null;
    }
  });
  function los(e) {
    const f = finger.get(e.pointerId); finger.delete(e.pointerId); if (finger.size < 2) geste = null;
    if (finger.size) return;
    cv.style.cursor = 'grab'; const z = zug; zug = null; if (!f || !z || e.type === 'pointercancel') return;
    const tipp = !z.mehr && Math.hypot(e.clientX - z.x0, e.clientY - z.y0) < 8 && performance.now() - z.t < 400;
    if (!tipp) return;
    const jetzt = performance.now(); if (jetzt - letzterTipp < 320) { letzterTipp = 0; zurueck(); return; } letzterTipp = jetzt;
    schwung = 0; maus.set((e.clientX / cv.clientWidth) * 2 - 1, -(e.clientY / cv.clientHeight) * 2 + 1); strahl.setFromCamera(maus, kamera);
    const treffer = strahl.intersectObjects(greifer, false);
    waehle(treffer.length ? treffer[0].object.userData.nr : -1);
  }
  cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); zoom = klemm(zoom * Math.exp(e.deltaY * 0.0012), 0.22, 1.9); $('hinweis').style.opacity = 0; }, { passive: false });

  function ausAdresse() { const m = /^#z-(\d)-(\d+)$/.exec(location.hash); if (m && NR[m[1] + '/' + m[2]] !== undefined) waehle(NR[m[1] + '/' + m[2]], true); }
  addEventListener('hashchange', ausAdresse); ausAdresse();

  const farbe = new T.Color(); let zuletzt = 0;
  function bild(t) {
    const dt = Math.min(0.05, (t - zuletzt) / 1000 || 0.016); zuletzt = t;
    if (drehZiel !== null) dreh += (drehZiel - dreh) * Math.min(1, dt * 4);
    else if (!finger.size) { dreh += schwung * dt; if (gewaehlt < 0 && !ruhig) schwung += (0.1 - schwung) * dt * 0.6; else schwung *= 1 - Math.min(1, dt * 2.5); }
    if (vZurueck) { vx += (0 - vx) * Math.min(1, dt * 5); vy += (0 - vy) * Math.min(1, dt * 5); }
    khipu.rotation.y = dreh; nah += (nahZiel - nah) * Math.min(1, dt * 3); blick();
    const s = t / 1000;
    for (const sn of schnuere) {
      if (!ruhig) { sn.halter.rotation.x = 0.02 * Math.sin(s * 0.7 + sn.phase) * sn.staerke; sn.halter.rotation.z = 0.014 * Math.sin(s * 0.53 + sn.phase * 1.7) * sn.staerke; }
      for (const teil of sn.teile) { farbe.set(FARBE[teil.b]).multiplyScalar(sn.hell); teil.mat.color.lerp(farbe, Math.min(1, dt * 6)); }
    }
    renderer.render(szene, kamera); requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);
}

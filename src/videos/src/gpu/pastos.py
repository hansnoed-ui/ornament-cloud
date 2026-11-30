# Pastose Farbe auf Leinwand (Öl, Acryl), als Höhenfeld gerechnet. 30. November 2026. Christian zu «Papier wellt sich»: «noch nicht sehr
# interessant. Hier bitte eher Richtung Acryl / Ölfarbe, kräftiger, spektakulärere Kamera, mehr Kunst und Material».
#
# Kein Blender hier: reines numpy, damit es auch ohne Grafikkarte probiert werden kann (vorschau()). impasto.py legt es auf ein Gitter.
# Das Modell:
#   - Leinwand: grundiertes Gewebe (Kette und Schuss), darauf liegt die Farbe als Höhe H (mm) mit Farbe als optischer Dichte D
#     (Mischung wie Pigmente: Gelb und Blau geben ein trübes Grün, Weiss hellt auf).
#   - Werkzeug: Pinsel (Borsten in Bahnen, jede Bahn mit eigener Ladung und eigener Farbe) oder Spachtel (flache Klinge).
#     Unter dem Werkzeug wird die Oberfläche auf sein Profil gebracht: was zu hoch ist, schiebt es weg (zur Seite als Grat, nach vorn
#     als Wulst, der am Ende des Zugs liegen bleibt) und nimmt einen Teil davon auf; was zu tief ist, füllt es aus seiner Ladung.
#     Die Bahnen nehmen fremde Farbe auf und geben sie weiter: daraus entstehen die Schlieren, in denen nass in nass gemalte Ölfarbe
#     sich mischt, ohne sich zu vermengen. Geht die Ladung aus, bleibt nur noch, was die Borsten auf den Höhen der Leinwand abstreifen.
import math
import numpy as np

def lin(c): c = np.asarray(c, float); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def hexfarbe(h): n = int(h[1:], 16); return lin(np.array([(n >> 16) & 255, (n >> 8) & 255, n & 255]) / 255)
GRUND = lin(np.array([0.93, 0.925, 0.905]))          # weisse Grundierung (Gesso)
def dichte(rgb): return -np.log(np.maximum(rgb, 0.002) / GRUND)
FARBEN = {k: dichte(hexfarbe(v)) for k, v in {
    'titanweiss': '#f4f3ef', 'ultramarin': '#24307f', 'krapplack': '#8e1f37', 'kadmiumgelb': '#e8b21c', 'kadmiumrot': '#c8321f',
    'viridian': '#1a5f50', 'umbra': '#4f3a2a', 'kobaltblau': '#2c56a6', 'ocker': '#c08a3e', 'elfenbeinschwarz': '#1d1c1b'}.items()}

class Leinwand:
    def __init__(self, nx=1200, ny=1500, zelle=0.25, saat=3):
        self.nx, self.ny, self.zelle = nx, ny, zelle                      # zelle in mm
        y, x = np.mgrid[0:ny, 0:nx].astype(np.float32)
        rng = np.random.default_rng(saat)
        p = 4.4                                                           # Gewebe: ein Faden auf rund 1,1 mm
        jx = np.cumsum(rng.normal(0, 0.02, ny))[:, None]; jy = np.cumsum(rng.normal(0, 0.02, nx))[None, :]
        fx, fy = (x + jx) / p, (y + jy) / p
        kette = 1 - np.abs(2 * (fy % 1) - 1); schuss = 1 - np.abs(2 * (fx % 1) - 1)
        oben = ((np.floor(fx) + np.floor(fy)) % 2).astype(np.float32)
        self.G = (0.07 * (kette * oben + schuss * (1 - oben)) ** 0.7).astype(np.float32)   # mm, die Grundierung glättet schon etwas
        self.H = np.zeros((ny, nx), np.float32)                         # Farbe in mm
        self.D = np.zeros((ny, nx, 3), np.float32)                      # Dichte der Farbe (0 = weiss wie der Grund)
        self.R = np.full((ny, nx), 0.55, np.float32)                    # Rauheit: Spachtel glättet, Pinsel raut auf
        self.pinselRau = 0.34                                            # frische Ölfarbe glänzt; Acryl trocknet matt (0,62)
        self.rng = rng

    def farbe(self):
        """lineare Farbe (ny, nx, 3) und Rauheit"""
        dicke = np.clip(self.H / 0.08, 0, 1)[..., None]                 # dünne Farbe lässt den Grund durch
        return GRUND * np.exp(-self.D * dicke), self.R

class Werkzeug:
    def __init__(self, art, breite, farbe, ladung, bahnen=24, saat=1, mischung=None):
        self.art, self.breite = art, breite                               # breite in mm
        rng = np.random.default_rng(saat)
        self.nb = bahnen
        grund = FARBEN[farbe] if isinstance(farbe, str) else np.asarray(farbe, float)
        self.D = np.tile(grund, (bahnen, 1)).astype(np.float32)
        if mischung:                                                      # schon auf der Palette unvollständig gemischt: Schlieren von Anfang an
            andere, anteil = mischung; w = np.clip(rng.normal(anteil, 0.25, bahnen), 0, 1)[:, None]
            self.D = (self.D * (1 - w) + FARBEN[andere] * w).astype(np.float32)
        self.last = (ladung / bahnen * (0.6 + 0.8 * rng.random(bahnen))).astype(np.float32)   # ladung: mm³ im Ganzen
        self.andere = FARBEN[mischung[0]] if mischung else None; self.rng = rng; self.weg = 0.0
        self.phase = rng.uniform(0, math.tau, bahnen); self.hoch = rng.uniform(0.75, 1.25, bahnen)
        self.wulst = 0.0; self.wulstD = np.zeros(3, np.float32); self.last0 = self.last.copy()

    def schritt(self, strecke):
        """unterwegs: Borsten wandern, beim Spachtel mischt sich der Klecks weiter (Schlieren auch längs)"""
        self.weg += strecke; r = self.rng
        self.phase += r.normal(0, 0.012, self.nb) * strecke
        if self.andere is not None and self.art == 'messer':
            w = np.clip(r.normal(0, 0.012, self.nb) * strecke, -0.05, 0.05)[:, None]
            self.D = (self.D * (1 - np.abs(w)) + np.where(w > 0, self.andere, self.D) * np.abs(w)).astype(np.float32)

    def profil(self, u):
        """Höhe, auf die das Werkzeug die Oberfläche bringt (mm), u in -1 … 1 quer zur Bahn"""
        k = np.clip(((u + 1) / 2 * self.nb).astype(int), 0, self.nb - 1)
        rand = np.clip((1 - np.abs(u)) / 0.12, 0, 1) ** 0.5
        voll = np.clip(self.last[k] / (self.last0[k] * 0.35 + 1e-6), 0.0, 1)
        if self.art == 'pinsel':                          # Rillen stetig quer über die Bahnen (sonst Frottee statt Pinselstrich)
            j = (u + 1) / 2 * (self.nb - 1); ib = np.arange(self.nb)
            ph = np.interp(j, ib, self.phase); ho = np.interp(j, ib, self.hoch); vo = np.interp(j, ib, voll[np.argsort(k)] if False else np.clip(self.last / (self.last0 * 0.35 + 1e-6), 0, 1))
            borste = 0.6 + 0.4 * np.cos(u * self.nb * math.pi * 0.5 + ph) ** 2
            return 2.1 * ho * borste * (0.25 + 0.75 * vo) * rand, k
        return (0.62 + 0.15 * self.hoch[k]) * rand * (0.3 + 0.7 * voll), k     # Spachtel: flach, glatt, dünner, wenn der Klecks ausgeht

def stempel(lw, w, x, y, dx, dy, tiefe=0.9, druck=1.0):
    """das Werkzeug steht bei (x, y) mm und zieht in Richtung (dx, dy); bearbeitet wird ein Streifen von tiefe mm hinter der Kante"""
    z = lw.zelle; r = w.breite / 2 * (0.72 + 0.28 * druck)
    x0, x1 = int((x - r - tiefe) / z) - 2, int((x + r + tiefe) / z) + 3; y0, y1 = int((y - r - tiefe) / z) - 2, int((y + r + tiefe) / z) + 3
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, lw.nx), min(y1, lw.ny)
    if x1 <= x0 or y1 <= y0: return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); px, py = (xx + 0.5) * z - x, (yy + 0.5) * z - y
    u = (px * -dy + py * dx) / r; v = px * dx + py * dy                # u quer, v längs (negativ: hinter der Kante)
    s_ = w.weg + v                                                    # Lage längs des Zugs (mm)
    seite = np.where(u > 0, w.phase[0], w.phase[-1])
    zufall = np.modf(np.sin(xx * 12.9898 + yy * 78.233) * 43758.5453)[0]
    zacke = 1 + 0.07 * np.sin(s_ * 0.045 + seite) + 0.035 * np.sin(s_ * 0.17 + 2 * seite) + 0.012 * zufall   # ausgefranster Rand, längs verschieden
    m = (np.abs(u) < zacke) & (v < 0) & (v > -tiefe)
    if not m.any(): return
    u = u / zacke
    H = lw.H[y0:y1, x0:x1]; D = lw.D[y0:y1, x0:x1]; R = lw.R[y0:y1, x0:x1]; G = lw.G[y0:y1, x0:x1]
    soll, k = w.profil(np.clip(u[m], -1, 1)); soll = soll * (0.6 + 0.4 * druck)
    h = H[m]; d = D[m]; flaeche = z * z
    zuviel = np.maximum(h + G[m] - soll - 0.0, 0) * (0.55 if w.art == 'pinsel' else 0.8)      # wird weggeschoben
    zuviel = np.minimum(zuviel, h)
    # aufnehmen: die Bahn mischt, was sie wegschiebt, in ihre Farbe (Schlieren)
    vol = np.bincount(k, zuviel * flaeche, minlength=w.nb).astype(np.float32)
    volD = np.stack([np.bincount(k, zuviel * flaeche * d[:, c], minlength=w.nb) for c in range(3)], 1).astype(np.float32)
    auf = 0.45 if w.art == 'pinsel' else 0.3
    neu = w.last * 1.0 + vol * auf + 1e-6
    w.D = (w.D * w.last[:, None] + volD * auf) / neu[:, None]; w.last = w.last + vol * auf
    w.wulst += float(vol.sum()) * (1 - auf); w.wulstD = (w.wulstD * 0.0 + volD.sum(0) / max(vol.sum(), 1e-6)) if vol.sum() > 0 else w.wulstD
    h = h - zuviel
    # füllen: wo die Oberfläche unter dem Profil liegt, gibt die Bahn Farbe ab
    fehlt = np.maximum(soll - (h + G[m]), 0) * (0.7 if w.art == 'pinsel' else 0.9)
    geben = np.minimum(fehlt, np.maximum(w.last[k], 0) / max(1, (k.size / w.nb)) / flaeche * 0.6)
    ab = np.bincount(k, geben * flaeche, minlength=w.nb).astype(np.float32); w.last = np.maximum(w.last - ab, 0)
    hn = h + geben
    dn = (d * h[:, None] + w.D[k] * geben[:, None]) / np.maximum(hn, 1e-6)[:, None]
    H[m] = hn; D[m] = np.where(hn[:, None] > 1e-5, dn, d)
    R[m] = np.where(geben > 0.01, 0.12 if w.art == 'messer' else 0.3, R[m]) if w.art == 'messer' else np.where(geben > 0.002, lw.pinselRau, R[m])
    # Grate: ein Teil des Weggeschobenen liegt neben der Bahn
    s = (np.abs(u) >= 1) & (np.abs(u) < 1.16) & (v < 0) & (v > -tiefe)
    if s.any() and vol.sum() > 0:
        grat = float(vol.sum()) * (1 - auf) * 0.5 / (s.sum() * flaeche)
        hs = H[s]; H[s] = hs + grat; D[s] = (D[s] * hs[:, None] + w.wulstD * grat) / np.maximum(hs + grat, 1e-6)[:, None]
        w.wulst *= 0.5

def wulst_ablegen(lw, w, x, y, dx, dy):
    """am Ende des Zugs bleibt der vorne aufgeschobene Wulst liegen"""
    if w.wulst <= 0: return
    z = lw.zelle; r = w.breite / 2
    x0, x1 = max(int((x - r - 3) / z), 0), min(int((x + r + 3) / z), lw.nx); y0, y1 = max(int((y - r - 3) / z), 0), min(int((y + r + 3) / z), lw.ny)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); px, py = (xx + 0.5) * z - x, (yy + 0.5) * z - y
    u = (px * -dy + py * dx) / r; v = px * dx + py * dy
    f = np.exp(-(u / 0.8) ** 6) * np.exp(-((v - 0.6) / 0.9) ** 2)
    hoehe = f * w.wulst / max(f.sum() * z * z, 1e-6)
    H = lw.H[y0:y1, x0:x1]; D = lw.D[y0:y1, x0:x1]
    D[...] = (D * H[..., None] + w.wulstD * hoehe[..., None]) / np.maximum(H + hoehe, 1e-6)[..., None]; H += hoehe; w.wulst = 0

class Zug:
    """ein Zug: Werkzeug, Weg (Punkte in mm), Beginn und Dauer in Sekunden"""
    def __init__(self, werkzeug, weg, beginn, dauer, druck=1.0):
        self.w, self.beginn, self.dauer, self.druck = werkzeug, beginn, dauer, druck; self.sanft = dauer > 2   # lange Züge setzen sanft an und aus
        P = np.asarray(weg, float)
        # weich durch die Punkte (Catmull-Rom), dann gleichmässig auf 0,5 mm
        Q = [P[0]]
        for i in range(len(P) - 1):
            p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
            for t in np.linspace(0, 1, 24)[1:]:
                Q.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
        Q = np.array(Q); s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Q, axis=0).T))])
        n = max(2, int(s[-1] / 0.3)); ss = np.linspace(0, s[-1], n)   # alle 0,3 mm ein Stempel: sonst Perlen
        self.P = np.stack([np.interp(ss, s, Q[:, 0]), np.interp(ss, s, Q[:, 1])], 1); self.stand = 0; self.fertig = False

    def kopf(self, t):
        f = min(1.0, max(0.0, (t - self.beginn) / self.dauer)); f = f * f * (3 - 2 * f) if (self.w.art == 'messer' or self.sanft) else f
        return int(f * (len(self.P) - 1))

    def bis(self, lw, t):
        ziel = self.kopf(t)
        while self.stand < ziel:
            i = self.stand; a, b = self.P[max(i - 1, 0)], self.P[min(i + 1, len(self.P) - 1)]; d = b - a; d /= max(np.hypot(*d), 1e-9)
            f = i / max(len(self.P) - 1, 1); druck = self.druck * (0.75 + 0.35 * math.sin(math.pi * min(1, f * 1.6)) - 0.45 * max(0, f - 0.85) / 0.15)
            druck *= min(1.0, 0.25 + f / 0.07)      # sanft aufsetzen: kein gerade abgeschnittener Anfang
            self.w.schritt(0.3); stempel(lw, self.w, *self.P[i], *d, druck=max(druck, 0.2)); self.stand += 1
        if self.stand >= len(self.P) - 1 and not self.fertig:
            a, b = self.P[-2], self.P[-1]; d = b - a; d /= max(np.hypot(*d), 1e-9); wulst_ablegen(lw, self.w, *b, *d); self.fertig = True

    def lage(self, t):
        """Ort und Richtung des Werkzeugs (für das Modell in Blender)"""
        i = self.kopf(t); a, b = self.P[max(i - 1, 0)], self.P[min(i + 1, len(self.P) - 1)]; d = b - a
        return self.P[i], d / max(np.hypot(*d), 1e-9), (self.beginn <= t <= self.beginn + self.dauer)

def vorschau(lw, datei, licht=(-0.8, 0.35, 0.45)):
    """Bild ohne Blender: Streiflicht auf das Höhenfeld, Farbe darauf (zum Probieren)"""
    from PIL import Image
    h = lw.G + lw.H; gy, gx = np.gradient(h, lw.zelle)
    n = np.stack([-gx, -gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    l = np.asarray(licht, float); l /= np.linalg.norm(l)
    diff = np.clip((n * l).sum(-1), 0, 1)[..., None]
    hv = l + np.array([0, 0, 1.0]); hv /= np.linalg.norm(hv)
    spec = (np.clip((n * hv).sum(-1), 0, 1) ** (12 + 80 * (1 - lw.R)))[..., None] * (1 - lw.R[..., None]) * 0.9
    c, _ = lw.farbe(); bild = c * (0.25 + 0.95 * diff) + spec
    srgb = np.where(bild <= 0.0031308, bild * 12.92, 1.055 * np.clip(bild, 0, None) ** (1 / 2.4) - 0.055)
    Image.fromarray((np.clip(srgb, 0, 1) * 255).astype(np.uint8)[::-1]).save(datei)   # Zeile 0 der Leinwand ist unten


def komposition(B=300.0, H=375.0, saat=8):
    """Das Bild: Spachtelgründe, Pinselzüge, die um die Mitte kreisen, das Zeichen (r = 0,45 + cos t) als dicker roter Zug, weisse Tupfer.
    Gibt die Züge mit ihrer Zeit (s) zurück; die Leinwand ist B × H mm, y nach oben."""
    rng = np.random.default_rng(saat); Z = []; t = 0.6
    def bogen(cx, cy, r, a0, a1, n=8, wackel=0.0):
        a = np.linspace(a0, a1, n); rr = r * (1 + wackel * rng.normal(0, 1, n).cumsum() / n)
        return np.stack([cx + rr * np.cos(a), cy + rr * np.sin(a)], 1)
    # 1. Gründe mit dem Spachtel, breit, schräg, ineinander geschoben
    gruende = [('ultramarin', 'titanweiss', 0.28, (20, 330), (290, 270)), ('kobaltblau', 'titanweiss', 0.18, (10, 250), (280, 300)),
               ('ocker', 'kadmiumrot', 0.2, (30, 95), (290, 150)), ('umbra', 'ocker', 0.4, (0, 40), (300, 70)),
               ('titanweiss', 'ocker', 0.12, (40, 190), (280, 175)), ('ultramarin', 'elfenbeinschwarz', 0.3, (290, 360), (60, 345))]
    for k, (f, m, a, p0, p1) in enumerate(gruende):
        p0, p1 = np.array(p0, float), np.array(p1, float); mitte = (p0 + p1) / 2 + rng.normal(0, 12, 2)
        Z.append(Zug(Werkzeug('messer', rng.uniform(55, 75), f, ladung=rng.uniform(30000, 42000), bahnen=18, saat=10 + k, mischung=(m, a)),
                     [p0, mitte, p1], t, dauer := rng.uniform(1.0, 1.4))); t += dauer + 0.3   # nie zwei Werkzeuge zugleich
    t += 0.4
    # 2. Pinselzüge, die um die Mitte kreisen: Ornament aus Wiederholung, die sich nicht ganz wiederholt
    farben = [('kadmiumgelb', 'titanweiss', 0.08), ('krapplack', 'kadmiumrot', 0.15), ('viridian', 'kadmiumgelb', 0.15), ('titanweiss', 'kadmiumgelb', 0.1),
              ('kobaltblau', 'ultramarin', 0.3), ('kadmiumgelb', 'kadmiumrot', 0.3)]
    for k in range(12):
        f, m, a = farben[k % len(farben)]; r = rng.uniform(55, 135); a0 = rng.uniform(0, math.tau); lang = rng.uniform(0.6, 1.1)
        weg = bogen(B / 2 + rng.normal(0, 8), H / 2 + rng.normal(0, 8), r, a0, a0 + lang * (1 if k % 2 else 0.9), n=6, wackel=0.12)
        Z.append(Zug(Werkzeug('pinsel', rng.uniform(14, 24), f, ladung=rng.uniform(5000, 9000), bahnen=26, saat=40 + k, mischung=(m, a)),
                     weg, t, dauer := rng.uniform(0.6, 0.85))); t += dauer + 0.22
    t += 0.5
    # 3. das Zeichen: die Schlaufe des Signets in einem einzigen, dicken Zug
    tt = np.linspace(math.pi * 0.98, 3 * math.pi, 70); rr = 0.45 + np.cos(tt); s = 78
    loop = np.stack([B / 2 - 10 + s * rr * np.cos(tt) * 1.15, H / 2 + s * rr * np.sin(tt)], 1)
    Z.append(Zug(Werkzeug('pinsel', 17, 'kadmiumrot', ladung=26000, bahnen=24, saat=77, mischung=('krapplack', 0.2)), loop, t, 3.4, druck=1.15))
    t += 3.8
    # 4. weisse Tupfer mit der Spachtelspitze, dick
    for k in range(6):
        a0 = rng.uniform(0, math.tau); r = rng.uniform(40, 120); p0 = np.array([B / 2 + r * math.cos(a0), H / 2 + r * math.sin(a0)])
        d = rng.normal(0, 1, 2); d /= np.linalg.norm(d)
        Z.append(Zug(Werkzeug('messer', rng.uniform(16, 24), 'titanweiss', ladung=rng.uniform(6000, 9000), bahnen=10, saat=90 + k, mischung=('kadmiumgelb', 0.08)),
                     [p0, p0 + d * 12, p0 + d * 26], t, 0.45, druck=1.3)); t += 0.75
    return Z, t


def komposition_pinsel(B=300.0, H=375.0, saat=12):
    """Ruhige Fassung (30. November 2026, Christian: «Pinsel gefällt mir, ist aber zu schnell und hektisch und keine schöne Kamerafahrt.
    Spachtel kann weg.»): nur Pinsel, wenige langsame Züge, dazwischen Pausen, in denen der Pinsel sich hebt und hinübergleitet.
    Breite Gründe, ein gelber Bogen, das Zeichen als langer roter Zug, zwei leichte Schlusszüge."""
    rng = np.random.default_rng(saat); Z = []; t = 1.2
    def zug(art):
        nonlocal t
        breite, farbe, mischung, ladung, weg, dauer = art
        Z.append(Zug(Werkzeug('pinsel', breite, farbe, ladung=ladung, bahnen=34, saat=int(rng.integers(1000)), mischung=mischung), weg, t, dauer, druck=1.05))
        t += dauer + 1.6                                               # Pause: der Pinsel hebt sich und gleitet hinüber
    zug((42, 'ultramarin', ('titanweiss', 0.3), 60000, [(30, 300), (110, 285), (200, 300), (275, 270)], 4.2))
    zug((40, 'ocker', ('kadmiumrot', 0.18), 56000, [(25, 95), (120, 120), (210, 100), (280, 130)], 4.0))
    zug((30, 'kadmiumgelb', ('titanweiss', 0.1), 30000, [(60, 215), (110, 250), (180, 245), (240, 205)], 3.4))
    tt = np.linspace(math.pi * 0.98, 3 * math.pi, 70); rr = 0.45 + np.cos(tt); s = 64
    loop = np.stack([B / 2 - 8 + s * rr * np.cos(tt) * 1.15, H / 2 - 5 + s * rr * np.sin(tt)], 1)
    zug((17, 'kadmiumrot', ('krapplack', 0.2), 30000, loop, 8.5))      # das Zeichen, langsam, in einem Zug
    zug((22, 'titanweiss', ('kobaltblau', 0.12), 12000, [(70, 160), (120, 150), (170, 165)], 2.4))
    zug((20, 'viridian', ('kadmiumgelb', 0.2), 11000, [(205, 330), (240, 345), (275, 330)], 2.2))
    return Z, t - 1.6


def komposition_acryl(B=300.0, H=375.0, saat=21):
    """Dritte Fassung (30. November 2026, Christian: «mehr Züge, kürzere Pausen, matter (Acryl)»): 13 Pinselzüge, Pausen von 0,6 s,
    von oben nach unten über das Bild, damit die Kamera ruhig von Zug zu Zug gleiten kann; das Zeichen in der Mitte."""
    rng = np.random.default_rng(saat); Z = []; t = 1.0
    def zug(breite, farbe, mischung, ladung, weg, dauer):
        nonlocal t
        Z.append(Zug(Werkzeug('pinsel', breite, farbe, ladung=ladung, bahnen=34, saat=int(rng.integers(1000)), mischung=mischung), weg, t, dauer, druck=1.05))
        t += dauer + 0.8                                               # kurze Pause: der Pinsel hebt sich aus dem Bild und kommt mit neuer Farbe
    zug(42, 'ultramarin', ('titanweiss', 0.3), 50000, [(25, 322), (110, 302), (200, 320), (280, 292)], 2.6)
    zug(40, 'kobaltblau', ('titanweiss', 0.35), 46000, [(285, 250), (190, 266), (100, 284), (20, 272)], 2.4)     # zurück, in das nasse Blau
    zug(20, 'viridian', ('kadmiumgelb', 0.2), 11000, [(205, 345), (240, 358), (275, 342)], 1.4)
    zug(30, 'kadmiumgelb', ('titanweiss', 0.1), 26000, [(55, 222), (85, 262), (150, 270), (210, 250)], 2.1)
    zug(16, 'krapplack', ('kadmiumrot', 0.2), 8000, [(236, 268), (268, 240)], 1.1)
    zug(22, 'titanweiss', ('kadmiumgelb', 0.15), 12000, [(218, 222), (252, 192), (264, 150)], 1.6)
    tt = np.linspace(math.pi * 0.98, 3 * math.pi, 70); rr = 0.45 + np.cos(tt); s = 62
    loop = np.stack([B / 2 - 8 + s * rr * np.cos(tt) * 1.15, H / 2 - 8 + s * rr * np.sin(tt)], 1)
    zug(17, 'kadmiumrot', ('krapplack', 0.2), 28000, loop, 6.5)                                                   # das Zeichen
    zug(18, 'titanweiss', ('kobaltblau', 0.12), 9000, [(72, 172), (112, 160), (158, 172)], 1.4)
    zug(18, 'kadmiumgelb', ('kadmiumrot', 0.3), 9000, [(40, 198), (46, 152)], 1.2)
    zug(24, 'viridian', ('kadmiumgelb', 0.15), 13000, [(62, 160), (72, 120), (106, 96)], 1.7)
    zug(26, 'krapplack', ('kadmiumrot', 0.25), 15000, [(252, 152), (232, 106), (182, 86)], 1.8)
    zug(40, 'ocker', ('kadmiumrot', 0.18), 46000, [(282, 122), (210, 92), (120, 112), (25, 86)], 2.6)
    zug(36, 'umbra', ('ocker', 0.4), 38000, [(30, 42), (140, 56), (275, 36)], 2.3)
    return Z, t - 0.8

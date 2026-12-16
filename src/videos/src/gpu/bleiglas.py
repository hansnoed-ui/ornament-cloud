# Bleiglas aus Christians Bild: Glasstücke mit Bleiruten, Antikglasfarben, Schwarzlot. 16. Dezember 2026.
# Christian zur Kathedrale: «Toll wäre, die Kathedrale noch realistischer darzustellen und das Bild ähnlicher an echte Kirchenfenster
# anzupassen», gewählt «Blei + Schwarzlot».
# Läuft ohne Blender (numpy, scipy, scikit-image). Erzeugt je Fenster zwei Bilder:
#   <name>_farbe.png  Glasfarbe (sRGB), Schwarzlot schon eingerechnet
#   <name>_maske.png  R: Blei (1 = Blei), G: Glashöhe (Wellen des Antikglases), B: innerhalb der Lanzette
# Form: Lanzette mit gleichseitigem Spitzbogen; Breite W, gerader Teil HS, Bogen HA = W * sin 60°. Unten und an den Seiten ein farbiger
# Randstreifen, darüber im Bogenfeld eine Rosette auf blauem Grund. Das Bild füllt den geraden Teil innerhalb des Randes.
#   python3 bleiglas.py QUELLE AUSGABEORDNER
import sys, os, math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.segmentation import felzenszwalb, find_boundaries

QUELLE = sys.argv[1]; AUS = sys.argv[2]; os.makedirs(AUS, exist_ok=True)
HIER = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HIER, 'pinsel.py')).read())
AR = CH / CW
rs = np.random.default_rng(11)

PALETTE = np.array([[.08, .16, .52], [.62, .07, .07], [.16, .42, .20], [.88, .62, .16], [.42, .20, .46],
                    [.86, .88, .80], [.86, .64, .48], [.05, .32, .52]], np.float32)   # Kobalt, Rubin, Grün, Bernstein, Violett, Weissglas, Inkarnat, Türkis

def lanzette(W, B, PXM, fein=1.0):
    """Masse und Masken einer Lanzette; PXM Bildpunkte je Meter."""
    PW = W - 2 * B; PH = PW * AR; HS = B + PH; HA = W * math.sin(math.pi / 3)
    bw, bh = int(round(W * PXM)), int(round((HS + HA) * PXM))
    yy_, xx_ = np.mgrid[0:bh, 0:bw].astype(np.float32)
    x = (xx_ + .5) / PXM - W / 2; y = (bh - yy_ - .5) / PXM                     # Meter, y nach oben, 0 = Unterkante
    innen = (y <= HS) | (((x - W / 2) ** 2 + (y - HS) ** 2 <= W ** 2) & ((x + W / 2) ** 2 + (y - HS) ** 2 <= W ** 2))
    dist = nd.distance_transform_edt(innen) / PXM
    bild = (np.abs(x) <= PW / 2) & (y >= B) & (y <= HS)
    rand = innen & (dist < B) & ~bild
    feld = innen & ~bild & ~rand
    return dict(W=W, B=B, PW=PW, PH=PH, HS=HS, HA=HA, bw=bw, bh=bh, x=x, y=y, innen=innen, dist=dist, bild=bild, rand=rand, feld=feld, PXM=PXM)

def voronoi(maske, x, y, abstand, saat):
    r = np.random.default_rng(saat); idx = np.argwhere(maske)
    if len(idx) == 0: return np.zeros(maske.shape, np.int32), np.zeros((0, 2))
    xmin, xmax, ymin, ymax = x[maske].min(), x[maske].max(), y[maske].min(), y[maske].max()
    n = int((xmax - xmin) * (ymax - ymin) / abstand ** 2 * 1.3) + 4
    pts = np.stack([r.uniform(xmin, xmax, n), r.uniform(ymin, ymax, n)], 1)
    lab = np.zeros(maske.shape, np.int32); _, k = cKDTree(pts).query(np.stack([x[maske], y[maske]], 1)); lab[maske] = k + 1
    return lab, pts

def glasfarbe(c):                                            # mittlere Malfarbe -> Antikglas: satter, zur nächsten Glasfarbe gezogen
    c = np.clip(c, 0, 1); m = c.mean(); c = m + (c - m) * 1.3; c = np.clip(c, 0, 1)
    d = ((PALETTE - c) ** 2).sum(1); p = PALETTE[d.argmin()]
    return np.clip(.65 * c + .35 * p, 0, 1)

def fenster(name, farbe, hoehe, W, B, PXM, stuecke, nr=0):
    L = lanzette(W, B, PXM); bw, bh = L['bw'], L['bh']; x, y = L['x'], L['y']
    # --- das Bild im geraden Teil: auf die Fläche gebracht, in Stücke geteilt (SLIC folgt den Farbgrenzen) ---
    rows, cols = np.where(L['bild']); r0, r1, c0, c1 = rows.min(), rows.max() + 1, cols.min(), cols.max() + 1
    im = np.array(Image.fromarray((np.clip(farbe, 0, 1) * 255).astype(np.uint8)).resize((c1 - c0, r1 - r0), Image.LANCZOS)).astype(np.float32) / 255
    ho = np.array(Image.fromarray(hoehe.astype(np.float32)).resize((c1 - c0, r1 - r0), Image.BILINEAR))
    # Stücke nach Farbe (felzenszwalb: gross in ruhigen Flächen, klein an Kanten), dann zu grosse Stücke mit Voronoi teilen
    klein = np.array(Image.fromarray((im * 255).astype(np.uint8)).resize(((c1 - c0) // 3, (r1 - r0) // 3), Image.LANCZOS)).astype(np.float32) / 255
    sk = felzenszwalb(klein, scale=stuecke, sigma=1.4, min_size=int(stuecke * .8))
    seg = np.array(Image.fromarray(sk.astype(np.int32)).resize((c1 - c0, r1 - r0), Image.NEAREST)) + 1
    ys_, xs_ = np.mgrid[0:r1 - r0, 0:c1 - c0]; gross = .32 * PXM            # höchstens rund 32 cm je Stück
    rv = np.random.default_rng(4); pv = np.stack([rv.uniform(0, c1 - c0, 4000), rv.uniform(0, r1 - r0, 4000)], 1)
    pv = pv[:int((c1 - c0) * (r1 - r0) / gross ** 2 * 1.4) + 1]
    _, kv = cKDTree(pv).query(np.stack([xs_.ravel(), ys_.ravel()], 1)); seg = seg * 100000 + kv.reshape(seg.shape)
    _, seg = np.unique(seg, return_inverse=True); seg = seg.reshape(r1 - r0, c1 - c0) + 1
    lab = np.zeros((bh, bw), np.int32); lab[r0:r1, c0:c1] = seg; lab[~L['bild']] = 0
    FARB = np.zeros((bh, bw, 3), np.float32); BILDFARBE = np.zeros((bh, bw, 3), np.float32); BILDFARBE[r0:r1, c0:c1] = im
    for k in np.unique(seg):
        m = lab == k
        if m.any(): FARB[m] = glasfarbe(BILDFARBE[m].mean(0))
    # --- Schwarzlot: Konturen der Striche (Farbwulst am Rand) und Schattierung (dunkler als die Umgebung) ---
    lum = BILDFARBE[r0:r1, c0:c1] @ np.array([.3, .59, .11], np.float32)
    s = PXM / 300                                           # Massstab gegenüber 300 Bildpunkten je Meter
    hn = ho / (np.percentile(ho, 99) + 1e-6)
    kontur = np.clip((hn - nd.gaussian_filter(hn, 2.5 * s)) * 6.0, 0, 1)                  # Farbwulst am Strichrand
    rille = np.clip((nd.gaussian_filter(hn, 1.0 * s) - hn) * 3.0, 0, 1)                   # Borstenrillen
    schatten = np.clip((nd.gaussian_filter(lum, 7 * s) - lum) * 6.0, 0, 1)
    lot = np.zeros((bh, bw), np.float32); lot[r0:r1, c0:c1] = np.clip(.9 * kontur + .35 * rille + .7 * schatten, 0, .95)
    lot = nd.gaussian_filter(lot, .7 * s)
    # --- Rand: Stücke längs des Randes, abwechselnd Rubin und Kobalt, dazwischen Perlen aus Weissglas ---
    labr, ptsr = voronoi(L['rand'], x, y, L['B'] * 1.1, 3); farben_r = [PALETTE[1], PALETTE[0], PALETTE[3], PALETTE[0]]
    for k in range(1, len(ptsr) + 1):
        m = labr == k
        if m.any(): FARB[m] = farben_r[k % 4] * (.92 + .16 * rs.random())
    # --- Bogenfeld: Rosette (acht Blätter in Rubin, Mitte Bernstein) auf blauem Grund ---
    cx, cy = 0.0, L['HS'] + L['HA'] * .38; rr = min(L['W'] * .3, L['HA'] * .34)
    rho = np.hypot(x - cx, y - cy); phi = np.arctan2(y - cy, x - cx)
    ring = L['feld'] & (rho < rr) & (rho >= rr * .84)
    vier = L['feld'] & (rho < rr * .8 * (.62 + .38 * np.abs(np.cos(2 * phi))))           # Vierpass
    rose = ring | vier; mitte = vier & (rho < rr * .22)
    blatt = np.floor((phi + np.pi + np.pi / 8) / (2 * np.pi) * 8).astype(np.int32) % 8
    labf, ptsf = voronoi(L['feld'] & ~(rho < rr), x, y, L['W'] * .09, 5)
    for k in range(1, len(ptsf) + 1):
        m = labf == k
        if m.any(): FARB[m] = PALETTE[0 if rs.random() < .8 else 7] * (.85 + .25 * rs.random())
    for b in range(8):
        FARB[ring & (blatt == b)] = PALETTE[[1, 2, 1, 4][nr % 4]] * (.85 + .1 * rs.random())
        FARB[vier & ~mitte & (blatt == b)] = (PALETTE[5] * .7 + PALETTE[[3, 6, 5, 3][nr % 4]] * .3) * (.9 + .1 * rs.random())
    FARB[mitte] = PALETTE[3] * .9
    zw = L['feld'] & (rho < rr * .84) & ~vier; FARB[zw] = PALETTE[0] * .8
    # --- Blei: alle Stückgrenzen, dazu der Umriss jedes Bereichs ---
    alle = np.zeros((bh, bw), np.int32); alle[L['bild']] = lab[L['bild']]; off = lab.max() + 1
    alle[L['rand']] = labr[L['rand']] + off; off = alle.max() + 1
    alle[L['feld'] & ~(rho < rr)] = labf[L['feld'] & ~(rho < rr)] + off; off = alle.max() + 1
    alle[ring] = blatt[ring] + off; alle[vier & ~mitte] = blatt[vier & ~mitte] + off + 8; alle[mitte] = off + 17; alle[zw] = off + 18
    blei = find_boundaries(alle, mode='thick') & L['innen']
    breite = max(1, int(round(.010 * PXM / 2)))
    blei = nd.gaussian_filter(nd.binary_dilation(blei, iterations=breite).astype(np.float32), 1.6 * s) > .42   # Ruten glätten
    blei = blei | (L['innen'] & (L['dist'] < .02))
    # --- Antikglas: Schlieren und Bläschen je Stück, leichte Wellen ---
    n1 = nd.gaussian_filter(rs.normal(0, 1, (bh, bw)).astype(np.float32), (2.5 * s, 9 * s)); n1 /= n1.std() + 1e-6
    n2 = nd.gaussian_filter(rs.normal(0, 1, (bh, bw)).astype(np.float32), 30 * s); n2 /= n2.std() + 1e-6
    blase = (rs.random((bh, bw)) < .0009) ; blase = nd.binary_dilation(blase, iterations=max(1, int(s)))
    hell = 1 + .07 * n1 + .05 * n2 + .25 * blase
    stueck = (np.random.default_rng(9).random(alle.max() + 2).astype(np.float32) - .5)[alle] * .14   # jedes Stück etwas anders dick
    FARB = np.clip(FARB * hell[..., None] * (1 + stueck[..., None]), 0, 1)
    FARB = FARB * (1 - lot[..., None] * .93)                  # Schwarzlot deckt fast ganz
    FARB[blei] = .02; FARB[~L['innen']] = 0
    welle = np.clip(.5 + .18 * n2 + .1 * n1 + stueck * 1.5, 0, 1)
    mask = np.stack([blei.astype(np.float32), welle, L['innen'].astype(np.float32)], -1)
    Image.fromarray((FARB * 255 + .5).astype(np.uint8)).save(f'{AUS}/{name}_farbe.png')
    Image.fromarray((mask * 255 + .5).astype(np.uint8)).save(f'{AUS}/{name}_maske.png')
    return L

if __name__ == '__main__':
    nur = sys.argv[3] if len(sys.argv) > 3 else ''
    N = len(FOLGE); ZIELE = [int(N * f) for f in (.03, .06, .10, .15, .22, .30, .40, .52, .66, .82)]; STAND = {}; k = 0
    cache = os.path.join(AUS, 'staende2.npz')
    if os.path.exists(cache):
        z = np.load(cache); STAND = {j: (z[f'f{j}'], z[f'h{j}']) for j in range(10)}; FARBE[:], HOEHE[:] = z['ff'], z['hf']
    else:
        for i, s_ in enumerate(FOLGE):
            setzen(s_)
            while k < len(ZIELE) and i + 1 == ZIELE[k]: STAND[k] = (FARBE.copy(), HOEHE.copy()); k += 1
        np.savez(cache, ff=FARBE, hf=HOEHE, **{f'f{j}': STAND[j][0] for j in range(10)}, **{f'h{j}': STAND[j][1] for j in range(10)})
    lauf = [('chor', FARBE.copy(), HOEHE.copy(), 6.0, .32, 300, 160, 0)] + [(f'stand{j}', *STAND[j], 3.6, .26, 300, 160, j) for j in range(10)]
    for name, fa, ho, W, B, PXM, st, nr in lauf:
        if nur and nur not in name: continue
        L = fenster(name, fa, ho, W, B, PXM, st, nr); print(name, L['bw'], L['bh'], round(L['HS'], 3), round(L['HA'], 3), flush=True)

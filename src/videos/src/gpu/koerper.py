# Striche als Körper: aus pinsel.py (Striche, Reihenfolge FOLGE) wird je Strich ein geschlossener Körper aus Ölfarbe.
# Reines numpy, damit es auch ohne Blender geprüft werden kann. Erwartet die Namen aus pinsel.py (FOLGE, CW, CH, LICHT).
# Ergebnis: V (Punkte in Metern, Bild liegt auf z = 0), Q (Vierecke), SID (Strich je Punkt), FARB (linear), STREIF (mm quer, mm längs),
#           C (Schwerpunkt je Strich), U (Zeit des Strichs 0…1), ZF (Höhe in der schwebenden Säule), SPREIZ (seitliches Auseinanderrücken)
BW = 0.30; BH = BW * CH / CW; PX = BW / CW                                      # Leinwand 30 cm breit, Meter je Bildpunkt
G = 3; HM = np.zeros((CH // G + 3, CW // G + 3), np.float32)                    # grobe Höhenkarte der schon gesetzten Farbe (Meter)
M = 11; UU = np.linspace(-1, 1, M).astype(np.float32)
def hm_lesen(x, y):                                                             # bilinear, x und y in Bildpunkten
    gx, gy = np.clip(x / G, 0, HM.shape[1] - 2), np.clip(y / G, 0, HM.shape[0] - 2)
    x0, y0 = gx.astype(int), gy.astype(int); fx, fy = gx - x0, gy - y0
    return (HM[y0, x0] * (1 - fx) * (1 - fy) + HM[y0, x0 + 1] * fx * (1 - fy) + HM[y0 + 1, x0] * (1 - fx) * fy + HM[y0 + 1, x0 + 1] * fx * fy)
VL, QL, SL, FL, ST = [], [], [], [], []; FLAECHE = []; n0 = 0
for i, s in enumerate(FOLGE):
    P, R = s['pts'].astype(np.float64), float(s['R']); r = np.random.default_rng(s['saat'])
    if len(P) < 2: P = np.vstack([P, P + [R * .6, R * .3]])
    seg = np.diff(P, axis=0); sl = np.hypot(seg[:, 0], seg[:, 1]); ok = sl > 1e-3
    if not ok.all(): P = np.vstack([P[:1], P[1:][ok]]); seg = np.diff(P, axis=0); sl = np.hypot(seg[:, 0], seg[:, 1])
    if len(P) < 2: P = np.vstack([P, P + [R * .6, R * .3]]); seg = np.diff(P, axis=0); sl = np.hypot(seg[:, 0], seg[:, 1])
    cum = np.concatenate([[0], np.cumsum(sl)]); Lg = cum[-1]
    K = int(np.clip(np.ceil((Lg + 1.8 * R) / (R * .45)), 5, 34)) + 1
    sk = np.linspace(-.92 * R, Lg + .92 * R, K)
    t0 = seg[0] / sl[0]; tn = seg[-1] / sl[-1]
    cx = np.interp(np.clip(sk, 0, Lg), cum, P[:, 0]) + np.where(sk < 0, t0[0] * sk, 0) + np.where(sk > Lg, tn[0] * (sk - Lg), 0)
    cy = np.interp(np.clip(sk, 0, Lg), cum, P[:, 1]) + np.where(sk < 0, t0[1] * sk, 0) + np.where(sk > Lg, tn[1] * (sk - Lg), 0)
    from scipy.ndimage import gaussian_filter1d as gf
    tx, ty = np.gradient(gf(cx, 1.0)), np.gradient(gf(cy, 1.0)); tl = np.hypot(tx, ty) + 1e-9; tx, ty = tx / tl, ty / tl
    nx, ny = -ty, tx
    over = np.maximum(0, np.maximum(-sk, sk - Lg)); wf = np.sqrt(np.clip(1 - (over / R) ** 2, 0, 1)); wf[0] = wf[-1] = 0
    sv = np.clip(sk / max(Lg, 1e-3), 0, 1)
    X = cx[:, None] + nx[:, None] * UU[None] * R * wf[:, None]; Y = cy[:, None] + ny[:, None] * UU[None] * R * wf[:, None]
    prof = gf(r.normal(0, 1, M), .8) * .5 + gf(r.normal(0, 1, M), 2.5) * .8; prof = .72 + .28 * (prof - prof.min()) / (np.ptp(prof) + 1e-6)
    lv = gf(r.normal(0, 1, K), 2.5); lv = (lv - lv.min()) / (np.ptp(lv) + 1e-6)
    dome = .22 + .78 * np.sqrt(np.clip(1 - UU ** 2 * .97, 0, 1))
    wulst = .32 * np.exp(-((np.abs(UU) - .8) / .12) ** 2)
    endw = .45 * np.exp(-((sk - Lg) / (.45 * R)) ** 2)
    dick = (0.00022 + 0.000011 * R) * (1.25 if s['lage'] == 0 else 1.0)          # Meter: feine Striche 0,3 mm, breite gut 0,8 mm
    H = dick * np.sqrt(wf)[:, None] * ((dome * prof)[None] + wulst[None] + endw[:, None]) * (.82 + .36 * lv)[:, None]
    B = hm_lesen(X, Y) + 0.00003                                                 # der Strich legt sich auf die Farbe darunter
    # Ring je Querschnitt: oben von links nach rechts, unten zurück
    rx = np.concatenate([X, X[:, ::-1]], 1); ry = np.concatenate([Y, Y[:, ::-1]], 1); rz = np.concatenate([B + H, B[:, ::-1]], 1)
    V = np.stack([(rx / CW - .5) * BW, (.5 - ry / CH) * BH, rz], -1).reshape(-1, 3)
    W = 2 * M; k_, j_ = np.meshgrid(np.arange(K - 1), np.arange(W), indexing='ij'); a = k_ * W + j_; b = k_ * W + (j_ + 1) % W
    Qs = np.stack([a, b, b + W, a + W], -1).reshape(-1, 4) + n0
    VL.append(V.astype(np.float32)); QL.append(Qs.astype(np.int32)); SL.append(np.full(len(V), i, np.int32))
    farbe = np.clip(s['c'], 0, 1) ** 2.2
    hell = np.concatenate([.9 + .2 * (prof - .72) / .28, (.78 + .1 * (prof - .72) / .28)[::-1]])          # Unterseite etwas dunkler
    FL.append((farbe[None, None] * hell[None, :, None] * np.ones((K, 1, 1))).reshape(-1, 3).astype(np.float32))
    su = np.concatenate([UU * R, UU[::-1] * R], 0)[None] * wf[:, None] * PX * 1000
    st = np.stack([su, np.broadcast_to(sk[:, None] * PX * 1000 + r.uniform(0, 500), su.shape)], -1).reshape(-1, 2)
    ST.append(st.astype(np.float32)); n0 += len(V); FLAECHE.append(2 * R * (Lg + 1.6 * R) * PX * PX)
    # Höhenkarte nachführen: auf den groben Zellen Abstand zum Strichweg
    x1, x2 = int(max(0, (P[:, 0].min() - R) // G)), int(min(HM.shape[1] - 1, (P[:, 0].max() + R) // G + 1))
    y1, y2 = int(max(0, (P[:, 1].min() - R) // G)), int(min(HM.shape[0] - 1, (P[:, 1].max() + R) // G + 1))
    if x2 > x1 and y2 > y1:
        gy_, gx_ = np.mgrid[y1:y2, x1:x2].astype(np.float32) * G
        best = np.full(gx_.shape, 1e9, np.float32)
        for k in range(len(seg)):
            ax, ay = P[k]; dx, dy = seg[k] / sl[k]
            tt = np.clip((gx_ - ax) * dx + (gy_ - ay) * dy, 0, sl[k]); best = np.minimum(best, np.hypot(gx_ - ax - tt * dx, gy_ - ay - tt * dy))
        innen = best < R
        HM[y1:y2, x1:x2] += np.where(innen, .72 * dick * (.22 + .78 * np.sqrt(np.clip(1 - (best / R) ** 2, 0, 1))), 0)
V = np.concatenate(VL); Q = np.concatenate(QL); SID = np.concatenate(SL); FARB = np.concatenate(FL); STREIF = np.concatenate(ST)
N = len(FOLGE); del VL, QL, SL, FL, ST
C = np.zeros((N, 3)); np.add.at(C, SID, V); C /= np.bincount(SID, minlength=N)[:, None]
U = (np.arange(N) + .5) / N
FL_ = np.array(FLAECHE); ZF = .07 + 1.0 * (.5 * np.cumsum(FL_) / FL_.sum() + .5 * U)                 # Zeit wird Höhe: halb nach Farbmenge, halb nach Strichzahl
rs = np.random.default_rng(11)
SPREIZ = rs.uniform(.6, 1.8, N)
print('Körper', N, 'Punkte', len(V), 'Vierecke', len(Q), 'Deckung', round(FL_.sum() / (BW * BH), 1), 'Bildhöhe max mm', round(float(HM.max()) * 1000, 2), flush=True)

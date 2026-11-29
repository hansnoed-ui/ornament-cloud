# Schlaufenkörper des Signets, zweite Fassung (Blender Cycles). 29. November 2026, nach dem Besuch der Ruth-Asawa-Retrospektive in der
# Fondation Beyeler. Christians Fotos zeigten, was der ersten Fassung (schlaufen.py) fehlte (docs/asawa.md, Beobachtungen A bis H):
#   - Ein Draht, nicht viele Ringe: die Reihen laufen als Spirale um den Körper. Hier ist der ganze Körper EIN durchgehender Draht.
#   - Keine Schlaufe gleicht der anderen: Höhe, Breite und Lage jeder Schlaufe streuen, die Reihen wandern, die Fläche hat Dellen.
#   - Jede Schlaufe hängt in der Reihe darüber. Wird der Körper weiter, kommt an einer Stelle eine Schlaufe dazu (Zunahme), wird er
#     enger, fällt eine weg; die Nachbarn rücken über die nächsten Reihen zurecht. So rechnet es auch dieses Skript (Phase je Umlauf).
#   - Der Körper hängt nicht im Lot.
#   - Mehrere Lichter: an der Wand stehen drei Schatten, verschieden gross, scharf und dunkel (Aufriss); ein Licht von oben zeichnet am
#     Boden den Grundriss, Kreis im Kreis. Von unten gesehen wird Kugel in Kugel zum Kreis im Kreis vor dem Raster der Lichtdecke.
# Die Form bleibt das eigene Zeichen (halbe Re-entry-Schlaufe r = 0,45 + cos t, um ihre Achse gedreht), keine Arbeit Asawas wird nachgebaut.
#   blender -b -P schlaufen2.py -- --bilder 1-1320 --aus /w/schlaufen2/f
import argparse, math, os, sys
import bpy
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import garn

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1')
ap.add_argument('--proben', type=int, default=144)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--aus', default='/w/aus/f')
ap.add_argument('--stoff', default='/w/stoff/')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
ZEIT = 44.0; BILDER, TAU = int(ZEIT * 30), math.tau

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'
sc.cycles.samples = a.proben; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.015
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = a.b, a.h, 100
sc.render.use_persistent_data = True
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 94
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Base Contrast'; sc.view_settings.exposure = -1.15

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)
def rausch(x, saat):
    """weiches Rauschen in [-1, 1] über einer Zahlengeraden (Werte an den ganzen Zahlen, dazwischen weich überblendet)"""
    x = np.asarray(x, float); i = np.floor(x).astype(int); f = x - i; f = f * f * (3 - 2 * f)
    w = np.random.default_rng(saat).uniform(-1, 1, int(i.max() - i.min()) + 3); i -= i.min()
    return w[i] * (1 - f) + w[i + 1] * f

# ---------- Profil: halbe Re-entry-Schlaufe, Achse senkrecht (wie in der ersten Fassung) ----------
HOCH, SCHLANK, HALS, OBEN = 0.78, 0.62, 0.012, 1.70          # Höhe des Körpers, Verschlankung, Radius des Durchgangs unten, Höhe des oberen Pols
tt = np.linspace(0.0, math.pi, 6000); rho = 0.45 + np.cos(tt)
ax = 1.2 * rho * np.cos(tt); ra = 1.2 * rho * np.sin(tt)
MASS = HOCH / (ax.max() - ax.min())
PR = np.abs(ra) * MASS * SCHLANK + HALS
PZ = OBEN - (ax.max() - ax) * MASS
seg = np.hypot(np.diff(PR), np.diff(PZ)); bog = np.concatenate([[0], np.cumsum(seg)]); LAENGE = float(bog[-1])
dR = np.gradient(PR, bog); dZ = np.gradient(PZ, bog)
REIHE, MASCHE, DRAHT = 0.0122, 0.0098, 0.00072                # Abstand der Reihen, Breite einer Schlaufe (länglich: die Schlaufen stehen als Rippen), Radius des Drahts
S_INNEN = float(bog[int(np.argmax(rho < 0))])                 # dort geht aussen in innen über
UNTEN = OBEN - HOCH

# ---------- die Phase der Schlaufen, Umlauf für Umlauf ----------
# f(θ) = Schlaufen je Bogenmass in diesem Umlauf. Jeder Umlauf hat eine halbe Schlaufe mehr als eine ganze Zahl: so steht jede Schlaufe
# versetzt unter zwei Schlaufen der Reihe darüber. Wächst der Umfang, kommt irgendwo eine Schlaufe dazu, schrumpft er, fällt eine weg;
# danach gleicht sich die Teilung über die nächsten Reihen aus (weiches Glätten), wie sich ein Geflecht zurechtzieht.
rg = np.random.default_rng(29)
M = 4096; TH = np.arange(M) / M * TAU
UML = int(LAENGE / REIHE) - 1
def soll(k): return TAU * float(np.interp((k + 0.5) * REIHE, bog, PR)) / MASCHE
N = max(4, round(soll(0) - 0.5)) + 0.5
f = np.full(M, N / TAU); phasen = [np.zeros(1)]; anfang = 0.0; zunahmen = abnahmen = 0
frq = np.fft.rfftfreq(M, 1.0 / M)
for k in range(UML):
    F = np.cumsum(f) * (TAU / M) * TAU
    phasen.append(anfang + F); anfang += float(F[-1])
    neu = int(max(4, round(soll(k + 1) - 0.5)) - (N - 0.5))
    sig = 1.1 * TAU / N                                                 # Glätten über gut eine Schlaufenbreite je Reihe
    f = np.fft.irfft(np.fft.rfft(f) * np.exp(-0.5 * (frq * sig) ** 2), M)
    for _ in range(abs(neu)):
        d = (TH - rg.uniform(0, TAU) + math.pi) % TAU - math.pi; b = np.exp(-0.5 * (d / (1.3 * TAU / N)) ** 2); b /= b.sum() * (TAU / M)
        f += math.copysign(1.0, neu) * b
    N += neu; zunahmen += max(0, neu); abnahmen += max(0, -neu)
    f = np.maximum(f, 0.4 * N / TAU); f *= (N / TAU) / f.mean()
PHIG = np.concatenate(phasen); THG = np.arange(len(PHIG)) * (TAU / M)
ph = np.arange(0.0, PHIG[-1], TAU / 22)                                 # 22 Punkte je Schlaufe
TH_ = np.interp(ph, PHIG, THG); nloc = np.gradient(ph, TH_)             # Winkel entlang des Drahts; Schlaufen je Umlauf an dieser Stelle

# ---------- der Draht: Schlaufen mit Streuung auf der Fläche, dann Dellen, Schieflage, Tube ----------
s0 = REIHE * (TH_ / TAU + 0.6); nr_ = ph / TAU                          # Lage auf dem Profil; Nummer der Schlaufe (gleitend)
phj = ph + 0.36 * rausch(nr_ * 0.83, 3)                                 # eng und weit
wandern = REIHE * (0.20 * np.sin(3 * TH_ + 2.1 + 9 * s0) + 0.16 * np.sin(5 * TH_ + 0.7 - 14 * s0) + 0.14 * rausch(nr_ * 0.11, 4))
v = 0.80 * REIHE * (1 + 0.20 * rausch(nr_ * 0.9, 1)) * np.cos(phj) + wandern    # die Schlaufe reicht in die Nachbarreihen, verschieden weit
se = np.clip(s0 + v, 0.001, LAENGE - 0.001)
R = np.interp(se, bog, PR); Z = np.interp(se, bog, PZ); tr = np.interp(se, bog, dR); tz = np.interp(se, bog, dZ)
tl = np.hypot(tr, tz) + 1e-9; nr, nz = -tz / tl, tr / tl
u = TH_ + (0.78 / nloc) * (1 + 0.25 * rausch(nr_ * 0.7, 2)) * np.sin(2 * phj)   # sie bauscht sich seitlich aus
w = 1.9 * DRAHT * np.cos(2 * phj) + 0.9 * DRAHT * rausch(nr_ * 2.3, 5)          # über und unter dem Draht der Nachbarreihe, mit kleinen Knicken
R = R * (1 + 0.016 * np.sin(2 * TH_ + 0.4 + 5 * s0) + 0.011 * np.sin(3 * TH_ + 1.9 - 7 * s0))    # Dellen: kein Schnitt ist ein Kreis
Z = Z + R * 0.035 * np.sin(TH_ + 1.1 + 6 * s0)                                    # die Reihen liegen leicht verkippt
h = np.clip((OBEN - Z) / HOCH, 0, 1.2); innen = np.clip((s0 - S_INNEN) / 0.15, 0, 1); innen = innen * innen * (3 - 2 * innen)
cx = 0.016 * np.sin(2.4 * h) * h + 0.011 * innen; cy = -0.010 * h ** 1.5 + 0.007 * innen     # die Achse biegt sich, die innere Form sitzt nicht mittig
P = np.stack([cx + (R + nr * w) * np.cos(u), cy + (R + nr * w) * np.sin(u), Z + nz * w], 1)
kx, ky = 0.024, -0.016                                                  # der ganze Körper hängt schief am Faden (Drehung um den oberen Pol)
y_, z_ = P[:, 1].copy(), P[:, 2] - OBEN; P[:, 1] = y_ * math.cos(kx) - z_ * math.sin(kx); P[:, 2] = OBEN + y_ * math.sin(kx) + z_ * math.cos(kx)
x_, z_ = P[:, 0].copy(), P[:, 2] - OBEN; P[:, 0] = x_ * math.cos(ky) + z_ * math.sin(ky); P[:, 2] = OBEN - x_ * math.sin(ky) + z_ * math.cos(ky)

T_, N_, B_, sl = garn.rahmen(P); SEITEN = 6; ring = np.arange(SEITEN) / SEITEN * TAU
dick = DRAHT * (1 + 0.04 * np.sin(TAU * sl / 0.21 + 1.0))
Q = P[:, None, :] + dick[:, None, None] * (np.cos(ring)[None, :, None] * N_[:, None, :] + np.sin(ring)[None, :, None] * B_[:, None, :])

DR = bpy.data.materials.new('draht'); DR.use_nodes = True; nt = DR.node_tree; dp = nt.nodes['Principled BSDF']
dp.inputs['Metallic'].default_value = 0.85; dp.inputs['Roughness'].default_value = 0.5
tc = nt.nodes.new('ShaderNodeTexCoord'); nz_ = nt.nodes.new('ShaderNodeTexNoise'); nz_.inputs['Scale'].default_value = 55; nz_.inputs['Detail'].default_value = 3
rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = 0.38; rp.color_ramp.elements[0].color = (0.020, 0.018, 0.016, 1)     # angelaufen, fast schwarz
rp.color_ramp.elements[1].position = 0.72; rp.color_ramp.elements[1].color = (0.075, 0.048, 0.032, 1)                                                 # stellenweise blankes Kupfer
nt.links.new(tc.outputs['Object'], nz_.inputs['Vector']); nt.links.new(nz_.outputs['Fac'], rp.inputs['Fac']); nt.links.new(rp.outputs['Color'], dp.inputs['Base Color'])

STK = 260; stuecke = []                                                  # der Draht in kurzen Stücken, damit er im Film wachsen kann
jj = np.arange(SEITEN)[None, :]; j1 = (jj + 1) % SEITEN
for c, i0 in enumerate(range(0, len(P) - 1, STK)):
    i1 = min(len(P) - 1, i0 + STK); n = i1 - i0 + 1
    ii = np.arange(n - 1)[:, None]
    F_ = np.stack([ii * SEITEN + jj, ii * SEITEN + j1, (ii + 1) * SEITEN + j1, (ii + 1) * SEITEN + jj], -1).reshape(-1, 4)
    me = garn.netz(f'd{c}', Q[i0:i1 + 1].reshape(-1, 3), F_); ob = bpy.data.objects.new(f'd{c}', me); sc.collection.objects.link(ob); me.materials.append(DR)
    stuecke.append((float(s0[i0]), ob))
print('Schlaufenkörper 2: ein Draht,', round(float(sl[-1]), 1), 'm lang,', UML, 'Umläufe,', int(ph[-1] / TAU), 'Schlaufen,', zunahmen, 'Zunahmen,', abnahmen, 'Abnahmen,',
      len(stuecke), 'Stücke; Profil', round(LAENGE, 2), 'm, grösster Durchmesser', round(2 * float(PR.max()), 2), 'm', flush=True)
# Aufhängung
PA = np.stack([np.zeros(60), np.zeros(60), np.linspace(OBEN + 0.004, 4.6, 60)], 1)
Va, Fa, UVa, _ = garn.zwirn(PA, 0.0004, faeden=1, seiten=4); ma = garn.netz('faden', Va, Fa, UVa); oa = bpy.data.objects.new('faden', ma); sc.collection.objects.link(oa); ma.materials.append(DR)

# ---------- heller Raum: Wand, Boden, Lichtdecke, drei Lichter für die Wand, eines von oben für den Boden ----------
wl = bpy.data.worlds.new('raum'); sc.world = wl; wl.use_nodes = True
wl.node_tree.nodes['Background'].inputs['Color'].default_value = (0.82, 0.8, 0.76, 1); wl.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.08
def flaeche(name, groesse, ort_, dreh, farbe, rauh):
    bpy.ops.mesh.primitive_plane_add(size=groesse, location=ort_, rotation=dreh); o = bpy.context.object
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*farbe, 1); b.inputs['Roughness'].default_value = rauh; o.data.materials.append(m); return o
WAND_Y, DECKE = 0.95, 4.6
flaeche('wand', 30, (0, WAND_Y, 5), (math.pi / 2, 0, 0), (0.78, 0.76, 0.72), 0.9)
flaeche('boden', 30, (0, 0, 0), (0, 0, 0), (0.27, 0.20, 0.14), 0.5)                          # Holzboden
bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.1, -0.35, 0.02)); pl = bpy.context.object; pl.scale = (3.0, 2.3, 0.04)   # weisse Platte: auf ihr liegen die Schatten
mp = bpy.data.materials.new('platte'); mp.use_nodes = True; mp.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.86, 0.855, 0.84, 1)
mp.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.8; pl.data.materials.append(mp)
# Lichtdecke: Raster aus leuchtenden Feldern. Für die Kamera hell, für den Raum nur ein schwaches Auflicht (sonst frisst es die Schatten).
bpy.ops.mesh.primitive_plane_add(size=11, location=(0, -1.5, DECKE)); dk = bpy.context.object
md = bpy.data.materials.new('decke'); md.use_nodes = True; n = md.node_tree; n.nodes.clear()
aus_ = n.nodes.new('ShaderNodeOutputMaterial'); em = n.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (1.0, 0.97, 0.92, 1)
tk_ = n.nodes.new('ShaderNodeTexCoord'); sp = n.nodes.new('ShaderNodeSeparateXYZ'); n.links.new(tk_.outputs['Object'], sp.inputs['Vector'])
def rechne(op, x, y=None, z=None):
    k = n.nodes.new('ShaderNodeMath'); k.operation = op
    for i, wert in enumerate((x, y, z)):
        if wert is None: continue
        if isinstance(wert, (int, float)): k.inputs[i].default_value = wert
        else: n.links.new(wert, k.inputs[i])
    return k.outputs[0]
def feld(achse): return rechne('LESS_THAN', rechne('ABSOLUTE', rechne('SUBTRACT', rechne('FRACT', rechne('DIVIDE', sp.outputs[achse], 0.37)), 0.5)), 0.47)
lp = n.nodes.new('ShaderNodeLightPath')
n.links.new(rechne('MULTIPLY', rechne('MULTIPLY_ADD', lp.outputs['Is Camera Ray'], 4.5, 0.12), rechne('MULTIPLY_ADD', rechne('MULTIPLY', feld('X'), feld('Y')), 0.72, 0.28)), em.inputs['Strength'])
n.links.new(em.outputs[0], aus_.inputs['Surface']); dk.data.materials.append(md)

MITTE = np.array([0.0, 0.0, OBEN - HOCH / 2])
def spot(name, ort_, kraft, kegel, weich, ziel_, farbe=(1.0, 0.95, 0.88), rand=1.0):
    li = bpy.data.lights.new(name, 'SPOT'); li.energy = kraft; li.spot_size = math.radians(kegel); li.spot_blend = rand; li.shadow_soft_size = weich; li.color = farbe
    lo = bpy.data.objects.new(name, li); sc.collection.objects.link(lo); lo.location = ort_; lo.visible_camera = False
    lz = bpy.data.objects.new(name + 'ziel', None); sc.collection.objects.link(lz); lz.location = ziel_
    c = lo.constraints.new('TRACK_TO'); c.target = lz; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    return np.array(ort_, float)
L1 = spot('links', (-1.5, -2.3, 2.5), 1300, 72, 0.003, (0.1, 0.2, 1.3))                       # scharf, am stärksten
L2 = spot('rechts', (1.9, -1.6, 2.0), 600, 62, 0.010, (-0.2, 0.2, 1.2), (1.0, 0.97, 0.93))    # näher, grösserer Schatten, weicher
L3 = spot('tief', (0.9, -3.4, 0.95), 350, 50, 0.020, (-0.1, 0.2, 1.3), (0.95, 0.96, 1.0))     # tief und fern: der blasseste, höchste Schatten
L4 = spot('oben', (0.22, -0.30, 4.45), 1900, 36, 0.002, tuple(MITTE), (1.0, 0.97, 0.92), 0.7)  # von oben: der Grundriss am Boden
L5 = spot('oben2', (-1.25, -1.05, 4.45), 850, 40, 0.004, tuple(MITTE), (1.0, 0.97, 0.92), 0.8)  # zwei weitere Strahler an der Decke: die Grundrisse überlagern sich,
L6 = spot('oben3', (1.05, -1.55, 4.45), 520, 40, 0.008, tuple(MITTE), (0.97, 0.97, 1.0), 0.8)   # jeder anders verzogen, anders scharf, anders dunkel
# Wandfluter unter der Decke: hellt die Wand oben auf (sonst steht sie im Blick von unten schwarz), unten bleiben die Schatten
fl = bpy.data.lights.new('fluter', 'AREA'); fl.shape = 'RECTANGLE'; fl.size = 9.0; fl.size_y = 0.25; fl.energy = 420; fl.color = (1.0, 0.97, 0.93)
fo = bpy.data.objects.new('fluter', fl); sc.collection.objects.link(fo); fo.location = (0, WAND_Y - 0.55, DECKE - 0.08); fo.rotation_euler = (math.radians(62), 0, 0); fo.visible_camera = False
def an_wand(L): f_ = (WAND_Y - L[1]) / (MITTE[1] - L[1]); return L + (MITTE - L) * f_
W1, W2, W3 = an_wand(L1), an_wand(L2), an_wand(L3)
def am_boden(L): return L + (MITTE - L) * ((L[2] - 0.04) / (L[2] - MITTE[2]))
BS = am_boden(L4); BS5, BS6 = am_boden(L5), am_boden(L6); BM = (BS + BS5 + BS6) / 3      # Mitten der Bodenschatten
print('Schatten an der Wand:', np.round(W1, 2), np.round(W2, 2), np.round(W3, 2), 'am Boden:', np.round(BS, 2), np.round(BS5, 2), np.round(BS6, 2), flush=True)

cam = bpy.data.cameras.new('kamera'); cam.sensor_fit = 'AUTO'; cam.clip_start = 0.01; cam.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(kam); sc.camera = kam
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
tk = kam.constraints.new('TRACK_TO'); tk.target = ziel; tk.track_axis = 'TRACK_NEGATIVE_Z'; tk.up_axis = 'UP_Y'
cam.dof.focus_object = ziel
WM = (W1 + W2 + W3) / 3; MZ = float(MITTE[2])
STUETZEN = [   # Zeit, Ort, Ziel, Brennweite, Blende: die Kamera steht nie
    (0.0,  (-0.20, -0.42, OBEN + 0.10), (0.0, 0.0, OBEN - 0.03), 60, 4.0),       # ganz nah am oberen Pol: die ersten Schlaufen, jede anders
    (5.0,  (0.30, -0.62, OBEN - 0.10),  (0.02, 0.0, OBEN - 0.20), 55, 4.5),
    (10.0, (0.95, -1.45, MZ + 0.17),    (0.0, 0.0, MZ + 0.02), 50, 6.3),         # der Körper schliesst sich nach unten
    (15.0, (0.45, -1.75, MZ - 0.18),    (0.0, 0.0, MZ - 0.03), 50, 7.1),
    (20.0, (-0.35, -0.70, UNTEN - 0.05), (0.0, 0.0, UNTEN + 0.14), 42, 5.6),     # dicht am Durchgang, wo aussen innen wird
    (25.0, (-0.05, -0.11, 0.18),        (0.0, 0.0, MZ), 42, 8.0),                # von unten: Kugel in Kugel wird Kreis im Kreis, dahinter die Lichtdecke
    (29.0, (0.06, -0.04, 0.15),         (0.0, 0.0, MZ), 42, 8.0),
    (33.0, (-0.95, -1.80, 1.45),        (float(BM[0]), float(BM[1]), 0.04), 35, 8.0),                # hinab zum Boden: der Grundriss, dreimal überlagert
    (37.0, (-0.90, -1.55, MZ),          (float(W1[0]) - 0.1, WAND_Y, float(W1[2]) + 0.05), 45, 8.0),  # hinüber zur Wand: der Aufriss, dreimal
    (41.0, (-0.40, -2.60, 1.40),        (float(WM[0]) + 0.1, 0.4, 0.85), 34, 9.0),                   # alles zusammen: Körper, Schatten an der Wand, Schatten am Boden
    (44.0, (-0.15, -2.90, 1.50),        (float(WM[0]) + 0.1, 0.4, 0.85), 32, 9.0),
    (47.0, (0.10, -3.10, 1.55),         (float(WM[0]) + 0.1, 0.4, 0.85), 32, 9.0),
]
def fahrt(t):
    ts = [s_[0] for s_ in STUETZEN]; i = max(0, min(len(ts) - 2, int(np.searchsorted(ts, t, side='right')) - 1))
    f_ = min(1.0, max(0.0, (t - ts[i]) / (ts[i + 1] - ts[i])))
    def cr(k):
        p0, p1, p2, p3 = (np.array(STUETZEN[max(0, min(len(ts) - 1, i + d))][k], float) for d in (-1, 0, 1, 2))
        return 0.5 * (2 * p1 + (p2 - p0) * f_ + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f_ * f_ + (-p0 + 3 * p1 - 3 * p2 + p3) * f_ ** 3)
    return cr(1), cr(2), float(cr(3)), float(cr(4))

def stelle(t):
    # der Draht wächst: aussen hinab bis 14 s, innen hinauf bis 23 s
    if t < 14.0: front = 3 * REIHE + (S_INNEN - 3 * REIHE) * sanft(t / 14.0) ** 0.9
    else: front = S_INNEN + (LAENGE + REIHE - S_INNEN) * sanft((t - 14.0) / 9.0)
    for s_, ob in stuecke: ob.hide_render = s_ >= front
    o_, z_, bw, bl = fahrt(t)
    kam.location = o_; ziel.location = z_; cam.lens = bw; cam.dof.aperture_fstop = bl

def liste(s):
    out = []
    for teil in s.split(','):
        if '-' in teil: x, y = map(int, teil.split('-')); out += list(range(x, y + 1))
        else: out.append(int(teil))
    return out

for fr in liste(a.bilder):
    stelle((fr - 1) / BILDER * ZEIT)
    sc.render.filepath = f'{a.aus}{fr:04d}.jpg'
    bpy.ops.render.render(write_still=True)
    print('BILD', fr, flush=True)

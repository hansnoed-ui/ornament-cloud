# Fünf Schlaufenkörper, deren Schatten sich überlagern (Blender Cycles). 29. November 2026. Christian nach der zweiten Fassung: «Mehrere Körper».
# Sein Foto der Bodenplatte in der Asawa-Retrospektive zeigt, was ein Körper allein nicht zeigen kann (docs/asawa.md, Beobachtung J): Die
# Schatten verschiedener Körper überlagern sich zu einem Bild aus Kreisen, das keiner allein hat. Das Ornament liegt zwischen den Werken.
#
# Die fünf Körper sind eine Familie aus dem eigenen Zeichen, keine Arbeit Asawas wird nachgebaut: alle enden in der halben Schlaufe
# r = a + cos t, um ihre Achse gedreht. Mit a wandert das Verhältnis von aussen und innen (a = 0,45 ist das Signet; kleiner: die innere
# Form wird gross; grösser: sie wird klein). Vier sind Säulen: der Draht weitet sich zu Bäuchen und verengt sich zu Hälsen (Christian:
# «gerne mit Verengungen und Erweiterungen»), erst im letzten Bauch tritt die Form in sich ein.
# Jeder ist ein einziger Draht in Spirale, von Hand verhängt gerechnet wie in schlaufen2.py (Streuung, Zunahmen, Abnahmen, schief gehängt).
# Zwei Strahler an der Decke, scharf und verschieden stark: jeder Körper wirft zwei Grundrisse, zehn überlagern sich auf der Platte
# (bis 29.11.2026 drei Strahler und fünfzehn Grundrisse: die Schatten waren zu blass).
#   blender -b -P schlaufen3.py -- --bilder 1-1260 --aus /w/schlaufen3/f
import argparse, math, os, sys
import bpy
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import garn

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1')
ap.add_argument('--proben', type=int, default=128)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--aus', default='/w/aus/f')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
ZEIT = 42.0; BILDER, TAU = int(ZEIT * 30), math.tau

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
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Base Contrast'; sc.view_settings.exposure = -1.3

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)
def rausch(x, saat):
    """weiches Rauschen in [-1, 1] über einer Zahlengeraden"""
    x = np.asarray(x, float); i = np.floor(x).astype(int); f = x - i; f = f * f * (3 - 2 * f)
    w = np.random.default_rng(saat).uniform(-1, 1, int(i.max() - i.min()) + 3); i -= i.min()
    return w[i] * (1 - f) + w[i + 1] * f

REIHE, MASCHE, DRAHT, HALS = 0.0122, 0.0098, 0.00072, 0.012     # Abstand der Reihen, Breite einer Schlaufe, Radius des Drahts, Radius der Durchgänge

# ---------- Profile: die Familie r = a + cos t ----------
def profil(a_, hoch, schlank, oben, ganz=True, hals=HALS, n=5000):
    """halbe Schlaufe r = a + cos t als Profil (Radius, Höhe). ganz: mit der inneren Form; sonst nur aussen bis zum Durchgang."""
    tt = np.linspace(0.0, math.pi if ganz else math.acos(-a_), n); rho = a_ + np.cos(tt)
    ax = rho * np.cos(tt); ra = rho * np.sin(tt); mass = hoch / (ax.max() - ax.min())
    return np.abs(ra) * mass * schlank + hals, oben - (ax.max() - ax) * mass
def saeule(oben, hals, teile, schluss):
    """Verengungen und Erweiterungen an einem Draht (Christian: «gerne mit Verengungen und Erweiterungen»).
    teile: ('bauch', Höhe, Radius, Fülle) weitet sich und zieht sich wieder zusammen (Fülle klein = prall, gross = schlank),
           ('hals', Länge) bleibt eng. schluss: (a, Höhe, Schlankheit): der letzte Bauch ist die Schlaufe r = a + cos t, erst sie tritt in sich ein."""
    R, Z = [], []
    for teil in teile:
        if teil[0] == 'bauch':
            _, h, r, fuelle = teil; u = np.linspace(0, 1, 1500)[1:]
            R.append(hals + (r - hals) * (0.5 - 0.5 * np.cos(TAU * u)) ** fuelle); Z.append(oben - h * u); oben -= h
        else:
            u = np.linspace(0, 1, 200)[1:]; R.append(np.full(len(u), hals)); Z.append(oben - teil[1] * u); oben -= teil[1]
    r, z = profil(schluss[0], schluss[1], schluss[2], oben, hals=hals); R.append(r[1:]); Z.append(z[1:])
    return np.concatenate([[hals]] + R), np.concatenate([[Z[0][0] + 1e-4]] + Z)

# ---------- ein Körper: ein Draht in Spirale, Schlaufe um Schlaufe (Verfahren aus schlaufen2.py) ----------
def koerper(PR, PZ, saat, ort, kipp, biege):
    seg = np.hypot(np.diff(PR), np.diff(PZ)); gut = np.concatenate([[True], seg > 1e-9]); PR, PZ = PR[gut], PZ[gut]
    seg = np.hypot(np.diff(PR), np.diff(PZ)); bog = np.concatenate([[0], np.cumsum(seg)]); lang = float(bog[-1])
    dR = np.gradient(PR, bog); dZ = np.gradient(PZ, bog)
    rg = np.random.default_rng(saat); M = 4096; TH = np.arange(M) / M * TAU; uml = int(lang / REIHE) - 1
    def soll(k): return TAU * float(np.interp((k + 0.5) * REIHE, bog, PR)) / MASCHE
    N = max(4, round(soll(0) - 0.5)) + 0.5
    f = np.full(M, N / TAU); phasen = [np.zeros(1)]; anfang = 0.0; frq = np.fft.rfftfreq(M, 1.0 / M)
    for k in range(uml):
        F = np.cumsum(f) * (TAU / M) * TAU
        phasen.append(anfang + F); anfang += float(F[-1])
        neu = int(max(4, round(soll(k + 1) - 0.5)) - (N - 0.5))
        f = np.fft.irfft(np.fft.rfft(f) * np.exp(-0.5 * (frq * 1.1 * TAU / N) ** 2), M)       # die Teilung zieht sich über die Reihen zurecht
        for _ in range(abs(neu)):                                                             # Zunahme oder Abnahme an einer Stelle
            d = (TH - rg.uniform(0, TAU) + math.pi) % TAU - math.pi; b = np.exp(-0.5 * (d / (1.3 * TAU / N)) ** 2); b /= b.sum() * (TAU / M)
            f += math.copysign(1.0, neu) * b
        N += neu; f = np.maximum(f, 0.4 * N / TAU); f *= (N / TAU) / f.mean()
    PHIG = np.concatenate(phasen); THG = np.arange(len(PHIG)) * (TAU / M)
    ph = np.arange(0.0, PHIG[-1], TAU / 22); th = np.interp(ph, PHIG, THG); nloc = np.gradient(ph, th)
    s0 = REIHE * (th / TAU + 0.6); nr_ = ph / TAU; q = saat * 1.7
    phj = ph + 0.36 * rausch(nr_ * 0.83, saat * 10 + 3)
    wandern = REIHE * (0.20 * np.sin(3 * th + 2.1 + q + 9 * s0) + 0.16 * np.sin(5 * th + 0.7 - q - 14 * s0) + 0.14 * rausch(nr_ * 0.11, saat * 10 + 4))
    v = 0.80 * REIHE * (1 + 0.20 * rausch(nr_ * 0.9, saat * 10 + 1)) * np.cos(phj) + wandern
    se = np.clip(s0 + v, 0.001, lang - 0.001)
    R = np.interp(se, bog, PR); Z = np.interp(se, bog, PZ); tr = np.interp(se, bog, dR); tz = np.interp(se, bog, dZ)
    tl = np.hypot(tr, tz) + 1e-9; nr, nz = -tz / tl, tr / tl
    u = th + (0.78 / nloc) * (1 + 0.25 * rausch(nr_ * 0.7, saat * 10 + 2)) * np.sin(2 * phj)
    w = 1.9 * DRAHT * np.cos(2 * phj) + 0.9 * DRAHT * rausch(nr_ * 2.3, saat * 10 + 5)
    R = R * (1 + 0.016 * np.sin(2 * th + 0.4 + q + 5 * s0) + 0.011 * np.sin(3 * th + 1.9 - q - 7 * s0))
    Z = Z + R * 0.035 * np.sin(th + 1.1 + q + 6 * s0)
    oben, hoch = float(PZ.max()), float(PZ.max() - PZ.min()); h = np.clip((oben - Z) / hoch, 0, 1.2)
    cx = biege * np.sin(2.4 * h + q) * h; cy = -0.6 * biege * h ** 1.5
    P = np.stack([cx + (R + nr * w) * np.cos(u), cy + (R + nr * w) * np.sin(u), Z + nz * w], 1)
    kx, ky = kipp                                                         # schief am Faden: Drehung um den oberen Pol
    y_, z_ = P[:, 1].copy(), P[:, 2] - oben; P[:, 1] = y_ * math.cos(kx) - z_ * math.sin(kx); P[:, 2] = oben + y_ * math.sin(kx) + z_ * math.cos(kx)
    x_, z_ = P[:, 0].copy(), P[:, 2] - oben; P[:, 0] = x_ * math.cos(ky) + z_ * math.sin(ky); P[:, 2] = oben - x_ * math.sin(ky) + z_ * math.cos(ky)
    P[:, 0] += ort[0]; P[:, 1] += ort[1]
    return P, s0 / lang, int(ph[-1] / TAU)

DR = bpy.data.materials.new('draht'); DR.use_nodes = True; nt = DR.node_tree; dp = nt.nodes['Principled BSDF']
dp.inputs['Metallic'].default_value = 0.85; dp.inputs['Roughness'].default_value = 0.5
tc = nt.nodes.new('ShaderNodeTexCoord'); nz_ = nt.nodes.new('ShaderNodeTexNoise'); nz_.inputs['Scale'].default_value = 55; nz_.inputs['Detail'].default_value = 3
rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = 0.38; rp.color_ramp.elements[0].color = (0.020, 0.018, 0.016, 1)
rp.color_ramp.elements[1].position = 0.72; rp.color_ramp.elements[1].color = (0.075, 0.048, 0.032, 1)
nt.links.new(tc.outputs['Object'], nz_.inputs['Vector']); nt.links.new(nz_.outputs['Fac'], rp.inputs['Fac']); nt.links.new(rp.outputs['Color'], dp.inputs['Base Color'])

DECKE = 4.6
FAMILIE = [   # Name, Profil, Ort auf der Platte, Schieflage, Biegung, wächst von … bis … Sekunden
    ('signet',  profil(0.45, 0.78, 0.62, 1.75),              (0.00, 0.00),   (0.024, -0.016), 0.016, 0.0, 8.0),
    ('saeule',  saeule(2.56, 0.016, [('bauch', 0.34, 0.15, 0.70), ('hals', 0.10), ('bauch', 0.24, 0.23, 0.50), ('hals', 0.17), ('bauch', 0.30, 0.12, 0.90), ('hals', 0.06)],
                       (0.45, 0.40, 0.70)),                  (-0.95, 0.50),  (-0.018, 0.022), 0.024, 5.0, 12.5),
    ('weit',    saeule(2.22, 0.015, [('bauch', 0.15, 0.24, 0.60), ('hals', 0.22)], (0.28, 0.58, 0.50)),            # a klein: die innere Form wird gross
                                                             (0.86, 0.56),   (0.020, 0.026),  0.016, 9.0, 15.0),
    ('tropfen', saeule(2.32, 0.012, [('hals', 0.14), ('bauch', 0.20, 0.10, 0.80), ('hals', 0.08)], (0.75, 0.30, 1.15)),   # a gross: sie wird klein
                                                             (0.50, -0.86),  (-0.03, -0.02),  0.010, 12.0, 16.0),
    ('klein',   saeule(1.64, 0.014, [('bauch', 0.20, 0.11, 0.70), ('hals', 0.07)], (0.45, 0.40, 0.62)),
                                                             (-0.68, -0.78), (0.03, 0.03),    0.012, 14.0, 18.0),
]
SEITEN, STK = 6, 260; ring = np.arange(SEITEN) / SEITEN * TAU; jj = np.arange(SEITEN)[None, :]; j1 = (jj + 1) % SEITEN
stuecke, faeden, MITTEN, DRAEHTE = [], [], [], []
for nummer, (name, (PR_, PZ_), ort, kipp, biege, t0, t1) in enumerate(FAMILIE):
    P, anteil, schlaufen = koerper(PR_, PZ_, 29 + nummer * 7, ort, kipp, biege)
    DRAEHTE.append(P); T_, N_, B_, sl = garn.rahmen(P); dick = DRAHT * (1 + 0.04 * np.sin(TAU * sl / 0.21 + nummer))
    Q = P[:, None, :] + dick[:, None, None] * (np.cos(ring)[None, :, None] * N_[:, None, :] + np.sin(ring)[None, :, None] * B_[:, None, :])
    for c, i0 in enumerate(range(0, len(P) - 1, STK)):                   # der Draht in kurzen Stücken, damit er im Film wachsen kann
        i1 = min(len(P) - 1, i0 + STK); ii = np.arange(i1 - i0)[:, None]
        F_ = np.stack([ii * SEITEN + jj, ii * SEITEN + j1, (ii + 1) * SEITEN + j1, (ii + 1) * SEITEN + jj], -1).reshape(-1, 4)
        me = garn.netz(f'{name}{c}', Q[i0:i1 + 1].reshape(-1, 3), F_); ob = bpy.data.objects.new(f'{name}{c}', me); sc.collection.objects.link(ob); me.materials.append(DR)
        stuecke.append((nummer, float(anteil[i0]), ob))
    oben = float(PZ_.max()); PA = np.stack([np.full(60, ort[0]), np.full(60, ort[1]), np.linspace(oben + 0.004, DECKE, 60)], 1)
    Va, Fa, UVa, _ = garn.zwirn(PA, 0.0004, faeden=1, seiten=4); ma = garn.netz('faden' + name, Va, Fa, UVa); oa = bpy.data.objects.new('faden' + name, ma)
    sc.collection.objects.link(oa); ma.materials.append(DR); faeden.append(oa)
    MITTEN.append(np.array([ort[0], ort[1], (oben + float(PZ_.min())) / 2]))
    print(name, ': ein Draht,', round(float(sl[-1]), 1), 'm,', schlaufen, 'Schlaufen, Höhe', round(float(PZ_.min()), 2), 'bis', round(oben, 2), 'm, Durchmesser', round(2 * float(PR_.max()), 2), 'm', flush=True)
ALLE = np.concatenate(DRAEHTE)
print('zusammen', len(stuecke), 'Stücke', flush=True)

# ---------- Raum: Wand, Holzboden, weisse Platte, Lichtdecke, zwei Strahler ----------
wl = bpy.data.worlds.new('raum'); sc.world = wl; wl.use_nodes = True
wn = wl.node_tree; wn.nodes['Background'].inputs['Color'].default_value = (0.82, 0.8, 0.76, 1)
wp = wn.nodes.new('ShaderNodeLightPath'); wm = wn.nodes.new('ShaderNodeMath'); wm.operation = 'MULTIPLY_ADD'; wm.inputs[1].default_value = 0.62; wm.inputs[2].default_value = 0.08
wn.links.new(wp.outputs['Is Camera Ray'], wm.inputs[0]); wn.links.new(wm.outputs[0], wn.nodes['Background'].inputs['Strength'])    # der offene Raum: für die Kamera hell wie eine ferne Wand, als Licht schwach
def flaeche(name, groesse, ort_, dreh, farbe, rauh):
    bpy.ops.mesh.primitive_plane_add(size=groesse, location=ort_, rotation=dreh); o = bpy.context.object
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*farbe, 1); b.inputs['Roughness'].default_value = rauh; o.data.materials.append(m); return o
WAND_Y = 1.95
flaeche('wand', 30, (0, WAND_Y, 5), (math.pi / 2, 0, 0), (0.78, 0.76, 0.72), 0.9)
flaeche('boden', 30, (0, 0, 0), (0, 0, 0), (0.27, 0.20, 0.14), 0.5)                          # Holzboden
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.0, 0.05, 0.02)); pl = bpy.context.object; pl.scale = (4.0, 3.4, 0.04)   # weisse Platte: auf ihr liegen die Schatten
mp = bpy.data.materials.new('platte'); mp.use_nodes = True; mp.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.86, 0.855, 0.84, 1)
mp.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.8; pl.data.materials.append(mp)
# Lichtdecke: Raster aus leuchtenden Feldern. Für die Kamera hell, für den Raum nur ein schwaches Auflicht (sonst frisst es die Schatten).
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, -1.0, DECKE)); dk = bpy.context.object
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
n.links.new(rechne('MULTIPLY', rechne('MULTIPLY_ADD', lp.outputs['Is Camera Ray'], 4.5, 0.10), rechne('MULTIPLY_ADD', rechne('MULTIPLY', feld('X'), feld('Y')), 0.72, 0.28)), em.inputs['Strength'])
n.links.new(em.outputs[0], aus_.inputs['Surface']); dk.data.materials.append(md)

def spot(name, ort_, kraft, kegel, weich, ziel_, farbe=(1.0, 0.96, 0.9), rand=0.8):
    li = bpy.data.lights.new(name, 'SPOT'); li.energy = kraft; li.spot_size = math.radians(kegel); li.spot_blend = rand; li.shadow_soft_size = weich; li.color = farbe
    lo = bpy.data.objects.new(name, li); sc.collection.objects.link(lo); lo.location = ort_; lo.visible_camera = False
    lz = bpy.data.objects.new(name + 'ziel', None); sc.collection.objects.link(lz); lz.location = ziel_
    c = lo.constraints.new('TRACK_TO'); c.target = lz; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    return np.array(ort_, float)
LA = spot('mitte', (0.30, -0.20, 4.45), 1900, 100, 0.0025, (0.0, 0.0, 1.0), rand=1.0)                   # fast senkrecht: die Grundrisse, scharf
LB = spot('hinten', (-1.5, 1.0, 4.45), 1000, 100, 0.004, (0.0, 0.0, 1.0), (1.0, 0.97, 0.93), 1.0)       # schräg von hinten links, schwächer: verzogene Grundrisse nach vorn rechts
# Zwei Strahler statt drei (Christian, 29.11.2026: «Schatten stärker»): jedes weitere Licht auf derselben Platte macht alle Schatten blasser.
fl = bpy.data.lights.new('fluter', 'AREA'); fl.shape = 'RECTANGLE'; fl.size = 9.0; fl.size_y = 0.25; fl.energy = 380; fl.color = (1.0, 0.97, 0.93)   # hellt die Wand oben auf
fo = bpy.data.objects.new('fluter', fl); sc.collection.objects.link(fo); fo.location = (0, WAND_Y - 0.55, DECKE - 0.08); fo.rotation_euler = (math.radians(62), 0, 0); fo.visible_camera = False
# weiches Licht von vorn auf die ganze Wand: ohne es steht die Wand ausserhalb der Strahler schwarz (Probe bei 16 s)
fv = bpy.data.lights.new('vorn', 'AREA'); fv.shape = 'RECTANGLE'; fv.size = 14.0; fv.size_y = 2.5; fv.energy = 1000; fv.color = (1.0, 0.98, 0.95)
fw = bpy.data.objects.new('vorn', fv); sc.collection.objects.link(fw); fw.location = (0, -6.5, 3.2); fw.rotation_euler = (math.radians(82), 0, 0); fw.visible_camera = False
# Fluter und Auflicht leuchten nur für die Wände: auf der Platte würden sie die Schatten füllen (Light Linking, Blender ab 4.0)
ohne = bpy.data.collections.new('ohne-auflicht'); ohne.objects.link(pl)
for eintrag in ohne.collection_objects: eintrag.light_linking.link_state = 'EXCLUDE'
fo.light_linking.receiver_collection = ohne; fw.light_linking.receiver_collection = ohne
def am_boden(L, m): return L + (m - L) * ((L[2] - 0.04) / (L[2] - m[2]))
for name, m in zip([f_[0] for f_ in FAMILIE], MITTEN): print('Schatten', name, [list(np.round(am_boden(L, m)[:2], 2)) for L in (LA, LB)], flush=True)
BM = np.mean([am_boden(L, m) for L in (LA, LB) for m in MITTEN], axis=0)                                # Mitte des Schattenbilds auf der Platte

cam = bpy.data.cameras.new('kamera'); cam.sensor_fit = 'AUTO'; cam.clip_start = 0.01; cam.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(kam); sc.camera = kam
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
tk = kam.constraints.new('TRACK_TO'); tk.target = ziel; tk.track_axis = 'TRACK_NEGATIVE_Z'; tk.up_axis = 'UP_Y'
cam.dof.focus_object = ziel
bx, by = float(BM[0]), float(BM[1])
STUETZEN = [   # Zeit, Ort, Ziel, Brennweite, Blende. Christian, 29.11.2026: «mehr Zoom und Kameraflug durch die Objekte durch».
    # Die Kamera bleibt nah und fliegt durch die Maschen in die Körper hinein und wieder hinaus; scharf ist immer das Ziel.
    (0.0,  (-0.20, -0.55, 1.88), (0.00, 0.00, 1.72), 70, 5.6),      # nah am Pol: der Draht beginnt
    (4.0,  (-0.70, -1.35, 1.72), (0.00, 0.00, 1.42), 55, 6.3),      # der erste Körper wächst
    (8.0,  (0.20, -1.15, 1.56),  (0.00, 0.00, 1.30), 42, 7.1),      # er ist fertig: aussen und die Form in ihm
    (11.0, (0.06, -0.44, 1.52),  (0.00, 0.02, 1.24), 30, 8.0),      # an die Wand heran …
    (13.5, (0.00, -0.08, 1.50),  (-0.02, 0.07, 1.22), 24, 11.0),    # … und hindurch: im Signet, unten die innere Form
    (16.0, (-0.30, 0.18, 1.36),  (-0.95, 0.50, 1.10), 28, 9.0),     # hinten links hinaus, auf den untersten Bauch der Säule zu
    (18.3, (-0.74, 0.38, 1.23),  (-0.95, 0.50, 1.07), 28, 11.0),    # der Blick bleibt auf ihm, bis die Kamera in ihm ist (sonst schwenkt er über die leere Wand)
    (20.3, (-0.93, 0.50, 1.21),  (-0.30, 0.95, 1.70), 24, 11.0),    # in der Säule: der Blick dreht nach draussen, durch ihre Wand
    (23.0, (0.00, 0.98, 1.74),   (0.86, 0.56, 1.58), 38, 7.1),      # hinter der Gruppe entlang zur Weiten
    (26.0, (0.80, 0.60, 1.70),   (0.66, -0.20, 1.40), 24, 13.0),    # in ihr, über ihrer grossen inneren Form
    (29.5, (0.52, -0.80, 1.74),  (-0.10, -0.70, 0.60), 28, 13.0),   # durch den Tropfen, Blick hinab
    (33.0, (-0.05, -0.98, 0.62), (-0.42, -0.30, 0.04), 55, 6.3),    # tief über der Platte: das Maschenbild im Schatten
    (36.5, (-0.66, -0.80, 1.17), (-0.10, -0.05, 1.32), 30, 11.0),    # durch den Kleinen, vor ihm das Signet
    (40.0, (-1.20, -1.70, 1.44), (0.00, 0.10, 1.46), 42, 8.0),      # hinaus: die Gruppe, nah
    (42.0, (-1.38, -1.95, 1.47), (0.00, 0.10, 1.46), 42, 8.0),
    (45.0, (-1.55, -2.20, 1.50), (0.00, 0.10, 1.46), 42, 8.0),
]
def fahrt(t):
    ts = [s_[0] for s_ in STUETZEN]; i = max(0, min(len(ts) - 2, int(np.searchsorted(ts, t, side='right')) - 1))
    f_ = min(1.0, max(0.0, (t - ts[i]) / (ts[i + 1] - ts[i])))
    def cr(k):
        p0, p1, p2, p3 = (np.array(STUETZEN[max(0, min(len(ts) - 1, i + d))][k], float) for d in (-1, 0, 1, 2))
        return 0.5 * (2 * p1 + (p2 - p0) * f_ + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f_ * f_ + (-p0 + 3 * p1 - 3 * p2 + p3) * f_ ** 3)
    o_ = cr(1); o_[2] = max(o_[2], 0.16)   # nie in die Platte (Oberkante 0,04 m)
    return o_, cr(2), float(cr(3)), float(cr(4))
def frei(t):
    """Die Kamera fliegt durch die Maschen. Stünde sie in einem Bild näher als 4 mm an einem Draht, wäre das Bild verdeckt:
    dann nimmt sie die nächste freie Stelle auf ihrer Bahn, höchstens einen Zwanzigstel einer Sekunde daneben."""
    for dt in (0.0, 0.008, -0.008, 0.016, -0.016, 0.025, -0.025, 0.035, -0.035, 0.05, -0.05):
        r = fahrt(t + dt)
        if float(np.min(np.sum((ALLE - r[0]) ** 2, 1))) > 0.004 ** 2: break
    return r

def stelle(t):
    # die Körper wachsen nacheinander, mit ihnen das Bild am Boden
    front = [(-1.0 if t < f_[5] and k > 0 else 0.015 + 1.01 * sanft((t - f_[5]) / (f_[6] - f_[5])) ** 0.95) for k, f_ in enumerate(FAMILIE)]
    for k, anteil, ob in stuecke: ob.hide_render = anteil >= front[k]
    for k, ob in enumerate(faeden): ob.hide_render = front[k] < 0
    o_, z_, bw, bl = frei(t)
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

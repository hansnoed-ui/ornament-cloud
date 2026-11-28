# Schlaufenkörper des Signets (Blender Cycles). 28. November 2026, am Vorabend des Besuchs der Ruth-Asawa-Retrospektive in der
# Fondation Beyeler. Christian: «Ich möchte dazu auch ein paar Verbindungen in Theorie und Praxis erstellen», dann: «Danach Asawa».
#
# Asawas Verfahren (Draht, von Hand zu Schlaufen verhängt, ein durchgehendes Netz, das Formen in Formen bildet) wird hier nicht auf eine
# ihrer Arbeiten angewendet, sondern auf das eigene Zeichen: Das Profil des Körpers ist die halbe Re-entry-Schlaufe des Signets
# (r = 0,45 + cos t), um ihre Achse gedreht. Die Schlaufe läuft vom oberen Pol aussen hinab, geht unten durch die Achse und steigt
# innen wieder auf: aus der äusseren Form wird ohne Naht die innere. Das ist Re-entry als Körper (docs/asawa.md, Verbindung 1).
# Jede Reihe ist ein geschlossener Draht aus Maschen, in die Reihe darüber gehängt; der Körper wächst Reihe um Reihe, erst aussen
# hinab, dann innen hinauf. Heller Raum, ein hartes Licht: der Schatten an der Wand ist das zweite Werk, mit ihm endet der Film.
#   blender -b -P schlaufen.py -- --bilder 1-1080 --aus /w/schlaufen/f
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
ZEIT = 36.0; BILDER, TAU = int(ZEIT * 30), math.tau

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
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Base Contrast'

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

# ---------- Profil: halbe Re-entry-Schlaufe, Achse senkrecht ----------
HOCH, SCHLANK, HALS, OBEN = 0.78, 0.62, 0.012, 1.92          # Höhe des Körpers, Verschlankung, Radius des Durchgangs unten, Höhe des oberen Pols
tt = np.linspace(0.0, math.pi, 4000); rho = 0.45 + np.cos(tt)
ax = 1.2 * rho * np.cos(tt); ra = 1.2 * rho * np.sin(tt)        # entlang der Achse, quer dazu (mit Vorzeichen: innen negativ)
MASS = HOCH / (ax.max() - ax.min())
PR = np.abs(ra) * MASS * SCHLANK + HALS                         # Radius
PZ = OBEN - (ax.max() - ax) * MASS                              # Höhe: oberer Pol bei OBEN, Durchgang unten, innerer Pol wieder höher
seg = np.hypot(np.diff(PR), np.diff(PZ)); bog = np.concatenate([[0], np.cumsum(seg)]); LAENGE = bog[-1]
REIHE, MASCHE, DRAHT = 0.0105, 0.0115, 0.00068                  # Abstand der Reihen, Breite einer Masche, Radius des Drahts
NR = int(LAENGE / REIHE)
i_innen = int(np.argmax(rho < 0))                               # dort geht aussen in innen über (die Schlaufe kreuzt die Achse)

# ---------- Reihen: je ein geschlossener Draht aus Maschen ----------
KUPFER = bpy.data.materials.new('kupfer'); KUPFER.use_nodes = True; kp = KUPFER.node_tree.nodes['Principled BSDF']
kp.inputs['Base Color'].default_value = (0.27, 0.14, 0.08, 1); kp.inputs['Metallic'].default_value = 1.0; kp.inputs['Roughness'].default_value = 0.38
reihen = []; aussen_bis = 0
for k in range(1, NR):
    s = k * REIHE; i = int(np.searchsorted(bog, s)); i = min(len(PR) - 2, max(1, i))
    R, Z = PR[i], PZ[i]; tr, tz = PR[i + 1] - PR[i - 1], PZ[i + 1] - PZ[i - 1]; tl = math.hypot(tr, tz); tr, tz = tr / tl, tz / tl
    nr_, nz_ = -tz, tr                                           # Normale der Fläche in der Profilebene
    n = max(5, int(round(TAU * R / MASCHE)))
    m = n * 22; th = np.linspace(0, TAU, m, endpoint=False); ph = n * th + (k % 2) * math.pi   # jede zweite Reihe um eine halbe Masche versetzt
    u = th + (0.78 / n) * np.sin(2 * ph)                         # die Masche bauscht sich seitlich aus
    v = 0.78 * REIHE * np.cos(ph)                                # und reicht in die Nachbarreihen
    w = 1.9 * DRAHT * np.cos(2 * ph)                             # über und unter dem Draht der Nachbarreihe
    rr = R + tr * v + nr_ * w; zz = Z + tz * v + nz_ * w
    P = np.stack([rr * np.cos(u), rr * np.sin(u), zz], 1); P = np.concatenate([P, P[:3]])
    V, F, UV, _ = garn.zwirn(P, DRAHT, faeden=1, seiten=5)
    me = garn.netz(f'reihe{k}', V, F, UV); ob = bpy.data.objects.new(f'reihe{k}', me); sc.collection.objects.link(ob); me.materials.append(KUPFER)
    reihen.append(ob)
    if i <= i_innen: aussen_bis = len(reihen)
print('Schlaufenkörper:', len(reihen), 'Reihen, davon', aussen_bis, 'aussen; Profil', round(LAENGE, 2), 'm, grösster Durchmesser', round(2 * float(PR.max()), 2), 'm', flush=True)
# Aufhängung
PA = np.stack([np.zeros(60), np.zeros(60), np.linspace(OBEN + 0.004, 4.2, 60)], 1)
Va, Fa, UVa, _ = garn.zwirn(PA, 0.0004, faeden=1, seiten=4); ma = garn.netz('faden', Va, Fa, UVa); oa = bpy.data.objects.new('faden', ma); sc.collection.objects.link(oa); ma.materials.append(KUPFER)

# ---------- heller Raum: Wand, Boden, ein hartes Licht ----------
w = bpy.data.worlds.new('raum'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.82, 0.8, 0.76, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.38
def flaeche(name, groesse, ort_, dreh, farbe, rauh):
    bpy.ops.mesh.primitive_plane_add(size=groesse, location=ort_, rotation=dreh); o = bpy.context.object
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*farbe, 1); b.inputs['Roughness'].default_value = rauh; o.data.materials.append(m); return o
WAND_Y = 0.95
flaeche('wand', 30, (0, WAND_Y, 5), (math.pi / 2, 0, 0), (0.78, 0.76, 0.72), 0.9)
flaeche('boden', 30, (0, 0, 0), (0, 0, 0), (0.52, 0.47, 0.4), 0.55)
LICHT = np.array([-1.5, -2.3, 2.9])
li = bpy.data.lights.new('spot', 'SPOT'); li.energy = 3400; li.spot_size = math.radians(95); li.spot_blend = 1.0; li.shadow_soft_size = 0.012; li.color = (1.0, 0.95, 0.88)
lo = bpy.data.objects.new('spot', li); sc.collection.objects.link(lo); lo.location = LICHT
lz = bpy.data.objects.new('spotziel', None); sc.collection.objects.link(lz); lz.location = (0.1, 0.2, 1.5)
c = lo.constraints.new('TRACK_TO'); c.target = lz; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
# wo der Schatten an der Wand liegt (Strahl vom Licht durch die Mitte des Körpers)
mitte = np.array([0, 0, OBEN - HOCH / 2]); f_ = (WAND_Y - LICHT[1]) / (mitte[1] - LICHT[1]); SCHATTEN = LICHT + (mitte - LICHT) * f_

cam = bpy.data.cameras.new('kamera'); cam.sensor_fit = 'AUTO'; cam.clip_start = 0.01; cam.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(kam); sc.camera = kam
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
tk = kam.constraints.new('TRACK_TO'); tk.target = ziel; tk.track_axis = 'TRACK_NEGATIVE_Z'; tk.up_axis = 'UP_Y'
cam.dof.focus_object = ziel
UNTEN = OBEN - HOCH
STUETZEN = [   # Zeit, Ort, Ziel, Brennweite, Blende: die Kamera steht nie
    (0.0,  (-0.30, -0.62, OBEN + 0.06), (0.0, 0.0, OBEN - 0.05), 50, 5.6),      # nah am oberen Pol: die ersten Reihen
    (5.0,  (0.42, -0.95, OBEN - 0.12),  (0.0, 0.0, OBEN - 0.25), 50, 5.6),
    (11.0, (1.00, -1.55, 1.62),         (0.0, 0.0, 1.52), 50, 7.1),             # der Körper schliesst sich nach unten
    (17.0, (0.30, -1.75, 1.22),         (0.0, 0.0, 1.45), 50, 7.1),             # von unten: innen steigt die zweite Form auf
    (23.0, (-0.42, -0.62, UNTEN - 0.10), (0.0, 0.0, UNTEN + 0.10), 42, 5.6),    # dicht am Durchgang, wo aussen innen wird
    (28.0, (-1.15, -1.45, 1.48),        (0.15, 0.3, 1.45), 50, 8.0),
    (33.0, (-0.55, -1.55, 1.38),        (float(SCHATTEN[0]) - 0.1, WAND_Y, float(SCHATTEN[2]) + 0.05), 50, 8.0),   # hinüber zum Schatten
    (36.0, (-0.20, -1.35, 1.25),        (float(SCHATTEN[0]), WAND_Y, float(SCHATTEN[2])), 55, 8.0),
    (39.0, (0.00, -1.20, 1.20),         (float(SCHATTEN[0]) + 0.05, WAND_Y, float(SCHATTEN[2])), 55, 8.0),
]
def fahrt(t):
    ts = [s_[0] for s_ in STUETZEN]; i = max(0, min(len(ts) - 2, int(np.searchsorted(ts, t, side='right')) - 1))
    f = min(1.0, max(0.0, (t - ts[i]) / (ts[i + 1] - ts[i])))
    def cr(k):
        p0, p1, p2, p3 = (np.array(STUETZEN[max(0, min(len(ts) - 1, i + d))][k], float) for d in (-1, 0, 1, 2))
        return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3)
    return cr(1), cr(2), float(cr(3)), float(cr(4))

def stelle(t):
    # Wachsen: aussen hinab bis 13 s, innen hinauf bis 22 s
    if t < 13.0: sichtbar = 2 + (aussen_bis - 2) * sanft(t / 13.0) ** 0.9
    else: sichtbar = aussen_bis + (len(reihen) - aussen_bis) * sanft((t - 13.0) / 9.0)
    for k, ob in enumerate(reihen): ob.hide_render = k >= sichtbar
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

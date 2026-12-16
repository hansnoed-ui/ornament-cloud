# Farbregen (Blender Cycles, OptiX). 16. Dezember 2026. Christian zu «Striche als Körper»: «Gefällt mir, aber ich finde erneut nur
# die letzten 15 Sekunden interessant. Diese kannst du gerne noch etwas ausbauen».
# Ausgebaut ist das Zurückfallen: Die 4913 Striche (Körper aus koerper.py) schweben von Anfang an als Säule über der leeren Leinwand,
# unten der Grund, oben die Lichter. In elf Sekunden fallen sie in der Reihenfolge des Malens herab, richten sich im Fall auf, schlagen
# auf und federn nach, bis das Bild wieder daliegt. Christian dazu: «15 sekunden reichen wenn immer nur der selbe effekt läuft». Die Kamera beginnt in der Säule,
# schaut schräg von oben durch den Regen auf das wachsende Bild und steht am Schluss senkrecht darüber.
#   blender -b -P farbregen.py -- --bilder 1-480 --proben 96 --aus /w/regen/f
#   blender -b -P farbregen.py -- --zeiten 1,4,7,10,13,15 --proben 32 --aus /w/probe/r
import argparse, math, os, sys
import bpy
import numpy as np
from mathutils import Vector, Matrix
from scipy.interpolate import PchipInterpolator

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='')
ap.add_argument('--zeiten', default='')
ap.add_argument('--proben', type=int, default=128)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--quelle', default='/w/quelle.jpg')
ap.add_argument('--aus', default='/w/regen/f')
ARGS = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
QUELLE = ARGS.quelle; HIER = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HIER, 'pinsel.py')).read())
exec(open(os.path.join(HIER, 'koerper.py')).read())

FPS = 30; T_ENDE = 16.0; BILDER = int(T_ENDE * FPS)
glatt = lambda u: (lambda v: v * v * v * (v * (6 * v - 15) + 10))(np.clip(u, 0.0, 1.0))
mix = lambda p, q, k: p + (q - p) * k

# ---------- Kamera: Stützpunkte, monoton interpoliert (keine Überschwinger, kein Halt an den Stützpunkten) ----------
#        t     Ziel z  Abstand  Höhe°  Azimut°  Blende
KEYS = [(0.0,  0.42,   0.95,   30.0,  -66.0,    9.0),
        (3.5,  0.12,   0.52,   44.0,  -40.0,    7.0),
        (7.0,  0.05,   0.45,   36.0,   -8.0,    6.0),
        (10.5, 0.03,   0.46,   44.0,   26.0,    7.0),
        (13.5, 0.00,   0.62,   90.0,   60.0,   14.0),
        (16.0, 0.00,   0.62,   90.0,   64.0,   14.0)]
KT = np.array([k[0] for k in KEYS]); KV = np.array([k[1:] for k in KEYS])
SPL = [PchipInterpolator(KT, KV[:, j]) for j in range(KV.shape[1])]
def bahn(t):
    tz, r, el, az, fs = (float(s(t)) for s in SPL)
    e, a = math.radians(min(el, 89.95)), math.radians(az)
    ziel = Vector((0, 0, tz)); ort = ziel + Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * r
    return ort, ziel, float(glatt((el - 55) / 35)), fs

# ---------- Bewegung der Striche ----------
rs = np.random.default_rng(23)
F = np.stack([C[:, 0] * (1 + SPREIZ), C[:, 1] * (1 + SPREIZ), ZF], 1)        # Ort in der Säule
ACHSE = rs.normal(0, 1, (N, 3)); ACHSE[:, 2] = 0; ACHSE /= np.linalg.norm(ACHSE, axis=1, keepdims=True) + 1e-9
KIPP = rs.uniform(-.75, .75, N); GIER = rs.uniform(-.9, .9, N); PH = rs.uniform(0, 2 * np.pi, (N, 3))
LOKAL = V - C[SID]
ZMIN = np.full(N, 1e9); np.minimum.at(ZMIN, SID, LOKAL[:, 2])
AUSDEHN = np.zeros(N); np.maximum.at(AUSDEHN, SID, np.linalg.norm(LOKAL[:, :2], axis=1))
# Säule freiräumen, wo die Kamera durchfliegt
for t in np.arange(0.0, 14.0, 0.05):
    o = np.array(bahn(t)[0]); d = F - o; dist = np.linalg.norm(d, axis=1) + 1e-9; frei = AUSDEHN + .07
    k = dist < frei; F[k] += d[k] / dist[k, None] * (frei[k] - dist[k])[:, None]
# Fallen (Zeit halb nach Farbmenge, halb nach Strichzahl): der Grund zuerst, die Lichter zuletzt; Falldauer nach Fallhöhe, im Fall schneller werdend, dann Aufprall und Nachfedern
A_FALL = 0.6 + 10.2 * (.5 * np.cumsum(FL_) / FL_.sum() + .5 * U); D_FALL = 0.6 + 0.9 * np.sqrt(np.maximum(F[:, 2] - C[:, 2], 0))
def zustand(t):
    p = np.clip((t - A_FALL) / D_FALL, 0, 1); g = glatt(p)
    P = F + (C - F) * g[:, None]; P[:, 2] = F[:, 2] + (C[:, 2] - F[:, 2]) * p ** 2
    f = 1 - glatt(p * 1.15)                                                  # richtet sich vor dem Aufschlag flach
    P[:, 2] += f * (.007 * np.sin(.6 * t + PH[:, 0]))
    th = f * (KIPP + .14 * np.sin(.45 * t + PH[:, 1])); ps = f * (GIER + .1 * np.sin(.33 * t + PH[:, 2]))
    q = (t - A_FALL - D_FALL) / .34; feder = np.where((q > 0) & (q < 1), np.sin(np.pi * np.clip(q, 0, 1)) * (1 - .4 * np.clip(q, 0, 1)), 0)
    # Drehung: um die waagrechte Achse kippen (Rodrigues), dann gieren
    k = ACHSE; c, s = np.cos(th), np.sin(th); K = np.zeros((N, 3, 3))
    K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -k[:, 2], k[:, 1], k[:, 2], -k[:, 0], -k[:, 1], k[:, 0]
    Rk = np.eye(3)[None] + s[:, None, None] * K + (1 - c)[:, None, None] * (K @ K)
    cz, sz = np.cos(ps), np.sin(ps); Rz = np.zeros((N, 3, 3)); Rz[:, 0, 0], Rz[:, 0, 1], Rz[:, 1, 0], Rz[:, 1, 1], Rz[:, 2, 2] = cz, -sz, sz, cz, 1
    return P, Rz @ Rk, (p < 1).astype(float), feder

# ---------- Szene ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'; sc.cycles.samples = ARGS.proben; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'; sc.cycles.max_bounces = 6
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = ARGS.b, ARGS.h, 100
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 94
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.3
w = bpy.data.worlds.new('raum'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.02, 0.018, 0.016, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.32

bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, -0.021)); tisch = bpy.context.object
mt = bpy.data.materials.new('tisch'); mt.use_nodes = True; bt = mt.node_tree.nodes['Principled BSDF']
bt.inputs['Base Color'].default_value = (0.004, 0.0038, 0.0035, 1); bt.inputs['Roughness'].default_value = 1.0; bt.inputs['Specular IOR Level'].default_value = 0.0; tisch.data.materials.append(mt)
# die Leinwand auf dem Keilrahmen, 2 cm stark, grundiert
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.01)); lein = bpy.context.object; lein.scale = (BW, BH, 0.02)
ml = bpy.data.materials.new('leinwand'); ml.use_nodes = True; nl = ml.node_tree.nodes; bl = nl['Principled BSDF']
bl.inputs['Base Color'].default_value = (0.16, 0.145, 0.12, 1); bl.inputs['Roughness'].default_value = 0.85
gw = nl.new('ShaderNodeTexNoise'); gw.inputs['Scale'].default_value = 900; gw.inputs['Detail'].default_value = 2
bw = nl.new('ShaderNodeBump'); bw.inputs['Strength'].default_value = 0.25; bw.inputs['Distance'].default_value = 0.0002
ml.node_tree.links.new(gw.outputs['Fac'], bw.inputs['Height']); ml.node_tree.links.new(bw.outputs['Normal'], bl.inputs['Normal']); lein.data.materials.append(ml)

def licht(name, art, o, ziel, kraft, farbe, groesse=0.0, winkel=0.0):
    li = bpy.data.lights.new(name, art); li.energy = kraft; li.color = farbe
    if art == 'AREA': li.size = groesse
    if art == 'SUN': li.angle = winkel
    ob = bpy.data.objects.new(name, li); sc.collection.objects.link(ob); ob.location = o; ob.visible_camera = False
    z = bpy.data.objects.new(name + 'ziel', None); sc.collection.objects.link(z); z.location = ziel
    c = ob.constraints.new('TRACK_TO'); c.target = z; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; return ob
sonne = licht('sonne', 'SUN', (1, 0, 0.2), (0, 0, 0), 4.5, (1.0, 0.88, 0.72), winkel=math.radians(0.8))
licht('gegen', 'SUN', (-0.3, 0.9, 0.35), (0, 0, 0), 2.2, (0.72, 0.8, 1.0), winkel=math.radians(3))      # kühles Gegenlicht für die Säule
licht('fuell', 'AREA', (-1.2, -1.5, 2.1), (0, 0, 0.4), 22.0, (0.75, 0.82, 1.0), groesse=2.4)
licht('glanz', 'AREA', (0.3, 2.1, 1.05), (0, 0, 0.3), 36.0, (1.0, 0.95, 0.88), groesse=1.5)
def sonne_setzen(t):
    az = math.radians(200 + 70 * float(glatt(t / 46))); el = math.radians(9 + 26 * float(glatt((t - 2) / 36)))
    sonne.location = (math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))

# ---------- die Striche als ein Netz ----------
me = bpy.data.meshes.new('striche'); NV, NQ = len(V), len(Q)
me.vertices.add(NV); me.vertices.foreach_set('co', V.ravel())
me.loops.add(NQ * 4); me.loops.foreach_set('vertex_index', Q.ravel())
me.polygons.add(NQ); me.polygons.foreach_set('loop_start', np.arange(0, NQ * 4, 4, dtype=np.int32))
try: me.polygons.foreach_set('loop_total', np.full(NQ, 4, np.int32))
except Exception: pass
me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(NQ, bool))
fa = me.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); rgba = np.ones((NV, 4), np.float32); rgba[:, :3] = FARB; fa.data.foreach_set('color', rgba.ravel())
sa = me.attributes.new('streif', 'FLOAT2', 'POINT'); sa.data.foreach_set('vector', STREIF.ravel())
ob = bpy.data.objects.new('striche', me); sc.collection.objects.link(ob)
mp = bpy.data.materials.new('oel'); mp.use_nodes = True; nt = mp.node_tree; n = nt.nodes; L = nt.links; bs = n['Principled BSDF']
af = n.new('ShaderNodeAttribute'); af.attribute_name = 'farbe'
ast = n.new('ShaderNodeAttribute'); ast.attribute_name = 'streif'
m1 = n.new('ShaderNodeMapping'); m1.inputs['Scale'].default_value = (1.7, 0.05, 1.0)
m2 = n.new('ShaderNodeMapping'); m2.inputs['Scale'].default_value = (5.0, 0.14, 1.0)
r1 = n.new('ShaderNodeTexNoise'); r1.inputs['Scale'].default_value = 1.0; r1.inputs['Detail'].default_value = 3.0
r2 = n.new('ShaderNodeTexNoise'); r2.inputs['Scale'].default_value = 1.0; r2.inputs['Detail'].default_value = 2.0
L.new(ast.outputs['Vector'], m1.inputs['Vector']); L.new(ast.outputs['Vector'], m2.inputs['Vector'])
L.new(m1.outputs['Vector'], r1.inputs['Vector']); L.new(m2.outputs['Vector'], r2.inputs['Vector'])
hm_ = n.new('ShaderNodeMath'); hm_.operation = 'MULTIPLY_ADD'; hm_.inputs[1].default_value = 0.35
L.new(r2.outputs['Fac'], hm_.inputs[0]); L.new(r1.outputs['Fac'], hm_.inputs[2])
bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.7; bump.inputs['Distance'].default_value = 0.00035
L.new(hm_.outputs['Value'], bump.inputs['Height']); L.new(bump.outputs['Normal'], bs.inputs['Normal'])
hl = n.new('ShaderNodeMath'); hl.operation = 'MULTIPLY_ADD'; hl.inputs[1].default_value = 0.26; hl.inputs[2].default_value = 0.87
L.new(r1.outputs['Fac'], hl.inputs[0])
sk_ = n.new('ShaderNodeVectorMath'); sk_.operation = 'SCALE'; L.new(af.outputs['Color'], sk_.inputs[0]); L.new(hl.outputs['Value'], sk_.inputs['Scale'])
L.new(sk_.outputs['Vector'], bs.inputs['Base Color'])
bs.inputs['Roughness'].default_value = 0.4; bs.inputs['Coat Weight'].default_value = 0.15; bs.inputs['Coat Roughness'].default_value = 0.2
bs.inputs['Specular IOR Level'].default_value = 0.4
me.materials.append(mp)

# ---------- Kamera ----------
cd = bpy.data.cameras.new('kamera'); cd.lens = 40; cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.clip_start = 0.004; cd.clip_end = 30
cd.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cd); sc.collection.objects.link(kam); sc.camera = kam
def kamera_setzen(t):
    ort, ziel, oben, fs = bahn(t); f = (ziel - ort).normalized()
    hinweis = Vector((0, 0, 1)).lerp(Vector((0, 1, 0)), oben ** 2).normalized()
    oben_v = (hinweis - f * hinweis.dot(f)).normalized(); rechts = f.cross(oben_v)
    m = Matrix(((rechts.x, oben_v.x, -f.x), (rechts.y, oben_v.y, -f.y), (rechts.z, oben_v.z, -f.z)))
    kam.matrix_world = Matrix.Translation(ort) @ m.to_4x4(); cd.dof.focus_distance = (ziel - ort).length; cd.dof.aperture_fstop = fs
    return np.array(ort)
def striche_setzen(t, kamera):
    P, R, f, feder = zustand(t)
    # was in der Luft der Kamera zu nahe kommt, weicht aus (gelandete Striche bleiben liegen)
    d = P - kamera; dist = np.linalg.norm(d, axis=1) + 1e-9; frei = AUSDEHN + .03; k = (dist < frei) & (f > 0)
    P[k] += d[k] / dist[k, None] * (frei[k] - dist[k])[:, None]
    L = LOKAL
    if feder.any():
        b = feder[SID]; L = LOKAL.copy(); L[:, 2] = ZMIN[SID] + (LOKAL[:, 2] - ZMIN[SID]) * (1 - .45 * b); L[:, :2] *= (1 + .1 * b)[:, None]
    neu = P[SID] + np.einsum('nij,nj->ni', R[SID], L)
    me.vertices.foreach_set('co', neu.astype(np.float32).ravel()); me.update()
    return int(k.sum()), float(f.mean())

# ---------- rechnen ----------
if ARGS.zeiten: liste = [(float(x), f'{ARGS.aus}{float(x):05.1f}.jpg') for x in ARGS.zeiten.split(',')]
else:
    b0, b1 = (int(x) for x in ARGS.bilder.split('-')); liste = [((i - 1) / FPS, f'{ARGS.aus}{i:04d}.jpg') for i in range(b0, b1 + 1)]
os.makedirs(os.path.dirname(ARGS.aus), exist_ok=True)
for t, datei in liste:
    kamera = kamera_setzen(t); sonne_setzen(t); nah, schwebt = striche_setzen(t, kamera)
    sc.render.filepath = datei; bpy.ops.render.render(write_still=True)
    print('bild', datei, round(t, 2), 'nah', nah, 'schwebt', round(schwebt, 2), flush=True)
print('FERTIG', flush=True)

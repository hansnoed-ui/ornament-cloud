# Striche als Körper (Blender Cycles, OptiX). 16. Dezember 2026. Christian zum Farbgebirge: «Was können wir noch krasseres machen
# mit dem Bild?», dann zum Vorschlag «Striche als Körper»: «bitte bauen».
# Jeder der 4913 Striche aus pinsel.py ist ein eigener Körper aus Ölfarbe (koerper.py), aufeinandergelegt in der Reihenfolge des Malens.
# Eine einzige Kamerafahrt: das fertige Bild von oben; es hebt sich auf, der zuletzt gemalte Strich zuerst, und steht als Säule im Raum,
# in der die Zeit des Malens zur Höhe wird (unten der Grund, oben die Lichter). Die Kamera fliegt hinein und steigt durch die Säule
# auf. Dann sinken die Striche in der Reihenfolge des Malens zurück und malen das Bild noch einmal; die Kamera steht wieder darüber.
#   blender -b -P strichkoerper.py -- --bilder 1-1380 --proben 128 --aus /w/koerper/f
#   blender -b -P strichkoerper.py -- --zeiten 2,12,18,24,30,36,43 --proben 32 --aus /w/probe/k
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
ap.add_argument('--aus', default='/w/koerper/f')
ARGS = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
QUELLE = ARGS.quelle; HIER = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HIER, 'pinsel.py')).read())
exec(open(os.path.join(HIER, 'koerper.py')).read())

FPS = 30; T_ENDE = 46.0; BILDER = int(T_ENDE * FPS)
glatt = lambda u: (lambda v: v * v * v * (v * (6 * v - 15) + 10))(np.clip(u, 0.0, 1.0))
mix = lambda p, q, k: p + (q - p) * k

# ---------- Kamera: Stützpunkte, monoton interpoliert (keine Überschwinger, kein Halt an den Stützpunkten) ----------
#        t     Ziel z  Abstand  Höhe°  Azimut°  Blende
KEYS = [(0.0,  0.00,   0.62,   90.0,  -90.0,   14.0),
        (5.0,  0.02,   0.72,   74.0,  -72.0,   12.0),
        (11.0, 0.40,   1.55,   30.0,  -25.0,   10.0),
        (16.0, 0.55,   1.60,   12.0,   25.0,    8.0),
        (22.0, 0.22,   0.36,   11.0,   90.0,    4.5),
        (27.0, 0.58,   0.31,   10.0,  155.0,    4.5),
        (31.5, 0.96,   0.31,   18.0,  212.0,    5.0),
        (36.0, 0.50,   0.56,   58.0,  250.0,    8.0),
        (42.0, 0.00,   0.62,   90.0,  268.0,   14.0),
        (46.0, 0.00,   0.62,   90.0,  270.0,   14.0)]
KT = np.array([k[0] for k in KEYS]); KV = np.array([k[1:] for k in KEYS])
SPL = [PchipInterpolator(KT, KV[:, j]) for j in range(KV.shape[1])]
def bahn(t):
    tz, r, el, az, fs = (float(s(t)) for s in SPL)
    e, a = math.radians(min(el, 89.95)), math.radians(az)
    ziel = Vector((0, 0, tz)); ort = ziel + Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * r
    return ort, ziel, float(glatt((el - 55) / 35)), fs

# ---------- Bewegung der Striche ----------
rs = np.random.default_rng(23)
A_HEB = 4.5 + 7.0 * (1 - U); D_HEB = 3.2                                     # zuletzt gemalt, zuerst gehoben
A_SINK = 30.0 + 9.5 * U; D_SINK = 2.6                                         # in der Reihenfolge des Malens zurück
F = np.stack([C[:, 0] * (1 + SPREIZ), C[:, 1] * (1 + SPREIZ), ZF], 1)        # Ort in der Säule
ACHSE = rs.normal(0, 1, (N, 3)); ACHSE[:, 2] = 0; ACHSE /= np.linalg.norm(ACHSE, axis=1, keepdims=True) + 1e-9
KIPP = rs.uniform(-.75, .75, N); GIER = rs.uniform(-.9, .9, N); PH = rs.uniform(0, 2 * np.pi, (N, 3))
LOKAL = V - C[SID]
AUSDEHN = np.zeros(N); np.maximum.at(AUSDEHN, SID, np.linalg.norm(LOKAL[:, :2], axis=1))
# Säule freiräumen, wo die Kamera durchfliegt: Schwerpunkte weg von der Bahn zwischen 14 und 36 s
for t in np.arange(14.0, 36.0, 0.1):
    o = np.array(bahn(t)[0]); d = F - o; dist = np.linalg.norm(d, axis=1) + 1e-9; frei = AUSDEHN + .07
    k = dist < frei; F[k] += d[k] / dist[k, None] * (frei[k] - dist[k])[:, None]
def zustand(t):
    heb = glatt((t - A_HEB) / D_HEB); sink = glatt((t - A_SINK) / D_SINK); f = heb * (1 - sink)
    zu = f[:, None]
    P = C + (F - C) * zu
    P[:, 2] += f * (.007 * np.sin(.6 * t + PH[:, 0]))
    th = f * (KIPP + .14 * np.sin(.45 * t + PH[:, 1])); ps = f * (GIER + .1 * np.sin(.33 * t + PH[:, 2]))
    # Drehung: um die waagrechte Achse kippen (Rodrigues), dann gieren
    k = ACHSE; c, s = np.cos(th), np.sin(th); K = np.zeros((N, 3, 3))
    K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -k[:, 2], k[:, 1], k[:, 2], -k[:, 0], -k[:, 1], k[:, 0]
    Rk = np.eye(3)[None] + s[:, None, None] * K + (1 - c)[:, None, None] * (K @ K)
    cz, sz = np.cos(ps), np.sin(ps); Rz = np.zeros((N, 3, 3)); Rz[:, 0, 0], Rz[:, 0, 1], Rz[:, 1, 0], Rz[:, 1, 1], Rz[:, 2, 2] = cz, -sz, sz, cz, 1
    return P, Rz @ Rk, f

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
    P, R, f = zustand(t)
    # was der Kamera zu nahe kommt, weicht aus
    d = P - kamera; dist = np.linalg.norm(d, axis=1) + 1e-9; frei = AUSDEHN + .03; k = dist < frei
    P[k] += d[k] / dist[k, None] * (frei[k] - dist[k])[:, None]
    neu = P[SID] + np.einsum('nij,nj->ni', R[SID], LOKAL)
    me.vertices.foreach_set('co', neu.astype(np.float32).ravel()); me.update()
    return int(k.sum()), float((f > .5).mean())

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

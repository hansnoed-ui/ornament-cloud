# Farbgebirge (Blender Cycles, OptiX). 16. Dezember 2026. Christian zum ersten Farbgebirge (numpy, ohne Grafikkarte):
# «Mit Runpod feiner, ohne Himmel. Ab Sekunde 30 sinnvoll, vorher ein unübersichtliches Rumkurven. Bitte keine Schnitte, sondern Kamerafahrt».
# Christians Bild (Ölfarbe: grüner Grund, Gefäss in Rot und Blau, weisse Blüte) entsteht Strich um Strich neu (pinsel.py, dieselbe
# Simulation wie im ersten Film). Die Farbhöhe liegt als Gitter im Raum (halbe Auflösung), die feinen Borstenrillen als Relief (volle
# Auflösung). Eine einzige Kamerafahrt: hoch über der leeren Leinwand, in einer ruhigen Spirale hinab zur Blüte, um sie herum, dann
# senkrecht hinauf, bis das ganze Bild von oben daliegt. Die Kamera schaut immer schräg nach unten: kein Himmel.
#   blender -b -P farbgebirge.py -- --bilder 1-1380 --proben 96 --quelle /w/quelle.jpg --aus /w/farbgebirge/f
#   blender -b -P farbgebirge.py -- --zeiten 2,15,30,38,44 --proben 32 --aus /w/probe/t
import argparse, math, os, sys
import bpy
import numpy as np
from mathutils import Matrix, Vector

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='')
ap.add_argument('--zeiten', default='')
ap.add_argument('--proben', type=int, default=96)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--quelle', default='/w/quelle.jpg')
ap.add_argument('--aus', default='/w/aus/f')
ARGS = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
QUELLE = ARGS.quelle
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pinsel.py')).read())

FPS = 30; T_ANF, T_MAL, T_LICHT, T_ENDE = 3.0, 29.0, 34.0, 46.0; BILDER = int(T_ENDE * FPS)
N_REST = len(REST)
def anzahl(t):
    if t < T_ANF: return 0
    if t < T_MAL: u = (t - T_ANF) / (T_MAL - T_ANF); return int(N_REST * (u ** 1.3))
    if t < T_LICHT: return N_REST + int(NL * ((t - T_MAL) / (T_LICHT - T_MAL)))
    return len(FOLGE)
glatt = lambda u: (lambda v: v * v * v * (v * (6 * v - 15) + 10))(min(1.0, max(0.0, u)))
mix = lambda p, q, k: p + (q - p) * k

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
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.02, 0.018, 0.016, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.12

BW = 0.30; BH = BW * CH / CW; HZ = 0.0011                                  # Leinwand in Metern, Farbhöhe je Einheit
NX, NY = CW // 2, CH // 2
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, -0.0008)); tisch = bpy.context.object
mt = bpy.data.materials.new('tisch'); mt.use_nodes = True; bt = mt.node_tree.nodes['Principled BSDF']
bt.inputs['Base Color'].default_value = (0.004, 0.0038, 0.0035, 1); bt.inputs['Roughness'].default_value = 1.0; bt.inputs['Specular IOR Level'].default_value = 0.0; tisch.data.materials.append(mt)
def licht(name, art, o, ziel, kraft, farbe, groesse=0.0, winkel=0.0):
    li = bpy.data.lights.new(name, art); li.energy = kraft; li.color = farbe
    if art == 'AREA': li.size = groesse
    if art == 'SUN': li.angle = winkel
    ob = bpy.data.objects.new(name, li); sc.collection.objects.link(ob); ob.location = o
    z = bpy.data.objects.new(name + 'ziel', None); sc.collection.objects.link(z); z.location = ziel
    c = ob.constraints.new('TRACK_TO'); c.target = z; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; return ob
sonne = licht('sonne', 'SUN', (1, 0, 0.2), (0, 0, 0), 4.5, (1.0, 0.88, 0.72), winkel=math.radians(0.8))   # Streiflicht, wandert
licht('fuell', 'AREA', (-0.4, -0.5, 0.7), (0, 0, 0), 2.5, (0.75, 0.82, 1.0), groesse=0.8)
licht('glanz', 'AREA', (0.1, 0.7, 0.35), (0, 0, 0), 4.0, (1.0, 0.95, 0.88), groesse=0.5)              # darin glänzt das Öl
def sonne_setzen(t):
    az = math.radians(200 + 55 * glatt(t / 40)); el = math.radians(7 + 25 * glatt((t - 2) / 36))
    sonne.location = (math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el))

# ---------- die Leinwand mit der Farbe ----------
bpy.ops.mesh.primitive_grid_add(x_subdivisions=NX - 1, y_subdivisions=NY - 1, size=1); lw = bpy.context.object
lw.scale = (BW, BH, 1); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth()
me = lw.data; NV = len(me.vertices); CO = np.empty(NV * 3, np.float32); me.vertices.foreach_get('co', CO); CO = CO.reshape(-1, 3)
IX = np.clip(np.rint((CO[:, 0] / BW + 0.5) * (NX - 1)).astype(int), 0, NX - 1)
IY = np.clip(np.rint((0.5 - CO[:, 1] / BH) * (NY - 1)).astype(int), 0, NY - 1)   # Bildzeile 0 ist oben
farbbild = bpy.data.images.new('farbe', CW, CH, alpha=False, float_buffer=True); farbbild.colorspace_settings.name = 'Linear Rec.709'
hoehbild = bpy.data.images.new('hoehe', CW, CH, alpha=False, float_buffer=True); hoehbild.colorspace_settings.name = 'Non-Color'
mp = bpy.data.materials.new('oel'); mp.use_nodes = True; nt = mp.node_tree; n = nt.nodes; L = nt.links; bs = n['Principled BSDF']
tf = n.new('ShaderNodeTexImage'); tf.image = farbbild; tf.interpolation = 'Cubic'; tf.extension = 'EXTEND'
th = n.new('ShaderNodeTexImage'); th.image = hoehbild; th.interpolation = 'Cubic'; th.extension = 'EXTEND'
L.new(tf.outputs['Color'], bs.inputs['Base Color'])
bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.85; bump.inputs['Distance'].default_value = HZ * 0.6
L.new(th.outputs['Color'], bump.inputs['Height']); L.new(bump.outputs['Normal'], bs.inputs['Normal'])
bs.inputs['Roughness'].default_value = 0.42; bs.inputs['Coat Weight'].default_value = 0.15; bs.inputs['Coat Roughness'].default_value = 0.2
bs.inputs['Specular IOR Level'].default_value = 0.5
me.materials.append(mp)
def auftragen():
    hd = HOEHE[::2, ::2][:NY, :NX]; CO[:, 2] = hd[IY, IX] * HZ; me.vertices.foreach_set('co', CO.ravel()); me.update()
    rgb = np.clip(FARBE, 0, 1) ** 2.2; px = np.ones((CH, CW, 4), np.float32); px[..., :3] = rgb[::-1]
    farbbild.pixels.foreach_set(px.ravel()); farbbild.update()
    hh = np.ones((CH, CW, 4), np.float32); hh[..., :3] = HOEHE[::-1, :, None]; hoehbild.pixels.foreach_set(hh.ravel()); hoehbild.update()
    lw.data.update_tag(); bpy.context.view_layer.update()

# ---------- Kamera: eine Fahrt ----------
cd = bpy.data.cameras.new('kamera'); cd.lens = 40; cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.clip_start = 0.002
cd.dof.use_dof = True; cd.dof.aperture_fstop = 9
kam = bpy.data.objects.new('kamera', cd); sc.collection.objects.link(kam); sc.camera = kam
MITTE = Vector((0, 0, 0)); BLUETE = Vector(((0.62 - 0.5) * BW, -(0.52 - 0.5) * BH, 0))
GESCHW = math.radians(4.6)                                                  # Umlauf, gleichmässig
def winkel(t):                                                              # Azimut: sanft anlaufen, dann gleichmässig, oben langsam aus
    if t < 3: return math.radians(-105) + GESCHW * t * t / 6
    if t < 35: return math.radians(-105) + GESCHW * (1.5 + (t - 3))
    k = min(1.0, (t - 35) / 8); return math.radians(-105) + GESCHW * (1.5 + 32 + 8 * (k - k * k / 2))
def bahn(t):
    s = glatt(t / 29)
    ziel = MITTE.lerp(BLUETE, glatt((t - 4) / 24)); r = mix(0.62, 0.11, s ** 0.9); el = mix(58, 30, s)
    if t > 29: k = glatt((t - 29) / 6); r = mix(0.11, 0.09, k); el = mix(30, 28, k)
    oben = 0.0
    if t > 35:
        oben = glatt((t - 35) / 8); ziel = BLUETE.lerp(MITTE, oben); r = mix(0.09, 0.62, oben); el = mix(28, 90, oben)          # höher aufsteigen, bis das ganze Bild mit Rand zu sehen ist (Christian, 16.12.2026)
    az, e = winkel(t), math.radians(min(el, 89.95))
    ort = ziel + Vector((math.cos(az) * math.cos(e), math.sin(az) * math.cos(e), math.sin(e))) * r
    return ort, ziel, oben
def kamera_setzen(t):
    ort, ziel, oben = bahn(t); f = (ziel - ort).normalized()
    hinweis = Vector((0, 0, 1)).lerp(Vector((0, 1, 0)), oben ** 2).normalized()
    oben_v = (hinweis - f * hinweis.dot(f)).normalized(); rechts = f.cross(oben_v)
    m = Matrix(((rechts.x, oben_v.x, -f.x), (rechts.y, oben_v.y, -f.y), (rechts.z, oben_v.z, -f.z)))
    kam.matrix_world = Matrix.Translation(ort) @ m.to_4x4(); cd.dof.focus_distance = (ziel - ort).length
    cd.dof.aperture_fstop = mix(14, 16, oben)
# Probe der Bahn: tiefste Höhe über der Leinwand
tief = min(bahn(i / FPS)[0].z for i in range(BILDER)); print('tiefste Kamera', round(tief * 1000, 1), 'mm', flush=True)

# ---------- rechnen ----------
if ARGS.zeiten: liste = [(float(x), f'{ARGS.aus}{float(x):05.1f}.jpg') for x in ARGS.zeiten.split(',')]
else:
    b0, b1 = (int(x) for x in ARGS.bilder.split('-')); liste = [((i - 1) / FPS, f'{ARGS.aus}{i:04d}.jpg') for i in range(b0, b1 + 1)]
os.makedirs(os.path.dirname(ARGS.aus), exist_ok=True)
gesetzt = 0
for t, datei in liste:
    ziel = anzahl(t)
    while gesetzt < ziel: setzen(FOLGE[gesetzt]); gesetzt += 1
    auftragen(); sonne_setzen(t); kamera_setzen(t)
    sc.render.filepath = datei; bpy.ops.render.render(write_still=True)
    print('bild', datei, round(t, 2), gesetzt, flush=True)
print('FERTIG', flush=True)

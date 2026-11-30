# Papier wellt sich (Blender Cycles). 30. November 2026. Christian: «weitere Animationen, Richtung Papier und Flüssigfarbe, Web und Video,
# um auch erste Schritte für die Maltherapie-Website zu entwickeln».
#
# Nahaufnahme im Streiflicht: Tropfen fallen auf ein Blatt Aquarellpapier. Die Farbe breitet sich aus, wo zwei nasse Flächen sich
# berühren, laufen sie ineinander; klares Wasser in halbtrockenes Blau lässt es aufblühen. Wo das Papier nass war, wellt es sich, und
# solange es nass ist, glänzt es. Am Ende ist fast alles trocken (das Gelb von 12 s glänzt noch), die Wellen bleiben.
# Wasser und Pigment rechnet derselbe Kern wie das Startbild der Maltherapie (maltherapie/nass.js) im Browser
# (src/videos/src/nass/karten.mjs); hier kommen je Bild die Farbe (farbe/f0001.jpg) und die Karte (karte/f0001.png: rot Wasser,
# grün Wellung) aufs Blatt. tropfen.json sagt, wann und wo ein Tropfen fällt.
#   blender -b -P papier.py -- --bilder 1-600 --karten /w/papier --aus /w/papierfilm/f
import argparse, json, math, os, sys
import bpy
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1')
ap.add_argument('--proben', type=int, default=96)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--karten', default='/w/papier')
ap.add_argument('--aus', default='/w/aus/f')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
T = json.load(open(os.path.join(a.karten, 'tropfen.json'))); FPS, ZEIT = T['fps'], T['zeit']; BILDER = int(FPS * ZEIT)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'
sc.cycles.samples = a.proben; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.cycles.max_bounces = 8; sc.cycles.transmission_bounces = 8
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = a.b, a.h, 100
sc.render.use_persistent_data = True
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 94
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.55
sc.frame_start, sc.frame_end = 1, BILDER

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

BW, BH = 0.20, 0.25                                  # Blatt 20 × 25 cm (wie die Karten 4 : 5)
NX, NY = 400, 500
def blatt_ort(x, y): return ((x - 0.5) * BW, (0.5 - y) * BH)   # Lage auf dem Blatt (0 … 1 von oben links) in Metern

# ---------- Tisch und Licht ----------
w = bpy.data.worlds.new('raum'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.62, 0.64, 0.66, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.08
bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, -0.0006)); tisch = bpy.context.object
mt = bpy.data.materials.new('tisch'); mt.use_nodes = True; n = mt.node_tree.nodes; bs = n['Principled BSDF']
nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 90; nz.inputs['Detail'].default_value = 6
rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (0.055, 0.052, 0.05, 1); rp.color_ramp.elements[1].color = (0.085, 0.08, 0.075, 1)
mt.node_tree.links.new(nz.outputs['Fac'], rp.inputs['Fac']); mt.node_tree.links.new(rp.outputs['Color'], bs.inputs['Base Color'])
bs.inputs['Roughness'].default_value = 0.85; tisch.data.materials.append(mt)

def licht(name, art, ort, ziel, kraft, farbe, groesse=0.0, winkel=0.0):
    li = bpy.data.lights.new(name, art); li.energy = kraft; li.color = farbe
    if art == 'AREA': li.size = groesse
    if art == 'SUN': li.angle = winkel
    o = bpy.data.objects.new(name, li); sc.collection.objects.link(o); o.location = ort
    z = bpy.data.objects.new(name + 'ziel', None); sc.collection.objects.link(z); z.location = ziel
    c = o.constraints.new('TRACK_TO'); c.target = z; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    return o
licht('fenster', 'SUN', (-1.0, 0.35, 0.30), (0, 0, 0), 7.0, (1.0, 0.93, 0.84), winkel=math.radians(2.5))   # Streiflicht von links, flach
licht('gegen', 'AREA', (0.0, 0.65, 0.5), (0, 0, 0), 5, (1.0, 0.98, 0.95), groesse=0.5)   # hinten oben: darin glänzt, was nass ist
licht('decke', 'AREA', (0.25, -0.35, 0.9), (0, 0, 0), 14, (0.9, 0.95, 1.0), groesse=1.2)                     # weich, kühl, von vorn oben

# ---------- das Blatt ----------
bpy.ops.mesh.primitive_grid_add(x_subdivisions=NX, y_subdivisions=NY, size=1, location=(0, 0, 0)); bl = bpy.context.object
bl.scale = (BW, BH, 1); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth()
me = bl.data; NV = len(me.vertices); CO = np.empty(NV * 3); me.vertices.foreach_get('co', CO); CO = CO.reshape(-1, 3); X0, Y0 = CO[:, 0].copy(), CO[:, 1].copy()
U, V = X0 / BW + 0.5, Y0 / BH + 0.5                    # 0 … 1, V von unten

def folge(ordner, endung):
    img = bpy.data.images.load(os.path.join(a.karten, ordner, 'f0001.' + endung)); img.source = 'SEQUENCE'; return img
mp = bpy.data.materials.new('papier'); mp.use_nodes = True; nt = mp.node_tree; n = nt.nodes; L = nt.links; bs = n['Principled BSDF']
tf = n.new('ShaderNodeTexImage'); tf.image = folge('farbe', 'jpg'); tf.interpolation = 'Cubic'
tk = n.new('ShaderNodeTexImage'); tk.image = folge('karte', 'png'); tk.image.colorspace_settings.name = 'Non-Color'; tk.interpolation = 'Linear'
for t in (tf, tk):
    t.image_user.frame_duration = BILDER; t.image_user.frame_start = 1; t.image_user.use_auto_refresh = True
sp = n.new('ShaderNodeSeparateColor'); L.new(tk.outputs['Color'], sp.inputs['Color'])
nass = n.new('ShaderNodeMath'); nass.operation = 'MULTIPLY'; nass.use_clamp = True; nass.inputs[1].default_value = 4.0; L.new(sp.outputs['Red'], nass.inputs[0])
dunkel = n.new('ShaderNodeMix'); dunkel.data_type = 'RGBA'; dunkel.blend_type = 'MULTIPLY'
L.new(nass.outputs[0], dunkel.inputs['Factor']); L.new(tf.outputs['Color'], dunkel.inputs['A']); dunkel.inputs['B'].default_value = (0.86, 0.86, 0.87, 1)   # nasses Papier ist dunkler
L.new(dunkel.outputs['Result'], bs.inputs['Base Color'])
rau = n.new('ShaderNodeMapRange'); rau.inputs['To Min'].default_value = 0.78; rau.inputs['To Max'].default_value = 0.1   # trocken matt, nass glänzend
L.new(nass.outputs[0], rau.inputs['Value']); L.new(rau.outputs['Result'], bs.inputs['Roughness'])
bs.inputs['Subsurface Weight'].default_value = 0.02; bs.inputs['Subsurface Radius'].default_value = (0.002, 0.002, 0.002)
korn = n.new('ShaderNodeTexNoise'); korn.inputs['Scale'].default_value = 900; korn.inputs['Detail'].default_value = 4; korn.inputs['Roughness'].default_value = 0.6
wolke = n.new('ShaderNodeTexNoise'); wolke.inputs['Scale'].default_value = 120; wolke.inputs['Detail'].default_value = 3
summe = n.new('ShaderNodeMath'); summe.operation = 'ADD'; L.new(korn.outputs['Fac'], summe.inputs[0]); L.new(wolke.outputs['Fac'], summe.inputs[1])
trocken = n.new('ShaderNodeMath'); trocken.operation = 'SUBTRACT'; trocken.inputs[0].default_value = 1.0; L.new(nass.outputs[0], trocken.inputs[1])
st = n.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 0.35; L.new(trocken.outputs[0], st.inputs[0])
bump = n.new('ShaderNodeBump'); bump.inputs['Distance'].default_value = 0.00025; L.new(summe.outputs[0], bump.inputs['Height']); L.new(st.outputs[0], bump.inputs['Strength'])
L.new(bump.outputs['Normal'], bs.inputs['Normal'])                       # das Korn des Papiers, unter Wasser glatt
bl.data.materials.append(mp)

# Wellung: das Papier dehnt sich, wo es nass war, und wirft Wellen von 2 bis 4 cm; dazu der Wasserfilm selbst (bis 1,5 mm)
rng = np.random.default_rng(3)
def welle(x, y):
    s = np.zeros_like(x)
    for k in range(5):
        ang = rng.uniform(0, math.tau); lam = rng.uniform(0.022, 0.04); ph = rng.uniform(0, math.tau)
        s += np.sin((x * math.cos(ang) + y * math.sin(ang)) / lam * math.tau + ph) / 5
    return s
WELLE = welle(X0, Y0)
def weich(m, r):                                       # Kastenfilter, dreimal: fast eine Glocke
    for _ in range(3):
        c = np.cumsum(np.pad(m, ((r + 1, r), (0, 0)), mode='edge'), 0); m = (c[2 * r + 1:] - c[:-2 * r - 1]) / (2 * r + 1)
        c = np.cumsum(np.pad(m, ((0, 0), (r + 1, r)), mode='edge'), 1); m = (c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)
    return m
def karte(fr):
    img = bpy.data.images.load(os.path.join(a.karten, 'karte', f'f{fr:04d}.png'), check_existing=False)
    W_, H_ = img.size; px = np.empty(W_ * H_ * 4, np.float32); img.pixels.foreach_get(px); bpy.data.images.remove(img)
    px = px.reshape(H_, W_, 4)                         # Zeile 0 ist unten
    return px[:, :, 0], px[:, :, 1]
def abtasten(m, u, v):
    H_, W_ = m.shape; x = np.clip(u * (W_ - 1), 0, W_ - 1.001); y = np.clip(v * (H_ - 1), 0, H_ - 1.001)
    i, j = x.astype(int), y.astype(int); fx, fy = x - i, y - j
    return (m[j, i] * (1 - fx) + m[j, i + 1] * fx) * (1 - fy) + (m[j + 1, i] * (1 - fx) + m[j + 1, i + 1] * fx) * fy
def wellen(fr):
    wasser, wellung = karte(fr)
    hw = abtasten(weich(wellung, 9), U, V); ww = abtasten(weich(wasser, 2), U, V)
    z = 0.0028 * hw * (0.5 + 0.5 * WELLE) + 0.00035 * np.clip(ww * 2, 0, 1)   # Wellen statt Kuppel, nie unter den Tisch; der Wasserfilm ist dünn
    rand = np.minimum(np.minimum(U, 1 - U), np.minimum(V, 1 - V)); z *= np.clip(rand / 0.04, 0, 1)   # die Ränder liegen auf
    CO[:, 2] = z; me.vertices.foreach_set('co', CO.ravel()); me.update()

# ---------- fallende Tropfen ----------
TR = T['tropfen']; PIG = {'ultramarin': (0.025, 0.045, 0.33), 'krapplack': (0.36, 0.019, 0.047), 'kadmiumgelb': (0.77, 0.46, 0.023), None: (0.9, 0.95, 1.0)}
tropfen = []
for k, d in enumerate(TR):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0026, segments=48, ring_count=24); o = bpy.context.object; bpy.ops.object.shade_smooth()
    m = bpy.data.materials.new(f'tropfen{k}'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['IOR'].default_value = 1.33; b.inputs['Roughness'].default_value = 0.0
    c = PIG[d['farbe']]; b.inputs['Base Color'].default_value = (*[0.35 + 0.65 * v for v in c], 1)
    o.data.materials.append(m); o.hide_render = True; tropfen.append((o, d))
def tropfen_stellen(t):
    for o, d in tropfen:
        dt = d['t'] - t                                # Sekunden bis zum Aufprall
        if dt > 0.45 or dt < -0.06: o.hide_render = True; continue
        o.hide_render = False; x, y = blatt_ort(d['x'], d['y'])
        if dt >= 0: h = 0.5 * 9.81 * dt * dt; o.location = (x, y, 0.0026 + h); o.scale = (0.92, 0.92, 1.12)   # fällt, leicht gestreckt
        else: f = -dt / 0.06; o.location = (x, y, 0.0026 * (1 - f)); o.scale = (1 + 2.5 * f, 1 + 2.5 * f, max(0.05, 1 - f))   # zerfliesst

# ---------- Kamera: nah, wo es geschieht; am Ende das ganze Blatt ----------
cam = bpy.data.cameras.new('kamera'); cam.sensor_width = 36; cam.clip_start = 0.005; cam.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(kam); sc.camera = kam
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
tk_ = kam.constraints.new('TRACK_TO'); tk_.target = ziel; tk_.track_axis = 'TRACK_NEGATIVE_Z'; tk_.up_axis = 'UP_Y'; cam.dof.focus_object = ziel
def P(x, y, z=0.0): bx, by = blatt_ort(x, y); return (bx, by, z)
STUETZEN = [   # Zeit, Ort, Ziel, Brennweite, Blende (Blatt 20 × 25 cm; die Kamera bleibt 25 bis 45 cm entfernt)
    (0.0,  (-0.09, -0.26, 0.20), P(0.45, 0.45), 60, 9.0),     # flach über dem leeren Blatt, das Korn im Streiflicht
    (2.6,  (-0.07, -0.22, 0.17), P(0.42, 0.42), 70, 9.0),     # der erste Tropfen fällt
    (5.0,  (0.03, -0.23, 0.18), P(0.50, 0.48), 65, 9.0),      # der zweite, daneben: sie laufen ineinander
    (8.5,  (-0.12, -0.17, 0.18), P(0.42, 0.40), 75, 10.0),    # klares Wasser ins halbtrockene Blau
    (11.5, (-0.15, -0.10, 0.17), P(0.38, 0.56), 70, 10.0),    # Gelb
    (15.0, (0.05, -0.29, 0.20), P(0.50, 0.50), 50, 11.0),     # zurück: die Wellen im Streiflicht
    (20.5, (0.0, -0.24, 0.42), P(0.5, 0.5), 40, 11.0),        # das ganze Blatt, trocken
]
def fahrt(t):
    ts = [s_[0] for s_ in STUETZEN]; i = max(0, min(len(ts) - 2, int(np.searchsorted(ts, t, side='right')) - 1))
    f_ = min(1.0, max(0.0, (t - ts[i]) / (ts[i + 1] - ts[i])))
    def cr(k):
        p0, p1, p2, p3 = (np.array(STUETZEN[max(0, min(len(ts) - 1, i + d))][k], float) for d in (-1, 0, 1, 2))
        return 0.5 * (2 * p1 + (p2 - p0) * f_ + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f_ * f_ + (-p0 + 3 * p1 - 3 * p2 + p3) * f_ ** 3)
    o_ = cr(1); o_[2] = max(o_[2], 0.08)
    return o_, cr(2), float(cr(3)), float(cr(4))

def stelle(fr):
    t = (fr - 1) / FPS; sc.frame_set(fr); wellen(fr); tropfen_stellen(t)
    o_, z_, bw, bl_ = fahrt(t); kam.location = o_; ziel.location = z_; cam.lens = bw; cam.dof.aperture_fstop = bl_

def liste(s):
    out = []
    for teil in s.split(','):
        if '-' in teil: x, y = map(int, teil.split('-')); out += list(range(x, y + 1))
        else: out.append(int(teil))
    return out
for fr in liste(a.bilder):
    stelle(fr)
    sc.render.filepath = f'{a.aus}{fr:04d}.jpg'
    bpy.ops.render.render(write_still=True)
    print('BILD', fr, flush=True)

# Impasto: ein Bild entsteht in dicker Farbe (Blender Cycles). 30. November 2026. Christian zu «Papier wellt sich»: «noch nicht sehr
# interessant. Hier bitte eher Richtung Acryl / Ölfarbe, kräftiger, spektakulärere Kamera, mehr Kunst und Material».
#
# Auf einer grundierten Leinwand (30 × 37,5 cm) entsteht ein Bild: zuerst Gründe mit dem Spachtel (Blau und Ocker, mit Weiss
# unvollständig gemischt, darum Schlieren), dann Pinselzüge, die um die Mitte kreisen (Wiederholung, die sich nicht ganz wiederholt),
# dann das eigene Zeichen, die Schlaufe r = 0,45 + cos t, in einem einzigen dicken roten Zug, zuletzt weisse Tupfer.
# Die Farbe rechnet pastos.py als Höhenfeld (Werkzeug schiebt, füllt, nimmt auf, gibt weiter); hier liegt sie auf einem Gitter von
# 1200 × 1500 Punkten (0,25 mm), mit Ölglanz, im Streiflicht. Spachtel und Pinsel sind sichtbar. Die Kamera fliegt dicht hinter dem
# Werkzeug über die Farbe, steigt zwischendurch auf und schaut am Ende von oben auf das ganze Bild.
#   blender -b -P impasto.py -- --bilder 1-990 --aus /w/impasto/f
import argparse, math, os, sys
import bpy, bmesh
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pastos

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1')
ap.add_argument('--proben', type=int, default=128)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--aus', default='/w/aus/f')
ap.add_argument('--fein', type=int, default=1)          # 1: 1200 × 1500, 2: halb so fein (schnelle Probe)
ap.add_argument('--fassung', default='acryl')           # 'acryl': 13 Züge, matt (dritte); 'pinsel': ruhig, 6 Züge, Öl (zweite); 'alle': mit Spachtel (erste)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])

ZUEGE, ENDE = {'acryl': pastos.komposition_acryl, 'pinsel': pastos.komposition_pinsel, 'alle': pastos.komposition}[a.fassung]()
RUHIG = a.fassung in ('acryl', 'pinsel')
ZEIT = ENDE + (4.5 if RUHIG else 3.2); FPS = 30; BILDER = int(ZEIT * FPS)
BW, BH = 300.0, 375.0                                   # mm
NX, NY = 1200 // a.fein, 1500 // a.fein
LW = pastos.Leinwand(nx=NX, ny=NY, zelle=0.25 * a.fein)
if a.fassung == 'acryl': LW.pinselRau = 0.62
MM = 0.001

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'
sc.cycles.samples = a.proben; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = a.b, a.h, 100
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 94
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.45

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)
def ort(x, y, z=0.0): return ((x - BW / 2) * MM, (y - BH / 2) * MM, z * MM)       # mm auf der Leinwand → Meter in der Szene

# ---------- Raum, Licht ----------
w = bpy.data.worlds.new('raum'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.5, 0.52, 0.55, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.06
bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0, -0.0025)); tisch = bpy.context.object
mt = bpy.data.materials.new('tisch'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (0.03, 0.028, 0.026, 1); b.inputs['Roughness'].default_value = 0.7; tisch.data.materials.append(mt)
def licht(name, art, o, ziel, kraft, farbe, groesse=0.0, winkel=0.0):
    li = bpy.data.lights.new(name, art); li.energy = kraft; li.color = farbe
    if art == 'AREA': li.size = groesse
    if art == 'SUN': li.angle = winkel
    ob = bpy.data.objects.new(name, li); sc.collection.objects.link(ob); ob.location = o
    z = bpy.data.objects.new(name + 'ziel', None); sc.collection.objects.link(z); z.location = ziel
    c = ob.constraints.new('TRACK_TO'); c.target = z; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
licht('fenster', 'SUN', (-1.0, 0.45, 0.26), (0, 0, 0), 9.0, (1.0, 0.92, 0.82), winkel=math.radians(1.2))   # Streiflicht: das Relief
licht('fuell', 'AREA', (0.5, -0.6, 0.8), (0, 0, 0), 9, (0.85, 0.9, 1.0), groesse=1.0)
licht('glanz', 'AREA', (0.2, 0.9, 0.5), (0, 0, 0), 30, (1.0, 0.97, 0.92), groesse=0.6)                     # hinten: darin glänzt das Öl

# ---------- die Leinwand mit der Farbe ----------
bpy.ops.mesh.primitive_grid_add(x_subdivisions=NX - 1, y_subdivisions=NY - 1, size=1); lw = bpy.context.object
lw.scale = (BW * MM, BH * MM, 1); bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth()
me = lw.data; NV = len(me.vertices); CO = np.empty(NV * 3, np.float32); me.vertices.foreach_get('co', CO); CO = CO.reshape(-1, 3)
IX = np.clip(np.rint((CO[:, 0] / (BW * MM) + 0.5) * (NX - 1)).astype(int), 0, NX - 1)
IY = np.clip(np.rint((CO[:, 1] / (BH * MM) + 0.5) * (NY - 1)).astype(int), 0, NY - 1)
bild = bpy.data.images.new('farbe', NX, NY, alpha=True, float_buffer=True); bild.colorspace_settings.name = 'Linear Rec.709'; bild.alpha_mode = 'CHANNEL_PACKED'
mp = bpy.data.materials.new('farbe'); mp.use_nodes = True; nt = mp.node_tree; n = nt.nodes; L = nt.links; bs = n['Principled BSDF']
ti = n.new('ShaderNodeTexImage'); ti.image = bild; ti.interpolation = 'Linear'; ti.extension = 'EXTEND'
L.new(ti.outputs['Color'], bs.inputs['Base Color']); L.new(ti.outputs['Alpha'], bs.inputs['Roughness'])
bs.inputs['Coat Weight'].default_value = 0.35; bs.inputs['Coat Roughness'].default_value = 0.18; bs.inputs['Specular IOR Level'].default_value = 0.55
if a.fassung == 'acryl': bs.inputs['Coat Weight'].default_value = 0.0; bs.inputs['Specular IOR Level'].default_value = 0.35   # Acryl: matt, ohne Firnis
korn = n.new('ShaderNodeTexNoise'); korn.inputs['Scale'].default_value = 2600; korn.inputs['Detail'].default_value = 3
bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.12; bump.inputs['Distance'].default_value = 0.00004
L.new(korn.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs['Normal'], bs.inputs['Normal'])   # Pigmentkorn im ganz Nahen
lw.data.materials.append(mp)
def auftragen():
    h = (LW.G + LW.H)[IY, IX] * MM; CO[:, 2] = h; me.vertices.foreach_set('co', CO.ravel()); me.update()
    c, r = LW.farbe(); px = np.concatenate([c, r[..., None]], -1).astype(np.float32)
    bild.pixels.foreach_set(px.ravel()); bild.update()

# ---------- Werkzeuge ----------
def stoff(name, farbe, metall=0.0, rau=0.4):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*farbe, 1); b.inputs['Metallic'].default_value = metall; b.inputs['Roughness'].default_value = rau; return m
STAHL, HOLZ, MESSING, BORSTE = stoff('stahl', (0.8, 0.8, 0.82), 1.0, 0.32), stoff('holz', (0.30, 0.17, 0.08), 0, 0.45), stoff('messing', (0.75, 0.55, 0.25), 1.0, 0.25), stoff('borste', (0.55, 0.45, 0.32), 0, 0.6)
def zylinder(name, r, l, mat, eltern):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=l, vertices=32); o = bpy.context.object; o.name = name; bpy.ops.object.shade_smooth()
    o.data.materials.append(mat); o.parent = eltern; return o
# Spachtel: eine Klinge in Tropfenform, flach, mit gekröpftem Hals und Holzgriff. Ursprung: Mitte der Kante, die auf der Farbe aufliegt.
messer = bpy.data.objects.new('spachtel', None); sc.collection.objects.link(messer)
bm = bmesh.new(); umriss = []
for k in range(64):
    t = k / 64 * math.tau; x = 0.5 * math.cos(t); y = 0.36 * math.sin(t) * (1 - 0.35 * math.cos(t)) + 0.36
    umriss.append(bm.verts.new((x, y, 0)))
bm.faces.new(umriss); bm.to_mesh(bpy.data.meshes.new('klinge')); klinge_me = bpy.data.meshes['klinge']; bm.free()
klinge = bpy.data.objects.new('klinge', klinge_me); sc.collection.objects.link(klinge); klinge.parent = messer
sol = klinge.modifiers.new('dicke', 'SOLIDIFY'); sol.thickness = 0.0006; klinge_me.materials.append(STAHL)
hals = zylinder('hals', 0.0016, 0.03, STAHL, messer); griff = zylinder('griff', 0.0065, 0.1, HOLZ, messer)
# Pinsel: Borstenblock mit Rillen, Zwinge aus Messing, Holzstiel. Ursprung: Spitze der Borsten.
pinsel = bpy.data.objects.new('pinsel', None); sc.collection.objects.link(pinsel)
farbspitze = stoff('farbspitze', (0.5, 0.1, 0.1), 0, 0.3)
bm_ = bpy.data.materials.new('borstenstoff'); bm_.use_nodes = True; nb_ = bm_.node_tree.nodes; bsdf = nb_['Principled BSDF']
gen = nb_.new('ShaderNodeTexCoord'); sep = nb_.new('ShaderNodeSeparateXYZ'); bm_.node_tree.links.new(gen.outputs['Generated'], sep.inputs['Vector'])
stufe = nb_.new('ShaderNodeMath'); stufe.operation = 'LESS_THAN'; stufe.inputs[1].default_value = 0.45; bm_.node_tree.links.new(sep.outputs['Z'], stufe.inputs[0])
mix = nb_.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs['A'].default_value = (0.62, 0.5, 0.34, 1)
bm_.node_tree.links.new(stufe.outputs[0], mix.inputs['Factor']); bm_.node_tree.links.new(mix.outputs['Result'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = 0.45; SPITZE = mix.inputs['B']
borsten_me = bpy.data.meshes.new('haare'); borsten = bpy.data.objects.new('haare', borsten_me); sc.collection.objects.link(borsten); borsten.parent = pinsel
borsten_me.materials.append(bm_); BREITE = {'b': None}
def borsten_bauen(b):
    """260 Haare über die Breite b (m), 17 bis 21 mm lang, spitz, die Spitzen biegen sich nach hinten (gegen die Zugrichtung)"""
    if BREITE['b'] == b: return
    BREITE['b'] = b; r = np.random.default_rng(4); V, F = [], []
    for k in range(260):
        x = r.uniform(-0.5, 0.5) * b; y = r.normal(0, 0.0012); lang = r.uniform(0.017, 0.021); biegen = r.uniform(0.002, 0.005)
        ring = []
        for j, f in enumerate(np.linspace(0, 1, 6)):                      # von der Zwinge (f = 0) zur Spitze (f = 1)
            z = lang * (1 - f); dy = y - biegen * f ** 2; rad = 0.00026 * (1 - 0.75 * f)
            ring.append(len(V)); V += [(x + rad * math.cos(q), dy + rad * math.sin(q), z) for q in (0, math.pi / 2, math.pi, 1.5 * math.pi)]
        for j in range(5):
            a0, a1 = ring[j], ring[j + 1]
            F += [(a0 + q, a0 + (q + 1) % 4, a1 + (q + 1) % 4, a1 + q) for q in range(4)]
    borsten_me.clear_geometry(); borsten_me.from_pydata(V, [], F); borsten_me.update()
    for poly in borsten_me.polygons: poly.use_smooth = True
bpy.ops.mesh.primitive_cylinder_add(radius=1, depth=1, vertices=48); zwinge = bpy.context.object; bpy.ops.object.shade_smooth(); zwinge.data.materials.append(MESSING); zwinge.parent = pinsel
stiel = zylinder('stiel', 0.0045, 0.17, HOLZ, pinsel)
def werkzeug_formen(w):
    """Grösse des Werkzeugs nach dem Zug (Breite in mm)"""
    b = w.breite * MM
    if w.art == 'messer':
        klinge.scale = (b * 1.05, b * 0.85, 1); klinge.location = (0, 0, 0)
        hinten = np.array([0, b * 0.58, 0.0004]); d1 = np.array([0, math.cos(math.radians(40)), math.sin(math.radians(40))])
        hals.location = tuple(hinten + 0.015 * d1); hals.rotation_euler = (math.radians(-50), 0, 0)        # gekröpft: 40 Grad steigend, 30 mm
        d2 = np.array([0, math.cos(math.radians(55)), math.sin(math.radians(55))])
        griff.location = tuple(hinten + 0.03 * d1 + 0.05 * d2); griff.rotation_euler = (math.radians(-35), 0, 0)   # Griff 55 Grad, 100 mm
    else:
        borsten_bauen(round(b, 4))
        zwinge.scale = (b * 0.52, 0.0032, 0.014); zwinge.location = (0, 0, 0.026)
        stiel.location = (0, 0, 0.115)
        SPITZE.default_value = (*np.exp(-w.D.mean(0)) * pastos.GRUND, 1)   # die Borsten tragen die Farbe, die sie gerade malen

# ---------- Ablauf: welches Werkzeug wo ist ----------
def zustand(t):
    """aktiver Zug (oder None), Ort der Werkzeugspitze in mm (x, y, z), Richtung, Werkzeug"""
    for z in ZUEGE:
        if z.beginn <= t <= z.beginn + z.dauer:
            (x, y), d, _ = z.lage(t); return z, np.array([x, y, 0.0]), d, z.w
    vor = [z for z in ZUEGE if z.beginn + z.dauer < t]; nach = [z for z in ZUEGE if z.beginn > t]
    if not vor and nach:                                  # vor dem ersten Zug: das Werkzeug kommt von oben
        z = nach[0]; (x, y), d, _ = z.lage(z.beginn); f = sanft((t - (z.beginn - 0.6)) / 0.6)
        return None, np.array([x, y, 60 * (1 - f)]), d, z.w
    if vor and nach:                                      # zwischen zwei Zügen: im Bogen hinüber
        a_, b_ = vor[-1], nach[0]; (xa, ya), da, _ = a_.lage(a_.beginn + a_.dauer); (xb, yb), db, _ = b_.lage(b_.beginn)
        f = sanft((t - a_.beginn - a_.dauer) / (b_.beginn - a_.beginn - a_.dauer))
        w_ = a_.w if f < 0.5 else b_.w
        hub = 190 * math.sin(math.pi * f) ** 0.5 if RUHIG else 35 * math.sin(math.pi * f)   # ruhig: der Pinsel hebt sich aus dem Bild (dort wechselt er die Farbe)
        return None, np.array([xa + (xb - xa) * f, ya + (yb - ya) * f, hub]), da * (1 - f) + db * f, w_
    z = vor[-1]; (x, y), d, _ = z.lage(z.beginn + z.dauer); f = sanft((t - z.beginn - z.dauer) / 0.8)   # nach dem letzten: weg nach oben
    return None, np.array([x, y, 200 * f]), d, z.w
def werkzeug_stellen(t):
    z, p, d, w = zustand(t); winkel = math.atan2(d[1], d[0])
    weg = (z is None and t > ENDE + 1.0) or (RUHIG and p[2] > 120)   # nach dem letzten Zug oder hoch über dem Bild: kein Werkzeug sichtbar
    # (Christian: «Der ‹magische› Farbwechsel des Pinsels muss nicht gezeigt werden»)
    messer.hide_render = w.art != 'messer' or weg; pinsel.hide_render = w.art != 'pinsel' or weg
    for o in messer.children_recursive: o.hide_render = messer.hide_render
    for o in pinsel.children_recursive: o.hide_render = pinsel.hide_render
    werkzeug_formen(w)
    iy, ix = min(max(int(p[1] / LW.zelle), 0), NY - 1), min(max(int(p[0] / LW.zelle), 0), NX - 1); hoehe = float(LW.G[iy, ix] + LW.H[iy, ix])
    o = ort(p[0], p[1], p[2] + hoehe * (1 if z else 0) + 0.15)
    if w.art == 'messer':                                 # Klinge quer zur Bahn, flach angestellt, Griff hinter der Kante
        messer.location = o; messer.rotation_euler = (math.radians(-14), 0, winkel - math.pi / 2 + math.pi)
    else:                                                 # Pinsel im Zug geneigt, Stiel voraus
        pinsel.location = o; pinsel.rotation_euler = (math.radians(-38), 0, winkel - math.pi / 2)
    return p, d

# ---------- Kamera: dicht hinter dem Werkzeug, zwischendurch höher, am Ende von oben ----------
cam = bpy.data.cameras.new('kamera'); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.clip_start = 0.002; cam.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(kam); sc.camera = kam
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
tk = kam.constraints.new('TRACK_TO'); tk.target = ziel; tk.track_axis = 'TRACK_NEGATIVE_Z'; tk.up_axis = 'UP_Y'; cam.dof.focus_object = ziel
WEIT = [(0, 0.0), (0.5, 0.55), (1.6, 0.0), (8.6, 0.0), (9.4, 0.75), (10.4, 0.0), (21.0, 0.0), (21.6, 0.35), (22.4, 0.0), (ENDE - 0.6, 0.0), (ENDE + 1.6, 1.0), (ZEIT, 1.0)]
def weit(t):
    for i in range(len(WEIT) - 1):
        (t0, a0), (t1, a1) = WEIT[i], WEIT[i + 1]
        if t <= t1: return a0 + (a1 - a0) * sanft((t - t0) / max(t1 - t0, 1e-6))
    return WEIT[-1][1]
glatt = {'o': None, 'z': None}
def kamera_stellen(t, p, d):
    """p: Werkzeugspitze (mm), d: Richtung. Nah: seitlich hinter dem Werkzeug, tief; der Blickwinkel kreist langsam."""
    az = math.atan2(d[1], d[0]) + 0.95 + 0.45 * math.sin(t * 0.21)   # schräg vor dem Werkzeug: die Farbe kommt auf die Kamera zu
    nah_o = np.array([p[0] + 95 * math.cos(az), p[1] + 95 * math.sin(az), 40 + 12 * math.sin(t * 0.37)])
    nah_z = np.array([p[0] + 4 * d[0], p[1] + 4 * d[1], 1.5])
    oben_o = np.array([BW / 2, BH / 2 - 30, 380.0]); oben_z = np.array([BW / 2, BH / 2, 0.0])
    f = weit(t); o_ = nah_o * (1 - f) + oben_o * f; z_ = nah_z * (1 - f) + oben_z * f
    k = 1 - math.exp(-1 / FPS / 0.4); kz = 1 - math.exp(-1 / FPS / 0.12)   # der Ort folgt träge (die Kamera fliegt), der Blick schnell (das Werkzeug bleibt im Bild)
    glatt['o'] = o_ if glatt['o'] is None else glatt['o'] + (o_ - glatt['o']) * k
    glatt['z'] = z_ if glatt['z'] is None else glatt['z'] + (z_ - glatt['z']) * kz
    kam.location = ort(*glatt['o']); ziel.location = ort(*glatt['z'])
    cam.lens = 38 + 2 * f; cam.dof.aperture_fstop = 14 + 4 * f

# Zweite Fassung: eine geplante, weiche Kamerabahn. Je Zug zwei Stützen seitlich vor dem Zug (der Blick folgt dem Pinsel, der Ort
# gleitet), dazwischen Catmull-Rom; am Anfang schwebt die Kamera über dem leeren Blatt herab, am Ende steigt sie auf das ganze Bild.
def stuetzen_pinsel():
    K = [(0.0, np.array([BW / 2 - 40, -60.0, 150.0]))]
    for z in ZUEGE:
        for f in ((0.5,) if a.fassung == 'acryl' else (0.15, 0.85)):
            i = int(f * (len(z.P) - 1)); p = z.P[i]; d = z.P[min(i + 8, len(z.P) - 1)] - z.P[max(i - 8, 0)]; d /= max(np.hypot(*d), 1e-9)
            n = np.array([d[1], -d[0]]);  n = -n if n[1] > 0 else n          # seitlich, auf der Seite zum Betrachter (unten im Bild)
            K.append((z.beginn + f * z.dauer, np.array([p[0] + 105 * n[0] - 25 * d[0], p[1] + 105 * n[1] - 25 * d[1], 48.0])))
    K.append((ENDE + 1.2, np.array([BW / 2, BH / 2 - 120, 260.0]))); K.append((ZEIT, np.array([BW / 2, BH / 2 - 20, 430.0])))
    return K
KAM = stuetzen_pinsel() if RUHIG else []
def bahn(t):
    ts = [k[0] for k in KAM]; i = max(0, min(len(ts) - 2, int(np.searchsorted(ts, t, side='right')) - 1))
    f = min(1.0, max(0.0, (t - ts[i]) / (ts[i + 1] - ts[i])))
    p0, p1, p2, p3 = (KAM[max(0, min(len(ts) - 1, i + d))][1] for d in (-1, 0, 1, 2))
    return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3)
def kamera_pinsel(t, p, d):
    o_ = bahn(t); oben = sanft((t - ENDE - 0.3) / 2.5)
    if p[2] > 3:                                          # der Pinsel ist in der Luft: der Blick wartet beim nächsten Ansatz, er folgt ihm nicht nach oben
        nach = [z for z in ZUEGE if z.beginn > t]
        if nach: p = np.array([*nach[0].P[0], 0.0])
    z_ = np.array([p[0], p[1], 1.5]) * (1 - oben) + np.array([BW / 2, BH / 2, 0.0]) * oben
    k = 1 - math.exp(-1 / FPS / 0.7)                     # der Blick folgt dem Pinsel weich, nicht ruckartig
    glatt['z'] = z_ if glatt['z'] is None else glatt['z'] + (z_ - glatt['z']) * k
    kam.location = ort(*o_); ziel.location = ort(*glatt['z'])
    cam.lens = 45 - 10 * oben; cam.dof.aperture_fstop = 11 + 5 * oben
if RUHIG: kamera_stellen = kamera_pinsel

def liste(s):
    out = []
    for teil in s.split(','):
        if '-' in teil: x, y = map(int, teil.split('-')); out += list(range(x, y + 1))
        else: out.append(int(teil))
    return out
WAHL = set(liste(a.bilder)); LETZT = max(WAHL)
for fr in range(1, LETZT + 1):                           # Farbe und Kamera laufen von Bild 1 an mit (beides hängt vom Vorher ab)
    t = (fr - 1) / FPS
    for z in ZUEGE: z.bis(LW, t)
    p, d = werkzeug_stellen(t); kamera_stellen(t, p, d)
    if fr not in WAHL: continue
    auftragen()
    sc.render.filepath = f'{a.aus}{fr:04d}.jpg'
    bpy.ops.render.render(write_still=True)
    print('BILD', fr, flush=True)

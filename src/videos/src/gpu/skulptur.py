# Das Logo als Skulptur: der Re-entry-Knoten wird aus einem Marmorblock gehauen (Blender Cycles). 28. November 2026.
# Christian zum Kerbschnitt: «hier müsste wennschon eine Skulptur gemeisselt werden», dann: «Logo als Skulptur».
# Die Form: die Re-entry-Schlaufe des Signets (r = 0,45 + cos t, wie werke/reentry/ und src/videos/src/vorlage/Signet.tsx) als Röhre,
# aufrecht; die Selbstkreuzung der Innenschleife ist räumlich gelöst (einmal vor, einmal hinter der äusseren Schlaufe), so wird aus der
# flachen Schlaufe ein Knoten. Ablauf (30 s, keine Schleife): roher Block; Schicht um Schicht wird von oben abgetragen, Splitter fliegen;
# erst tritt eine grobe Hülle hervor, dann wird sie oben fein und poliert; unten bleibt der Knoten im Block stecken, unfertig wie
# Michelangelos «Gefangene» (non finito). Bezug: 3/4 («Man kehrt zurück, wo man nicht fertig geworden ist»), 7/1, Re-entry.
# Marmor ohne Scan: weisser Grund mit Adern aus Rauschen und Durchscheinen (Subsurface Scattering). Raum: Rotunde (Poly Haven, CC0).
#   blender -b -P skulptur.py -- --bilder 1-900 --aus /w/skulptur/f
import argparse, math, random, sys
import bpy
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1')
ap.add_argument('--proben', type=int, default=160)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--aus', default='/w/aus/f')
ap.add_argument('--stoff', default='/w/stoff/')
ap.add_argument('--material', default='spiegel', choices=['marmor', 'spiegel', 'rubin', 'diamant'])   # Christian: «Lieber Spiegel als Marmor», «Oder Rubin, Diamant»
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
BILDER, TAU, ZEIT = 900, math.tau, 30.0

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'
sc.cycles.samples = a.proben; sc.cycles.use_adaptive_sampling = True
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = a.b, a.h, 100
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93
sc.cycles.max_bounces = 24; sc.cycles.transmission_bounces = 24; sc.cycles.glossy_bounces = 16
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)
def mix(u, v, f): return u + (v - u) * f

# --- Raum ---
w = bpy.data.worlds.new('raum'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; n.clear()
tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = math.radians(160)   # das helle Fenster nicht hinter den Block (spiegelte sich im Boden wie ein Brett)
env = n.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(a.stoff + 'sepulchral_chapel_rotunda_4k.hdr')
hg = n.new('ShaderNodeBackground'); hg.inputs['Strength'].default_value = 0.7
dunkel = n.new('ShaderNodeBackground'); dunkel.inputs['Color'].default_value = (0, 0, 0, 1)
lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader'); out = n.new('ShaderNodeOutputWorld')
l.new(tc.outputs['Generated'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], env.inputs['Vector']); l.new(env.outputs['Color'], hg.inputs['Color'])
l.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); l.new(hg.outputs['Background'], mx.inputs[1]); l.new(dunkel.outputs['Background'], mx.inputs[2])
l.new(mx.outputs['Shader'], out.inputs['Surface'])

# --- Marmor (gerechnet): weisser Grund, Adern, Durchscheinen; Rauheit und Meisselspuren je nach Material ---
def marmor(name, rau, spur):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    bs = n['Principled BSDF']; tc = n.new('ShaderNodeTexCoord')
    no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 8; no.inputs['Distortion'].default_value = 2.2
    l.new(tc.outputs['Object'], no.inputs['Vector'])
    wv = n.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.inputs['Scale'].default_value = 0.9; wv.inputs['Distortion'].default_value = 9; wv.inputs['Detail'].default_value = 6
    l.new(no.outputs['Color'], wv.inputs['Vector'])
    rp = n.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.68, 0.69, 0.7, 1); e[1].position = 0.045; e[1].color = (0.9, 0.89, 0.87, 1)   # feine, helle Adern
    e.new(0.5).color = (0.93, 0.92, 0.9, 1)
    l.new(wv.outputs['Fac'], rp.inputs['Fac']); l.new(rp.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = rau
    bs.inputs['Subsurface Weight'].default_value = 0.35; bs.inputs['Subsurface Radius'].default_value = (1.0, 0.85, 0.7); bs.inputs['Subsurface Scale'].default_value = 0.025
    if spur > 0:   # Meisselspuren: kleine Mulden (Voronoi) als Bump
        vo = n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 38; l.new(tc.outputs['Object'], vo.inputs['Vector'])
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = spur; bu.inputs['Distance'].default_value = 0.004
        l.new(vo.outputs['Distance'], bu.inputs['Height']); l.new(bu.outputs['Normal'], bs.inputs['Normal'])
    return m
POLIERT, GROB, BRUCH = marmor('poliert', 0.12, 0), marmor('grob', 0.62, 0.9), marmor('bruch', 0.5, 0.35)
# das Innere des Steins: Spiegel, Rubin oder Diamant (der Stein gibt das Juwel frei)
def juwel(art):
    m = bpy.data.materials.new(art); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
    if art == 'spiegel':
        p.inputs['Base Color'].default_value = (0.95, 0.95, 0.94, 1); p.inputs['Metallic'].default_value = 1.0; p.inputs['Roughness'].default_value = 0.008
    else:
        p.inputs['Transmission Weight'].default_value = 1.0; p.inputs['Roughness'].default_value = 0.0
        p.inputs['IOR'].default_value = 1.77 if art == 'rubin' else 2.418
        p.inputs['Base Color'].default_value = (0.85, 0.03, 0.08, 1) if art == 'rubin' else (1, 1, 1, 1)
    return m
if a.material != 'marmor': POLIERT = juwel(a.material)

# --- der Knoten: Re-entry-Schlaufe als Röhre, aufrecht (x quer, z hoch), Kreuzung räumlich gelöst (y = D · sin t) ---
LA, LB, LK, LOFF = 1.0, 0.45, 1.2, -0.84
NK = 84 if a.material == 'diamant' else 600   # Diamant: grosse Facetten entlang der Schlaufe
roh = []
for i in range(NK):
    t = TAU * i / NK; r = LB + LA * math.cos(t)
    roh.append((LK * r * math.cos(t) + LOFF, 0.11 / 0.62 * math.sin(t), LK * r * math.sin(t)))
xs = [p[0] for p in roh]; zs = [p[2] for p in roh]
MASS = 0.62; MX = (min(xs) + max(xs)) / 2; ZU = min(zs)
PUNKTE = [((x - MX) * MASS, y * MASS, (z - ZU) * MASS + 0.28) for x, y, z in roh]   # unten 28 cm über dem Boden, im Block
RT = 0.075                                                                             # Radius der Röhre
cu = bpy.data.curves.new('knoten', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = RT; cu.bevel_resolution = 1 if a.material == 'diamant' else 10; cu.resolution_u = 1 if a.material == 'diamant' else 2
sp = cu.splines.new('POLY'); sp.points.add(NK - 1)
for i, p in enumerate(PUNKTE): sp.points[i].co = (*p, 1)
sp.use_cyclic_u = True
ko_ = bpy.data.objects.new('knoten', cu); sc.collection.objects.link(ko_)
bpy.context.view_layer.objects.active = ko_; ko_.select_set(True); bpy.ops.object.convert(target='MESH')
knoten = bpy.context.object
if a.material == 'diamant': bpy.ops.object.shade_flat()
else: bpy.ops.object.shade_smooth()
knoten.data.materials.append(POLIERT)
# die grobe Hülle: dieselbe Röhre, je Punkt entlang der Normalen aufgeblasen (wie viel Stein noch um die Form steht)
if a.material == 'diamant':
    cu2 = bpy.data.curves.new('huelle', 'CURVE'); cu2.dimensions = '3D'; cu2.bevel_depth = RT; cu2.bevel_resolution = 10; cu2.resolution_u = 2
    sp2 = cu2.splines.new('POLY'); sp2.points.add(599)
    for i in range(600):
        t = TAU * i / 600; r_ = LB + LA * math.cos(t); x, y, z = LK * r_ * math.cos(t) + LOFF, 0.11 / 0.62 * math.sin(t), LK * r_ * math.sin(t)
        sp2.points[i].co = ((x - MX) * MASS, y * MASS, (z - ZU) * MASS + 0.28, 1)
    sp2.use_cyclic_u = True
    h_ = bpy.data.objects.new('huelle', cu2); sc.collection.objects.link(h_)
    for o in bpy.context.view_layer.objects: o.select_set(False)
    bpy.context.view_layer.objects.active = h_; h_.select_set(True); bpy.ops.object.convert(target='MESH'); huelle = bpy.context.object; bpy.ops.object.shade_smooth()
else:
    huelle = knoten.copy(); huelle.data = knoten.data.copy(); sc.collection.objects.link(huelle)
huelle.data.materials.clear(); huelle.data.materials.append(GROB)
HN = len(huelle.data.vertices)
H0 = np.empty(HN * 3, np.float32); huelle.data.vertices.foreach_get('co', H0); H0 = H0.reshape(-1, 3)
NN = np.empty(HN * 3, np.float32); huelle.data.vertices.foreach_get('normal', NN); NN = NN.reshape(-1, 3)
rg = np.random.default_rng(7); RAUH = (np.sin(H0[:, 0] * 9 + 1.3) * np.sin(H0[:, 1] * 11 + 0.4) * np.sin(H0[:, 2] * 7 + 0.7)).astype(np.float32)   # weiche Buckel, keine Stacheln

# --- der Block, von oben abgetragen: Schnitt mit einer gemeisselten Fläche (Gitter mit Mulden), nach unten verdickt ---
BX, BY, BZ = 1.95, 0.95, 1.95   # gross genug, dass die grobe Hülle anfangs ganz im Stein liegt (Knoten 1,12 × 1,25 m)
bpy.ops.mesh.primitive_cube_add(size=1); block = bpy.context.object; block.scale = (BX, BY, BZ); block.location = (0, 0, BZ / 2)
bpy.ops.object.transform_apply(scale=True); block.data.materials.append(BRUCH)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=180, y_subdivisions=80, size=1); front = bpy.context.object
front.scale = (BX + 0.4, BY + 0.4, 1); bpy.ops.object.transform_apply(scale=True)
FN = len(front.data.vertices); F0 = np.empty(FN * 3, np.float32); front.data.vertices.foreach_get('co', F0); F0 = F0.reshape(-1, 3)
rf = np.random.default_rng(3); mulden = np.zeros(FN, np.float32)
for _ in range(260):   # Mulden der Schläge: Kugelkappen zufällig verteilt
    cx, cy, rr = rf.uniform(-1, 1) * (BX / 2 + 0.2), rf.uniform(-1, 1) * (BY / 2 + 0.2), rf.uniform(0.04, 0.09)
    d2 = (F0[:, 0] - cx) ** 2 + (F0[:, 1] - cy) ** 2; mulden = np.minimum(mulden, np.where(d2 < rr * rr, -(rr * rr - d2) ** 0.5 * 0.35, 0))
F0[:, 2] = mulden; front.data.vertices.foreach_set('co', F0.ravel()); front.data.update()
so_ = front.modifiers.new('dick', 'SOLIDIFY'); so_.thickness = 3.0; so_.offset = -1.0
front.hide_render = True
bo = block.modifiers.new('schnitt', 'BOOLEAN'); bo.operation = 'INTERSECT'; bo.object = front; bo.solver = 'EXACT'

def schnitt(t):
    """Höhe der Schnittfläche: von über dem Block bis 0,62 m (dort bleibt der Knoten stecken)"""
    return mix(BZ + 0.08, 0.62, sanft((t - 1.5) / 17.0))
def frei_ab(z):
    """Zeit, zu der die Schnittfläche die Höhe z erreicht"""
    lo, hi = 0.0, ZEIT
    for _ in range(30):
        mi = (lo + hi) / 2
        if schnitt(mi) > z: lo = mi
        else: hi = mi
    return hi
ZT = np.linspace(0, BZ + 0.1, 200); TT = np.array([frei_ab(z) for z in ZT])

def huelle_bei(t):
    z = H0[:, 2]; tf = np.interp(z, ZT, TT)
    # Rest am Ende: oben poliert (0), zum Block hin grob (bis 4,5 cm)
    rest = np.clip((0.98 - z) / 0.32, 0, 1) * 0.045
    m = rest + (0.16 - rest) * (1 - np.clip((t - tf - 1.0) / 5.0, 0, 1) ** 2)
    m = np.where(t < tf, 0.16, m)
    m_eff = np.where(m > 0.004, m * (0.85 + 0.25 * RAUH), -0.01)   # wo die Hülle verschwindet, liegt sie innen (keine Doppelflächen)
    P = H0 + NN * m_eff[:, None]
    huelle.data.vertices.foreach_set('co', P.astype(np.float32).ravel()); huelle.data.update()

# --- Splitter: je Schlag einige scharfkantige Stücke, deterministisch aus der Zeit ---
G = 9.81
splitter_me = bpy.data.meshes.new('splitter'); splitter = bpy.data.objects.new('splitter', splitter_me); sc.collection.objects.link(splitter)
splitter_me.materials.append(BRUCH)
VORLAGEN = []
for s in range(8):
    r_ = random.Random(100 + s)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=0, radius=1); o = bpy.context.object
    vs = [(v.co.x * r_.uniform(0.6, 1.5), v.co.y * r_.uniform(0.4, 1.1), v.co.z * r_.uniform(0.15, 0.5)) for v in o.data.vertices]
    VORLAGEN.append((np.array(vs, np.float32), [tuple(f.vertices) for f in o.data.polygons])); bpy.data.objects.remove(o)
rs = random.Random(11); SCHLAEGE = []
t_ = 1.6
while t_ < 26.0:
    SCHLAEGE.append(round(t_ * 30) / 30); t_ += rs.uniform(0.22, 0.45)
def splitter_bei(t):
    verts, faces = [], []; basis = 0
    for k, s in enumerate(SCHLAEGE):
        dt = t - s
        if dt < 0: continue
        r_ = random.Random(1000 + k)
        z0 = schnitt(s) if s < 19 else r_.uniform(0.75, 1.6)
        ang = r_.uniform(0, TAU); x0 = math.cos(ang) * r_.uniform(0.1, BX / 2); y0 = math.sin(ang) * r_.uniform(0.05, BY / 2)
        for j in range(7):
            gr = r_.uniform(0.006, 0.02)
            vx, vy, vz = r_.uniform(-1.4, 1.4), r_.uniform(-1.6, 0.4), r_.uniform(0.4, 2.2)
            tf = (vz + math.sqrt(vz * vz + 2 * G * z0)) / G          # bis zum Boden
            if dt < tf: x, y, z = x0 + vx * dt, y0 + vy * dt, z0 + vz * dt - G * dt * dt / 2
            else: x, y, z = x0 + vx * tf * 1.08, y0 + vy * tf * 1.08, 0.0
            if abs(x) < BX / 2 and abs(y) < BY / 2 and z < schnitt(t): z = max(z, schnitt(t))   # liegt auf dem Block
            dreh = r_.uniform(0, TAU) + r_.uniform(8, 20) * min(dt, tf)
            vs, fs = VORLAGEN[r_.randrange(len(VORLAGEN))]
            c, si = math.cos(dreh), math.sin(dreh)
            pts = vs * gr; pts = np.stack([pts[:, 0] * c - pts[:, 1] * si, pts[:, 0] * si + pts[:, 1] * c, pts[:, 2]], 1) + (x, y, z + gr * 0.4)
            verts.append(pts); faces += [tuple(basis + q for q in f) for f in fs]; basis += len(pts)
    splitter_me.clear_geometry()
    if verts: splitter_me.from_pydata(np.concatenate(verts).tolist(), [], faces)

# --- Boden: dunkler, polierter Stein, der die Skulptur spiegelt ---
bpy.ops.mesh.primitive_plane_add(size=40); boden = bpy.context.object
mb = bpy.data.materials.new('boden'); mb.use_nodes = True; b = mb.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (0.01, 0.01, 0.011, 1); b.inputs['Roughness'].default_value = 0.3; boden.data.materials.append(mb)

sonne = bpy.data.lights.new('sonne', 'SUN'); sonne.energy = 3.2; sonne.angle = math.radians(2.5); sonne.color = (1.0, 0.93, 0.84)
sn = bpy.data.objects.new('sonne', sonne); sc.collection.objects.link(sn); sn.rotation_euler = (math.radians(48), 0, math.radians(-38))

cam = bpy.data.cameras.new('kamera'); cam.lens = 50; cam.dof.use_dof = True; cam.dof.aperture_fstop = 5.6
kam = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(kam); sc.camera = kam
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
tk = kam.constraints.new('TRACK_TO'); tk.target = ziel; tk.track_axis = 'TRACK_NEGATIVE_Z'; tk.up_axis = 'UP_Y'
cam.dof.focus_object = ziel

def stelle(t):
    front.location.z = schnitt(t)
    huelle_bei(t); splitter_bei(t)
    for o in (block, huelle, front): o.update_tag(refresh={'DATA'})
    bpy.context.view_layer.update()
    # langsame Fahrt um die Skulptur, leicht heran, am Ende ruhig
    phi = math.radians(mix(-118, -58, sanft(t / ZEIT)))
    d = mix(5.0, 4.1, sanft(t / 24.0))
    kam.location = (d * math.cos(phi), d * math.sin(phi), mix(1.7, 1.25, sanft(t / ZEIT)))
    ziel.location = (0, 0, mix(1.05, 1.0, sanft(t / ZEIT)))

def liste(s):
    out = []
    for teil in s.split(','):
        if '-' in teil: x, y = map(int, teil.split('-')); out += list(range(x, y + 1))
        else: out.append(int(teil))
    return out

for fr in liste(a.bilder):
    stelle((fr - 1) / BILDER * ZEIT)
    ziel_ = f'{a.aus}{fr:04d}.jpg'
    if a.material != 'diamant':
        sc.render.filepath = ziel_; bpy.ops.render.render(write_still=True)
    else:
        kan = []
        for k, ior in enumerate((2.400, 2.418, 2.452)):   # Diamant: Brechzahl für Rot, Grün, Blau (Dispersion 0,044)
            POLIERT.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = ior
            sc.render.filepath = f'/tmp/kanal{k}.png'; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
            im = bpy.data.images.load(f'/tmp/kanal{k}.png', check_existing=False); im.colorspace_settings.name = 'Non-Color'
            px = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(px); kan.append(px.reshape(-1, 4)); bpy.data.images.remove(im)
        neu = kan[1].copy(); neu[:, 0] = kan[0][:, 0]; neu[:, 2] = kan[2][:, 2]
        out_ = bpy.data.images.new('feuer', a.b, a.h, alpha=False); out_.colorspace_settings.name = 'Non-Color'
        out_.pixels.foreach_set(neu.ravel()); out_.filepath_raw = ziel_; out_.file_format = 'JPEG'; out_.save(); bpy.data.images.remove(out_)
        sc.render.image_settings.file_format = 'JPEG'
    print('BILD', fr, flush=True)

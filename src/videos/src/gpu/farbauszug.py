# «Drei Farbauszüge»: Kopf in Pink auf drei gleich grossen Glasscheiben, je ein Farbauszug (Blender Cycles, OptiX). 20. Dezember 2026.
# Christian nach «Das Gesicht fügt sich»: «Ich möchte drei gleich grosse Scheiben mit verschiedenen Farbschichten des Bildes»,
# gewählt der Vorschlag Farbauszug («Ja»).
# Die Scheiben hängen hintereinander. Jede lässt nur einen Kanal des Bildes gefiltert durch: die cyane Scheibe (R,1,1), die magenta
# (1,G,1), die gelbe (1,1,B). Licht durch alle drei ergibt genau (R,G,B): das ganze Bild. Ein paralleles Licht (Sonne hinter einer
# Blende) wirft die drei Auszüge an die Rückwand; solange es schräg einfällt, liegen sie versetzt wie ein schlecht registrierter Druck,
# wo zwei sich decken rot, grün oder blau. Das Licht kreist langsam auf die Achse zu, bis die drei Schatten sich decken.
#   blender -b -P farbauszug.py -- --prints /w/prints --stein /w/stein --bilder 1-600 --proben 64 --aus /w/farbe/f
#   blender -b -P farbauszug.py -- --prints /w/prints --stein /w/stein --zeiten 0,5,9.5,14,20 --proben 32 --b 540 --h 675 --aus /w/probe/f
import argparse, math, os, sys
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from scipy.interpolate import PchipInterpolator

FPS = 30
ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1-600')
ap.add_argument('--zeiten', default='')
ap.add_argument('--png', action='store_true')
ap.add_argument('--proben', type=int, default=64)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--print', default='kopf-pink')
ap.add_argument('--sonne', type=float, default=3.0)          # Stärke des parallelen Lichts (W/m²)
ap.add_argument('--grund', type=float, default=80.0)         # Watt der Deckenfläche (Grundlicht der Galerie)
ap.add_argument('--dunst', type=float, default=0.002)
ap.add_argument('--schraeg', type=float, default=0.45)       # Anfangswinkel des Lichts gegen die Achse (rad)
ap.add_argument('--belichtung', type=float, default=0.0)
ap.add_argument('--matt', type=float, default=0.12)          # Anteil, mit dem die Scheibe ihren Auszug selbst zeigt
ap.add_argument('--linse', type=float, default=0)
ap.add_argument('--ohne', default='')
ap.add_argument('--prints', default='/w/prints')
ap.add_argument('--stein', default='')
ap.add_argument('--aus', default='/w/farbe/f')
ARGS = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
cy = sc.cycles; cy.device = 'GPU'; cy.samples = ARGS.proben; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.015
cy.use_denoising = True; cy.denoiser = 'OPTIX'
cy.max_bounces = 24; cy.transmission_bounces = 16; cy.glossy_bounces = 4; cy.diffuse_bounces = 3; cy.transparent_max_bounces = 32
cy.volume_bounces = 1; cy.caustics_refractive = False; cy.caustics_reflective = False; cy.blur_glossy = 1.0; cy.sample_clamp_indirect = 8
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = ARGS.b, ARGS.h, 100
sc.render.image_settings.file_format = 'PNG' if ARGS.png else 'JPEG'; sc.render.image_settings.quality = 95; sc.render.image_settings.compression = 30
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = ARGS.belichtung
w = bpy.data.worlds.new('aussen'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)

# ---------- Masse ----------
XL, XR, YS, YN, H = -6.0, 6.0, -1.5, 12.0, 5.5   # Galerie innen
S = 2.0                                           # Kantenlänge jeder Scheibe
C = Vector((0.0, 5.2, 2.3))                       # Mitte der mittleren Scheibe; die Achse läuft nach Norden (+y) zur Rückwand
ABSTAND = 1.6                                     # zwischen den Scheiben
SCHICHTEN = ['cyan', 'magenta', 'gelb']           # von Süden nach Norden; der Kanal, den die Scheibe filtert: 0 = R, 1 = G, 2 = B

# ---------- Materialien ----------
def stein(name, farbe, skala, rau, datei, normal=.4):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = rau; b.inputs['Base Color'].default_value = farbe
    pfad = ARGS.stein and os.path.join(ARGS.stein, datei)
    if pfad and os.path.exists(pfad + '_diff.jpg'):
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / skala,) * 3
        L.new(tc.outputs['Object'], mp.inputs['Vector'])
        def bild(f, farbig):
            t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f); t.projection = 'BOX'; t.projection_blend = .25
            if not farbig: t.image.colorspace_settings.name = 'Non-Color'
            L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
        d = bild(pfad + '_diff.jpg', True); ti = n.new('ShaderNodeMixRGB'); ti.blend_type = 'MULTIPLY'; ti.inputs['Fac'].default_value = 1.0
        ti.inputs['Color2'].default_value = farbe; L.new(d.outputs['Color'], ti.inputs['Color1']); L.new(ti.outputs['Color'], b.inputs['Base Color'])
        if os.path.exists(pfad + '_nor_gl.jpg'):
            nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = normal
            L.new(bild(pfad + '_nor_gl.jpg', False).outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
BODEN = stein('boden', (0.22, 0.215, 0.21, 1), 4.0, .38, 'boden')          # dunkler, leicht glänzender Betonboden
WAND = bpy.data.materials.new('wand'); WAND.use_nodes = True; bw = WAND.node_tree.nodes['Principled BSDF']
bw.inputs['Base Color'].default_value = (0.80, 0.80, 0.78, 1); bw.inputs['Roughness'].default_value = .92  # weisser Verputz
DECKE = bpy.data.materials.new('decke'); DECKE.use_nodes = True; bd = DECKE.node_tree.nodes['Principled BSDF']
bd.inputs['Base Color'].default_value = (0.10, 0.10, 0.10, 1); bd.inputs['Roughness'].default_value = .9   # dunkle Decke
SEIL = bpy.data.materials.new('seil'); SEIL.use_nodes = True; bs_ = SEIL.node_tree.nodes['Principled BSDF']
bs_.inputs['Base Color'].default_value = (0.05, 0.05, 0.05, 1); bs_.inputs['Metallic'].default_value = .9; bs_.inputs['Roughness'].default_value = .35

def glas(name, kanal):
    """Farbauszug auf Glas: lässt nur Kanal «kanal» des Bildes gefiltert durch, die beiden anderen ganz (Schattenstrahl und Blick).
    Ein kleiner matter Anteil zeigt den Auszug auf der Scheibe selbst."""
    img = bpy.data.images.get(f'print-{name}-1600.jpg') or bpy.data.images.load(os.path.join(ARGS.prints, f'print-{name}-1600.jpg'))
    m = bpy.data.materials.new(f'{name}-{SCHICHTEN[kanal]}'); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); uv = n.new('ShaderNodeUVMap')
    tf = n.new('ShaderNodeTexImage'); tf.image = img; tf.interpolation = 'Cubic'; tf.extension = 'EXTEND'; L.new(uv.outputs['UV'], tf.inputs['Vector'])
    licht0 = n.new('ShaderNodeGamma'); licht0.inputs['Gamma'].default_value = .6; L.new(tf.outputs['Color'], licht0.inputs['Color'])
    sp = n.new('ShaderNodeSeparateColor'); L.new(licht0.outputs['Color'], sp.inputs['Color'])
    licht = n.new('ShaderNodeCombineColor')
    for c in range(3):
        if c == kanal: L.new(sp.outputs[c], licht.inputs[c])
        else: licht.inputs[c].default_value = 1.0
    g = n.new('ShaderNodeBsdfPrincipled'); g.inputs['Transmission Weight'].default_value = 1.0; g.inputs['Roughness'].default_value = 0.0
    g.inputs['IOR'].default_value = 1.5; L.new(licht.outputs['Color'], g.inputs['Base Color'])
    df = n.new('ShaderNodeBsdfDiffuse'); L.new(licht.outputs['Color'], df.inputs['Color'])
    mi = n.new('ShaderNodeMixShader'); mi.inputs['Fac'].default_value = ARGS.matt; L.new(g.outputs['BSDF'], mi.inputs[1]); L.new(df.outputs['BSDF'], mi.inputs[2])
    tr = n.new('ShaderNodeBsdfTransparent'); L.new(licht.outputs['Color'], tr.inputs['Color'])
    lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Shadow Ray'], mx.inputs['Fac']); L.new(mi.outputs['Shader'], mx.inputs[1]); L.new(tr.outputs['BSDF'], mx.inputs[2])
    L.new(mx.outputs['Shader'], out.inputs['Surface']); return m

# ---------- Bauteile ----------
def quader(name, x0, x1, y0, y1, z0, z1, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object; o.name = name
    o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(location=True, scale=True); o.data.materials.append(mat); return o
def netz(name, verts, faces):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o

quader('boden', XL - 1, XR + 1, YS - 1, YN + 1, -.3, 0, BODEN)
quader('wand_nord', XL - 1, XR + 1, YN, YN + .4, -.1, H + .3, WAND)
quader('wand_sued', XL - 1, XR + 1, YS - .4, YS, -.1, H + .3, WAND)
quader('wand_west', XL - .4, XL, YS - .4, YN + .4, -.1, H + .3, WAND)
quader('wand_ost', XR, XR + .4, YS - .4, YN + .4, -.1, H + .3, WAND)
quader('decke', XL - 1, XR + 1, YS - 1, YN + 1, H, H + .3, DECKE)

for o in bpy.data.objects:                       # die Sonne kommt von aussen: Wände und Decke werfen keinen Schatten,
    if o.name.startswith(('wand', 'decke')): o.visible_shadow = False   # nur die Blende begrenzt das Licht

# Drei gleich grosse Scheiben auf der Achse, je ein Auszug
for i, schicht in enumerate(SCHICHTEN):
    m = C + Vector((0, (i - 1) * ABSTAND, 0)); x0, x1, z0, z1 = m.x - S / 2, m.x + S / 2, m.z - S / 2, m.z + S / 2
    o = netz(f'scheibe_{schicht}', [(x0, m.y, z0), (x1, m.y, z0), (x1, m.y, z1), (x0, m.y, z1)], [(0, 1, 2, 3)])
    uvl = o.data.uv_layers.new(name='UVMap')
    for j, uv_ in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uvl.data[j].uv = uv_
    so = o.modifiers.new('dicke', 'SOLIDIFY'); so.thickness = .012; so.offset = 0; o.data.materials.append(glas(ARGS.print, i))
    for xs in (x0 + .06, x1 - .06):                                   # zwei dünne Seile an die Decke
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=.0025, depth=H - z1, location=(xs, m.y, (z1 + H) / 2))
        c = bpy.context.object; c.name = f'seil{i}'; c.data.materials.append(SEIL)

# ---------- Licht ----------
# Paralleles Licht: Sonne mit kleinem Winkel; eine grosse Blende senkrecht zum Licht, 6 m vor der mittleren Scheibe, lässt nur ein
# quadratisches Bündel durch (für die Kamera unsichtbar, sie wirft nur Schatten). Blende und Sonne drehen sich zusammen.
sd = bpy.data.lights.new('sonne', 'SUN'); sd.energy = ARGS.sonne; sd.angle = math.radians(.25); sd.color = (1, 1, 1)
sonne = bpy.data.objects.new('sonne', sd); sc.collection.objects.link(sonne)
hb, gr = S / 2 + .55, 30.0
ra = [(-gr, -gr), (gr, -gr), (gr, gr), (-gr, gr)]; ri = [(-hb, -hb), (hb, -hb), (hb, hb), (-hb, hb)]
bl = netz('blende', [(x, 0, z) for x, z in ra + ri], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
bm_ = bpy.data.materials.new('blende'); bm_.use_nodes = True; bm_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
bl.data.materials.append(bm_); bl.visible_camera = False; bl.visible_glossy = False; bl.visible_transmission = False; bl.visible_diffuse = False
if hasattr(bl, 'visible_volume_scatter'): bl.visible_volume_scatter = False
def glatt(a): a = min(max(a, 0), 1); return a * a * (3 - 2 * a)
def licht_setzen(t):                        # das Licht kreist um die Achse und kommt auf ihr zur Ruhe: die Auszüge decken sich
    A = ARGS.schraeg * (1 - glatt((t - 1.0) / 15.5)); w = 2 * math.pi * t / 16 + .6
    gi, ne = A * math.cos(w), .4 * A * math.sin(w)
    d = Vector((math.sin(gi) * math.cos(ne), math.cos(gi) * math.cos(ne), -math.sin(ne))).normalized()
    sonne.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    q = d.to_track_quat('Y', 'Z'); bl.matrix_world = Matrix.Translation(C - 6.0 * d) @ q.to_matrix().to_4x4()
bpy.ops.object.light_add(type='AREA', location=(0, (YS + YN) / 2, H - .05)); gl = bpy.context.object; gl.name = 'grundlicht'
gl.data.shape = 'RECTANGLE'; gl.data.size = 8; gl.data.size_y = 11; gl.data.energy = ARGS.grund; gl.data.color = (1, .98, .95)
gl.visible_camera = False

# ---------- Dunst und Staub ----------
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, (YS + YN) / 2, H / 2 - .1)); du = bpy.context.object; du.name = 'dunst'
du.scale = (XR - XL - .05, YN - YS - .05, H + .1)          # Unterseite unter dem Boden (sonst dunkler Keil, siehe kapelle.py)
md_ = bpy.data.materials.new('dunst'); md_.use_nodes = True; nd_ = md_.node_tree.nodes
for x in list(nd_): nd_.remove(x)
pv = nd_.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = ARGS.dunst; pv.inputs['Anisotropy'].default_value = .25
od = nd_.new('ShaderNodeOutputMaterial'); md_.node_tree.links.new(pv.outputs['Volume'], od.inputs['Volume']); du.data.materials.append(md_)
rs = np.random.default_rng(7); NS = 900
STAUB = np.stack([rs.uniform(XL + .3, XR - .3, NS), rs.uniform(YS + .3, YN - .3, NS), rs.uniform(.3, H - .3, NS)], 1); PHS = rs.uniform(0, 2 * np.pi, (NS, 3))
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.006); ico = np.array([v.co[:] for v in bm.verts]); itri = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
nv = len(ico); stm = bpy.data.meshes.new('staub')
stm.from_pydata((STAUB[:, None, :] + ico[None]).reshape(-1, 3).tolist(), [], [[i + k_ * nv for i in t] for k_ in range(NS) for t in itri]); stm.update()
st = bpy.data.objects.new('staub', stm); sc.collection.objects.link(st); st.visible_shadow = False
ms = bpy.data.materials.new('staub'); ms.use_nodes = True; bs = ms.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (1, .97, .9, 1)
bs.inputs['Roughness'].default_value = 1; stm.materials.append(ms)
def staub_setzen(t, kamera):
    P = STAUB + np.stack([.25 * np.sin(.11 * t + PHS[:, 0]), .25 * np.sin(.09 * t + PHS[:, 1]), .18 * np.sin(.07 * t + PHS[:, 2]) - .02 * t], 1)
    nah = np.linalg.norm(P - np.array(kamera), axis=1) < 1.5; P[nah, 2] += 60
    stm.vertices.foreach_set('co', (P[:, None, :] + ico[None]).reshape(-1).astype(np.float32)); stm.update()

# ---------- Kamera: Gier (180° = nach Norden zur Rückwand, 270° = Westen) und Neigung ----------
#        t      Ort                  Gier    Neigung  Brennweite  Schärfe (m)
KEYS = [(0.0,  (4.6, -0.6, 2.5),    208.0,  -3.0,    24,  7.0),     # weit: drei Scheiben, das Lichtbündel, versetzte Auszüge an der Wand
        (5.0,  (3.4, 3.2, 1.8),     250.0,  2.0,     28,  3.5),     # neben den Scheiben, schräg durch alle drei
        (9.5,  (-2.8, 3.0, 2.6),    145.0,  -4.0,    28,  6.0),     # von der anderen Seite
        (14.0, (-1.8, 8.6, 1.9),    160.0,  3.0,     30,  4.0),     # hinter den Scheiben, zur Wand
        (17.5, (0.0, 7.6, 2.2),     180.0,  1.0,     42,  4.4),     # gerade vor dem Bild an der Wand: die Auszüge decken sich
        (20.0, (0.0, 7.6, 2.2),     180.0,  1.0,     42,  4.4)]
KT = np.array([k_[0] for k_ in KEYS]); KV = np.array([[*k_[1], *k_[2:]] for k_ in KEYS], float)
SPL = PchipInterpolator(KT, KV, axis=0)
cd = bpy.data.cameras.new('kamera'); cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.clip_start = 0.05; cd.clip_end = 200; cd.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cd); sc.collection.objects.link(kam); sc.camera = kam
def kamera_setzen(t):
    v = SPL(min(max(t, 0), KT[-1])); ort = Vector(v[0:3]); gi, ne = math.radians(v[3]), math.radians(v[4]); cd.lens = ARGS.linse or float(v[5])
    f = Vector((math.sin(gi) * math.cos(ne), -math.cos(gi) * math.cos(ne), math.sin(ne)))
    hz = Vector((0, 0, 1)); oben = (hz - f * hz.dot(f)).normalized(); rechts = f.cross(oben)
    kam.matrix_world = Matrix.Translation(ort) @ Matrix(((rechts.x, oben.x, -f.x), (rechts.y, oben.y, -f.y), (rechts.z, oben.z, -f.z))).to_4x4()
    cd.dof.focus_distance = float(v[6]); cd.dof.aperture_fstop = 11.0; return ort

endung = 'png' if ARGS.png else 'jpg'
if ARGS.zeiten: liste = [(float(x), f'{ARGS.aus}{float(x):05.1f}.{endung}') for x in ARGS.zeiten.split(',')]
else:
    b0, b1 = (int(x) for x in ARGS.bilder.split('-')); liste = [((i - 1) / FPS, f'{ARGS.aus}{i:04d}.{endung}') for i in range(b0, b1 + 1)]
os.makedirs(os.path.dirname(ARGS.aus), exist_ok=True)
if ARGS.ohne:
    for o in bpy.data.objects:
        if any(o.name.startswith(p_) for p_ in ARGS.ohne.split(',')): o.hide_render = True
for t, datei in liste:
    ort = kamera_setzen(t); licht_setzen(t); staub_setzen(t, ort); sc.render.filepath = datei; bpy.ops.render.render(write_still=True); print('bild', datei, round(t, 2), flush=True)
print('FERTIG', flush=True)

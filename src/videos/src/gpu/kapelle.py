# Betonkapelle mit Glasbildern aus Christians Prints (Blender Cycles, OptiX). 19. Dezember 2026.
# Christian: «Ich möchte nun zurück zur gothischen Halle und etwas ähnliches machen mit diesen Glas/Lichteffekten aber mit anderen bildern
# und in einer andere Szenerie», gewählt «Betonkapelle» und «Deine Prints» (die acht Prints aus b/bilder/fotografie/print-*).
# Lange Halle aus Sichtbeton (24 × 10 m), Südwand 1,8 m dick mit acht Fenstern verschiedener Grösse und Höhe, nach innen weit
# abgeschrägt; in jedem ein Print als bemaltes Glas. Tiefe Morgensonne von Südosten zieht die Bilder durch den Dunst auf Boden,
# Bänke und Nordwand; ein Lichtschlitz in der Ostwand hinter dem Altarblock. Kamera: Fensterwand, Blick nach Osten, Bilder an der Nordwand.
# Steinstrukturen von Poly Haven (--stein: wand_*, boden_*, decke_*; sonst einfarbig).
#   blender -b -P kapelle.py -- --prints /w/prints --stein /w/stein --bilder 1-600 --proben 64 --aus /w/kapelle/f
#   blender -b -P kapelle.py -- --prints /w/prints --stein /w/stein --zeiten 0,5,10,15,20 --proben 32 --b 540 --h 675 --aus /w/probe/k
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
ap.add_argument('--dunst', type=float, default=0.006)
ap.add_argument('--sonne', type=float, default=26.0)
ap.add_argument('--himmel', type=float, default=8.0)
ap.add_argument('--belichtung', type=float, default=1.5)
ap.add_argument('--sicht', type=float, default=0.03)       # Durchblick durchs Glas gedämpft (Licht in den Raum bleibt voll), wie gotik.py
ap.add_argument('--ohne', default='')
ap.add_argument('--bodenrau', type=float, default=0.6)
ap.add_argument('--prints', default='/w/prints')
ap.add_argument('--stein', default='')
ap.add_argument('--aus', default='/w/kapelle/f')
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
XL, XR = -12.0, 12.0                  # Innenseiten West, Ost
YS, YN = 0.0, 10.0                    # Innenseite Süd (Fensterwand), Nord
T = 1.8                               # Stärke der Südwand
HS, HN = 7.5, 9.8                     # Höhe an der Süd- und an der Nordwand (Dach steigt nach Norden)
SPREIZ = .6                           # Abschrägung der Laibung je Seite (innen breiter)
# Fenster: Print, Mitte x, Unterkante z, Breite (Höhe aus dem Seitenverhältnis des Prints)
# Zweite Fassung (Christian: «Der Lichtschein ist viel zu hell, man sieht kein einziges Bild»): Fenster 1,6-mal grösser, in zwei lockeren Reihen.
FENSTER = [('linien', -10.0, 4.3, 1.4), ('kopf-blau', -9.0, 1.0, 1.9), ('kueste', -5.6, 3.0, 2.4), ('gruen', -2.4, 0.9, 1.3),
           ('fragmente', -1.0, 3.9, 2.2), ('schwarzweiss', 1.0, 1.1, 1.5), ('kopf-pink', 2.7, 4.3, 1.7), ('raster', 5.8, 1.0, 2.0)]

# ---------- Materialien ----------
def steinmaterial(name, farbe, skala, rau=.8, datei=None, normal=.6):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = rau; b.inputs['Base Color'].default_value = farbe
    pfad = ARGS.stein and datei and os.path.join(ARGS.stein, datei)
    if pfad and os.path.exists(pfad + '_diff.jpg'):
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / skala,) * 3
        L.new(tc.outputs['Object'], mp.inputs['Vector'])
        def bild(f, farbig):
            t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f); t.projection = 'BOX'; t.projection_blend = .25
            if not farbig: t.image.colorspace_settings.name = 'Non-Color'
            L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
        d = bild(pfad + '_diff.jpg', True); tint = n.new('ShaderNodeMixRGB'); tint.blend_type = 'MULTIPLY'; tint.inputs['Fac'].default_value = 1.0
        tint.inputs['Color2'].default_value = farbe; L.new(d.outputs['Color'], tint.inputs['Color1']); L.new(tint.outputs['Color'], b.inputs['Base Color'])
        if os.path.exists(pfad + '_rough.jpg'):
            rr = n.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rau - .15; rr.inputs['To Max'].default_value = min(1, rau + .15)
            L.new(bild(pfad + '_rough.jpg', False).outputs['Color'], rr.inputs['Value']); L.new(rr.outputs['Result'], b.inputs['Roughness'])
        if os.path.exists(pfad + '_nor_gl.jpg'):
            nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = normal
            L.new(bild(pfad + '_nor_gl.jpg', False).outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
BETON = steinmaterial('beton', (0.84, 0.85, 0.88, 1), 3.0, .85, 'wand')
DECKE = steinmaterial('decke', (0.70, 0.69, 0.67, 1), 3.0, .9, 'decke' if ARGS.stein and os.path.exists(os.path.join(ARGS.stein, 'decke_diff.jpg')) else 'wand')
BODEN = steinmaterial('boden', (0.62, 0.61, 0.59, 1), 4.0, ARGS.bodenrau, 'boden', .35)
HOLZ = bpy.data.materials.new('holz'); HOLZ.use_nodes = True; nh_ = HOLZ.node_tree; bh = nh_.nodes['Principled BSDF']
bh.inputs['Roughness'].default_value = .6
wv = nh_.nodes.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 3.0; wv.inputs['Distortion'].default_value = 6.0; wv.inputs['Detail'].default_value = 3
rh = nh_.nodes.new('ShaderNodeValToRGB'); rh.color_ramp.elements[0].color = (.13, .075, .04, 1); rh.color_ramp.elements[1].color = (.24, .15, .085, 1)
nh_.links.new(wv.outputs['Fac'], rh.inputs['Fac']); nh_.links.new(rh.outputs['Color'], bh.inputs['Base Color'])
STAHL = bpy.data.materials.new('stahl'); STAHL.use_nodes = True; bst = STAHL.node_tree.nodes['Principled BSDF']
bst.inputs['Base Color'].default_value = (0.03, 0.03, 0.03, 1); bst.inputs['Metallic'].default_value = .8; bst.inputs['Roughness'].default_value = .45

# Vierte Fassung (Christian: «Ich hatte die Bilder gerne noch etwas dunkler, va das erste»): Durchblick je Fenster gedämpft,
# die Prints mit viel Weiss am stärksten. Das Licht in den Raum bleibt voll.
DAEMPF = {'kopf-blau': .05, 'schwarzweiss': .2, 'gruen': .25, 'raster': .25}
def glasbild(name):
    """Bemaltes Glas: Brechung (Durchblick) satter und gedämpft, Schattenstrahl (Licht in den Raum) mit voller Farbe."""
    img = bpy.data.images.load(os.path.join(ARGS.prints, f'print-{name}-1600.jpg'))
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); uv = n.new('ShaderNodeUVMap')
    tf = n.new('ShaderNodeTexImage'); tf.image = img; tf.interpolation = 'Cubic'; tf.extension = 'EXTEND'; L.new(uv.outputs['UV'], tf.inputs['Vector'])
    licht = n.new('ShaderNodeGamma'); licht.inputs['Gamma'].default_value = .6; L.new(tf.outputs['Color'], licht.inputs['Color'])   # zwei Flächen
    sicht = n.new('ShaderNodeGamma'); sicht.inputs['Gamma'].default_value = 1.3; L.new(tf.outputs['Color'], sicht.inputs['Color'])
    kd = n.new('ShaderNodeMixRGB'); kd.blend_type = 'MULTIPLY'; kd.inputs['Fac'].default_value = 1.0
    kd.inputs['Color2'].default_value = (math.sqrt(ARGS.sicht * DAEMPF.get(name, .35)),) * 3 + (1,); L.new(sicht.outputs['Color'], kd.inputs['Color1'])
    g = n.new('ShaderNodeBsdfPrincipled'); g.inputs['Transmission Weight'].default_value = 1.0; g.inputs['Roughness'].default_value = 0.0   # glatt: sonst sieht die Kamera den Himmel per Lichtabtastung ungedämpft
    g.inputs['IOR'].default_value = 1.5; L.new(kd.outputs['Color'], g.inputs['Base Color'])
    tx = n.new('ShaderNodeTexCoord'); nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 9.0; nz.inputs['Detail'].default_value = 4
    L.new(tx.outputs['Object'], nz.inputs['Vector'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .25; bu.inputs['Distance'].default_value = .003
    L.new(nz.outputs['Fac'], bu.inputs['Height']); L.new(bu.outputs['Normal'], g.inputs['Normal'])                          # leicht welliges Glas
    tr = n.new('ShaderNodeBsdfTransparent'); L.new(licht.outputs['Color'], tr.inputs['Color'])
    lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Shadow Ray'], mx.inputs['Fac']); L.new(g.outputs['BSDF'], mx.inputs[1]); L.new(tr.outputs['BSDF'], mx.inputs[2])
    L.new(mx.outputs['Shader'], out.inputs['Surface']); return m, img.size[1] / img.size[0]

# ---------- Bauteile ----------
def quader(name, x0, x1, y0, y1, z0, z1, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object; o.name = name
    o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(location=True, scale=True); o.data.materials.append(mat); return o
def netz(name, verts, faces):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def ausschneiden(wand, schneider):
    for i, s_ in enumerate(schneider):
        md = wand.modifiers.new(f'loch{i}', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.solver = 'EXACT'; md.object = s_
    bpy.context.view_layer.objects.active = wand
    for md in list(wand.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    for s_ in schneider: bpy.data.objects.remove(s_)
def laibung(cx, z0, b, h):
    """Schneider: aussen gerade (b × h) bis 25 cm in die Wand, dann nach innen gespreizt."""
    ringe = [(YS - T - .1, 0), (YS - T + .25, 0), (YS + .1, SPREIZ * 1.03)]
    vs = []
    for y, s in ringe:
        vs += [(cx - b / 2 - s, y, z0 - s * .8), (cx + b / 2 + s, y, z0 - s * .8), (cx + b / 2 + s, y, z0 + h + s * 1.1), (cx - b / 2 - s, y, z0 + h + s * 1.1)]
    fs = [(0, 1, 2, 3), (11, 10, 9, 8)]
    for r in range(2):
        for i in range(4):
            j = (i + 1) % 4; fs.append((4 * r + i, 4 * (r + 1) + i, 4 * (r + 1) + j, 4 * r + j))
    o = netz('laibung', vs, fs); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    o.hide_render = True; return o

# Wände, Boden, Dach (überlappend, damit kein Licht durch Fugen fällt)
quader('boden', XL - 1, XR + 1, YS - T - .5, YN + 1, -.3, 0, BODEN)
sued = quader('suedwand', XL - .8, XR + .8, YS - T, YS, -.1, HS + .2, BETON)
quader('nordwand', XL - .8, XR + .8, YN, YN + .6, -.1, HN + .6, BETON)
quader('westwand', XL - .8, XL, YS - T, YN + .6, -.1, HN + .6, BETON)
ost = quader('ostwand', XR, XR + .8, YS - T, YN + .6, -.1, HN + .6, BETON)
dz = HN - HS; dy = YN - YS; nd = Vector((0, -dz, dy)).normalized() * .45
dach = netz('dach', [(XL - 1, YS - T, HS), (XR + 1, YS - T, HS), (XR + 1, YN + .6, HN + dz * .6 / dy), (XL - 1, YN + .6, HN + dz * .6 / dy),
                     (XL - 1, YS - T + nd.y, HS + nd.z), (XR + 1, YS - T + nd.y, HS + nd.z), (XR + 1, YN + .6 + nd.y, HN + dz * .6 / dy + nd.z),
                     (XL - 1, YN + .6 + nd.y, HN + dz * .6 / dy + nd.z)],
            [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
dach.data.materials.append(DECKE)

# Fenster mit Glasbild und schmalem Stahlrahmen
schn = []
for name, cx, z0, b in FENSTER:
    mat, ar = glasbild(name); h = b * ar; yg = YS - T + .1; r = .035
    schn.append(laibung(cx, z0, b, h))
    o = netz(f'glas_{name}', [(cx - b / 2 - .03, yg, z0 - .03), (cx + b / 2 + .03, yg, z0 - .03), (cx + b / 2 + .03, yg, z0 + h + .03), (cx - b / 2 - .03, yg, z0 + h + .03)],
             [(0, 1, 2, 3)])
    uvl = o.data.uv_layers.new(name='UVMap'); e = .03 / b; f = .03 / h
    for i, uv_ in enumerate([(-e, -f), (1 + e, -f), (1 + e, 1 + f), (-e, 1 + f)]): uvl.data[i].uv = uv_
    so = o.modifiers.new('dicke', 'SOLIDIFY'); so.thickness = .02; so.offset = 0; o.data.materials.append(mat)
    for (x0, x1, z0_, z1_) in [(cx - b / 2, cx + b / 2, z0 - .005, z0 + r), (cx - b / 2, cx + b / 2, z0 + h - r, z0 + h + .005),
                               (cx - b / 2 - .005, cx - b / 2 + r, z0, z0 + h), (cx + b / 2 - r, cx + b / 2 + .005, z0, z0 + h)]:
        quader('rahmen', x0, x1, yg + .012, yg + .05, z0_, z1_, STAHL)
ausschneiden(sued, schn)
# Lichtschlitz in der Ostwand, hinter dem Altar
ss = quader('s_schlitz', XR - .2, XR + 1.0, 4.94, 5.06, .6, HN - .4, BETON); ss.hide_render = True
ausschneiden(ost, [ss])

# Altarblock und Bänke (nur im Osten: im Westen und in der Mitte fallen die Bilder auf Boden und Nordwand)
quader('altar', XR - 3.2, XR - 2.2, 4.0, 6.0, 0, 1.0, BETON)
for i, x in enumerate(np.arange(3.0, 8.0, 1.45)):
    for (y0, y1) in [(2.4, 4.4), (5.6, 8.6)]:
        quader(f'sitz{i}{y0}', x - .2, x + .2, y0, y1, .42, .47, HOLZ)
        quader(f'lehne{i}{y0}', x + .2, x + .25, y0, y1, .45, .9, HOLZ)
        for y_ in (y0 + .08, y1 - .12): quader(f'wange{i}{y0}{y_}', x - .2, x + .25, y_, y_ + .04, 0, .9, HOLZ)

# ---------- Aussen: Himmel, Sonne von Südosten ----------
def himmel(name, ort, rot, gr, farbe, staerke):
    bpy.ops.mesh.primitive_plane_add(size=1, location=ort); o = bpy.context.object; o.name = name; o.scale = gr; o.rotation_euler = rot
    m = bpy.data.materials.new(name); m.use_nodes = True; nh = m.node_tree.nodes
    for x in list(nh): nh.remove(x)
    e = nh.new('ShaderNodeEmission'); e.inputs['Color'].default_value = farbe; e.inputs['Strength'].default_value = staerke
    oh = nh.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs['Emission'], oh.inputs['Surface']); o.data.materials.append(m)
    o.visible_shadow = False; return o
himmel('himmel_sued', (0, YS - T - 12, 8), (math.radians(90), 0, 0), (80, 40, 1), (0.92, 0.95, 1.0, 1), ARGS.himmel)
himmel('himmel_ost', (XR + 12, 5, 8), (0, math.radians(90), 0), (40, 60, 1), (0.95, 0.96, 1.0, 1), ARGS.himmel)
li = bpy.data.lights.new('sonne', 'SUN'); li.energy = ARGS.sonne; li.color = (1.0, 0.86, 0.70); li.angle = math.radians(0.6)
so = bpy.data.objects.new('sonne', li); sc.collection.objects.link(so)
so.visible_transmission = False; so.visible_glossy = False     # die Sonnenscheibe nicht durchs Glas sehen (sonst brennen helle Prints aus)
def sonne_setzen(t):                       # Morgensonne von Südosten, rund 22° hoch; wandert in 20 s um gut 2°
    az = math.radians(20 - .11 * t); el = math.radians(22 + .04 * t)                 # Lichtrichtung: nach Westen (-x), Norden (+y), unten
    d = Vector((-math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), -math.sin(el)))
    so.rotation_euler = d.normalized().to_track_quat('-Z', 'Y').to_euler()

# ---------- Dunst und Staub ----------
# Unterseite unter dem Boden: lag sie genau auf dem Boden (z = 0), warf sie einen scharfen dunklen Keil (vierte Fassung)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, (YS + YN) / 2 - .4, 5.4)); du = bpy.context.object; du.name = 'dunst'; du.scale = (XR - XL - .05, YN - YS + 1.0, 11.2)
md_ = bpy.data.materials.new('dunst'); md_.use_nodes = True; nd_ = md_.node_tree.nodes
for x in list(nd_): nd_.remove(x)
pv = nd_.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = ARGS.dunst; pv.inputs['Anisotropy'].default_value = .2
od = nd_.new('ShaderNodeOutputMaterial'); md_.node_tree.links.new(pv.outputs['Volume'], od.inputs['Volume']); du.data.materials.append(md_)
rs = np.random.default_rng(7); NS = 5000
STAUB = np.stack([rs.uniform(-11, 8, NS), rs.uniform(-1.5, 9.5, NS), rs.uniform(.3, 7, NS)], 1); PHS = rs.uniform(0, 2 * np.pi, (NS, 3))
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.006); ico = np.array([v.co[:] for v in bm.verts]); itri = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
nv = len(ico); stm = bpy.data.meshes.new('staub')
stm.from_pydata((STAUB[:, None, :] + ico[None]).reshape(-1, 3).tolist(), [], [[i + k * nv for i in t] for k in range(NS) for t in itri]); stm.update()
st = bpy.data.objects.new('staub', stm); sc.collection.objects.link(st); st.visible_shadow = False
ms = bpy.data.materials.new('staub'); ms.use_nodes = True; bs = ms.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (1, .97, .9, 1)
bs.inputs['Roughness'].default_value = 1; stm.materials.append(ms)
def staub_setzen(t, kamera):
    P = STAUB + np.stack([.25 * np.sin(.11 * t + PHS[:, 0]), .25 * np.sin(.09 * t + PHS[:, 1]), .18 * np.sin(.07 * t + PHS[:, 2]) - .02 * t], 1)
    nah = np.linalg.norm(P - np.array(kamera), axis=1) < 1.5; P[nah, 2] += 60                       # keine unscharfen Flecken vor der Linse
    stm.vertices.foreach_set('co', (P[:, None, :] + ico[None]).reshape(-1).astype(np.float32)); stm.update()

# ---------- Kamera: der Fensterwand entlang nah an den Bildern, dann hinab zu den Bildern am Boden ----------
#        t      Ort                     Ziel                    Brennweite  Blende
# Dritte Fassung (Christian: «immer noch zu hell. und gerne würde ich einzelne bilder etwas besser sehen (das gründe, die gesichter)»):
# die Kamera hält frontal vor Kopf in Blau, Grün und Kopf in Pink, dann hinab zu den Bildern am Boden.
KEYS = [(0.0,  (-9.6, 4.2, 1.9),     (-9.0, -1.7, 1.95),     40,  8.0),     # Kopf in Blau
        (3.0,  (-8.6, 4.0, 1.9),     (-8.9, -1.7, 1.95),     40,  8.0),
        (5.2,  (-5.9, 4.2, 2.2),     (-5.6, -1.7, 4.4),      36,  8.0),     # Küste
        (7.2,  (-2.9, 3.6, 1.7),     (-2.4, -1.7, 1.7),      40,  8.0),     # Grün
        (9.5,  (-2.0, 3.6, 1.8),     (-2.4, -1.7, 1.7),      40,  8.0),
        (13.0, (2.0, 3.8, 2.6),      (2.7, -1.7, 5.1),       38,  8.0),     # Kopf in Pink, Blick hinauf
        (16.5, (0.8, 6.5, 2.6),      (-2.5, 4.0, 0.1),       26,  8.0),     # hinab zu den Bildern am Boden
        (20.0, (-1.2, 8.2, 3.0),     (-4.2, 4.8, 0.1),       24,  8.0)]
KT = np.array([k_[0] for k_ in KEYS]); KV = np.array([[*k_[1], *k_[2], k_[3], k_[4]] for k_ in KEYS], float)
SPL = PchipInterpolator(KT, KV, axis=0)
cd = bpy.data.cameras.new('kamera'); cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.clip_start = 0.05; cd.clip_end = 200; cd.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cd); sc.collection.objects.link(kam); sc.camera = kam
def kamera_setzen(t):
    v = SPL(min(max(t, 0), KT[-1])); ort, ziel = Vector(v[0:3]), Vector(v[3:6]); cd.lens = float(v[6])
    f = (ziel - ort).normalized(); hz = Vector((0, 0, 1)); oben = (hz - f * hz.dot(f)).normalized(); rechts = f.cross(oben)
    kam.matrix_world = Matrix.Translation(ort) @ Matrix(((rechts.x, oben.x, -f.x), (rechts.y, oben.y, -f.y), (rechts.z, oben.z, -f.z))).to_4x4()
    cd.dof.focus_distance = (ziel - ort).length; cd.dof.aperture_fstop = float(v[7]); return ort

endung = 'png' if ARGS.png else 'jpg'
if ARGS.zeiten: liste = [(float(x), f'{ARGS.aus}{float(x):05.1f}.{endung}') for x in ARGS.zeiten.split(',')]
else:
    b0, b1 = (int(x) for x in ARGS.bilder.split('-')); liste = [((i - 1) / FPS, f'{ARGS.aus}{i:04d}.{endung}') for i in range(b0, b1 + 1)]
os.makedirs(os.path.dirname(ARGS.aus), exist_ok=True)
if ARGS.ohne:                                    # Prüfhilfe: Objekte ausblenden, deren Name so beginnt
    for o in bpy.data.objects:
        if any(o.name.startswith(p_) for p_ in ARGS.ohne.split(',')): o.hide_render = True
for t, datei in liste:
    ort = kamera_setzen(t); sonne_setzen(t); staub_setzen(t, ort); sc.render.filepath = datei; bpy.ops.render.render(write_still=True); print('bild', datei, round(t, 2), flush=True)
print('FERTIG', flush=True)

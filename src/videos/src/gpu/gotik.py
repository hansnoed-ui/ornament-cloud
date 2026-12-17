# Gotische Hallenkirche mit Bleiglasfenstern aus Christians Bild (Blender Cycles, OptiX). 16. Dezember 2026.
# Christian zur ersten Kathedrale: «Sehr schöner film. Toll wäre, die Kathedrale noch realistischer darzustellen und das Bild ähnlicher an
# echte Kirchenfenster anzupassen», gewählt «Blei + Schwarzlot».
# Halle mit drei gleich hohen Schiffen (Mittelschiff 10 m, Seitenschiffe 6 m, sechs Joche zu 7 m), Bündelpfeiler, Kreuzrippengewölbe
# mit Spitzbögen (Kämpfer 13 m). In den Aussenwänden zehn Lanzettfenster mit den Ständen des Bildes, im Chor ein Fenster mit drei Bahnen,
# Steinpfosten und Masswerkring, darin das fertige Bild. Die Glasbilder kommen aus bleiglas.py (Bleiruten, Antikglas, Schwarzlot).
# Steinstrukturen von Poly Haven (CC0, im Pod geholt, 2k jpg: wand_* = sandstone_blocks_04, boden_* = monastery_stone_floor; --stein, sonst
# prozedural). Sonne von Süden, Dunst, Staub im Licht. Eine Kamerafahrt zum Chor, 20 s.
#   blender -b -P gotik.py -- --glas /w/glas --stein /w/stein --bilder 1-600 --proben 64 --aus /w/gotik/f
#   blender -b -P gotik.py -- --glas /w/glas --stein /w/stein --zeiten 0,5,10,15,20 --proben 32 --b 540 --h 675 --aus /w/probe/g
import argparse, math, os, sys
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from scipy.interpolate import PchipInterpolator
FPS = 30

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='')
ap.add_argument('--zeiten', default='')
ap.add_argument('--png', action='store_true')    # Einzelbilder als PNG (Schlussbild in hoher Auflösung)
ap.add_argument('--proben', type=int, default=64)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--dunst', type=float, default=0.014)
ap.add_argument('--sonne', type=float, default=30.0)
ap.add_argument('--himmel', type=float, default=8.0)
ap.add_argument('--belichtung', type=float, default=2.0)
ap.add_argument('--sicht', type=float, default=0.22)   # Himmel durchs Glas gesehen: Anteil (Licht in den Raum bleibt voll)
ap.add_argument('--glas', default='/w/glas')
ap.add_argument('--stein', default='')
ap.add_argument('--aus', default='/w/gotik/f')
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
XN, XA = 5.0, 11.0                      # Pfeilerreihen, Innenseite der Aussenwände
YW, YC = -24.5, 17.5                    # Westwand, Chorwand (Innenseiten)
PY = [-17.5, -10.5, -3.5, 3.5, 10.5]    # Pfeiler längs
JOCHE = [YW] + PY + [YC]
ZS = 13.0                               # Kämpfer
WD = 1.4                                # Wandstärke
SW, SB, SU = 3.6, .26, 2.8              # Seitenfenster: Breite, Rand, Unterkante
CW_, CB, CU = 6.0, .32, 2.0             # Chorfenster
BAYS = [-14.0, -7.0, 0.0, 7.0, 14.0]

def bild_masse(W, B, AR):
    PW = W - 2 * B; HS = B + PW * AR; HA = W * math.sin(math.pi / 3); return HS, HA
AR = 2531 / 1811                         # Seitenverhältnis des Bildes (wie in bleiglas.py)
SHS, SHA = bild_masse(SW, SB, AR); CHS, CHA = bild_masse(CW_, CB, AR)

def umriss(W, HS, HA, n=40):            # Lanzette: unten links, rechts hoch, Spitzbogen, links hinab (u quer, v hoch)
    p = [(-W / 2, 0), (W / 2, 0), (W / 2, HS)]
    a0 = 0; a1 = math.pi / 3                                                     # rechter Bogen um (-W/2, HS)
    p += [(-W / 2 + W * math.cos(a), HS + W * math.sin(a)) for a in np.linspace(a0, a1, n)[1:]]
    p += [(W / 2 - W * math.cos(a), HS + W * math.sin(a)) for a in np.linspace(a1, a0, n)[1:-1]]
    p += [(-W / 2, HS)]
    return p

# ---------- Materialien ----------
def steinmaterial(name, farbe, skala, rau=.75, boden=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = rau
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / skala,) * 3
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    pfad = ARGS.stein and os.path.join(ARGS.stein, 'boden' if boden else 'wand')
    if pfad and os.path.exists(pfad + '_diff.jpg'):
        def bild(datei, farbig):
            t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(datei); t.projection = 'BOX'; t.projection_blend = .25
            if not farbig: t.image.colorspace_settings.name = 'Non-Color'
            L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
        d = bild(pfad + '_diff.jpg', True); tint = n.new('ShaderNodeMixRGB'); tint.blend_type = 'MULTIPLY'; tint.inputs['Fac'].default_value = 1.0
        tint.inputs['Color2'].default_value = farbe; L.new(d.outputs['Color'], tint.inputs['Color1']); L.new(tint.outputs['Color'], b.inputs['Base Color'])
        if os.path.exists(pfad + '_rough.jpg'): L.new(bild(pfad + '_rough.jpg', False).outputs['Color'], b.inputs['Roughness'])
        if os.path.exists(pfad + '_nor_gl.jpg'):
            nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .8
            L.new(bild(pfad + '_nor_gl.jpg', False).outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    else:                                                                        # Notlösung: Quader mit Fugen, x + y waagrecht
        br = n.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0; br.offset = .5
        br.inputs['Brick Width'].default_value = .9; br.inputs['Row Height'].default_value = .45; br.inputs['Mortar Size'].default_value = .01
        br.inputs['Color1'].default_value = farbe; br.inputs['Color2'].default_value = tuple(c * .85 for c in farbe[:3]) + (1,)
        br.inputs['Mortar'].default_value = tuple(c * .6 for c in farbe[:3]) + (1,)
        sx = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sx.inputs['Vector']); ad = n.new('ShaderNodeMath'); ad.operation = 'ADD'
        L.new(sx.outputs['X'], ad.inputs[0]); L.new(sx.outputs['Y'], ad.inputs[1]); cx = n.new('ShaderNodeCombineXYZ')
        L.new(ad.outputs['Value'], cx.inputs['X']); L.new(sx.outputs['Z'] if not boden else sx.outputs['Y'], cx.inputs['Y'])
        if boden: L.new(sx.outputs['X'], cx.inputs['X'])
        L.new(cx.outputs['Vector'], br.inputs['Vector']); L.new(br.outputs['Color'], b.inputs['Base Color'])
    return m
WAND = steinmaterial('wand', (0.90, 0.90, 0.88, 1), 2.5)
RIPPE = steinmaterial('rippe', (0.95, 0.94, 0.90, 1), 1.5)
BODEN = steinmaterial('boden', (0.70, 0.66, 0.60, 1), 3.0, rau=.5, boden=True)
EISEN = bpy.data.materials.new('eisen'); EISEN.use_nodes = True; be = EISEN.node_tree.nodes['Principled BSDF']
be.inputs['Base Color'].default_value = (0.02, 0.019, 0.018, 1); be.inputs['Metallic'].default_value = .6; be.inputs['Roughness'].default_value = .55

def bleiglas(name):
    farbe = bpy.data.images.load(os.path.join(ARGS.glas, f'{name}_farbe.png'))
    maske = bpy.data.images.load(os.path.join(ARGS.glas, f'{name}_maske.png')); maske.colorspace_settings.name = 'Non-Color'
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); uv = n.new('ShaderNodeUVMap')
    tf = n.new('ShaderNodeTexImage'); tf.image = farbe; tf.interpolation = 'Cubic'; tm = n.new('ShaderNodeTexImage'); tm.image = maske
    L.new(uv.outputs['UV'], tf.inputs['Vector']); L.new(uv.outputs['UV'], tm.inputs['Vector'])
    wu = n.new('ShaderNodeGamma'); wu.inputs['Gamma'].default_value = .6; L.new(tf.outputs['Color'], wu.inputs['Color'])   # zwei Flächen: Wurzel
    # Durchblick (Brechung) gedämpft und satter, Licht in den Raum (Schattenstrahl) voll: Kirchenfenster wirken innen nicht überstrahlt
    wd = n.new('ShaderNodeGamma'); wd.inputs['Gamma'].default_value = .8; L.new(tf.outputs['Color'], wd.inputs['Color'])
    kd = n.new('ShaderNodeMixRGB'); kd.blend_type = 'MULTIPLY'; kd.inputs['Fac'].default_value = 1.0; kd.inputs['Color2'].default_value = (math.sqrt(ARGS.sicht),) * 3 + (1,)
    L.new(wd.outputs['Color'], kd.inputs['Color1'])
    g = n.new('ShaderNodeBsdfPrincipled'); g.inputs['Transmission Weight'].default_value = 1.0; g.inputs['Roughness'].default_value = .06
    g.inputs['IOR'].default_value = 1.5; L.new(kd.outputs['Color'], g.inputs['Base Color'])
    sp = n.new('ShaderNodeSeparateColor'); sp.mode = 'RGB'; L.new(tm.outputs['Color'], sp.inputs['Color'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .004
    L.new(sp.outputs['Green'], bu.inputs['Height']); L.new(bu.outputs['Normal'], g.inputs['Normal'])
    tr = n.new('ShaderNodeBsdfTransparent'); L.new(wu.outputs['Color'], tr.inputs['Color'])
    lp = n.new('ShaderNodeLightPath'); glas = n.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Shadow Ray'], glas.inputs['Fac']); L.new(g.outputs['BSDF'], glas.inputs[1]); L.new(tr.outputs['BSDF'], glas.inputs[2])
    blei = n.new('ShaderNodeBsdfPrincipled'); blei.inputs['Base Color'].default_value = (.025, .024, .022, 1); blei.inputs['Metallic'].default_value = .7
    blei.inputs['Roughness'].default_value = .5
    mx = n.new('ShaderNodeMixShader'); L.new(sp.outputs['Red'], mx.inputs['Fac']); L.new(glas.outputs['Shader'], mx.inputs[1]); L.new(blei.outputs['BSDF'], mx.inputs[2])
    L.new(mx.outputs['Shader'], out.inputs['Surface']); return m

def quader(name, x0, x1, y0, y1, z0, z1, mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object; o.name = name
    o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(location=True, scale=True); o.data.materials.append(mat); return o
def zylinder(name, x, y, z0, z1, r, mat, n=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=z1 - z0, location=(x, y, (z0 + z1) / 2)); o = bpy.context.object; o.name = name
    bpy.ops.object.transform_apply(location=True); bpy.ops.object.shade_smooth(); o.data.materials.append(mat); return o
def verbinden(objs, name):
    objs = [o for o in objs if o]; bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = name; return objs[0]

def fensterebene(name, mat, punkte_welt, W, H):
    """Ebene aus dem Umriss; punkte_welt(u, v) -> Weltpunkt. UV aus u, v."""
    pts = umriss(W, *H); bm = bmesh.new(); vs = [bm.verts.new(punkte_welt(u, v)) for u, v in pts]; f = bm.faces.new(vs)
    uvl = bm.loops.layers.uv.new('UVMap')
    for lp, (u, v) in zip(f.loops, pts): lp[uvl].uv = (u / W + .5, v / (H[0] + H[1]))
    bmesh.ops.triangulate(bm, faces=[f]); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); so = o.modifiers.new('dicke', 'SOLIDIFY'); so.thickness = .025; so.offset = 0
    me.materials.append(mat); return o
def schneider(name, punkte_welt, W, H, tiefe_vektor):
    pts = umriss(W, *H); bm = bmesh.new(); tv = Vector(tiefe_vektor)
    a = [bm.verts.new(Vector(punkte_welt(u, v)) - tv) for u, v in pts]; b = [bm.verts.new(Vector(punkte_welt(u, v)) + tv) for u, v in pts]
    bm.faces.new(a); bm.faces.new(list(reversed(b)))
    for i in range(len(pts)): j = (i + 1) % len(pts); bm.faces.new([a[i], a[j], b[j], b[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.hide_render = True; return o
def ausschneiden(wand, schneider_liste):
    for i, s_ in enumerate(schneider_liste):
        md = wand.modifiers.new(f'loch{i}', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.solver = 'EXACT'; md.object = s_
    bpy.context.view_layer.objects.active = wand
    for md in list(wand.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    for s_ in schneider_liste: bpy.data.objects.remove(s_)

# ---------- Wände und Fenster ----------
HOCH = 21.0
quader('boden', -XA - WD, XA + WD, YW - WD, YC + WD, -.3, 0, BODEN)
for sgn in (1, -1):
    xa, xb = sorted((sgn * XA, sgn * (XA + WD))); wand = quader(f'aussenwand{sgn}', xa, xb, YW - WD, YC + WD, 0, HOCH, WAND)
    xm = sgn * (XA + WD / 2); schn = []
    for i, c in enumerate(BAYS):
        k = 2 * i + (0 if sgn < 0 else 1)
        # von innen gesehen: Südwand (x > 0) rechts = -y, Nordwand rechts = +y
        pw = (lambda c_, s_: (lambda u, v: (xm, c_ - s_ * u, SU + v)))(c, sgn)
        fensterebene(f'fenster{k}', bleiglas(f'stand{k}'), pw, SW, (SHS, SHA))
        schn.append(schneider(f's{k}', (lambda c_: (lambda u, v: (xm, c_ - u, SU + v)))(c), SW, (SHS, SHA), (WD, 0, 0)))
        for q in range(1, 6):                                                    # Windeisen
            z = SU + SHS * q / 6; quader(f'eisen{k}{q}', *sorted((sgn * (XA + WD / 2 - .07), sgn * (XA + WD / 2 - .04))), c - SW / 2 - .05, c + SW / 2 + .05, z - .018, z + .018, EISEN)
    ausschneiden(wand, schn)
quader('westwand', -XA - WD, XA + WD, YW - WD, YW, 0, HOCH, WAND)
chor = quader('chorwand', -XA - WD, XA + WD, YC, YC + WD, 0, HOCH, WAND); gy = YC + WD / 2
pc = lambda u, v: (u, gy, CU + v)
fensterebene('chorfenster', bleiglas('chor'), pc, CW_, (CHS, CHA))
ausschneiden(chor, [schneider('schor', pc, CW_, (CHS, CHA), (0, WD, 0))])
for u in (-CW_ / 6, CW_ / 6):                                                    # Steinpfosten: drei Bahnen
    quader(f'pfosten{u}', u - .11, u + .11, gy - .35, gy + .1, CU, CU + CHS + .2, RIPPE)
rr = min(CW_ * .3, CHA * .34); bpy.ops.mesh.primitive_torus_add(major_radius=rr * .92, minor_radius=.13, major_segments=96, minor_segments=12,
                                                                 location=(0, gy - .15, CU + CHS + CHA * .38), rotation=(math.pi / 2, 0, 0))
ring = bpy.context.object; ring.name = 'masswerk'; ring.data.materials.append(RIPPE); bpy.ops.object.shade_smooth()
for q in range(1, 9):
    z = CU + CHS * q / 9; quader(f'choreisen{q}', -CW_ / 2 - .05, CW_ / 2 + .05, gy - .08, gy - .05, z - .02, z + .02, EISEN)

# ---------- Gewölbe: Kreuzrippen mit Spitzbögen ----------
def spitz(u, a, k=.8):                    # Höhe eines Spitzbogens über der halben Spannweite a, u = Abstand zur Mitte
    R = 2 * a * k; return np.sqrt(np.clip(R * R - (np.abs(u) + R - a) ** 2, 0, None))
ZELLEN_X = [(-XA, -XN), (-XN, XN), (XN, XA)]
ZELLEN_Y = list(zip(JOCHE[:-1], JOCHE[1:]))
G = 36
verts, faces = [], []
for (x0, x1) in ZELLEN_X:
    for (y0, y1) in ZELLEN_Y:
        xs = np.linspace(x0, x1, G); ys = np.linspace(y0, y1, G); X, Y = np.meshgrid(xs, ys)
        Z = ZS + np.maximum(spitz(X - (x0 + x1) / 2, (x1 - x0) / 2), spitz(Y - (y0 + y1) / 2, (y1 - y0) / 2))
        b0 = len(verts); verts += np.stack([X, Y, Z], -1).reshape(-1, 3).tolist()
        faces += [(b0 + i * G + j, b0 + i * G + j + 1, b0 + (i + 1) * G + j + 1, b0 + (i + 1) * G + j) for i in range(G - 1) for j in range(G - 1)]
me = bpy.data.meshes.new('gewoelbe'); me.from_pydata(verts, [], faces); me.update(); gw = bpy.data.objects.new('gewoelbe', me); sc.collection.objects.link(gw)
me.polygons.foreach_set('use_smooth', np.ones(len(faces), bool)); md = gw.modifiers.new("dicke", "SOLIDIFY"); md.thickness = .35; md.offset = 1
me.materials.append(WAND)
def rippe(name, pts, r=.17):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p_, q in zip(sp.points, pts): p_.co = (q[0], q[1], q[2], 1)
    o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); cu.materials.append(RIPPE); return o
uu = np.linspace(0, 1, 60)
for (x0, x1) in ZELLEN_X:
    a = (x1 - x0) / 2; xc = (x0 + x1) / 2
    for y in JOCHE:                                                              # Gurtbögen quer
        xs = x0 + (x1 - x0) * uu; rippe(f'gurt{x0}{y}', [(x_, y, ZS + float(spitz(x_ - xc, a)) - .12) for x_ in xs])
    for (y0, y1) in ZELLEN_Y:
        d = (y1 - y0) / 2; yc = (y0 + y1) / 2
        hs = np.linspace(0, float(spitz(0, d)), 200); uy = np.linspace(d, 0, 200); hy = spitz(uy, d)
        for sx in (-1, 1):
            for sy in (-1, 1):
                pts = []
                for t in np.linspace(0, 1, 50):                                  # Grat: wo beide Tonnen gleich hoch sind
                    ux = a * (1 - t); hx = float(spitz(ux, a)); hcap = min(hx, float(hy.max()))
                    uy_ = float(np.interp(hcap, hy, uy)); z = ZS + max(hx, float(spitz(uy_, d)))
                    pts.append((xc + sx * ux, yc + sy * uy_, z - .14))
                rippe(f'grat{x0}{y0}{sx}{sy}', pts, .15)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.35, depth=.3, location=(xc, yc, ZS + max(float(spitz(0, a)), float(spitz(0, d))) - .3))
        sl = bpy.context.object; sl.data.materials.append(RIPPE)                # Schlussstein
for x in (-XN, XN, -XA, XA):                                                     # Schildbögen längs
    for (y0, y1) in ZELLEN_Y:
        d = (y1 - y0) / 2; yc = (y0 + y1) / 2; ys = y0 + (y1 - y0) * uu
        rippe(f'schild{x}{y0}', [(x, y_, ZS + float(spitz(y_ - yc, d)) - .12) for y_ in ys])

# ---------- Bündelpfeiler und Dienste ----------
def pfeiler(x, y, name):
    teile = [zylinder(name + 'kern', x, y, .6, ZS - .5, .58, WAND, 32)]
    for k in range(8):
        a = k * math.pi / 4; r, d = (.2, .6) if k % 2 == 0 else (.12, .62)
        teile.append(zylinder(f'{name}d{k}', x + d * math.cos(a), y + d * math.sin(a), .6, ZS - .5, r, RIPPE, 16))
    teile.append(zylinder(name + 'sockel', x, y, 0, .6, .98, WAND, 8)); teile.append(zylinder(name + 'kapitell', x, y, ZS - .5, ZS - .1, .9, RIPPE, 32))
    teile.append(zylinder(name + 'deckplatte', x, y, ZS - .1, ZS + .05, 1.0, RIPPE, 8)); return verbinden(teile, name)
for x in (-XN, XN):
    for y in PY: pfeiler(x, y, f'pfeiler{x}{y}')
    for y in (YW, YC): pfeiler(x, y + (.3 if y == YW else -.3), f'vorlage{x}{y}')
for x in (-XA, XA):
    for y in PY + [YW + .3, YC - .3]: pfeiler(x + (.3 if x < 0 else -.3), y, f'dienst{x}{y}')

# ---------- Aussen: Himmel, Sonne von Süden ----------
def himmel(name, ort, rot, gr, farbe, staerke):
    bpy.ops.mesh.primitive_plane_add(size=1, location=ort); o = bpy.context.object; o.name = name; o.scale = gr; o.rotation_euler = rot
    m = bpy.data.materials.new(name); m.use_nodes = True; nh = m.node_tree.nodes
    for x in list(nh): nh.remove(x)
    e = nh.new('ShaderNodeEmission'); e.inputs['Color'].default_value = farbe
    e.inputs['Strength'].default_value = staerke
    oh = nh.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs['Emission'], oh.inputs['Surface']); o.data.materials.append(m)
    o.visible_shadow = False; return o
himmel('himmel_sued', (XA + WD + 8, -3, 10), (0, math.radians(90), 0), (40, 60, 1), (1.0, 0.95, 0.88, 1), ARGS.himmel)
himmel('himmel_nord', (-XA - WD - 8, -3, 10), (0, math.radians(90), 0), (40, 60, 1), (0.78, 0.86, 1.0, 1), ARGS.himmel * .8)
himmel('himmel_ost', (0, YC + WD + 8, 10), (math.radians(90), 0, 0), (40, 40, 1), (0.9, 0.93, 1.0, 1), ARGS.himmel)
li = bpy.data.lights.new('sonne', 'SUN'); li.energy = ARGS.sonne; li.color = (1.0, 0.9, 0.76); li.angle = math.radians(0.6)
so = bpy.data.objects.new('sonne', li); sc.collection.objects.link(so)
so.rotation_euler = Vector((-1.0, 0.22, -0.7)).normalized().to_track_quat('-Z', 'Y').to_euler()

# ---------- Dunst und Staub ----------
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, (YW + YC) / 2, 11)); du = bpy.context.object; du.scale = (2 * XA - .05, YC - YW - .05, 21.9)
md_ = bpy.data.materials.new('dunst'); md_.use_nodes = True; nd_ = md_.node_tree.nodes
for x in list(nd_): nd_.remove(x)
pv = nd_.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = ARGS.dunst; pv.inputs['Anisotropy'].default_value = .35
od = nd_.new('ShaderNodeOutputMaterial'); md_.node_tree.links.new(pv.outputs['Volume'], od.inputs['Volume']); du.data.materials.append(md_)
rs = np.random.default_rng(5); NS = 6000
STAUB = np.stack([rs.uniform(-7, 9, NS), rs.uniform(-24, 16, NS), rs.uniform(.3, 11, NS)], 1); PHS = rs.uniform(0, 2 * np.pi, (NS, 3))
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.006); ico = np.array([v.co[:] for v in bm.verts]); itri = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
nv = len(ico); stm = bpy.data.meshes.new('staub')
stm.from_pydata((STAUB[:, None, :] + ico[None]).reshape(-1, 3).tolist(), [], [[i + k * nv for i in t] for k in range(NS) for t in itri]); stm.update()
st = bpy.data.objects.new('staub', stm); sc.collection.objects.link(st); st.visible_shadow = False
ms = bpy.data.materials.new('staub'); ms.use_nodes = True; bs = ms.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value = (1, .97, .9, 1)
bs.inputs['Roughness'].default_value = 1; stm.materials.append(ms)
def staub_setzen(t):
    P = STAUB + np.stack([.25 * np.sin(.11 * t + PHS[:, 0]), .25 * np.sin(.09 * t + PHS[:, 1]), .18 * np.sin(.07 * t + PHS[:, 2]) - .02 * t], 1)
    stm.vertices.foreach_set('co', (P[:, None, :] + ico[None]).reshape(-1).astype(np.float32)); stm.update()

# ---------- Kamera: durch die Halle zum Chor ----------
#        t      Ort                     Ziel                    Brennweite  Blende
KEYS = [(0.0,  (-1.5, -22.0, 1.7),   (1.0, 10.0, 8.0),       18,  8.0),
        (5.0,  (-2.0, -9.5, 2.2),    (-11.0, -7.0, 5.5),     20,  8.0),
        (7.5,  (0.0, -5.5, 2.35),    (0.0, 15.0, 8.0),       20,  8.0),
        (10.0, (2.0, -1.0, 2.5),     (11.0, 0.0, 6.5),       21,  8.0),
        (15.0, (0.5, 6.0, 3.2),      (0.0, 17.5, 9.5),       22,  8.0),
        (20.0, (0.0, 8.0, 3.8),      (0.0, 17.5, 8.3),       22,  8.0)]
KT = np.array([k_[0] for k_ in KEYS]); KV = np.array([[*k_[1], *k_[2], k_[3], k_[4]] for k_ in KEYS], float)
SPL = PchipInterpolator(KT, KV, axis=0)
cd = bpy.data.cameras.new('kamera'); cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.clip_start = 0.05; cd.clip_end = 200; cd.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cd); sc.collection.objects.link(kam); sc.camera = kam
def kamera_setzen(t):
    v = SPL(min(max(t, 0), KT[-1])); ort, ziel = Vector(v[0:3]), Vector(v[3:6]); cd.lens = float(v[6])
    f = (ziel - ort).normalized(); hz = Vector((0, 0, 1)); oben = (hz - f * hz.dot(f)).normalized(); rechts = f.cross(oben)
    kam.matrix_world = Matrix.Translation(ort) @ Matrix(((rechts.x, oben.x, -f.x), (rechts.y, oben.y, -f.y), (rechts.z, oben.z, -f.z))).to_4x4()
    cd.dof.focus_distance = (ziel - ort).length; cd.dof.aperture_fstop = float(v[7])

if ARGS.zeiten: liste = [(float(x), f'{ARGS.aus}{float(x):05.1f}.' + ('png' if ARGS.png else 'jpg')) for x in ARGS.zeiten.split(',')]
else:
    b0, b1 = (int(x) for x in ARGS.bilder.split('-')); liste = [((i - 1) / FPS, f'{ARGS.aus}{i:04d}.jpg') for i in range(b0, b1 + 1)]
os.makedirs(os.path.dirname(ARGS.aus), exist_ok=True)
for t, datei in liste:
    kamera_setzen(t); staub_setzen(t); sc.render.filepath = datei; bpy.ops.render.render(write_still=True); print('bild', datei, round(t, 2), flush=True)
print('FERTIG', flush=True)

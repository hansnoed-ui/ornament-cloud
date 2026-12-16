# Kathedrale aus Christians Bild (Blender Cycles, OptiX). 16. Dezember 2026. Christian nach den Kirchenfenster-Filmen: «Wir können gerne
# noch ein spektakuläreres Versuchen, mit mehr Raum und Licht», Richtung «Kathedrale».
# Ein hohes Kirchenschiff (14 m breit, 40 m lang, Tonnengewölbe bis 23 m) mit zehn Fenstern, je fünf auf jeder Seite. Jedes Fenster zeigt
# einen Stand des Bildes aus der Pinselsimulation, vom ersten Strich (beim Eingang) bis kurz vor dem Ende (beim Chor); im Chor steht das
# fertige Bild gross, 6,6 × 9,2 m, mit den 4913 Strichen als Glasrelief (koerper.py). Die Sonne fällt durch die Südfenster, zieht
# farbige Lichtbahnen quer durch den Dunst und legt die Bilder auf Boden und Pfeiler. Eine einzige Kamerafahrt durch das Schiff zum Chor.
#   blender -b -P kathedrale.py -- --bilder 1-600 --proben 64 --aus /w/kat/f
#   blender -b -P kathedrale.py -- --zeiten 0,5,10,15,20 --proben 32 --b 540 --h 675 --aus /w/probe/k
import argparse, math, os, sys
import bpy
import numpy as np
from mathutils import Vector, Matrix
from scipy.interpolate import PchipInterpolator
FPS = 30

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='')
ap.add_argument('--zeiten', default='')
ap.add_argument('--proben', type=int, default=64)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--relief', type=float, default=1.3)
ap.add_argument('--dunst', type=float, default=0.018)
ap.add_argument('--sonne', type=float, default=28.0)
ap.add_argument('--himmel', type=float, default=4.0)
ap.add_argument('--belichtung', type=float, default=0.8)
ap.add_argument('--quelle', default='/w/quelle.jpg')
ap.add_argument('--aus', default='/w/kat/f')
ARGS = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
QUELLE = ARGS.quelle; HIER = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HIER, 'pinsel.py')).read())
exec(open(os.path.join(HIER, 'koerper.py')).read())

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
cy = sc.cycles; cy.device = 'GPU'; cy.samples = ARGS.proben; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.015
cy.use_denoising = True; cy.denoiser = 'OPTIX'
cy.max_bounces = 96; cy.transmission_bounces = 96; cy.glossy_bounces = 6; cy.diffuse_bounces = 3; cy.transparent_max_bounces = 256
cy.volume_bounces = 1; cy.caustics_refractive = False; cy.caustics_reflective = False; cy.blur_glossy = 1.0; cy.sample_clamp_indirect = 8
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = ARGS.b, ARGS.h, 100
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 95
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = ARGS.belichtung
w = bpy.data.worlds.new('aussen'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)

# ---------- Masse ----------
RB, Y0, Y1, WH = 14.0, -22.0, 18.0, 16.0          # Schiff: Breite, Westende, Chorwand, Wandhöhe (darüber das Gewölbe, Radius RB/2)
WD = 1.2                                            # Wandstärke
AR = CH / CW                                        # Seitenverhältnis des Bildes (hoch)
SF, SU = 3.0, 6.5                                   # Seitenfenster: Breite, Unterkante
SH = SF * AR
BAYS = [-14.0, -7.0, 0.0, 7.0, 14.0]               # Fenstermitten längs (y)
CF, CU = 6.6, 3.2                                   # Chorfenster: Breite, Unterkante
CHH = CF * AR

# ---------- Stände des Bildes ----------
N = len(FOLGE); STAND = {}
ZIELE = [int(N * f) for f in (.12, .20, .29, .38, .47, .56, .65, .74, .83, .92)]
k = 0
for i, s_ in enumerate(FOLGE):
    setzen(s_)
    while k < len(ZIELE) and i + 1 == ZIELE[k]:
        STAND[k] = (FARBE.copy(), HOEHE.copy()); k += 1
FERTIG = (FARBE.copy(), HOEHE.copy())
def bild(name, farbe, hoehe):
    b = np.clip(farbe, 0, 1) ** (2.2 * .62)
    im = bpy.data.images.new(name, CW, CH, alpha=True, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
    px = np.ones((CH, CW, 4), np.float32); px[..., :3] = b[::-1]; px[..., 3] = (hoehe / max(hoehe.max(), 1e-6))[::-1]
    im.pixels.foreach_set(px.ravel()); im.update(); im.pack(); return im

# ---------- Materialien ----------
def scheibenglas(name, im, beule=0.35):              # Bild auf der Scheibe (UV), Farbe auch für Schattenstrahlen; Farbhöhe als Beule
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); g = n.new('ShaderNodeBsdfPrincipled')
    g.inputs['Transmission Weight'].default_value = 1.0; g.inputs['Roughness'].default_value = 0.05; g.inputs['IOR'].default_value = 1.52
    tr = n.new('ShaderNodeBsdfTransparent'); lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader')
    uv = n.new('ShaderNodeUVMap'); ti = n.new('ShaderNodeTexImage'); ti.image = im; ti.interpolation = 'Cubic'; ti.extension = 'EXTEND'
    L.new(uv.outputs['UV'], ti.inputs['Vector']); L.new(ti.outputs['Color'], g.inputs['Base Color']); L.new(ti.outputs['Color'], tr.inputs['Color'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = beule; bu.inputs['Distance'].default_value = 0.02
    L.new(ti.outputs['Alpha'], bu.inputs['Height']); L.new(bu.outputs['Normal'], g.inputs['Normal'])
    L.new(lp.outputs['Is Shadow Ray'], mx.inputs['Fac']); L.new(g.outputs['BSDF'], mx.inputs[1]); L.new(tr.outputs['BSDF'], mx.inputs[2])
    L.new(mx.outputs['Shader'], out.inputs['Surface']); return m
def farbglas():                                     # die Strichkörper im Chorfenster: fast klar, gerillt
    m = bpy.data.materials.new('farbglas'); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); g = n.new('ShaderNodeBsdfPrincipled')
    g.inputs['Transmission Weight'].default_value = 1.0; g.inputs['Roughness'].default_value = 0.04; g.inputs['IOR'].default_value = 1.52
    tr = n.new('ShaderNodeBsdfTransparent'); lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader')
    a = n.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'; L.new(a.outputs['Color'], g.inputs['Base Color']); L.new(a.outputs['Color'], tr.inputs['Color'])
    st = n.new('ShaderNodeAttribute'); st.attribute_name = 'streif'; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.7, 0.05, 1)
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Detail'].default_value = 3; bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .45
    bu.inputs['Distance'].default_value = 0.006
    L.new(st.outputs['Vector'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], nz.inputs['Vector']); L.new(nz.outputs['Fac'], bu.inputs['Height'])
    L.new(bu.outputs['Normal'], g.inputs['Normal'])
    L.new(lp.outputs['Is Shadow Ray'], mx.inputs['Fac']); L.new(g.outputs['BSDF'], mx.inputs[1]); L.new(tr.outputs['BSDF'], mx.inputs[2])
    L.new(mx.outputs['Shader'], out.inputs['Surface']); return m
def stein(name, farbe, block, fuge=.012, rau=.7, massstab=1.0, wand=True):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); br = n.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = massstab
    br.inputs['Mortar Size'].default_value = fuge; br.inputs['Brick Width'].default_value = block[0]; br.inputs['Row Height'].default_value = block[1]
    br.inputs['Color1'].default_value = farbe; br.inputs['Color2'].default_value = tuple(c * .8 for c in farbe[:3]) + (1,)
    br.inputs['Mortar'].default_value = tuple(c * .55 for c in farbe[:3]) + (1,); br.offset = .5
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 4; nz.inputs['Detail'].default_value = 8
    mx = n.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = .45
    if wand:                                        # senkrechte Flächen: waagrecht x + y, senkrecht z (sonst laufen die Fugen als Streifen)
        sx = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sx.inputs['Vector']); ad = n.new('ShaderNodeMath'); ad.operation = 'ADD'
        L.new(sx.outputs['X'], ad.inputs[0]); L.new(sx.outputs['Y'], ad.inputs[1]); cx = n.new('ShaderNodeCombineXYZ')
        L.new(ad.outputs['Value'], cx.inputs['X']); L.new(sx.outputs['Z'], cx.inputs['Y']); L.new(cx.outputs['Vector'], br.inputs['Vector'])
    else: L.new(tc.outputs['Object'], br.inputs['Vector'])
    L.new(tc.outputs['Object'], nz.inputs['Vector'])
    L.new(br.outputs['Color'], mx.inputs['Color1']); L.new(nz.outputs['Color'], mx.inputs['Color2']); L.new(mx.outputs['Color'], b.inputs['Base Color'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .3; mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY_ADD'
    mm.inputs[1].default_value = .25; L.new(nz.outputs['Fac'], mm.inputs[0]); L.new(br.outputs['Fac'], mm.inputs[2])
    L.new(mm.outputs['Value'], bu.inputs['Height']); L.new(bu.outputs['Normal'], b.inputs['Normal']); b.inputs['Roughness'].default_value = rau
    return m
WAND = stein('wand', (0.40, 0.37, 0.32, 1), (0.9, 0.45))
BODEN = stein('boden', (0.34, 0.32, 0.29, 1), (1.0, 1.0), fuge=.006, rau=.4, wand=False)

def quader(name, x0, x1, y0, y1, z0, z1, mat):
    if x1 - x0 < 1e-3 or y1 - y0 < 1e-3 or z1 - z0 < 1e-3: return None
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object; o.name = name
    o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(location=True, scale=True); o.data.materials.append(mat); return o
def scheibe(name, ecken, mat):                       # Rechteck aus vier Ecken (unten links, unten rechts, oben rechts, oben links, von innen gesehen)
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(e) for e in ecken], [], [(0, 1, 2, 3)]); me.update()
    uvl = me.uv_layers.new(name='UVMap')
    for li, (u, v) in zip(range(4), [(0, 0), (1, 0), (1, 1), (0, 1)]): uvl.data[li].uv = (u, v)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    so = o.modifiers.new('dicke', 'SOLIDIFY'); so.thickness = 0.03; so.offset = 0
    me.materials.append(mat); return o

# ---------- Bau ----------
XW = RB / 2                                          # Innenseite der Längswände
quader('boden', -XW - WD, XW + WD, Y0 - WD, Y1 + WD, -.3, 0, BODEN)
for sgn, seite in ((1, 'sued'), (-1, 'nord')):       # Längswände mit Fensteröffnungen
    xa, xb = sorted((sgn * XW, sgn * (XW + WD)))
    ys = [Y0] + sum([[c - SF / 2, c + SF / 2] for c in BAYS], []) + [Y1]
    for j in range(0, len(ys), 2): quader(f'{seite}_pfeiler{j}', xa, xb, ys[j], ys[j + 1], 0, WH, WAND)
    for c in BAYS:
        quader(f'{seite}_bruestung{c}', xa, xb, c - SF / 2, c + SF / 2, 0, SU, WAND); quader(f'{seite}_sturz{c}', xa, xb, c - SF / 2, c + SF / 2, SU + SH, WH, WAND)
quader('westwand', -XW - WD, XW + WD, Y0 - WD, Y0, 0, WH + RB / 2 + .5, WAND)
quader('chor_l', -XW - WD, -CF / 2, Y1, Y1 + WD, 0, WH + RB / 2 + .5, WAND); quader('chor_r', CF / 2, XW + WD, Y1, Y1 + WD, 0, WH + RB / 2 + .5, WAND)
quader('chor_u', -CF / 2, CF / 2, Y1, Y1 + WD, 0, CU, WAND); quader('chor_o', -CF / 2, CF / 2, Y1, Y1 + WD, CU + CHH, WH + RB / 2 + .5, WAND)
# Tonnengewölbe
na = 48; ph = np.linspace(0, np.pi, na); ring = np.stack([XW * np.cos(ph), np.zeros(na), WH + XW * np.sin(ph)], 1)
vs = np.vstack([ring + [0, Y0 - WD, 0], ring + [0, Y1 + WD, 0]]); fs = [(i, i + 1, na + i + 1, na + i) for i in range(na - 1)]
me = bpy.data.meshes.new('gewoelbe'); me.from_pydata(vs.tolist(), [], fs); me.update(); ge = bpy.data.objects.new('gewoelbe', me); sc.collection.objects.link(ge)
sg = ge.modifiers.new('dicke', 'SOLIDIFY'); sg.thickness = 0.4; sg.offset = 1; me.materials.append(stein('gewoelbe', (0.42, 0.39, 0.34, 1), (1.6, 0.5)))
for sgn in (1, -1):                                  # Gesims über den Fenstern, Pfeilervorlagen zwischen den Jochen
    quader(f'gesims{sgn}', *sorted((sgn * (XW - .45), sgn * XW)), Y0, Y1, WH - .5, WH, WAND)
    for yb in [(BAYS[i] + BAYS[i + 1]) / 2 for i in range(len(BAYS) - 1)] + [Y0 + 1.2, Y1 - 1.2]:
        quader(f'vorlage{sgn}{yb}', *sorted((sgn * (XW - .9), sgn * XW)), yb - .6, yb + .6, 0, WH, WAND)
eisen = bpy.data.materials.new('eisen'); eisen.use_nodes = True; be = eisen.node_tree.nodes['Principled BSDF']
be.inputs['Base Color'].default_value = (0.02, 0.019, 0.018, 1); be.inputs['Metallic'].default_value = .6; be.inputs['Roughness'].default_value = .55

# Seitenfenster: Stand k; Nordseite und Südseite abwechselnd, der Reihe nach vom Eingang zum Chor
FENSTER = []
for b_i, c in enumerate(BAYS):
    for sgn in (-1, 1):
        k = 2 * b_i + (0 if sgn < 0 else 1); fa, ho = STAND[k]
        m = scheibenglas(f'stand{k}', bild(f'stand{k}', fa, ho)); xm = sgn * (XW + WD / 2)
        # von innen gesehen liegt rechts auf der Südwand -y, auf der Nordwand +y
        r = -sgn
        e = [(xm, c - r * SF / 2, SU), (xm, c + r * SF / 2, SU), (xm, c + r * SF / 2, SU + SH), (xm, c - r * SF / 2, SU + SH)]
        FENSTER.append(scheibe(f'fenster{k}', e, m))
        for q in (1, 2, 3):
            z = SU + SH * q / 4; xa_, xb_ = sorted((sgn * (XW + .25), sgn * (XW + .3))); quader(f'stange{k}{q}', xa_, xb_, c - SF / 2 - .05, c + SF / 2 + .05, z - .025, z + .025, eisen)
# Chorfenster: fertiges Bild auf der Scheibe, davor die Strichkörper als Glasrelief
CS = CF / BW; GY = Y1 + WD / 2
scheibe('chorfenster', [(-CF / 2, GY, CU), (CF / 2, GY, CU), (CF / 2, GY, CU + CHH), (-CF / 2, GY, CU + CHH)], scheibenglas('fertig', bild('fertig', *FERTIG), .2))
VG = V.copy(); VG[:, 2] *= ARGS.relief
P_ = np.empty_like(VG); P_[:, 0] = VG[:, 0] * CS; P_[:, 1] = GY - .03 - VG[:, 2] * CS; P_[:, 2] = VG[:, 1] * CS + CU + CHH / 2
ton = np.clip(np.clip(FARB, 0, 1) ** 0.55 * 1.08, 0, 1); ton = 1 - .07 * (1 - ton)
me = bpy.data.meshes.new('relief'); NV, NQ = len(P_), len(Q)
me.vertices.add(NV); me.vertices.foreach_set('co', P_.astype(np.float32).ravel())
me.loops.add(NQ * 4); me.loops.foreach_set('vertex_index', Q.ravel())
me.polygons.add(NQ); me.polygons.foreach_set('loop_start', np.arange(0, NQ * 4, 4, dtype=np.int32))
try: me.polygons.foreach_set('loop_total', np.full(NQ, 4, np.int32))
except Exception: pass
me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(NQ, bool))
rgba = np.ones((NV, 4), np.float32); rgba[:, :3] = ton
me.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', rgba.ravel())
me.attributes.new('streif', 'FLOAT2', 'POINT').data.foreach_set('vector', STREIF.ravel())
me.materials.append(farbglas()); ro = bpy.data.objects.new('relief', me); sc.collection.objects.link(ro)
for q in (1, 2, 3, 4, 5):
    z = CU + CHH * q / 6; quader(f'chorstange{q}', -CF / 2 - .08, CF / 2 + .08, Y1 + .05, Y1 + .12, z - .04, z + .04, eisen)

# ---------- Aussen: Himmel hinter allen Fenstern, Sonne von Süden ----------
def himmel(name, ort, rot, gr, farbe):
    bpy.ops.mesh.primitive_plane_add(size=1, location=ort); o = bpy.context.object; o.name = name; o.scale = gr; o.rotation_euler = rot
    m = bpy.data.materials.new(name); m.use_nodes = True; nh = m.node_tree.nodes
    for x in list(nh): nh.remove(x)
    e = nh.new('ShaderNodeEmission'); e.inputs['Color'].default_value = farbe; e.inputs['Strength'].default_value = ARGS.himmel
    oh = nh.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs['Emission'], oh.inputs['Surface']); o.data.materials.append(m)
    o.visible_shadow = False; return o
himmel('himmel_sued', (XW + 6, 0, 10), (0, math.radians(90), 0), (30, 50, 1), (0.95, 0.92, 0.88, 1))
himmel('himmel_nord', (-XW - 6, 0, 10), (0, math.radians(90), 0), (30, 50, 1), (0.8, 0.87, 1.0, 1))
himmel('himmel_ost', (0, Y1 + 6, 10), (math.radians(90), 0, 0), (30, 30, 1), (0.85, 0.9, 1.0, 1))
li = bpy.data.lights.new('sonne', 'SUN'); li.energy = ARGS.sonne; li.color = (1.0, 0.9, 0.76); li.angle = math.radians(0.6)
so = bpy.data.objects.new('sonne', li); sc.collection.objects.link(so)
so.rotation_euler = Vector((-1.0, 0.22, -0.72)).normalized().to_track_quat('-Z', 'Y').to_euler()

# ---------- Dunst ----------
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, (Y0 + Y1) / 2, (WH + XW) / 2)); du = bpy.context.object
du.scale = (RB - .05, Y1 - Y0 - .05, WH + XW - .05)
md = bpy.data.materials.new('dunst'); md.use_nodes = True; nd_ = md.node_tree.nodes
for x in list(nd_): nd_.remove(x)
pv = nd_.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = ARGS.dunst; pv.inputs['Anisotropy'].default_value = 0.35
od = nd_.new('ShaderNodeOutputMaterial'); md.node_tree.links.new(pv.outputs['Volume'], od.inputs['Volume']); du.data.materials.append(md)

# ---------- Kamera: durch das Schiff zum Chor ----------
#        t      Ort                     Ziel                    Brennweite  Blende
KEYS = [(0.0,  (-2.6, -20.5, 1.7),   (0.6, 6.0, 7.0),        18,  8.0),
        (5.0,  (-1.5, -12.5, 2.2),   (-6.0, -4.0, 5.0),      20,  8.0),
        (10.0, (1.2, -3.0, 3.0),     (6.5, 4.0, 7.0),        21,  8.0),
        (15.0, (0.4, 5.5, 3.8),      (0.0, 18.0, 8.5),       22,  8.0),
        (20.0, (0.0, 8.0, 4.4),      (0.0, 18.0, 8.0),       24,  8.0)]
KT = np.array([k_[0] for k_ in KEYS]); KV = np.array([[*k_[1], *k_[2], k_[3], k_[4]] for k_ in KEYS], float)
SPL = PchipInterpolator(KT, KV, axis=0)
cd = bpy.data.cameras.new('kamera'); cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.clip_start = 0.05; cd.clip_end = 200; cd.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cd); sc.collection.objects.link(kam); sc.camera = kam
def kamera_setzen(t):
    v = SPL(min(max(t, 0), KT[-1])); ort, ziel = Vector(v[0:3]), Vector(v[3:6]); cd.lens = float(v[6])
    f = (ziel - ort).normalized(); hz = Vector((0, 0, 1)); oben = (hz - f * hz.dot(f)).normalized(); rechts = f.cross(oben)
    kam.matrix_world = Matrix.Translation(ort) @ Matrix(((rechts.x, oben.x, -f.x), (rechts.y, oben.y, -f.y), (rechts.z, oben.z, -f.z))).to_4x4()
    cd.dof.focus_distance = (ziel - ort).length; cd.dof.aperture_fstop = float(v[7])

if ARGS.zeiten: liste = [(float(x), f'{ARGS.aus}{float(x):05.1f}.jpg') for x in ARGS.zeiten.split(',')]
else:
    b0, b1 = (int(x) for x in ARGS.bilder.split('-')); liste = [((i - 1) / FPS, f'{ARGS.aus}{i:04d}.jpg') for i in range(b0, b1 + 1)]
os.makedirs(os.path.dirname(ARGS.aus), exist_ok=True)
for t, datei in liste:
    kamera_setzen(t); sc.render.filepath = datei; bpy.ops.render.render(write_still=True); print('bild', datei, round(t, 2), flush=True)
print('FERTIG', flush=True)

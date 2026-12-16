# Film durchs Kirchenfenster (Blender Cycles, OptiX). 16. Dezember 2026. Christian: «Mach einen Film durchs Kirchenfenster», Bewegung «Dem Licht nach».
# Szene wie kirchenfenster.py. Die Kamera beginnt ganz nah im Glasrelief der Striche, fährt rückwärts zwischen den Eisenstangen hinaus,
# folgt den Lichtbahnen durch den Dunst hinunter und endet auf dem farbigen Bild am Boden, das Fenster oben. 16 s, 30 Bilder/s.
#   blender -b -P kirchenfilm.py -- --bilder 1-480 --proben 128 --aus /w/film/f
#   blender -b -P kirchenfilm.py -- --zeiten 0,3,6,9,12,16 --proben 64 --aus /w/probe/k
# Zweiter Film (Christian: «Mach den 2. auch noch»): --modus sonne, die Kamera schwebt fast still im Raum, die Sonne wandert,
# Lichtbahnen und Bodenbild ziehen über den Stein wie ein Tag in 16 s.
import argparse, math, os, sys
import bpy
import numpy as np
from mathutils import Vector, Matrix
from scipy.interpolate import PchipInterpolator
FPS = 30

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='')
ap.add_argument('--modus', default='licht')
ap.add_argument('--belichtung', type=float, default=0.8)
ap.add_argument('--zeiten', default='')
ap.add_argument('--proben', type=int, default=128)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--relief', type=float, default=1.3)
ap.add_argument('--dunst', type=float, default=0.07)
ap.add_argument('--sonne', type=float, default=28.0)
ap.add_argument('--quelle', default='/w/quelle.jpg')
ap.add_argument('--aus', default='/w/film/f')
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
cy.max_bounces = 96; cy.transmission_bounces = 96; cy.glossy_bounces = 8; cy.diffuse_bounces = 3; cy.transparent_max_bounces = 256   # bis zu 30 Glasschichten übereinander
cy.volume_bounces = 1; cy.volume_step_rate = 4.0; cy.caustics_refractive = False; cy.caustics_reflective = False; cy.blur_glossy = 1.0
cy.sample_clamp_indirect = 8
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = ARGS.b, ARGS.h, 100
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 95
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = ARGS.belichtung
w = bpy.data.worlds.new('aussen'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)

S = 5.0                                                                       # Massstab: das Bild wird 1,5 m breit
FB, FH = BW * S, BH * S; UK = 2.3; WD = 0.9                                   # Fensterbreite, -höhe, Unterkante, Wandstärke
GY = 0.0                                                                      # Glas in der Wandmitte (y = 0), innen ist y < 0
def aufstellen(P):                                                              # Bildebene xy -> Wand (xz), Relief nach innen (-y)
    Q_ = np.empty_like(P); Q_[:, 0] = P[:, 0] * S; Q_[:, 1] = GY - .012 - P[:, 2] * S; Q_[:, 2] = P[:, 1] * S + UK + FH / 2; return Q_
VG = V.copy(); VG[:, 2] *= ARGS.relief

# ---------- Glas ----------
ton = np.clip(np.clip(FARB, 0, 1) ** 0.55 * 1.08, 0, 1); ton = 1 - .07 * (1 - ton)               # die Körper fast klar: viele Lagen übereinander
# die Farbe des Bildes liegt gemalt auf der Scheibe (wie Glasmalerei): das fertige Bild aus der Pinselsimulation
for s_ in FOLGE: setzen(s_)
BILD = np.clip(FARBE, 0, 1) ** (2.2 * .62)                                     # Licht geht zweimal durch die Scheibenfläche: zusammen etwas satter als das Bild
me = bpy.data.meshes.new('fenster'); NV, NQ = len(VG), len(Q)
me.vertices.add(NV); me.vertices.foreach_set('co', aufstellen(VG).astype(np.float32).ravel())
me.loops.add(NQ * 4); me.loops.foreach_set('vertex_index', Q.ravel())
me.polygons.add(NQ); me.polygons.foreach_set('loop_start', np.arange(0, NQ * 4, 4, dtype=np.int32))
try: me.polygons.foreach_set('loop_total', np.full(NQ, 4, np.int32))
except Exception: pass
me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.ones(NQ, bool))
rgba = np.ones((NV, 4), np.float32); rgba[:, :3] = ton
me.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', rgba.ravel())
me.attributes.new('streif', 'FLOAT2', 'POINT').data.foreach_set('vector', STREIF.ravel())
ob = bpy.data.objects.new('fenster', me); sc.collection.objects.link(ob)
def glasmaterial(name, farbe_knoten=None, farbe=(1, 1, 1, 1), schatten=0.9, quadrat=True, bildtextur=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); g = n.new('ShaderNodeBsdfPrincipled')
    g.inputs['Transmission Weight'].default_value = 1.0; g.inputs['Roughness'].default_value = 0.04; g.inputs['IOR'].default_value = 1.52
    tr = n.new('ShaderNodeBsdfTransparent'); lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader')
    if farbe_knoten:
        a = n.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'; L.new(a.outputs['Color'], g.inputs['Base Color'])
        p = n.new('ShaderNodeVectorMath'); p.operation = 'MULTIPLY'; L.new(a.outputs['Color'], p.inputs[0])
        if quadrat: L.new(a.outputs['Color'], p.inputs[1])
        else: p.inputs[1].default_value = (1, 1, 1)
        sk = n.new('ShaderNodeVectorMath'); sk.operation = 'SCALE'; sk.inputs['Scale'].default_value = schatten
        L.new(p.outputs['Vector'], sk.inputs[0]); L.new(sk.outputs['Vector'], tr.inputs['Color'])
        st = n.new('ShaderNodeAttribute'); st.attribute_name = 'streif'; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.7, 0.05, 1)
        nz = n.new('ShaderNodeTexNoise'); nz.inputs['Detail'].default_value = 3; bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .45
        bu.inputs['Distance'].default_value = 0.0015
        L.new(st.outputs['Vector'], mp.inputs['Vector']); L.new(mp.outputs['Vector'], nz.inputs['Vector']); L.new(nz.outputs['Fac'], bu.inputs['Height'])
        L.new(bu.outputs['Normal'], g.inputs['Normal'])
    elif bildtextur is not None:                                               # Bild auf der Scheibe: u aus x, v aus z
        tc = n.new('ShaderNodeTexCoord'); sx = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sx.inputs['Vector'])
        mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[1].default_value = 1 / FB; mu.inputs[2].default_value = .5
        mv = n.new('ShaderNodeMath'); mv.operation = 'MULTIPLY_ADD'; mv.inputs[1].default_value = 1 / FH; mv.inputs[2].default_value = -UK / FH
        L.new(sx.outputs['X'], mu.inputs[0]); L.new(sx.outputs['Z'], mv.inputs[0])
        cx = n.new('ShaderNodeCombineXYZ'); L.new(mu.outputs['Value'], cx.inputs['X']); L.new(mv.outputs['Value'], cx.inputs['Y'])
        ti = n.new('ShaderNodeTexImage'); ti.image = bildtextur; ti.interpolation = 'Cubic'; ti.extension = 'EXTEND'; L.new(cx.outputs['Vector'], ti.inputs['Vector'])
        L.new(ti.outputs['Color'], g.inputs['Base Color']); L.new(ti.outputs['Color'], tr.inputs['Color'])
    else:
        g.inputs['Base Color'].default_value = farbe; tr.inputs['Color'].default_value = (schatten, schatten, schatten, 1)
    L.new(lp.outputs['Is Shadow Ray'], mx.inputs['Fac']); L.new(g.outputs['BSDF'], mx.inputs[1]); L.new(tr.outputs['BSDF'], mx.inputs[2])
    L.new(mx.outputs['Shader'], out.inputs['Surface']); return m
me.materials.append(glasmaterial('farbglas', True, schatten=1.0, quadrat=False))
ob.visible_shadow = True

def quader(name, x0, x1, y0, y1, z0, z1, mat, fase=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object; o.name = name
    o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(scale=True)
    if fase: bv = o.modifiers.new('fase', 'BEVEL'); bv.width = fase; bv.segments = 2
    o.data.materials.append(mat); return o
bild = bpy.data.images.new('bild', CW, CH, alpha=False, float_buffer=True); bild.colorspace_settings.name = 'Linear Rec.709'
px = np.ones((CH, CW, 4), np.float32); px[..., :3] = BILD[::-1]; bild.pixels.foreach_set(px.ravel()); bild.update(); bild.pack()
klar = glasmaterial('bildglas', None, bildtextur=bild)
quader('scheibe', -FB / 2, FB / 2, GY - .012, GY + .012, UK, UK + FH, klar)

# ---------- Stein ----------
def stein(name, farbe, block, fuge=.012, rau=.7):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links; b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); br = n.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0
    br.inputs['Mortar Size'].default_value = fuge; br.inputs['Brick Width'].default_value = block[0]; br.inputs['Row Height'].default_value = block[1]
    br.inputs['Color1'].default_value = farbe; br.inputs['Color2'].default_value = tuple(c * .78 for c in farbe[:3]) + (1,)
    br.inputs['Mortar'].default_value = tuple(c * .55 for c in farbe[:3]) + (1,); br.offset = .5
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 9; nz.inputs['Detail'].default_value = 8
    mx = n.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = .5
    L.new(tc.outputs['Object'], br.inputs['Vector']); L.new(tc.outputs['Object'], nz.inputs['Vector'])
    L.new(br.outputs['Color'], mx.inputs['Color1']); L.new(nz.outputs['Color'], mx.inputs['Color2']); L.new(mx.outputs['Color'], b.inputs['Base Color'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY_ADD'
    mm.inputs[1].default_value = .25; L.new(nz.outputs['Fac'], mm.inputs[0]); L.new(br.outputs['Fac'], mm.inputs[2])
    L.new(mm.outputs['Value'], bu.inputs['Height']); L.new(bu.outputs['Normal'], b.inputs['Normal']); b.inputs['Roughness'].default_value = rau
    return m
wand = stein('wand', (0.36, 0.33, 0.29, 1), (0.62, 0.31))
boden = stein('boden', (0.30, 0.28, 0.25, 1), (0.9, 0.9), fuge=.006, rau=.45)
RB, RT, RH = 7.0, 11.0, 9.0                                                    # Raumbreite, -tiefe, -höhe
y0, y1 = -WD / 2, WD / 2
quader('wand_l', -RB / 2, -FB / 2, y0, y1, 0, RH, wand); quader('wand_r', FB / 2, RB / 2, y0, y1, 0, RH, wand)
quader('bruestung', -FB / 2, FB / 2, y0, y1, 0, UK, wand); quader('sturz', -FB / 2, FB / 2, y0, y1, UK + FH, RH, wand)
quader('boden', -RB / 2, RB / 2, -RT, y1, -.2, 0, boden)
quader('decke', -RB / 2, RB / 2, -RT, y1, RH, RH + .3, wand)
quader('seite_l', -RB / 2 - .3, -RB / 2, -RT, y1, 0, RH, wand); quader('seite_r', RB / 2, RB / 2 + .3, -RT, y1, 0, RH, wand)
quader('rueck', -RB / 2, RB / 2, -RT - .3, -RT, 0, RH, wand)
eisen = bpy.data.materials.new('eisen'); eisen.use_nodes = True; be = eisen.node_tree.nodes['Principled BSDF']
be.inputs['Base Color'].default_value = (0.02, 0.019, 0.018, 1); be.inputs['Metallic'].default_value = .6; be.inputs['Roughness'].default_value = .55
for k in (1, 2, 3): z = UK + FH * k / 4; quader(f'stange{k}', -FB / 2 - .05, FB / 2 + .05, GY - .1, GY - .07, z - .015, z + .015, eisen)

# ---------- Aussen: heller Himmel hinter dem Fenster, tiefe Sonne ----------
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 4.0, UK + FH / 2)); him = bpy.context.object; him.scale = (14, 12, 1)
him.rotation_euler = (math.radians(90), 0, 0)
mh = bpy.data.materials.new('himmel'); mh.use_nodes = True; nh = mh.node_tree.nodes
for x in list(nh): nh.remove(x)
eh = nh.new('ShaderNodeEmission'); eh.inputs['Color'].default_value = (0.85, 0.9, 1.0, 1); eh.inputs['Strength'].default_value = 4.0
oh = nh.new('ShaderNodeOutputMaterial'); mh.node_tree.links.new(eh.outputs['Emission'], oh.inputs['Surface']); him.data.materials.append(mh)
him.visible_shadow = False
li = bpy.data.lights.new('sonne', 'SUN'); li.energy = ARGS.sonne; li.color = (1.0, 0.9, 0.76); li.angle = math.radians(0.6)
so = bpy.data.objects.new('sonne', li); sc.collection.objects.link(so)
richt = Vector((0.16, -1.0, -0.85)).normalized()                              # Licht fällt von aussen schräg herab in den Raum
so.rotation_euler = richt.to_track_quat('-Z', 'Y').to_euler()
# ---------- Dunst im Raum ----------
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, (-RT + y0) / 2, RH / 2)); du = bpy.context.object
du.scale = (RB - .02, RT + y0 - .02, RH - .02)
md = bpy.data.materials.new('dunst'); md.use_nodes = True; nd = md.node_tree.nodes
for x in list(nd): nd.remove(x)
pv = nd.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = ARGS.dunst; pv.inputs['Anisotropy'].default_value = 0.55
pv.inputs['Color'].default_value = (1, 1, 1, 1)
od = nd.new('ShaderNodeOutputMaterial'); md.node_tree.links.new(pv.outputs['Volume'], od.inputs['Volume']); du.data.materials.append(md)

# ---------- Kamera: dem Licht nach ----------
#        t      Ort                     Ziel                    Brennweite  Blende
M = UK + FH / 2
KEYS = [(0.0,  (0.10, -0.30, 3.55),   (0.06, 0.0, 3.58),      35,  5.6),
        (3.5,  (0.14, -1.30, 3.40),   (0.02, 0.0, M),         35,  5.6),
        (7.5,  (0.30, -3.30, 2.90),   (0.20, -0.5, 2.2),      28,  8.0),
        (11.5, (0.20, -5.80, 2.10),   (0.35, -2.8, 1.4),      24,  8.0),
        (16.0, (0.00, -7.00, 1.60),   (0.30, -3.0, 1.43),     23,  8.0)]
KT = np.array([k[0] for k in KEYS]); KV = np.array([[*k[1], *k[2], k[3], k[4]] for k in KEYS], float)
SPL = PchipInterpolator(KT, KV, axis=0)
cd = bpy.data.cameras.new('kamera'); cd.sensor_width = 36; cd.sensor_fit = 'AUTO'; cd.clip_start = 0.01; cd.clip_end = 40; cd.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cd); sc.collection.objects.link(kam); sc.camera = kam
def glatt(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)
def sonne_setzen(t):                                                             # nur im Modus sonne: von links hoch nach rechts tief, wärmer werdend
    p = glatt(t / 16.0); r = Vector((-0.38 + 0.62 * p, -1.0, -(1.0 - 0.2 * p))).normalized()
    so.rotation_euler = r.to_track_quat('-Z', 'Y').to_euler(); li.color = (1.0, 0.93 - 0.13 * p, 0.82 - 0.24 * p)
def kamera_setzen(t):
    if ARGS.modus == 'sonne':
        p = glatt(t / 16.0); v = [*(Vector((-1.25, -6.3, 1.3)).lerp(Vector((-0.85, -5.95, 1.4)), p)), 0.3, -2.4, 2.0, 22, 8.0]
    else: v = SPL(min(max(t, 0), KT[-1]))
    ort, ziel = Vector(v[0:3]), Vector(v[3:6]); cd.lens = float(v[6])
    f = (ziel - ort).normalized(); hz = Vector((0, 0, 1)); oben = (hz - f * hz.dot(f)).normalized(); rechts = f.cross(oben)
    kam.matrix_world = Matrix.Translation(ort) @ Matrix(((rechts.x, oben.x, -f.x), (rechts.y, oben.y, -f.y), (rechts.z, oben.z, -f.z))).to_4x4()
    cd.dof.focus_distance = (ziel - ort).length; cd.dof.aperture_fstop = float(v[7])

if ARGS.zeiten: liste = [(float(x), f'{ARGS.aus}{float(x):05.1f}.jpg') for x in ARGS.zeiten.split(',')]
else:
    b0, b1 = (int(x) for x in ARGS.bilder.split('-')); liste = [((i - 1) / FPS, f'{ARGS.aus}{i:04d}.jpg') for i in range(b0, b1 + 1)]
os.makedirs(os.path.dirname(ARGS.aus), exist_ok=True)
for t, datei in liste:
    kamera_setzen(t)
    if ARGS.modus == 'sonne': sonne_setzen(t)
    sc.render.filepath = datei; bpy.ops.render.render(write_still=True); print('bild', datei, round(t, 2), flush=True)
print('FERTIG', flush=True)

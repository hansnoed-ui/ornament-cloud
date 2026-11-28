# Eine grosse Spiegelkugel auf Stein (Blender Cycles). 28. November 2026, zweite Fassung von kugeln.py.
# Christian zur ersten Fassung: «Sieht gut aus, lesen kann man es so nicht. Eine grosse Kugel.» Darum: der Hauptsatz als echter
# Keilschnitt wie in furchen.py (mit dem Signet als Steinmetzzeichen), steiler Blick von oben, flaches Streiflicht; eine Chromkugel
# Kerben rot gefasst (Rubrizierung), damit man liest. Die Kugel rollt über die Inschrift und spiegelt Satz, Kuppel und Licht; die Kamera fährt flach mit und zeigt erst am Ende den ganzen Satz. 30 s, keine Schleife.
#   blender -b -P kugel.py -- --bilder 1-900 --aus /w/kugel/f
import argparse, math, sys
import bpy

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1')
ap.add_argument('--proben', type=int, default=128)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--aus', default='/w/aus/f')
ap.add_argument('--stoff', default='/w/stoff/')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
BILDER, TAU = 900, math.tau
TIEF = 0.016          # Tiefe, die eine Kerbe bei 22 px Abstand vom Rand erreicht (Keilschnitt aus keil.py; Buchstaben 13 cm hoch)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'; sc.cycles.feature_set = 'EXPERIMENTAL'
sc.cycles.dicing_rate = 1.0; sc.cycles.offscreen_dicing_scale = 8; sc.cycles.max_subdivisions = 12
sc.cycles.samples = a.proben; sc.cycles.use_adaptive_sampling = True
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = a.b, a.h, 100
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 93
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'

def bild(name, farbig=True):
    i = bpy.data.images.load(a.stoff + name); i.colorspace_settings.name = 'sRGB' if farbig else 'Non-Color'; return i

# Welt: Rotunde als Licht, die Kamera sieht dahinter fast schwarz
w = bpy.data.worlds.new('raum'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; n.clear()
tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = math.radians(35)
env = n.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(a.stoff + 'sepulchral_chapel_rotunda_4k.hdr')
hg = n.new('ShaderNodeBackground'); hg.inputs['Strength'].default_value = 0.6
dunkel = n.new('ShaderNodeBackground'); dunkel.inputs['Color'].default_value = (0.003, 0.003, 0.0032, 1)
lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader'); out = n.new('ShaderNodeOutputWorld')
l.new(tc.outputs['Generated'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], env.inputs['Vector']); l.new(env.outputs['Color'], hg.inputs['Color'])
l.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); l.new(hg.outputs['Background'], mx.inputs[1]); l.new(dunkel.outputs['Background'], mx.inputs[2])
l.new(mx.outputs['Shader'], out.inputs['Surface'])

# Oberseite der Platte: eine Fläche, beim Rechnen fein unterteilt und verschoben
PB, PH, PD = 4.8, 6.0, 0.12   # Feld der Inschrift
GB, GH = 16.0, 18.0           # die Platte selbst, gross genug für flache Blicke
bpy.ops.mesh.primitive_plane_add(size=1); platte = bpy.context.object; platte.scale = (GB, GH, 1)
bpy.ops.object.transform_apply(scale=True)
sub = platte.modifiers.new('fein', 'SUBSURF'); sub.subdivision_type = 'SIMPLE'; sub.levels = 1; sub.render_levels = 1
platte.cycles.use_adaptive_subdivision = True
# Seiten der Platte als Block knapp darunter
bpy.ops.mesh.primitive_cube_add(size=1); block = bpy.context.object; block.scale = (GB - 0.002, GH - 0.002, PD - 0.03); block.location = (0, 0, -PD / 2 - 0.015)   # Deckfläche 3 cm tief, unter den Kerben (sonst füllt sie sie wie ein flacher Boden)

m = bpy.data.materials.new('marmor'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
try: m.displacement_method = 'DISPLACEMENT'
except AttributeError: m.cycles.displacement_method = 'DISPLACEMENT'
bs = n['Principled BSDF']; ausgang = n['Material Output']
tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / 2.6, 1 / 2.6, 1)
diff = n.new('ShaderNodeTexImage'); diff.image = bild('marble_rock_02_diff_4k.jpg')
rau = n.new('ShaderNodeTexImage'); rau.image = bild('marble_rock_02_rough_4k.jpg', False)
nor = n.new('ShaderNodeTexImage'); nor.image = bild('marble_rock_02_nor_gl_4k.jpg', False)
hoe = n.new('ShaderNodeTexImage'); hoe.image = bild('marble_rock_02_disp_4k.jpg', False)
grav = n.new('ShaderNodeTexImage'); grav.image = bild('keil-logo1.png', False)   # Christian: «Logo auch da kleiner»; grav.interpolation = 'Cubic'; grav.extension = 'EXTEND'   # Rand der Karte ist schwarz; CLIP wiederholte das Signet am oberen Rand
for t in (diff, rau, nor, hoe): l.new(mp.outputs['Vector'], t.inputs['Vector'])
l.new(tc.outputs['Object'], mp.inputs['Vector'])
mg = n.new('ShaderNodeMapping'); mg.vector_type = 'POINT'; mg.inputs['Scale'].default_value = (1 / PB, 1 / PH, 1); mg.inputs['Location'].default_value = (0.5, 0.5, 0)
l.new(tc.outputs['Object'], mg.inputs['Vector']); l.new(mg.outputs['Vector'], grav.inputs['Vector'])
# nur im Feld der Inschrift (Cycles kachelte die Karte trotz EXTEND): Maske aus |x| < PB/2 und |y| < PH/2
sx = n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], sx.inputs['Vector'])
def innen_(aus, halb):
    ab = n.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; l.new(aus, ab.inputs[0])
    lt = n.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = halb; l.new(ab.outputs['Value'], lt.inputs[0]); return lt
mx_, my_ = innen_(sx.outputs['X'], PB / 2 - 0.01), innen_(sx.outputs['Y'], PH / 2 - 0.01)
feld = n.new('ShaderNodeMath'); feld.operation = 'MULTIPLY'; l.new(mx_.outputs['Value'], feld.inputs[0]); l.new(my_.outputs['Value'], feld.inputs[1])
gfeld = n.new('ShaderNodeMath'); gfeld.operation = 'MULTIPLY'; l.new(grav.outputs['Color'], gfeld.inputs[0]); l.new(feld.outputs['Value'], gfeld.inputs[1])

nm = n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 0.3; l.new(nor.outputs['Color'], nm.inputs['Color'])   # nicht an die Oberfläche: die Karte kennt die Verschiebung nicht und machte die Kerben flach (Schattierung ohne Tiefe)
# Höhe = Marmor (1,5 mm) − Kerbe (V-förmig, bis 16 mm)
hm = n.new('ShaderNodeMath'); hm.operation = 'MULTIPLY'; hm.inputs[1].default_value = 0.0015; l.new(hoe.outputs['Color'], hm.inputs[0])
gm = n.new('ShaderNodeMath'); gm.operation = 'MULTIPLY'; gm.inputs[1].default_value = -TIEF; l.new(gfeld.outputs['Value'], gm.inputs[0])
sm = n.new('ShaderNodeMath'); sm.operation = 'ADD'; l.new(hm.outputs['Value'], sm.inputs[0]); l.new(gm.outputs['Value'], sm.inputs[1])
disp = n.new('ShaderNodeDisplacement'); disp.inputs['Midlevel'].default_value = 0.0; disp.inputs['Scale'].default_value = 1.0
l.new(sm.outputs['Value'], disp.inputs['Height']); l.new(disp.outputs['Displacement'], ausgang.inputs['Displacement'])
pol = n.new('ShaderNodeMath'); pol.operation = 'MULTIPLY_ADD'; pol.inputs[1].default_value = 0.07; pol.inputs[2].default_value = 0.012
l.new(rau.outputs['Color'], pol.inputs[0])
rk = n.new('ShaderNodeMix'); rk.data_type = 'FLOAT'; rk.inputs['B'].default_value = 0.6
l.new(gfeld.outputs['Value'], rk.inputs['Factor']); l.new(pol.outputs['Value'], rk.inputs['A']); l.new(rk.outputs['Result'], bs.inputs['Roughness'])
hell = n.new('ShaderNodeMix'); hell.data_type = 'RGBA'; hell.blend_type = 'MIX'
fa = n.new('ShaderNodeMath'); fa.operation = 'MULTIPLY'; fa.use_clamp = True; fa.inputs[1].default_value = 5.0; l.new(gfeld.outputs['Value'], fa.inputs[0])   # auch flache Kerben ganz gefasst
l.new(fa.outputs['Value'], hell.inputs['Factor']); l.new(diff.outputs['Color'], hell.inputs['A']); hell.inputs['B'].default_value = (0.42, 0.07, 0.045, 1)   # Rubrizierung: die Kerben rot gefasst wie römische Inschriften (Mennige) *(G)*
l.new(hell.outputs['Result'], bs.inputs['Base Color'])
platte.data.materials.append(m); block.data.materials.append(m)

# kein Boden: die Platte liegt im Schwarz (ein Boden zeigt sich als grauer Streifen hinter der Platte)

# Streiflicht von links vorn, sehr flach: die Kerben werfen Schatten in sich selbst
sonne = bpy.data.lights.new('sonne', 'SUN'); sonne.energy = 6.0; sonne.angle = math.radians(0.6); sonne.color = (1.0, 0.9, 0.78)
so = bpy.data.objects.new('sonne', sonne); sc.collection.objects.link(so); so.rotation_euler = (math.radians(80), 0, math.radians(-72))

cam = bpy.data.cameras.new('kamera'); cam.sensor_fit = 'AUTO'; cam.clip_start = 0.001; cam.dof.use_dof = True
ko = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(ko); sc.camera = ko
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
t = ko.constraints.new('TRACK_TO'); t.target = ziel; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
cam.dof.focus_object = ziel

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

# die Kugel: Chrom, 55 cm Radius
R = 0.55
chrom = bpy.data.materials.new('chrom'); chrom.use_nodes = True; cp = chrom.node_tree.nodes['Principled BSDF']
cp.inputs['Base Color'].default_value = (0.93, 0.93, 0.92, 1); cp.inputs['Metallic'].default_value = 1.0; cp.inputs['Roughness'].default_value = 0.01
bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=160, ring_count=80); kugel = bpy.context.object
bpy.ops.object.shade_smooth(); kugel.data.materials.append(chrom)

# Christian: «Kamera flacher, Kamerafahrt und Zoom. Sie soll über den Text rollen. Den ganzen Text sehen genügt am Schluss.»
# Kein Kreislauf mehr, sondern ein Film: die Kugel rollt in Schlangenlinien über die Zeilen (unten links nach oben rechts), bremst
# und bleibt neben der ersten Zeile liegen; die Kamera fährt flach mit, zoomt heran, steigt am Ende auf und zeigt den ganzen Satz.
PUNKTE = [(-1.55, -0.62), (-0.95, -0.42), (0.0, -0.18), (0.72, 0.08), (0.2, 0.33), (-0.55, 0.45), (0.25, 0.74), (1.35, 0.82)]
def spline(u):
    """Catmull-Rom durch PUNKTE, u in 0 … 1"""
    n = len(PUNKTE) - 1; x = min(n - 1e-9, max(0.0, u * n)); i = int(x); f = x - i
    p0, p1, p2, p3 = PUNKTE[max(0, i - 1)], PUNKTE[i], PUNKTE[i + 1], PUNKTE[min(n, i + 2)]
    return tuple(0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * f + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f * f + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f ** 3) for k in (0, 1))
NS = 3000; SP = [spline(i / NS) for i in range(NS + 1)]; SL = [0.0]
for i in range(NS): SL.append(SL[-1] + math.dist(SP[i], SP[i + 1]))
def auf_bahn(w):
    s_ = min(1.0, max(0.0, w)) * SL[-1]; lo, hi = 0, NS
    while hi - lo > 1:
        mi = (lo + hi) // 2
        if SL[mi] <= s_: lo = mi
        else: hi = mi
    f = (s_ - SL[lo]) / max(1e-9, SL[hi] - SL[lo]); return (SP[lo][0] + f * (SP[hi][0] - SP[lo][0]), SP[lo][1] + f * (SP[hi][1] - SP[lo][1]))

def mix(u, v, f): return u + (v - u) * f
def zug(p):
    """Anteil des Weges: von Anfang an in Fahrt, gegen 80 % der Zeit sanft zum Stehen"""
    t = min(1.0, p / 0.8); return 1 - (1 - t) ** 2.2
ENDE_K, ENDE_Z = (0.0, -2.9, 3.0), (0.0, -0.12, 0.0)

def stelle(p):
    x, y = auf_bahn(zug(p)); kugel.location = (x, y, R)
    # mitfahren: flach, schräg hinter der Kugel, langsam herumschwenkend und heranzoomend
    phi = math.radians(mix(-108, -62, sanft(p / 0.6)))
    d = mix(2.9, 2.15, sanft(p / 0.55)); h = mix(0.3, 0.42, sanft(p / 0.55))
    mit_k = (x + d * math.cos(phi), y + d * math.sin(phi), h); mit_z = (x, y, R * 0.55)
    # am Ende aufsteigen und zurückziehen: der ganze Satz
    e = sanft((p - 0.55) / 0.33)
    ko.location = tuple(mix(u, v, e) for u, v in zip(mit_k, ENDE_K))
    ziel.location = tuple(mix(u, v, e) for u, v in zip(mit_z, ENDE_Z))
    cam.lens = mix(mix(30, 46, sanft(p / 0.55)), 36, e)
    cam.dof.aperture_fstop = mix(4.0, 11, e)

def liste(s):
    out = []
    for teil in s.split(','):
        if '-' in teil: x, y = map(int, teil.split('-')); out += list(range(x, y + 1))
        else: out.append(int(teil))
    return out

for f in liste(a.bilder):
    stelle(((f - 1) % BILDER) / BILDER)
    sc.render.filepath = f'{a.aus}{f:04d}.jpg'
    bpy.ops.render.render(write_still=True)
    print('BILD', f, flush=True)

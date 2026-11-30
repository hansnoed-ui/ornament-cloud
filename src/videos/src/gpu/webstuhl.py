# Der Webstuhl (Blender Cycles). 28. November 2026. Christian: «Khipu und Webstuhl, aber auf höchstem Niveau», «dezente Farben»,
# «genug Kamerabewegung».
# In 30 Sekunden entsteht ein Gewebe, Faden für Faden gerechnet: 64 Kettfäden aus Baumwolle, 392 Schüsse aus Wolle, jeder Schuss läuft
# wirklich über und unter den Kettfäden (Schussrips: die Kette verschwindet, das Bild liegt im Schuss, wie in den Wirkereien der Anden)
# *(G)*. Zuerst langsam, damit man das Weben sieht: das Fach öffnet sich (der Litzenstab hebt jeden zweiten Kettfaden), das Schiffchen
# trägt den Schuss durch, der Schuss wird angeschlagen, das Fach wechselt. Dann im Zeitraffer, und das Muster wächst: Stufenrauten und
# Stufenzickzack (muster.py), ein Rapport, der sich nicht ganz wiederholt (Zettel 3/2), dazu als Schriftband der Satz von 3/2 selbst. Text und Textil: beide von lat. texere, weben.
# Garn: Zwirn mit Faserrichtung und Flaum (garn.py). Die Kamera steht nie: nah am Warenrand, dann steigend um das wachsende Gewebe,
# am Ende im Streiflicht dicht über das fertige Muster.
#   blender -b -P webstuhl.py -- --bilder 1-900 --aus /w/webstuhl/f
import argparse, math, os, sys
import bpy
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import garn, muster

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1')
ap.add_argument('--proben', type=int, default=144)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--aus', default='/w/aus/f')
ap.add_argument('--stoff', default='/w/stoff/')
ap.add_argument('--flaum', type=float, default=1.0)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
BILDER, TAU, ZEIT = 900, math.tau, 30.0

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'
sc.cycles.samples = a.proben; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.015
sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPTIX'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = a.b, a.h, 100
sc.render.use_persistent_data = True
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 94
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)
def sanftv(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def mix(u, v, f): return u + (v - u) * f

# ---------- Masse (Meter) ----------
NW, NP = muster.SPALTEN, muster.REIHEN * 4            # Kettfäden, Schüsse (vier Schüsse je Musterreihe → quadratische Musterfelder)
KA, RW, RF, PA = 0.0024, 0.00042, 0.00058, 0.0006     # Kettabstand, Radius Kette, Radius Schuss, Schussabstand
X = (np.arange(NW) - (NW - 1) / 2) * KA; BREIT = X[-1] - X[0]
AMP = (RW + RF) * 0.82                                # Auf und Ab des Schusses um die Kette
Y0, Y1 = -0.035, 0.37                                 # Kette von hier bis dort
HUB, LITZE = 0.011, 0.07                              # Öffnung des Fachs am Litzenstab, Abstand des Litzenstabs vom Warenrand
FELD = muster.farbfeld()
KETTFARBE = (0.66, 0.61, 0.5)

# ---------- Zeitplan der Schüsse: drei langsam, dann immer schneller (Zeitraffer), Ende des Webens bei 24,5 s ----------
ENDE, VOR = 24.5, 16          # VOR: so viele Schüsse sind zu Beginn schon gewebt (die Randstreifen), damit man von Anfang an Gewebe sieht
def plan(dmin):
    d = np.maximum(dmin, 1.6 * 0.8 ** np.maximum(0, np.arange(NP - VOR) - 2)); return np.concatenate([np.zeros(VOR), d])
lo, hi = 0.005, 0.2
for _ in range(40):
    mi = (lo + hi) / 2
    if plan(mi).sum() > ENDE: hi = mi
    else: lo = mi
DAUER = plan(lo); BEGINN = np.concatenate([[0], np.cumsum(DAUER)])
def stand(t):
    """Schuss k, Anteil u in ihm, und ob noch langsam gewebt wird"""
    if t >= BEGINN[-1]: return NP, 0.0, False
    k = max(VOR, int(np.searchsorted(BEGINN, t, side='right')) - 1); return k, (t - BEGINN[k]) / DAUER[k], DAUER[k] >= 0.3
KS = VOR + int(np.argmax(DAUER[VOR:] < 0.3)); T_SCHNELL = float(BEGINN[KS]); R_ENDE = 1 if (KS - 1) % 2 == 0 else -1   # Seite, auf der das Schiffchen zuletzt herauskam

# ---------- Schussfäden ----------
STOFF_SCHUSS = garn.garnstoff('schuss', (0.5, 0.5, 0.5), attribut='farbe'); FLAUM_SCHUSS = garn.flaumstoff('schussflaum', (0.5, 0.5, 0.5), attribut='farbe')
NX = int((BREIT + 1.6 * KA) / 0.0003)
def schusslinie(k, wende=True):
    """Mittellinie des Schusses k in Laufrichtung (gerade k: von links nach rechts), fertig angeschlagen, mit Wende am Rand"""
    r = 1 if k % 2 == 0 else -1
    xs = np.linspace(-(BREIT / 2 + 0.8 * KA), BREIT / 2 + 0.8 * KA, NX) * r
    rand = sanftv((BREIT / 2 + 0.75 * KA - np.abs(xs)) / (0.6 * KA))
    z = AMP * np.cos(np.pi * (xs - X[0]) / KA + np.pi * k) * rand
    P = np.stack([xs, np.full(NX, (k + 0.5) * PA), z], 1)
    if wende and k < NP - 1:
        th = np.linspace(0, np.pi, 14)[1:]
        P = np.concatenate([P, np.stack([xs[-1] + r * PA * 0.62 * np.sin(th), (k + 0.5) * PA + PA / 2 - PA / 2 * np.cos(th), np.zeros(13)], 1)])
    return P
def schussfarbe(k, xs):
    """Farbe je Punkt: das Musterfeld des nächsten Kettfadens, über den dieser Schuss läuft (gewechselt wird verdeckt unter der Kette)"""
    par = k % 2; i = (xs - X[0]) / KA; io = np.clip(2 * np.round((i - par) / 2) + par, 0, NW - 1).astype(int)
    return FELD[min(muster.REIHEN - 1, k // 4), io]
SEITEN_S = 6
schuesse = []
for k in range(NP):
    P = schusslinie(k); C = schussfarbe(k, P[:, 0])
    V, F, UV, _ = garn.zwirn(P, RF, faeden=2, drall=290.0, seiten=SEITEN_S, phase=k * 0.7)
    me = garn.netz(f'schuss{k}', V, F, UV); ca = me.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT')
    cv = np.tile(np.repeat(np.concatenate([C, np.ones((len(C), 1), np.float32)], 1), SEITEN_S, axis=0), (2, 1)); ca.data.foreach_set('color', cv.astype(np.float32).ravel())
    ob = bpy.data.objects.new(f'schuss{k}', me); sc.collection.objects.link(ob); me.materials.append(STOFF_SCHUSS); ob.hide_render = True
    teile = [ob]
    if a.flaum > 0:
        H = garn.flaum(P, RF, dichte=8000 * a.flaum, lang=(0.0003, 0.0013), saat=k)
        H = H[H[:, 0, 2] > -0.0002]                                                   # nur die Oberseite braucht Flaum
        of = bpy.data.objects.new(f'sflaum{k}', garn.haare(f'sflaum{k}', H, radius=0.000012, farben=schussfarbe(k, H[:, 0, 0])))
        sc.collection.objects.link(of); of.data.materials.append(FLAUM_SCHUSS); of.hide_render = True; teile.append(of)
    schuesse.append(teile)
# der Schuss, der gerade eingetragen wird (jedes Bild neu geformt)
P0 = schusslinie(0, wende=False); Vl, Fl, UVl, _ = garn.zwirn(P0, RF, faeden=2, drall=290.0, seiten=SEITEN_S)
me_l = garn.netz('eintrag', Vl, Fl, UVl); ca_l = me_l.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT')
eintrag = bpy.data.objects.new('eintrag', me_l); sc.collection.objects.link(eintrag); me_l.materials.append(STOFF_SCHUSS)

# ---------- Kettfäden (jedes Bild neu: das Fach) ----------
STOFF_KETTE = garn.garnstoff('kette', KETTFARBE, rauh=0.8, glanz=0.15, faser=0.7)
NY = int((Y1 - Y0) / 0.0011); YS = np.linspace(Y0, Y1, NY); SEITEN_K = 5
def kettlinie(i, hub, rand, litze_y):
    g = np.where(YS <= rand, 0.0, np.where(YS <= litze_y, (YS - rand) / (litze_y - rand), np.clip((Y1 - 0.03 - YS) / (Y1 - 0.03 - litze_y), 0, 1)))
    g = np.convolve(np.pad(g, 6, mode='edge'), np.ones(13) / 13, mode='valid')          # keine harten Knicke
    return np.stack([np.full(NY, X[i]), YS, hub * g], 1)
kette_me = []; nvk = None
for i in range(NW):
    V, F, UV, _ = garn.zwirn(kettlinie(i, 0, 0, LITZE), RW, faeden=2, drall=520.0, seiten=SEITEN_K, phase=i * 1.3)
    me = garn.netz(f'kette{i}', V, F, UV); ob = bpy.data.objects.new(f'kette{i}', me); sc.collection.objects.link(ob); me.materials.append(STOFF_KETTE); kette_me.append(me)
# (kein Flaum an der Kette: Baumwolle ist glatt, und der Flaum müsste jedes Bild mit dem Fach wandern)

# ---------- Holz: Bäume, Litzenstab, Schiffchen ----------
def holz(name, farbe):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; bs = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (4.0, 60.0, 60.0)
    wv = n.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 3.0; wv.inputs['Distortion'].default_value = 6.0; wv.inputs['Detail'].default_value = 4.0
    l.new(tc.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], wv.inputs['Vector'])
    rp = n.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (*[c * 0.55 for c in farbe], 1); rp.color_ramp.elements[1].color = (*farbe, 1)
    l.new(wv.outputs['Fac'], rp.inputs['Fac']); l.new(rp.outputs['Color'], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = 0.5
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.25; bu.inputs['Distance'].default_value = 0.0003
    l.new(wv.outputs['Fac'], bu.inputs['Height']); l.new(bu.outputs['Normal'], bs.inputs['Normal']); return m
HOLZ, HOLZ_DUNKEL = holz('holz', (0.33, 0.2, 0.1)), holz('holzdunkel', (0.16, 0.09, 0.045))
def stab(name, radius, laenge, ort_, stoff):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=laenge, vertices=40, location=ort_, rotation=(0, math.pi / 2, 0)); o = bpy.context.object
    bpy.ops.object.shade_smooth(); o.data.materials.append(stoff); return o
stab('warenbaum', 0.007, BREIT + 0.09, (0, -0.012, -0.007 - RW), HOLZ_DUNKEL)
stab('kettbaum', 0.007, BREIT + 0.09, (0, Y1 - 0.02, -0.007 - RW), HOLZ_DUNKEL)
litzenstab = stab('litzenstab', 0.0045, BREIT + 0.07, (0, LITZE, 0.03), HOLZ)
# Litzen: Fadenschlaufen vom Stab zu jedem zweiten Kettfaden (Satz A = gerade Nummern)
STOFF_LITZE = garn.garnstoff('litze', (0.5, 0.44, 0.33), faser=0.5)
SATZ_A = np.arange(0, NW, 2)
def litzenlinien(rand, zA, zstab):
    y = rand + LITZE; t = np.linspace(0, 1, 6)[None, :, None]
    unten = np.stack([X[SATZ_A], np.full(len(SATZ_A), y), np.full(len(SATZ_A), zA + RW)], 1)[:, None, :]
    oben = np.stack([X[SATZ_A], np.full(len(SATZ_A), y), np.full(len(SATZ_A), zstab - 0.0045)], 1)[:, None, :]
    return unten * (1 - t) + oben * t
LL = litzenlinien(0, 0, 0.03); lv = []; lf = []; lu = []; basis = 0
for q in range(len(SATZ_A)):
    V, F, UV, _ = garn.zwirn(LL[q], 0.00022, faeden=1, seiten=4); lv.append(V); lf.append(F + basis); lu.append(UV); basis += len(V)
litzen_me = garn.netz('litzen', np.concatenate(lv), np.concatenate(lf), np.concatenate(lu)); ol = bpy.data.objects.new('litzen', litzen_me); sc.collection.objects.link(ol); litzen_me.materials.append(STOFF_LITZE)
# Schiffchen: ein Stab, mit Schussgarn umwickelt
schiff = bpy.data.objects.new('schiffchen', None); sc.collection.objects.link(schiff)
s1 = stab('schiffstab', 0.0016, 0.1, (0, 0, 0), HOLZ); s1.parent = schiff
bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=40, ring_count=20, location=(0, 0, 0)); s2 = bpy.context.object; s2.scale = (0.03, 0.0031, 0.0031)
bpy.ops.object.shade_smooth(); s2.data.materials.append(garn.garnstoff('wickel', muster.FARBE['terra'], faser=1.4)); s2.parent = schiff

# ---------- Raum und Licht ----------
w = bpy.data.worlds.new('raum'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; n.clear()
env = n.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(a.stoff + 'sepulchral_chapel_rotunda_4k.hdr')
hg = n.new('ShaderNodeBackground'); hg.inputs['Strength'].default_value = 0.12
dunkel = n.new('ShaderNodeBackground'); dunkel.inputs['Color'].default_value = (0, 0, 0, 1)
lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader'); out = n.new('ShaderNodeOutputWorld')
l.new(env.outputs['Color'], hg.inputs['Color']); l.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); l.new(hg.outputs['Background'], mx.inputs[1]); l.new(dunkel.outputs['Background'], mx.inputs[2])
l.new(mx.outputs['Shader'], out.inputs['Surface'])
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0.1, -0.03)); tisch = bpy.context.object; mt = holz('tisch', (0.03, 0.02, 0.013)); mt.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.8; tisch.data.materials.append(mt)
def licht(name, ort_, ziel_, watt, groesse, farbe):
    li = bpy.data.lights.new(name, 'AREA'); li.energy = watt; li.size = groesse; li.color = farbe
    o = bpy.data.objects.new(name, li); sc.collection.objects.link(o); o.location = ort_
    z_ = bpy.data.objects.new(name + 'ziel', None); sc.collection.objects.link(z_); z_.location = ziel_
    c = o.constraints.new('TRACK_TO'); c.target = z_; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; return o
licht('haupt', (-0.42, -0.30, 0.34), (0, 0.08, 0), 3.8, 0.28, (1.0, 0.9, 0.78))        # warm, flach von links vorn: jede Faser wirft Schatten
licht('kante', (0.30, 0.52, 0.20), (0, 0.08, 0), 3.0, 0.2, (0.82, 0.9, 1.0))            # kühl von hinten: der Flaum leuchtet
licht('fuell', (0.4, -0.3, 0.3), (0, 0.08, 0), 0.5, 0.5, (1.0, 0.95, 0.9))

cam = bpy.data.cameras.new('kamera'); cam.sensor_fit = 'AUTO'; cam.clip_start = 0.004; cam.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(kam); sc.camera = kam
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
tk = kam.constraints.new('TRACK_TO'); tk.target = ziel; tk.track_axis = 'TRACK_NEGATIVE_Z'; tk.up_axis = 'UP_Y'
cam.dof.focus_object = ziel
LANG = NP * PA; TEXT_Y = (40 + 18) * 4 * PA      # Mitte des Schriftbands (muster.py: Reihen 40 bis 75)
STUETZEN = [   # Zeit, Ort, Ziel, Brennweite, Blende
    (0.0,  (-0.080, -0.090, 0.055), (-0.012, 0.018, 0.002), 55, 7.1),
    (2.6,  (-0.010, -0.112, 0.046), (0.000, 0.022, 0.003),  55, 7.1),
    (5.2,  (0.072, -0.080, 0.060),  (0.010, 0.024, 0.002),  55, 7.1),
    (8.0,  (0.125, -0.060, 0.105),  (0.004, 0.034, 0.0),    52, 7.1),
    (11.5, (0.110, -0.170, 0.190),  (0.0, 0.060, 0.0),      50, 5.6),
    (15.5, (-0.040, -0.215, 0.260), (0.0, 0.095, 0.0),      50, 5.6),
    (19.5, (-0.175, -0.100, 0.300), (0.0, 0.120, 0.0),      50, 6.3),
    (23.0, (-0.090, 0.020, 0.400),  (0.0, 0.125, 0.0),      50, 6.3),
    # Schluss: dicht über das Schriftband (die Schrift steht aufrecht, Blick von der Seite der Weberin), dann zurück, bis der ganze Satz steht
    (26.3, (0.075, 0.050, 0.085),   (0.020, TEXT_Y, 0.0),   55, 7.1),
    (30.0, (-0.010, 0.000, 0.190),  (0.0, TEXT_Y, 0.0),     40, 8.0),
    (33.0, (-0.030, -0.030, 0.230), (0.0, TEXT_Y, 0.0),     40, 8.0),
]
def fahrt(t):
    ts = [s_[0] for s_ in STUETZEN]; i = max(0, min(len(ts) - 2, int(np.searchsorted(ts, t, side='right')) - 1))
    f = min(1.0, max(0.0, (t - ts[i]) / (ts[i + 1] - ts[i])))
    def cr(k):
        p0, p1, p2, p3 = (np.array(STUETZEN[max(0, min(len(ts) - 1, i + d))][k], float) for d in (-1, 0, 1, 2))
        return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3)
    return cr(1), cr(2), float(cr(3)), float(cr(4))

def hubwerte(k, u, langsam):
    """Höhe jedes Kettfadens am Litzenstab (in Anteilen des Hubs): gehoben ist, wer unter dem Schuss k liegen soll"""
    def satz(q): return np.where((np.arange(NW) + q) % 2 == 1, 1.0, -0.25) if VOR <= q < NP else np.zeros(NW)
    staerke = min(1.0, max(0.14, DAUER[min(k, NP - 1)] / 0.5)) if k < NP else 0.0
    f = sanft(u / 0.2) if langsam else 1.0
    return (satz(k - 1) * (1 - f) + satz(k) * f) * staerke

def stelle(t):
    k, u, langsam = stand(t)
    rand = PA * (k if langsam else min(NP, k + u))                    # Warenrand
    hub = hubwerte(k, u, langsam) * HUB
    litze_y = rand + LITZE
    for i in range(NW):
        V, _, _, _ = garn.zwirn(kettlinie(i, hub[i], rand, litze_y), RW, faeden=2, drall=520.0, seiten=SEITEN_K, phase=i * 1.3)
        kette_me[i].vertices.foreach_set('co', V.astype(np.float32).ravel()); kette_me[i].update()
    zA = hub[0]; zstab = zA + 0.021; litzenstab.location = (0, litze_y, zstab)
    LLn = litzenlinien(rand, zA, zstab); lvn = [garn.zwirn(LLn[q], 0.00022, faeden=1, seiten=4)[0] for q in range(len(SATZ_A))]
    litzen_me.vertices.foreach_set('co', np.concatenate(lvn).astype(np.float32).ravel()); litzen_me.update()
    # fertige Schüsse
    fertig = (k - 1 if (u < 0.2 and k > VOR) else k) if langsam else k
    for q, teile in enumerate(schuesse):
        for o in teile: o.hide_render = q >= fertig
    # der Schuss in Arbeit und das Schiffchen
    eintrag.hide_render = True
    y_ein = rand + 0.021
    if langsam and k < NP:
        r = 1 if k % 2 == 0 else -1
        if u < 0.2 and k > VOR:       # der vorige Schuss wird vom wechselnden Fach eingebunden
            q = k - 1; P = schusslinie(q, wende=False); P[:, 2] *= sanft(u / 0.2); C = schussfarbe(q, P[:, 0]); zeig = True; nr = q
        elif u >= 0.2:
            ein = sanft((u - 0.2) / 0.45); schlag = sanft((u - 0.65) / 0.3)
            P = schusslinie(k, wende=False); C = schussfarbe(k, P[:, 0]); nr = k
            weg = np.abs(P[:, 0] - P[0, 0])
            P[:, 1] += (y_ein - (k + 0.5) * PA) * (1 - schlag) * sanftv(weg / 0.03); P[:, 2] = 0.0016 * (1 - schlag) * sanftv(weg / 0.02)
            spitze = (BREIT + 1.6 * KA) * ein                         # so weit ist der Schuss eingetragen
            zu = weg > spitze; P[zu, 0] = P[0, 0] + r * (spitze + (weg[zu] - spitze) * 1e-4); P[zu, 1] = P[~zu][-1, 1] if (~zu).any() else P[0, 1]; P[zu, 2] = P[~zu][-1, 2] if (~zu).any() else 0
            zeig = ein > 0.01
        else: zeig = False
        if zeig:
            V, _, _, _ = garn.zwirn(P, RF, faeden=2, drall=290.0, seiten=SEITEN_S, phase=nr * 0.7)
            me_l.vertices.foreach_set('co', V.astype(np.float32).ravel())
            cv = np.tile(np.repeat(np.concatenate([C, np.ones((len(C), 1), np.float32)], 1), SEITEN_S, axis=0), (2, 1)); ca_l.data.foreach_set('color', cv.astype(np.float32).ravel())
            me_l.update(); eintrag.hide_render = False
        ein = sanft((u - 0.2) / 0.45)
        schiff.location = (r * (-(BREIT / 2 + 0.07) + (BREIT + 0.14) * ein), y_ein, 0.0022)
    else:
        # nach dem langsamen Teil gleitet das Schiffchen zur Seite aus dem Bild
        schiff.location = (R_ENDE * (BREIT / 2 + 0.07 + 0.5 * sanft((t - T_SCHNELL) / 1.2)), y_ein, 0.0022)
    schiff.hide_render = t > T_SCHNELL + 1.3
    for o in [eintrag, litzenstab, ol, schiff] + [x for teile in schuesse for x in teile]: o.update_tag()
    bpy.context.view_layer.update()
    o_, z_, bw, bl = fahrt(t)
    kam.location = o_; ziel.location = z_; cam.lens = bw; cam.dof.aperture_fstop = bl

def liste(s):
    out = []
    for teil in s.split(','):
        if '-' in teil: x, y = map(int, teil.split('-')); out += list(range(x, y + 1))
        else: out.append(int(teil))
    return out

print('Webstuhl:', NW, 'Kettfäden,', NP, 'Schüsse, Gewebe', round(BREIT * 100, 1), '×', round(LANG * 100, 1), 'cm; schnell ab', round(T_SCHNELL, 1), 's; kürzester Schuss', round(float(DAUER[VOR:].min()), 3), 's', flush=True)
for fr in liste(a.bilder):
    stelle((fr - 1) / BILDER * ZEIT)
    sc.render.filepath = f'{a.aus}{fr:04d}.jpg'
    bpy.ops.render.render(write_still=True)
    print('BILD', fr, flush=True)

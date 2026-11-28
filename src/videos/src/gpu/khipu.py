# Khipu der Theorie (Blender Cycles). 28. November 2026. Christian: «Machen wir etwas mit Textil. Theoriefäden, Weben, südamerikanische
# Muster, textile Installationen», dann: «Khipu und Webstuhl, aber auf höchstem Niveau».
#
# Ein Khipu ist die Knotenschrift der Anden: an einer Hauptschnur hängen Schnüre, an ihnen Nebenschnüre; Farbe, Lage und Art der Knoten
# tragen die Aufzeichnung. Zahlen stehen dezimal: in der Einerstelle ein Achterknoten für 1 und ein langer Knoten mit 2 bis 9 Windungen
# für 2 bis 9, in den höheren Stellen einfache Knoten (L. Leland Locke 1912; M. und R. Ascher) *(G)*.
# Hier zeichnet das Khipu die Theorie auf (daten/zettel.json aus alpha/theorie/theorie.js):
#   - je Zettel eine Schnur, 53 im Ganzen, in neun Gruppen (Bereiche), jede Gruppe in ihrer Farbe;
#   - die Schnur trägt ihre Nummer: Zehnerstelle = Bereich (einfache Knoten), Einerstelle = Zettel (Achterknoten oder langer Knoten);
#     Zettel 3/4 liest sich also als 34;
#   - je Verweis eine dünnere Nebenschnur in der Farbe des Zielbereichs, mit der Nummer des Ziels geknotet (134 Verweise).
# Die Hauptschnur folgt im Grundriss der Re-entry-Schlaufe des Signets (r = 0,45 + cos t): von der Seite eine hängende Installation,
# von oben das Zeichen von ornament.cloud. Film, 58 s: ein Flug an einer Schnur hinab, langsames Lesen von vier Schnüren, dann zurück in
# den Raum und in der Spirale nach oben bis zum Blick auf das Zeichen.
# Garn: Zwirn mit Faserrichtung und Flaum (garn.py). Farben nach Naturfarbstoffen der Anden (Cochenille, Indigo, Naturtöne der
# Kamelidenwolle und Baumwolle) *(G)*; keine Nachbildung eines bestimmten überlieferten Khipu.
#   blender -b -P khipu.py -- --bilder 1-900 --aus /w/khipu/f
import argparse, json, math, os, sys
import bpy
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import garn

ap = argparse.ArgumentParser()
ap.add_argument('--bilder', default='1')
ap.add_argument('--proben', type=int, default=160)
ap.add_argument('--b', type=int, default=1080)
ap.add_argument('--h', type=int, default=1350)
ap.add_argument('--aus', default='/w/aus/f')
ap.add_argument('--stoff', default='/w/stoff/')
ap.add_argument('--daten', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'zettel.json'))
ap.add_argument('--flaum', type=float, default=1.0)   # 0 = ohne Härchen (schnelle Probe)
ap.add_argument('--spur', default='')                 # statt zu rechnen: Bildorte der Schnüre je Bild in diese Datei (für die Beschriftung, beschriften.py)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
ZEIT = 58.0; BILDER, TAU = int(ZEIT * 30), math.tau          # zweite Fassung: länger (Christian: «Der Film darf auch länger dauern»)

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

# ---------- Daten ----------
D = json.load(open(a.daten)); ZETTEL = D['zettel']
# Christian: «Mach die Fäden mit dezenten Farben.» Naturtöne und verblichene Färbungen statt Buntfarben.
FARBEN = {1: (0.62, 0.56, 0.45),      # Baumwolle, ungefärbt
          2: (0.42, 0.34, 0.24),      # Sand (helle Kamelidenwolle)
          3: (0.33, 0.13, 0.11),      # verblichene Cochenille
          4: (0.12, 0.16, 0.22),      # verblichenes Indigo
          5: (0.43, 0.34, 0.17),      # matter Ocker
          6: (0.19, 0.22, 0.15),      # Salbei
          7: (0.07, 0.055, 0.045),    # Dunkelbraun
          8: (0.23, 0.16, 0.20),      # Mauve
          9: (0.39, 0.21, 0.13)}      # Terrakotta
STOFF = {b: garn.garnstoff(f'garn{b}', f) for b, f in FARBEN.items()}
FLAUM = {b: garn.flaumstoff(f'flaum{b}', f) for b, f in FARBEN.items()}

# ---------- Mittellinie einer hängenden Schnur mit Knoten (lokal: z nach unten negativ) ----------
def schnur(L, r, knoten, saat, ds, kopf=None):
    """knoten: Liste (Abstand vom Anfang, Art, Zahl); Art 'e' einfach, 'l' lang (Zahl Windungen), 'a' Achterknoten.
    kopf: Punkte (k×3), die vor dem Faden stehen (die Schlinge um die Hauptschnur)."""
    rg = np.random.default_rng(saat); teile = []; z = 0.0
    def gerade(bis):
        nonlocal z
        if bis >= z: return
        m = max(2, int((z - bis) / ds)); zz = np.linspace(z, bis, m, endpoint=False)
        teile.append(np.stack([np.zeros(m), np.zeros(m), zz], 1)); z = bis
    for pos, art, n in sorted(knoten):
        gerade(-pos)
        if art in ('e', 'l'):
            w = 1.6 if art == 'e' else float(n); rho = r * (1.12 if art == 'e' else 1.0); h = w * 2.08 * r
            m = int(w * 30); u = np.linspace(0, 1, m, endpoint=False); ph = rg.uniform(0, TAU)
            f = sanftv(u * w / 0.35) * sanftv((1 - u) * w / 0.35)
            teile.append(np.stack([rho * f * np.cos(TAU * w * u + ph), rho * f * np.sin(TAU * w * u + ph), z - h * u], 1)); z -= h
        else:   # Achterknoten: zwei Schlaufen, die sich in der Mitte kreuzen
            h = 6.5 * r; m = 90; u = np.linspace(0, 1, m, endpoint=False); t = TAU * u; f = np.sin(np.pi * u) ** 0.6; ph = rg.uniform(0, TAU)
            x = 1.9 * r * np.sin(t) * f; y = 1.0 * r * np.cos(t) * f - 1.0 * r * f; zz = z - h * u + 1.7 * r * np.sin(2 * t) * f
            c, s = math.cos(ph), math.sin(ph)
            teile.append(np.stack([x * c - y * s, x * s + y * c, zz], 1)); z -= h
    gerade(-L)
    P = np.concatenate(teile)
    # die Schnur hängt nicht schnurgerade: weiche Wellen, die nach unten zunehmen (vom Knoten und vom Aufwickeln)
    t = -P[:, 2]; ampl = 0.0011 * sanftv(t / 0.12)
    for k in range(3):
        wl = rg.uniform(0.11, 0.3); P[:, 0] += ampl * np.sin(TAU * t / wl + rg.uniform(0, TAU)) / (k + 1); P[:, 1] += ampl * np.sin(TAU * t / wl + rg.uniform(0, TAU)) / (k + 1)
    if kopf is not None: P = np.concatenate([kopf, P])
    Q = P.copy(); Q[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4   # kleine Knicke glätten
    return Q

def zahl_knoten(b, j, r, zehner, einer):
    """Zettel b/j als Zahl 10·b + j: b einfache Knoten in der Zehnerstelle, in der Einerstelle Achter (1) oder langer Knoten (j Windungen)"""
    k = [(zehner + i * 6.2 * r, 'e', 1) for i in range(b)]
    k.append((einer, 'a', 1) if j == 1 else (einer, 'l', j))
    return k

# ---------- Hauptschnur: Re-entry-Schlaufe im Grundriss ----------
LA, LB, LK = 1.0, 0.45, 1.2
NT = 6000; tt = np.linspace(0, TAU, NT, endpoint=False) + math.pi   # Beginn an der Spitze der Innenschleife
rr = LB + LA * np.cos(tt); roh = np.stack([LK * rr * np.cos(tt), LK * rr * np.sin(tt)], 1)
seg = np.linalg.norm(np.diff(np.vstack([roh, roh[:1]]), axis=0), axis=1); UMFANG_ROH = seg.sum()
ABSTAND, LUECKE = 0.042, 1.3
PLAETZE = len(ZETTEL) + 9 * LUECKE; UMFANG = PLAETZE * ABSTAND; MASS = UMFANG / UMFANG_ROH
mitte = (roh.min(0) + roh.max(0)) / 2; GR = (roh - mitte) * MASS
Z0 = 1.62; RH = 0.0046
bogen = np.concatenate([[0], np.cumsum(seg)]) * MASS
def ort(s):
    """Punkt, Tangente und Höhe der Hauptschnur bei Bogenlänge s"""
    s = s % UMFANG; i = np.searchsorted(bogen, s) - 1; i = max(0, min(NT - 1, i)); j = (i + 1) % NT
    f = (s - bogen[i]) / max(1e-9, bogen[i + 1] - bogen[i]); p = GR[i] * (1 - f) + GR[j] * f; tg = GR[j] - GR[i]; tg /= np.linalg.norm(tg)
    return p, tg, Z0 + 2.2 * RH * math.sin(tt[i] - math.pi)   # an der Kreuzung liegt ein Ast über dem anderen
NH = int(UMFANG / 0.0012); sH = np.linspace(-0.01, UMFANG + 0.01, NH)
PH = np.array([[*ort(s)[0], ort(s)[2]] for s in sH])
V, F, UV, K = garn.zwirn(PH, RH, faeden=3, drall=round(UMFANG * 62) / UMFANG, seiten=9)
me = garn.netz('hauptschnur', V, F, UV); haupt = bpy.data.objects.new('hauptschnur', me); sc.collection.objects.link(haupt)
me.materials.append(STOFF[7]); me.materials.append(STOFF[1])
nfk = len(F) // 3; me.polygons.foreach_set('material_index', np.concatenate([np.zeros(2 * nfk, np.int32), np.ones(len(F) - 2 * nfk, np.int32)]))
if a.flaum > 0:
    hf = bpy.data.objects.new('hauptflaum', garn.haare('hauptflaum', garn.flaum(PH, RH, dichte=30000 * a.flaum, lang=(0.0008, 0.003), saat=1))); sc.collection.objects.link(hf); hf.data.materials.append(FLAUM[7])
# Aufhängung: sechs dünne Fäden zur Decke
for k in range(6):
    p, tg, z = ort(UMFANG * (k + 0.37) / 6); PA = np.stack([np.full(200, p[0]), np.full(200, p[1]), np.linspace(z + RH, 5.2, 200)], 1)
    Va, Fa, UVa, _ = garn.zwirn(PA, 0.00045, faeden=1, seiten=5); ma = garn.netz('aufhaengung', Va, Fa, UVa); oa = bpy.data.objects.new('aufhaengung', ma); sc.collection.objects.link(oa); ma.materials.append(STOFF[7]); oa.visible_shadow = False; oa.visible_glossy = False; oa.visible_diffuse = False; oa.visible_camera = False   # unsichtbar: nah an der Kamera wurden die Fäden im Blick von oben zu hellen Streifen

# ---------- Schnüre und Nebenschnüre ----------
RP, RN = 0.0016, 0.00105
nummer = {z['id']: (z['b'], z['j']) for z in ZETTEL}
schnuere = []   # (Objekt, Phase) für das Schwingen
orte = []
platz = 0.0; vorher = None
for nr, z in enumerate(ZETTEL):
    if z['b'] != vorher: platz += LUECKE; vorher = z['b']
    s = (platz + 0.5) * ABSTAND; platz += 1.0
    p, tg, zh = ort(s); rg = np.random.default_rng(100 + nr)
    halter = bpy.data.objects.new(f'halter{nr}', None); sc.collection.objects.link(halter)
    halter.location = (p[0], p[1], zh); halter.rotation_euler = (0, 0, math.atan2(tg[1], tg[0]))
    # Schlinge um die Hauptschnur (anderthalb Windungen, in der Ebene quer zur Hauptschnur), dann nach unten
    rho = RH + RP * 1.05; th = np.linspace(0, 3 * math.pi, 80)
    kopf = np.stack([2.4 * RP * (th / (3 * math.pi) - 0.5), rho * np.cos(th), rho * np.sin(th)], 1)
    L = rg.uniform(0.47, 0.56)
    kn = zahl_knoten(z['b'], z['j'], RP, 0.10, 0.285) + [(L - 0.014, 'e', 1)]
    P = schnur(L, RP, kn, 200 + nr, 0.0008)
    P[:, 1] += -rho * (1 - sanftv(-P[:, 2] / 0.03))    # von der Seite der Schlinge unter die Mitte der Hauptschnur
    P[:, 0] += 2.4 * RP * 0.5 * (1 - sanftv(-P[:, 2] / 0.03))
    P = np.concatenate([kopf, P]); Q = P.copy(); Q[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4; P = Q
    Vv, Ff, Uu, _ = garn.zwirn(P, RP, faeden=2, drall=-118.0, seiten=7, phase=rg.uniform(0, TAU))
    me = garn.netz(f'schnur{nr}', Vv, Ff, Uu); ob = bpy.data.objects.new(f'schnur{nr}', me); sc.collection.objects.link(ob)
    me.materials.append(STOFF[z['b']]); ob.parent = halter
    teile = [ob]
    if a.flaum > 0:
        H = garn.flaum(P, RP, dichte=15000 * a.flaum, saat=300 + nr)
        ende = garn.flaum(P[-14:], RP, dichte=180000 * a.flaum, lang=(0.002, 0.006), saat=400 + nr)     # Quaste am Ende
        of = bpy.data.objects.new(f'flaum{nr}', garn.haare(f'flaum{nr}', np.concatenate([H, ende]))); sc.collection.objects.link(of)
        of.data.materials.append(FLAUM[z['b']]); of.parent = halter; teile.append(of)
    # Nebenschnüre: je Verweis eine, in der Farbe des Zielbereichs, mit der Nummer des Ziels
    for q, ziel in enumerate(z['v']):
        zb, zj = nummer[ziel]; ab = 0.042 + q * 0.011; az = rg.uniform(0, TAU) if q else rg.uniform(-0.6, 0.6) + math.pi / 2
        Ln = rg.uniform(0.21, 0.27)
        Pn = schnur(Ln, RN, zahl_knoten(zb, zj, RN, 0.05, 0.135) + [(Ln - 0.009, 'e', 1)], 500 + nr * 7 + q, 0.0006)
        tn = -Pn[:, 2]; aus = rg.uniform(0.007, 0.013) * (1 - np.exp(-tn / 0.012))      # steht erst ab, hängt dann gerade
        Pn[:, 0] += aus * math.cos(az); Pn[:, 1] += aus * math.sin(az)
        rn = RP + RN * 1.05; thn = np.linspace(0, 3 * math.pi, 60) + az + math.pi
        kopfn = np.stack([rn * np.cos(thn), rn * np.sin(thn), 2.2 * RN * (0.5 - (thn - thn[0]) / (3 * math.pi))], 1)
        Pn[:, 0] += rn * math.cos(az) * 1.0; Pn[:, 1] += rn * math.sin(az) * 1.0
        Pn = np.concatenate([kopfn, Pn]); Q = Pn.copy(); Q[1:-1] = (Pn[:-2] + 2 * Pn[1:-1] + Pn[2:]) / 4; Pn = Q
        # an der Schnur ansetzen: Lage der Schnur in der Höhe ab (ihre Wellen sind dort noch klein)
        i0 = np.argmin(np.abs(P[80:, 2] + ab)) + 80; Pn += P[i0]
        Vn, Fn, Un, _ = garn.zwirn(Pn, RN, faeden=2, drall=-170.0, seiten=6, phase=rg.uniform(0, TAU))
        mn = garn.netz(f'neben{nr}_{q}', Vn, Fn, Un); on = bpy.data.objects.new(f'neben{nr}_{q}', mn); sc.collection.objects.link(on)
        mn.materials.append(STOFF[zb]); on.parent = halter
        if a.flaum > 0:
            Hn = np.concatenate([garn.flaum(Pn, RN, dichte=11000 * a.flaum, lang=(0.0004, 0.0018), saat=700 + nr * 7 + q),
                                 garn.flaum(Pn[-12:], RN, dichte=160000 * a.flaum, lang=(0.0015, 0.0045), saat=900 + nr * 7 + q)])
            onf = bpy.data.objects.new(f'nflaum{nr}_{q}', garn.haare(f'nflaum{nr}_{q}', Hn)); sc.collection.objects.link(onf)
            onf.data.materials.append(FLAUM[zb]); onf.parent = halter
    schnuere.append((halter, s / UMFANG, rg.uniform(0, TAU), rg.uniform(0.7, 1.3), math.atan2(tg[1], tg[0])))
    orte.append((p[0], p[1], tg[0], tg[1]))
print('Khipu:', len(ZETTEL), 'Schnüre,', sum(len(z['v']) for z in ZETTEL), 'Nebenschnüre, Umfang', round(UMFANG, 2), 'm, Breite', round(float(np.ptp(GR[:, 0])), 2), 'm', flush=True)

# ---------- Raum und Licht ----------
w = bpy.data.worlds.new('raum'); sc.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; n.clear()
env = n.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(a.stoff + 'sepulchral_chapel_rotunda_4k.hdr')
hg = n.new('ShaderNodeBackground'); hg.inputs['Strength'].default_value = 0.1
dunkel = n.new('ShaderNodeBackground'); dunkel.inputs['Color'].default_value = (0, 0, 0, 1)
lp = n.new('ShaderNodeLightPath'); mx = n.new('ShaderNodeMixShader'); out = n.new('ShaderNodeOutputWorld')
l.new(env.outputs['Color'], hg.inputs['Color']); l.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); l.new(hg.outputs['Background'], mx.inputs[1]); l.new(dunkel.outputs['Background'], mx.inputs[2])
l.new(mx.outputs['Shader'], out.inputs['Surface'])
def flaeche(name, groesse, ort_, dreh, farbe, rauh):
    bpy.ops.mesh.primitive_plane_add(size=groesse, location=ort_, rotation=dreh); o = bpy.context.object
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*farbe, 1); b.inputs['Roughness'].default_value = rauh; o.data.materials.append(m); return o
flaeche('boden', 40, (0, 0, 0), (0, 0, 0), (0.007, 0.0065, 0.006), 0.9)
# runde Wand um den Raum (Rundhorizont): der Übergang zum Boden bleibt bei jeder Kamerarichtung waagrecht
bpy.ops.mesh.primitive_cylinder_add(radius=6.5, depth=10, vertices=96, end_fill_type='NOTHING', location=(0, 0, 5)); wand = bpy.context.object
bpy.ops.object.shade_smooth(); mw = bpy.data.materials.new('wand'); mw.use_nodes = True; bw_ = mw.node_tree.nodes['Principled BSDF']
bw_.inputs['Base Color'].default_value = (0.03, 0.028, 0.026, 1); bw_.inputs['Roughness'].default_value = 0.95; wand.data.materials.append(mw)
def licht(name, ort_, ziel_, watt, groesse, farbe):
    li = bpy.data.lights.new(name, 'AREA'); li.energy = watt; li.size = groesse; li.color = farbe
    o = bpy.data.objects.new(name, li); sc.collection.objects.link(o); o.location = ort_
    z_ = bpy.data.objects.new(name + 'ziel', None); sc.collection.objects.link(z_); z_.location = ziel_
    c = o.constraints.new('TRACK_TO'); c.target = z_; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'; return o
licht('haupt', (-1.7, -1.9, 2.9), (0, 0, 1.3), 135, 1.1, (1.0, 0.9, 0.78))        # warm, von vorn links oben
licht('kante', (1.5, 1.7, 2.3), (0, 0, 1.35), 110, 0.7, (0.82, 0.9, 1.0))          # kühl, von hinten rechts: der Flaum leuchtet
licht('fuell', (1.9, -1.4, 1.0), (0, 0, 1.3), 16, 1.6, (1.0, 0.95, 0.9))
licht('wand', (0.0, 0.0, 0.25), (0.0, 0.0, 6.0), 30, 1.0, (1.0, 0.88, 0.74))                 # ein schwacher Schein von unten an die Decke und die runde Wand

cam = bpy.data.cameras.new('kamera'); cam.sensor_fit = 'AUTO'; cam.clip_start = 0.01; cam.dof.use_dof = True
kam = bpy.data.objects.new('kamera', cam); sc.collection.objects.link(kam); sc.camera = kam
ziel = bpy.data.objects.new('ziel', None); sc.collection.objects.link(ziel)
tk = kam.constraints.new('TRACK_TO'); tk.target = ziel; tk.track_axis = 'TRACK_NEGATIVE_Z'; tk.up_axis = 'UP_Y'
cam.dof.focus_object = ziel

# Kamerafahrt: Stützstellen (Zeit, Ort, Ziel, Brennweite, Blende), dazwischen Catmull-Rom
# Nahfahrt: an fünf benachbarten Schnüren vorn entlang, die Kamera steht je 26 cm aussen vor der Schnur
iv = int(np.argmin([o[1] for o in orte])); iv = max(3, min(len(orte) - 4, iv))
def vor(i, ab, hoehe, seit=0.0):
    x, y, tx, ty = orte[i]; nx, ny = ty, -tx
    if nx * x + ny * y < 0: nx, ny = -nx, -ny           # nach aussen
    return (x + nx * ab + tx * seit, y + ny * ab + ty * seit, Z0 - hoehe), (x, y, Z0 - hoehe)
# Christian: «bring jeweils genug Kamerabewegung in die Animation, mach's nicht zu statisch.» Die Kamera steht nie: nah an sieben
# Schnüren entlang (dabei sinkend), dann in einer steigenden Spirale um das Khipu, bis sie von oben auf das Zeichen sieht und weiterdreht.
def kreis(grad, radius, hoehe): w_ = math.radians(grad); return (radius * math.cos(w_), radius * math.sin(w_), hoehe)
# Zweite Fassung (Christian: «Die Lesehilfe-Texte kommen zu schnell … langsamer, grösser … am Schluss ein Kameraflug zur Logo-Form …
# gerne auch noch einen Flug einem Faden entlang»):
#   0 bis 7 s      Flug dicht an einer Schnur hinab, von der Schlinge bis zur Quaste
#   10 bis 35,5 s  Lesen: die Kamera verweilt bei drei benachbarten Schnüren je 7,5 s und sinkt dabei von den Zehner- zu den Einerknoten
#   35,5 bis 58 s  zurück in den Raum und in der Spirale nach oben, bis die Hauptschnur das Zeichen zeigt (ohne Text)
LESE = [iv - 1, iv, iv + 1]; LESE_T = [(10.0 + k * 9.0, 17.5 + k * 9.0) for k in range(3)]
def entlang(i, tief):
    """dicht an der Schnur i, auf Höhe tief unter der Hauptschnur, den Faden hinab blickend"""
    x, y, tx, ty = orte[i]; nx, ny = ty, -tx
    if nx * x + ny * y < 0: nx, ny = -nx, -ny
    return (x + nx * 0.085 + tx * 0.035, y + ny * 0.085 + ty * 0.035, Z0 - tief + 0.075), (x, y, Z0 - tief - 0.045)
STUETZEN = [(t_, *entlang(LESE[0], h_), 32, 5.6) for t_, h_ in ((0.0, -0.03), (2.3, 0.13), (4.7, 0.29), (7.0, 0.43))]
for i, (t0, t1) in zip(LESE, LESE_T):
    ka, za = vor(i, 0.30, 0.17, -0.012); kb, zb = vor(i, 0.30, 0.25, 0.012)      # die Knoten stehen in den oberen zwei Dritteln, unten bleibt Platz für den Text
    STUETZEN += [(t0, ka, za, 42, 5.6), (t1, kb, zb, 42, 5.6)]
STUETZEN += [
    (40.0, kreis(-128, 1.50, 1.42), (0.0, 0.0, 1.33), 50, 5.6),
    (43.5, kreis(-68, 1.28, 1.62),  (0.0, 0.0, 1.33), 50, 5.6),
    (47.0, kreis(-5, 1.10, 2.05),   (0.0, 0.0, 1.36), 48, 5.6),
    (50.5, kreis(62, 0.78, 2.60),   (0.0, 0.0, 1.42), 44, 6.3),
    (54.0, kreis(125, 0.42, 2.95),  (0.0, 0.0, 1.50), 46, 7.1),
    (58.0, kreis(195, 0.22, 3.08),  (0.0, 0.03, 1.55), 50, 8.0),
    (62.0, kreis(260, 0.16, 3.12),  (0.0, 0.03, 1.55), 52, 8.0),
]
def fahrt(t):
    ts = [s_[0] for s_ in STUETZEN]; i = max(0, min(len(ts) - 2, int(np.searchsorted(ts, t, side='right')) - 1))
    f = (t - ts[i]) / (ts[i + 1] - ts[i]); f = min(1.0, max(0.0, f))
    def cr(k):
        p0, p1, p2, p3 = (np.array(STUETZEN[max(0, min(len(ts) - 1, i + d))][k], float) for d in (-1, 0, 1, 2))
        return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f ** 3)
    return cr(1), cr(2), float(cr(3)), float(cr(4))

def stelle(t):
    # leiser Luftzug: eine Welle läuft um die Schlaufe, dazu jede Schnur mit eigener Unruhe
    for halter, u, ph, st, kurs in schnuere:
        w_ = math.radians(1.1) * math.sin(TAU * (t / 9.0 - u * 2)) + math.radians(0.5) * st * math.sin(TAU * t / 3.7 + ph)
        v_ = math.radians(0.6) * st * math.sin(TAU * t / 5.3 + ph * 1.7)
        halter.rotation_euler = (w_, v_, kurs)
    o, z_, bw, bl = fahrt(t)
    kam.location = o; ziel.location = z_; cam.lens = bw; cam.dof.aperture_fstop = bl

def liste(s):
    out = []
    for teil in s.split(','):
        if '-' in teil: x, y = map(int, teil.split('-')); out += list(range(x, y + 1))
        else: out.append(int(teil))
    return out

if a.spur:
    # Bildorte je Schnur: Aufhängung, Mitte der Zehnerknoten, Einerknoten (x, y in 0 … 1 von links unten, Abstand zur Kamera in Metern)
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    spur = {}
    for fr in liste(a.bilder):
        stelle((fr - 1) / BILDER * ZEIT); bpy.context.view_layer.update(); zeile = []
        for (halter, *_), z in zip(schnuere, ZETTEL):
            orte_ = []
            for tief in (0.0, 0.10 + (z['b'] - 1) * 6.2 * RP / 2 + 1.6 * RP, 0.285 + (z['j'] * RP if z['j'] > 1 else 3 * RP)):
                v = world_to_camera_view(sc, kam, halter.matrix_world @ Vector((0, 0, -tief))); orte_ += [round(v.x, 4), round(v.y, 4), round(v.z, 4)]
            zeile.append(orte_)
        spur[fr] = zeile
    spur['meta'] = {'bilder': BILDER, 'zeit': ZEIT, 'lesen': [LESE_T[0][0] - 0.6, LESE_T[-1][1] + 0.3], 'schnuere': LESE}
    json.dump(spur, open(a.spur, 'w')); print('SPUR', len(spur) - 1, 'Bilder'); sys.exit(0)
for fr in liste(a.bilder):
    stelle((fr - 1) / BILDER * ZEIT)
    sc.render.filepath = f'{a.aus}{fr:04d}.jpg'
    bpy.ops.render.render(write_still=True)
    print('BILD', fr, flush=True)

# Garn für Blender (gemeinsamer Baustein für khipu.py und webstuhl.py). 28. November 2026.
# Ein Faden ist hier kein Schlauch, sondern ein Zwirn: zwei oder drei Einzelfäden, schraubenförmig umeinander gedreht (S- oder Z-Drehung),
# jeder mit Faserrichtung (Bump schräg zur Achse) und einem Flaum aus einzelnen Härchen (Haarkurven), wie Wolle und Baumwolle ihn haben.
# Alles mit numpy gerechnet und direkt in die Netze geschrieben (foreach_set), damit auch Millionen Punkte schnell stehen.
import math
import bpy
import numpy as np

TAU = math.tau

def rahmen(P):
    """Tangente, Normale, Binormale entlang einer Mittellinie (paralleler Transport: verdreht sich nicht von selbst)"""
    P = np.asarray(P, np.float64); n = len(P)
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    N = np.zeros_like(P); B = np.zeros_like(P)
    a = np.array([1.0, 0, 0]) if abs(T[0, 0]) < 0.9 else np.array([0, 1.0, 0])
    N[0] = np.cross(T[0], a); N[0] /= np.linalg.norm(N[0])
    for i in range(1, n):
        v = N[i - 1] - T[i] * np.dot(N[i - 1], T[i]); l = np.linalg.norm(v)
        N[i] = v / l if l > 1e-9 else N[i - 1]
    B = np.cross(T, N)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    return T, N, B, s

def zwirn(P, r, faeden=2, drall=110.0, seiten=7, phase=0.0, zu=False):
    """Zwirn um die Mittellinie P (n×3, Meter), Aussenradius r, Drall in Umdrehungen je Meter (Vorzeichen = S/Z).
    Gibt Punkte (m×3), Vierecke (k×4), UV je Ecke (k×4×2: um den Faden, entlang in Metern) und die Nummer des Einzelfadens je Punkt."""
    T, N, B, s = rahmen(P); n = len(P)
    rp = r * (0.5 if faeden == 2 else 0.54) if faeden > 1 else 0.0          # Abstand der Einzelfäden von der Achse
    rf = r * (0.56 if faeden == 2 else 0.5) if faeden > 1 else r            # Radius eines Einzelfadens
    V, F, UV, K = [], [], [], []
    ring = np.arange(seiten) / seiten * TAU
    # handgesponnen: die Stärke schwankt leicht entlang des Fadens
    rgz = np.random.default_rng(int(abs(phase) * 1000) + len(P)); dick = 1.0 + 0.09 * np.sin(TAU * s / 0.031 + rgz.uniform(0, TAU)) + 0.06 * np.sin(TAU * s / 0.0113 + rgz.uniform(0, TAU))
    for k in range(faeden):
        ph = TAU * drall * s + TAU * k / faeden + phase
        C = P + (rp * dick)[:, None] * (np.cos(ph)[:, None] * N + np.sin(ph)[:, None] * B)
        # Ring um den Einzelfaden, mit ihm mitgedreht (so laufen die Faserlinien schräg)
        w = ring[None, :] - 1.6 * ph[:, None]          # die Fasern des Einzelfadens laufen gegen die Zwirnrichtung (Z gesponnen, S gezwirnt)
        Q = C[:, None, :] + (rf * dick)[:, None, None] * (np.cos(w)[..., None] * N[:, None, :] + np.sin(w)[..., None] * B[:, None, :])
        basis = len(V) * 0 + sum(len(v) for v in V)
        V.append(Q.reshape(-1, 3))
        i = np.arange(n - 1)[:, None]; j = np.arange(seiten)[None, :]; j1 = (j + 1) % seiten
        f = np.stack([i * seiten + j, i * seiten + j1, (i + 1) * seiten + j1, (i + 1) * seiten + j], -1).reshape(-1, 4) + basis
        F.append(f)
        u0 = (j / seiten) * np.ones_like(i); u1 = ((j + 1) / seiten) * np.ones_like(i)
        v0 = s[:-1][:, None] * np.ones_like(j); v1 = s[1:][:, None] * np.ones_like(j)
        UV.append(np.stack([np.stack([u0, v0], -1), np.stack([u1, v0], -1), np.stack([u1, v1], -1), np.stack([u0, v1], -1)], 2).reshape(-1, 4, 2))
        K.append(np.full(n * seiten, k))
    return np.concatenate(V), np.concatenate(F), np.concatenate(UV), np.concatenate(K)

def flaum(P, r, dichte=14000.0, lang=(0.0005, 0.0024), saat=0):
    """Härchen entlang der Mittellinie: je Haar vier Punkte, an der Oberfläche beginnend, schräg abstehend und leicht gekrümmt.
    dichte = Haare je Meter Faden. Gibt (h×4×3) zurück."""
    T, N, B, s = rahmen(P); rg = np.random.default_rng(saat)
    h = max(1, int(s[-1] * dichte))
    pos = rg.uniform(0, s[-1], h); i = np.clip(np.searchsorted(s, pos), 1, len(P) - 1)
    f = ((pos - s[i - 1]) / np.maximum(1e-9, s[i] - s[i - 1]))[:, None]
    C = P[i - 1] * (1 - f) + P[i] * f; Ti, Ni, Bi = T[i], N[i], B[i]
    w = rg.uniform(0, TAU, h)[:, None]; aus = np.cos(w) * Ni + np.sin(w) * Bi
    start = C + aus * r * rg.uniform(0.75, 1.0, h)[:, None]
    L = rg.uniform(lang[0], lang[1], h)[:, None] * rg.choice([1.0, 1.0, 1.0, 1.0, 1.0, 2.4], h)[:, None]
    seit = np.cross(Ti, aus)
    richt = aus * rg.uniform(0.2, 1.0, h)[:, None] + Ti * rg.uniform(-1.0, 1.0, h)[:, None] + seit * rg.uniform(-0.9, 0.9, h)[:, None]
    richt /= np.linalg.norm(richt, axis=1)[:, None]
    quer = np.cross(richt, aus); kr = rg.uniform(-1.4, 1.4, h)[:, None]; k2 = rg.uniform(-1.0, 1.0, h)[:, None]
    H = np.zeros((h, 5, 3))
    for k, t in enumerate((0.0, 0.25, 0.5, 0.75, 1.0)):
        H[:, k] = start + richt * L * t + quer * L * kr * t * t + np.cross(richt, quer) * L * k2 * t * t * (1.5 - t) - aus * L * 0.25 * t * t   # kräuselt sich und legt sich zum Faden zurück
    return H

def netz(name, V, F, UV=None, glatt=True):
    """Netz aus Punkten und Vierecken, schnell geschrieben"""
    me = bpy.data.meshes.new(name); nv, nf = len(V), len(F)
    me.vertices.add(nv); me.vertices.foreach_set('co', np.asarray(V, np.float32).ravel())
    me.loops.add(nf * 4); me.loops.foreach_set('vertex_index', np.asarray(F, np.int32).ravel())
    me.polygons.add(nf); me.polygons.foreach_set('loop_start', np.arange(0, nf * 4, 4, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(nf, 4, np.int32))
    if glatt: me.polygons.foreach_set('use_smooth', np.ones(nf, bool))
    if UV is not None:
        lay = me.uv_layers.new(name='UVMap'); lay.data.foreach_set('uv', np.asarray(UV, np.float32).ravel())
    me.update(); me.validate()
    return me

def haare(name, H, radius=0.000016, farben=None):
    """Haarkurven (Cycles rechnet sie als Fasern) aus h×k×3 Punkten"""
    h, k, _ = H.shape
    hc = bpy.data.hair_curves.new(name); hc.add_curves([k] * h)
    hc.points.foreach_set('position', np.asarray(H, np.float32).ravel())
    rad = np.tile(np.linspace(radius, radius * 0.35, k, dtype=np.float32), h)
    hc.points.foreach_set('radius', rad)
    if farben is not None:   # Farbe je Haar (h×3), für Gewebe mit wechselnder Schussfarbe
        at = hc.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.repeat(np.concatenate([farben, np.ones((h, 1))], 1), k, axis=0).astype(np.float32).ravel())
    return hc

def garnstoff(name, farbe, rauh=0.9, glanz=0.3, faser=1.0, attribut=None):
    """Stoff für Zwirn: matte Faser mit Glanzschleier (Sheen), Faserlinien als Bump entlang der UV-Richtung, leichte Unruhe in der Farbe"""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    bs = n['Principled BSDF']; bs.inputs['Roughness'].default_value = rauh
    bs.inputs['Sheen Weight'].default_value = glanz; bs.inputs['Sheen Roughness'].default_value = 0.45
    bs.inputs['Sheen Tint'].default_value = (*[min(1.0, c * 1.3 + 0.03) for c in farbe], 1)
    bs.inputs['Subsurface Weight'].default_value = 0.08; bs.inputs['Subsurface Scale'].default_value = 0.0006
    uv = n.new('ShaderNodeUVMap'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (9.0, 2600.0, 1.0)
    l.new(uv.outputs['UV'], mp.inputs['Vector'])
    wv = n.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = 1.0
    wv.inputs['Distortion'].default_value = 1.4; wv.inputs['Detail'].default_value = 3.0; wv.inputs['Detail Scale'].default_value = 0.4
    l.new(mp.outputs['Vector'], wv.inputs['Vector'])
    bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.9 * faser; bu.inputs['Distance'].default_value = 0.00022
    l.new(wv.outputs['Fac'], bu.inputs['Height']); l.new(bu.outputs['Normal'], bs.inputs['Normal'])
    tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 140.0; no.inputs['Detail'].default_value = 4.0
    l.new(tc.outputs['Object'], no.inputs['Vector'])
    hsv = n.new('ShaderNodeHueSaturation'); hsv.inputs['Color'].default_value = (*farbe, 1)
    if attribut:   # Farbe je Punkt aus dem Netz (Schussfäden, deren Farbe mit dem Muster wechselt)
        at = n.new('ShaderNodeAttribute'); at.attribute_name = attribut; l.new(at.outputs['Color'], hsv.inputs['Color'])
    vr = n.new('ShaderNodeMapRange'); vr.inputs['To Min'].default_value = 0.72; vr.inputs['To Max'].default_value = 1.22
    l.new(no.outputs['Fac'], vr.inputs['Value']); l.new(vr.outputs['Result'], hsv.inputs['Value']); l.new(hsv.outputs['Color'], bs.inputs['Base Color'])
    return m

def flaumstoff(name, farbe, attribut=None):
    """Stoff der Härchen: heller als der Faden, lichtdurchlässig (im Gegenlicht leuchtet der Flaum)"""
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    bs = n['Principled BSDF']; hell = [min(1.0, c * 1.05 + 0.01) for c in farbe]
    bs.inputs['Base Color'].default_value = (*hell, 1); bs.inputs['Roughness'].default_value = 0.7
    bs.inputs['Sheen Weight'].default_value = 0.4
    tr = n.new('ShaderNodeBsdfTranslucent'); tr.inputs['Color'].default_value = (*hell, 1)
    mx = n.new('ShaderNodeMixShader'); mx.inputs['Fac'].default_value = 0.22
    if attribut:
        at = n.new('ShaderNodeAttribute'); at.attribute_name = attribut; l.new(at.outputs['Color'], bs.inputs['Base Color']); l.new(at.outputs['Color'], tr.inputs['Color'])
    l.new(bs.outputs['BSDF'], mx.inputs[1]); l.new(tr.outputs['BSDF'], mx.inputs[2]); l.new(mx.outputs['Shader'], n['Material Output'].inputs['Surface'])
    return m

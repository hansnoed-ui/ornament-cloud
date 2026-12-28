"""Remix «Low Tide Dub» ohne Stimm-Samples für das Video «Stand 365»: 80 Takte zu 1,56 s.
Aufruf: remix.py <Ordner mit drums.wav, bass.wav, other.wav von Demucs htdemucs_ft> <ziel.wav>
Nur ganze Takte der getrennten Spuren, neu geordnet. Wo die Stimme war, spielen die Flächen aus dem Anfang,
dazu Dub-Echo (punktierte Achtel), Filterfahrten und kurze Pausen vor den Szenenwechseln."""
import sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
Q, ZIEL = sys.argv[1], sys.argv[2]
S = {n: sf.read(f"{Q}/{n}.wav", dtype="float32")[0] for n in ("drums", "bass", "other")}
sr = 48000 if len(S["bass"]) > 174 * 48000 * .99 else 44100
TAKT = 1.56; n = lambda t: int(round(t * TAKT * sr)); N = n(80) + sr
# (Ziel-Takt, Quell-Takt, Länge): Szenen 0 Anfang, 20 Drucke, 28 Übung, 38 Zahlen, 71 Adresse
PLAN = [(0, 0, 20), (20, 24, 8), (28, 62, 10), (38, 40, 16), (54, 88, 16), (70, 103, 1), (71, 104, 8)]
F = int(.006 * sr)
def lege(x, plan):
    y = np.zeros((N, 2), np.float32)
    for z, q, l in plan:
        a, L = n(q), n(q + l) - n(q); s = x[max(0, a - F):a + L].copy(); v = min(a, F)
        r = np.linspace(0, 1, v + 1)[:-1, None] if v else None
        if v: s[:v] *= r
        s[-F:] *= np.linspace(1, 0, F)[:, None]; b = n(z) - v; s = s[:N - b]; y[b:b + len(s)] += s
    return y
drums, bass, rest = (lege(S[k], PLAN) for k in ("drums", "bass", "other"))
def kurve(punkte):
    return np.interp(np.arange(N), [n(t) for t, _ in punkte], [v for _, v in punkte]).astype(np.float32)[:, None]
def filt(x, f, art, o=2): return sosfilt(butter(o, f, art, fs=sr, output="sos"), x, axis=0).astype(np.float32)
# Flächen aus Takt 8 bis 11 (e-Moll) als neue Oberstimme über den E-Takten, wo vorher gesungen wurde
E_TAKTE = [(20, 8, 2), (26, 10, 2), (38, 8, 4), (46, 8, 4), (54, 8, 4), (62, 8, 4)]
ober = filt(lege(S["other"], E_TAKTE), 550, "high")
# Raum: kurzer dunkler Hall
rng = np.random.default_rng(7); m = int(2.4 * sr); ir = rng.standard_normal((m, 2)) * np.exp(-6.9 * np.arange(m) / m)[:, None]
ir = filt(filt(ir, 5000, "low"), 280, "high"); ir /= np.sqrt((ir ** 2).sum(0))
hall = lambda x: np.stack([fftconvolve(x[:, k], ir[:, k])[:N] for k in (0, 1)], 1).astype(np.float32)
def echo(x, fb=.6, mal=9):
    d = int(.75 * TAKT / 4 * sr); y = np.zeros_like(x); s = filt(filt(x, 350, "high"), 3800, "low")
    for i in range(1, mal + 1):
        s = np.roll(s, d, 0); s[:d] = 0; s = filt(s, 3400, "low", 1) * fb
        y += s if i % 2 else s[:, ::-1]
    return y
# Echo-Würfe: letzter Schlag vor den Wechseln; dazu die Oberstimme immer leicht
wurf = np.zeros((N, 1), np.float32)
for t in (7.75, 11.75, 19.75, 27.75, 33.75, 37.75, 45.75, 51.75, 57.75, 63.75, 70.5): wurf[n(t) - F:n(t + .25)] = 1
nass = echo((drums * 1.0 + rest * .9) * wurf) + .4 * echo(ober)
# Pausen: der letzte Schlag vor dem Einsatz bleibt leer, das Echo steht allein
tor = np.ones((N, 1), np.float32)
for a, b in ((19.75, 20), (37.5, 38), (53.75, 54), (70.75, 71)): tor[n(a):n(b)] = 0
g = np.ones(F) / F; tor = np.convolve(tor[:, 0], g, "same").astype(np.float32)[:, None]
# Pumpen: Flächen weichen dem Kick etwas aus
h = np.abs(filt(drums, 120, "low")).max(1); k = np.maximum.reduceat(h, np.arange(0, N, 480)); k = np.repeat(k, 480)[:N]
k = sosfiltfilt(butter(1, 6, fs=sr, output="sos"), k); pump = (1 - .35 * np.clip(k / (np.percentile(k, 98) + 1e-9), 0, 1))[:, None].astype(np.float32)
# Filterfahrt: am Anfang dunkel, auch in der ruhigen Mitte
dunkel = filt(rest, 700, "low"); w = kurve([(0, 0), (4, .7), (7, 1), (28, 1), (28.2, .45), (37, 1), (74, 1), (79, .3), (80, .3)]); rest = rest * w + dunkel * (1 - w)
mix = (drums * 1.05 + bass * .95) * tor + (rest * .95 + ober * .55 + .22 * hall(ober + rest * .5)) * pump * (.25 + .75 * tor) + nass * .75
mix *= kurve([(0, 0), (.25, 1), (77.5, 1), (80, 0), (81, 0)]); mix = filt(mix[:n(80)], 28, "high")
me = pyln.Meter(sr); mix = mix * 10 ** ((-14 - me.integrated_loudness(mix)) / 20)
def begrenze(x, decke=10 ** (-1.3 / 20)):
    s = np.abs(resample_poly(x, 4, 1, axis=0)).max(1); s = s[:len(x) * 4].reshape(-1, 4).max(1)
    g = np.minimum(1, decke / np.maximum(s, 1e-9)); L = int(.004 * sr)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    return x * uniform_filter1d(minimum_filter1d(g, 2 * L + 1), L)[:, None]
for _ in range(2): mix = begrenze(mix); mix *= 10 ** (min(1.5, -14 - me.integrated_loudness(mix)) / 20)
mix = begrenze(mix); print("LUFS", me.integrated_loudness(mix), "Spitze", 20 * np.log10(np.abs(mix).max()), sr, len(mix) / sr)
sf.write(ZIEL, mix, sr, subtype="PCM_24")

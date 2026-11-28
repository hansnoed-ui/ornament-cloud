# Lesehilfe für den Khipu-Film (28. November 2026). Christian: «Und sieht man dann etwas von den Texten oder ist das mehr symbolisch?»
# Solange die Kamera nah an den Schnüren ist, steht neben jeder Schnur fein ihre Nummer; bei der Schnur in der Bildmitte dazu, wie man
# die Knoten liest (Zehnerstelle = Bereich, Einerstelle = Zettel), ihr Kurztitel und unten der Satz des Zettels. Danach nichts mehr,
# am Schluss eine Zeile. Die Bildorte der Schnüre kommen aus khipu.py --spur (spur.json), die Texte aus daten/zettel.json.
#   python3 beschriften.py <film.mp4> <spur.json> <aus.mp4> [--bild N aus.jpg <standbild.jpg>]
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HIER = os.path.dirname(os.path.abspath(__file__))
B, H, BILDER = 1080, 1350, 900
D = json.load(open(os.path.join(HIER, 'daten', 'zettel.json'))); ZETTEL = D['zettel']; BEREICH = {b['n']: b['name'] for b in D['bereiche']}
SCHRIFT = os.environ.get('SCHRIFT', '/tmp/hanken-grotesk-latin.ttf')
def schrift(gr, gewicht):
    f = ImageFont.truetype(SCHRIFT, gr)
    try: f.set_variation_by_axes([gewicht])
    except Exception: pass
    return f
F_NR, F_KURZ, F_KLEIN, F_SATZ, F_ENDE = schrift(34, 600), schrift(23, 400), schrift(19, 400), schrift(31, 400), schrift(22, 400)
TINTE = (239, 237, 230)

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)
def umbruch(z, text, font, breite):
    zeilen, l = [], ''
    for w in text.split(' '):
        t = (l + ' ' + w).strip()
        if z.textlength(t, font=font) > breite and l: zeilen.append(l); l = w
        else: l = t
    zeilen.append(l); return zeilen

alpha_nr = [0.0] * len(ZETTEL); alpha_haupt = [0.0] * len(ZETTEL)
satz = {'nr': -1, 'alpha': 0.0}     # unten steht immer nur ein Satz: der alte blendet aus, bevor der neue kommt

def ebene(fr, spur):
    """durchsichtige Ebene mit der Beschriftung für Bild fr (und Fortschreiben der Einblendungen)"""
    t = (fr - 1) / BILDER * 30.0
    eb = Image.new('RGBA', (B, H), (0, 0, 0, 0)); z = ImageDraw.Draw(eb)
    alles = sanft(t / 0.8) * (1 - sanft((t - 9.2) / 1.0))                # nur während der Nahfahrt
    orte = spur.get(str(fr)); haupt = -1
    if orte and alles > 0:
        kand = []
        for i, o in enumerate(orte):
            tx, ty, tz = o[3], o[4], o[5]
            nah = sanft((0.40 - tz) / 0.07) * sanft((tz - 0.12) / 0.04) * sanft((tx - 0.03) / 0.07) * sanft((0.97 - tx) / 0.07)
            kand.append((i, nah))
        vorn = [(abs(orte[i][3] - 0.5), i) for i, n in kand if n > 0.5]
        haupt = min(vorn)[1] if vorn else -1
        for i, nah in kand:
            alpha_nr[i] += (nah * alles - alpha_nr[i]) * 0.22
            alpha_haupt[i] += ((1.0 if i == haupt else 0.0) * alles - alpha_haupt[i]) * 0.14
            if alpha_nr[i] < 0.02: continue
            zt = ZETTEL[i]; o = orte[i]; a = int(255 * alpha_nr[i]); ah = int(255 * alpha_haupt[i] * alpha_nr[i])
            x, y = o[3] * B, (1 - o[4]) * H
            ny, nx = (y, x) if 70 < y < H - 300 else ((1 - o[7]) * H - 70, o[6] * B)      # sind die Zehnerknoten nicht im Bild, steht die Nummer über den Einerknoten
            if not 70 < ny < H - 300: ny = 90
            # Nummer rechts der Schnur, auf Höhe der Zehnerknoten
            z.line([(nx + 16, ny), (nx + 44, ny)], fill=(*TINTE, int(a * 0.7)), width=1)
            z.text((nx + 54, ny), zt['id'], font=F_NR, fill=(*TINTE, a), anchor='lm')
            if ah > 4:
                for k, zeile in enumerate(umbruch(z, zt['kurz'], F_KURZ, 250)[:3]):
                    z.text((nx + 54, ny + 34 + k * 28), zeile, font=F_KURZ, fill=(*TINTE, int(ah * 0.92)), anchor='lm')
                # links: wie man die Knoten liest
                if 70 < y < H - 300:
                    z.line([(x - 44, y), (x - 16, y)], fill=(*TINTE, int(ah * 0.7)), width=1)
                    z.text((x - 54, y - 12), f"{zt['b']} Knoten", font=F_KLEIN, fill=(*TINTE, int(ah * 0.85)), anchor='rm')
                    z.text((x - 54, y + 12), f"Bereich {BEREICH[zt['b']]}", font=F_KLEIN, fill=(*TINTE, int(ah * 0.85)), anchor='rm')
                ux, uy = o[6] * B, (1 - o[7]) * H
                if 60 < uy < H - 260:
                    z.line([(ux - 44, uy), (ux - 16, uy)], fill=(*TINTE, int(ah * 0.7)), width=1)
                    z.text((ux - 54, uy - 12), 'Achterknoten' if zt['j'] == 1 else f"{zt['j']} Windungen", font=F_KLEIN, fill=(*TINTE, int(ah * 0.85)), anchor='rm')
                    z.text((ux - 54, uy + 12), f"Zettel {zt['j']}", font=F_KLEIN, fill=(*TINTE, int(ah * 0.85)), anchor='rm')
    # unten: der Satz des Zettels in der Bildmitte
    wunsch = haupt if (orte and alles > 0.05) else -1
    if satz['nr'] != wunsch:
        satz['alpha'] -= 0.16
        if satz['alpha'] <= 0: satz['nr'] = wunsch; satz['alpha'] = 0.0
    else: satz['alpha'] = min(1.0, satz['alpha'] + 0.12)
    if satz['nr'] >= 0 and satz['alpha'] > 0.02:
        zeilen = umbruch(z, ZETTEL[satz['nr']]['satz'], F_SATZ, 900); y0 = H - 118 - (len(zeilen) - 1) * 40
        for k, zeile in enumerate(zeilen): z.text((B / 2, y0 + k * 40), zeile, font=F_SATZ, fill=(*TINTE, int(255 * satz['alpha'] * min(1.0, alles * 1.5))), anchor='mm')
    ende = sanft((t - 26.5) / 1.5)
    if ende > 0:
        z.text((B / 2, H - 78), 'Khipu der Theorie · 53 Zettel · 134 Verweise', font=F_ENDE, fill=(*TINTE, int(215 * ende)), anchor='mm')
    return eb

def auflegen(bild, eb):
    """Beschriftung mit weichem dunklem Hof, damit sie auf hellen Schnüren lesbar bleibt"""
    hof = eb.split()[3].filter(ImageFilter.GaussianBlur(5)).point(lambda v: min(255, int(v * 0.95)))
    bild = Image.composite(Image.new('RGB', bild.size, (8, 7, 6)), bild, hof)
    bild.paste(eb, (0, 0), eb); return bild

if __name__ == '__main__':
    spur = json.load(open(sys.argv[2]))
    if '--bild' in sys.argv:
        i = sys.argv.index('--bild'); n = int(sys.argv[i + 1])
        for fr in range(max(1, n - 60), n + 1): eb = ebene(fr, spur)       # Einblendungen einschwingen lassen
        auflegen(Image.open(sys.argv[i + 3]).convert('RGB'), eb).save(sys.argv[i + 2], quality=93); sys.exit(0)
    lesen = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', sys.argv[1], '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    schreiben = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{B}x{H}', '-r', '30', '-i', '-',
                                  '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', sys.argv[3]], stdin=subprocess.PIPE)
    fr = 0
    while True:
        roh = lesen.stdout.read(B * H * 3)
        if len(roh) < B * H * 3: break
        fr += 1; schreiben.stdin.write(auflegen(Image.frombytes('RGB', (B, H), roh), ebene(fr, spur)).tobytes())
    schreiben.stdin.close(); schreiben.wait(); print('beschriftet:', fr, 'Bilder')

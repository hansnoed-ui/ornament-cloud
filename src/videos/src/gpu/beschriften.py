# Lesehilfe für den Khipu-Film (28. November 2026). Christian: «Und sieht man dann etwas von den Texten oder ist das mehr symbolisch?»
# Solange die Kamera nah an den Schnüren ist, steht neben jeder Schnur fein ihre Nummer; bei der Schnur in der Bildmitte dazu, wie man
# die Knoten liest (Zehnerstelle = Bereich, Einerstelle = Zettel), ihr Kurztitel und unten der Satz des Zettels. Davor und danach
# bleibt das Bild ohne Text. Die Bildorte der Schnüre kommen aus khipu.py --spur (spur.json), die Texte aus daten/zettel.json.
#   python3 beschriften.py <film.mp4> <spur.json> <aus.mp4> [--bild N aus.jpg <standbild.jpg>]
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HIER = os.path.dirname(os.path.abspath(__file__))
B, H = 1080, 1350
D = json.load(open(os.path.join(HIER, 'daten', 'zettel.json'))); ZETTEL = D['zettel']; BEREICH = {b['n']: b['name'] for b in D['bereiche']}
SCHRIFT = os.environ.get('SCHRIFT', '/tmp/hanken-grotesk-latin.ttf')
def schrift(gr, gewicht):
    f = ImageFont.truetype(SCHRIFT, gr)
    try: f.set_variation_by_axes([gewicht])
    except Exception: pass
    return f
TINTE = (239, 237, 230)

def sanft(x): x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)
def umbruch(z, text, font, breite):
    zeilen, l = [], ''
    for w in text.split(' '):
        t = (l + ' ' + w).strip()
        if z.textlength(t, font=font) > breite and l: zeilen.append(l); l = w
        else: l = t
    zeilen.append(l); return zeilen

satz = {'nr': -1, 'alpha': 0.0}     # es steht immer nur ein Zettel im Bild: der alte blendet aus, bevor der neue kommt
F_ZIFFER, F_NR, F_BEREICH, F_KURZ, F_SATZ, F_KLEIN = schrift(60, 600), schrift(72, 600), schrift(30, 400), schrift(42, 600), schrift(37, 400), schrift(27, 400)
GRAU = (176, 174, 168)

def ebene(fr, spur):
    """durchsichtige Ebene mit der Beschriftung für Bild fr (und Fortschreiben der Einblendung).
    An der Schnur in der Bildmitte stehen nur zwei Ziffern bei ihren Knoten; der Text steht als Block unten."""
    meta = spur['meta']; t = (fr - 1) / meta['bilder'] * meta['zeit']
    eb = Image.new('RGBA', (B, H), (0, 0, 0, 0)); z = ImageDraw.Draw(eb)
    alles = sanft((t - meta['lesen'][0]) / 1.2) * (1 - sanft((t - meta['lesen'][1]) / 1.2))       # nur während des Lesens
    orte = spur.get(str(fr)); haupt = -1
    if orte and alles > 0.05:
        vorn = [(abs(o[3] - 0.5), i) for i, o in enumerate(orte) if 0.12 < o[5] < 0.42 and 0.2 < o[3] < 0.8]
        haupt = min(vorn)[1] if vorn else -1
    if satz['nr'] != haupt:
        satz['alpha'] -= 0.07
        if satz['alpha'] <= 0: satz['nr'] = haupt; satz['alpha'] = 0.0
    else: satz['alpha'] = min(1.0, satz['alpha'] + 0.05)
    if satz['nr'] < 0 or satz['alpha'] < 0.02 or not orte: return eb
    zt = ZETTEL[satz['nr']]; o = orte[satz['nr']]; sa = satz['alpha'] * min(1.0, alles * 1.5); a = int(255 * sa)
    # Block unten: Nummer und Bereich, Kurztitel, Satz, Lesart der Knoten
    zeilen = umbruch(z, zt['satz'], F_SATZ, 940)
    lesart = f"oben {zt['b']} Knoten: Bereich {zt['b']} · unten " + ('ein Achterknoten' if zt['j'] == 1 else f"{zt['j']} Windungen") + f": Zettel {zt['j']}"
    hoch = 84 + 58 + len(zeilen) * 48 + 62; y = H - 64 - hoch; oben = y - 110
    for yy in range(int(oben), H, 2): z.rectangle([0, yy, B, yy + 2], fill=(10, 9, 8, int(205 * sa * sanft((yy - oben) / 130))))
    z.text((70, y + 36), zt['id'], font=F_NR, fill=(*TINTE, a), anchor='lm')
    z.text((70 + z.textlength(zt['id'], font=F_NR) + 26, y + 44), BEREICH[zt['b']], font=F_BEREICH, fill=(*GRAU, a), anchor='lm')
    z.text((70, y + 84 + 24), zt['kurz'], font=F_KURZ, fill=(*TINTE, a), anchor='lm')
    for k, zeile in enumerate(zeilen): z.text((70, y + 84 + 58 + 22 + k * 48), zeile, font=F_SATZ, fill=(*TINTE, int(a * 0.94)), anchor='lm')
    z.text((70, y + 84 + 58 + len(zeilen) * 48 + 36), lesart, font=F_KLEIN, fill=(*GRAU, a), anchor='lm')
    # an der Schnur: die beiden Ziffern bei ihren Knoten
    for px, py, ziffer in ((o[3], o[4], zt['b']), (o[6], o[7], zt['j'])):
        x, yk = px * B, (1 - py) * H
        if 50 < yk < oben + 60:
            z.line([(x - 26, yk), (x - 78, yk)], fill=(*TINTE, int(a * 0.8)), width=2)
            z.text((x - 94, yk), str(ziffer), font=F_ZIFFER, fill=(*TINTE, a), anchor='rm')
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
        for fr in range(max(1, n - 90), n + 1): eb = ebene(fr, spur)       # Einblendungen einschwingen lassen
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

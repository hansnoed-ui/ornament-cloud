# welt_bauen.py – die Stücke von Station 9 (Reihe nach Alter) in probe/index.html schreiben; Bilder nach probe/ kopieren
import json, html, shutil, os
A = {d['n']: d for d in json.load(open('stuecke/auswahl.json'))}
# Nummer der Auswahlseite, Land, Zeit auf Deutsch (aus dem Datensatz übertragen), was man sieht (Beschreibung von Claude)
R = [(27, 'China', 'um 2350–2050 v. Chr.', 'breite Zickzackbänder um den Bauch des Gefässes'),
     (1, 'Ägypten', 'um 1479–1396 v. Chr.', 'Fächer in Ranken, darunter ein Band laufender Spiralen'),
     (5, 'Griechenland', 'um 750–735 v. Chr.', 'Bänder aus Mäander, dazwischen Figuren'),
     (32, 'Mexiko', '10.–15. Jh.', 'ein Mäander, in Ton geschnitten, zum Abdrucken'),
     (9, 'Iran', 'um 1300', 'ein achtstrahliger Stern'),
     (34, 'Ägypten', '15. Jh.', 'Sterne aus verflochtenen Bändern, in farbigem Marmor'),
     (23, 'Anden', '1460–1626', 'ein Schachbrett in Schwarz und Weiss, am Hals eine rote Stufe'),
     (10, 'Türkei', 'zweite Hälfte 16. Jh.', 'Blüten und Blätter in Blau, im Rapport über viele Fliesen'),
     (12, 'Indien', '1800–1810', 'ein helles Feld, an der Borte eine Reihe von Tropfenformen'),
     (14, 'Java', 'Mitte 19. Jh.', 'Blütenzweige, Blau auf Weiss und Weiss auf Blau'),
     (15, 'Japan', '19. Jh.', 'Blätter und Blüten, aus Papier geschnitten'),
     (4, 'Ghana', '19. Jh.', 'schmale Bahnen in Gelb, Grün und Rot, zu einem Tuch gefügt'),
     (19, 'Fidschi', 'Mitte bis Ende 19. Jh.', 'Felder aus Rechtecken, Schwarz und Braun auf Bast'),
     (30, 'Australien', 'Mitte bis Ende 19. Jh.', 'kantige Felder in dunklen Umrissen, in der Mitte ein Buckel'),
     (25, 'Nordamerika', 'um 1865', 'breite Streifen, darin Kreuze'),
     (8, 'Schottland', '1865–1875', 'lang gezogene Tropfenformen auf Rot'),
     (41, 'Südafrika', '19. bis 20. Jh.', 'ein Feld aus Winkeln in Rot, Blau, Schwarz und Weiss, aus Glasperlen'),
     (40, 'Schweiz', 'Ende 19. Jh.', 'weisse Stickerei auf Leinen, Blattwerk als breiter Rand'),
     (42, 'Nordwestküste Amerikas', 'Ende 19. Jh.', 'Formen mit Augen, spiegelgleich um die Mitte, in Schwarz, Gelb und Weiss'),
     (2, 'Kongo', 'um 1900', 'Rauten und Winkel, in Raffia gestickt')]
INDIEN = [k for k, r in enumerate(R) if r[0] == 12][0]; SCHOTT = [k for k, r in enumerate(R) if r[0] == 8][0]
e = lambda t: html.escape(str(t or ''))
def figur(k):
    n, land, zeit, sieht = R[k]; d = A[n]
    for q in ('stuecke/bild', 'stuecke/bild2'):
        if os.path.exists('%s/%s.jpg' % (q, d['id'])): shutil.copy('%s/%s.jpg' % (q, d['id']), 'probe/%s.jpg' % d['id'])
    return f'''      <figure class="stueck" data-halt="{k}">
        <a href="{e(d['url'])}"><img src="{d['id']}.jpg" alt="{e(d['kurz'])}: {e(sieht)}" loading="lazy"></a>
        <figcaption><p class="marke"><b>Halt {k + 1}</b> · {e(land)} · {e(zeit)}</p><p class="was">{e(d['kurz'])}. {e(sieht[0].upper() + sieht[1:])}.</p><p class="haus"><a href="{e(d['url'])}">{e(d['haus'])}, {e(d['nummer'])}</a><br><span lang="en">{e(d['herkunft'])}</span></p></figcaption>
      </figure>'''
F = [figur(k) for k in range(len(R))]
json.dump([{'halt': k + 1, 'n': r[0], 'id': A[r[0]]['id'], 'land': r[1], 'zeit': r[2], 'sieht': r[3]} for k, r in enumerate(R)], open('stuecke/reihe.json', 'w'), ensure_ascii=False, indent=1)
met = sum(1 for r in R if A[r[0]]['id'].startswith('met')); cma = len(R) - met
ZAHL = {13: 'Dreizehn', 20: 'Zwanzig'}[len(R)]
block = f'''      <p>{ZAHL} Stücke aus zwei Museen, geordnet nach ihrem Alter. Zwischen dem ersten und dem letzten liegen mehr als viertausend Jahre. Die Reihe behauptet nicht, dass eines vom andern weiss. Sie zeigt, wie viele Antworten es auf dieselbe Aufgabe gibt: eine Fläche zu ordnen.</p>
''' + '\n'.join(F[:SCHOTT]) + f'''
      <p class="jahr"><b>1820</b><span>Paisley · Schottland</span></p>
      <p>Halt {INDIEN + 1} war ein Schal aus Indien. Solche Schals kommen nach Europa, zuerst als Geschenke von Offizieren. In der Weberstadt Paisley gelingt es um 1820, sie nachzuahmen. Ein Chronist der Stadt schreibt:</p>
      <blockquote lang="en"><p>«This was an attempt to produce in the loom the effects which, in the Indian Cashmere Shawl, were produced by the needle.»</p><cite>Matthew Blair · The Paisley Shawl · 1904</cite></blockquote>
      <p>Was mit der Nadel entstand, kommt nun vom Webstuhl. Und das Muster heisst nach der Stadt, die es kopiert hat: Im deutschen Wörterbuch steht Paisley als Name eines Stoffmusters, ohne Ort.</p>
''' + '\n'.join(F[SCHOTT:]) + f'''
      <p>Alle {ZAHL.lower()} Stücke liegen in New York oder Cleveland. Die Angaben unter den Bildern sind die des Museums, nicht die der Menschen, die das Stück gemacht haben. In der letzten Zeile steht, wie es ins Haus kam.</p>
'''
p = 'probe/index.html'; s = open(p).read()
a = min(i for i in [s.find('      <p>Dreizehn Stücke aus zwei Museen'), s.find('      <p>Zwanzig Stücke aus zwei Museen')] if i >= 0)
b0 = max(s.find('Stücke liegen in New York oder Cleveland.'), 0); b = s.index('</p>\n', b0) + 5
s = s[:a] + block + s[b:]
import re
s, n1 = re.subn(r'<li>Die \w+ Stücke: The Metropolitan Museum of Art, New York \([^)]*\) und The Cleveland Museum of Art \([^)]*\);', f'<li>Die {ZAHL.lower()} Stücke: The Metropolitan Museum of Art, New York ({met} Stücke, Open Access) und The Cleveland Museum of Art ({cma} Stücke, CC0);', s)
open(p, 'w').write(s); print(len(R), 'Halte; Met', met, 'Cleveland', cma, '; Quellenzeile ersetzt:', n1, '; Indien Halt', INDIEN + 1, 'Schottland Halt', SCHOTT + 1)

# welt_bauen.py – die Stücke von Station 9 (Reihe nach Alter) in probe/index.html schreiben; Bilder nach probe/ kopieren.
# Fünftes Feld (wahlweise): ein Zusatz aus dem Datensatz des Museums. Der Schal-Entwurf (55) steht als Beleg ohne Halt in der Paisley-Stelle.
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
     (58, 'USA', 'um 1847', 'Felder aus kleinen Dreiecken, hell und dunkel im Wechsel, zwischen roten Bahnen'),
     (14, 'Java', 'Mitte 19. Jh.', 'Blütenzweige, Blau auf Weiss und Weiss auf Blau'),
     (15, 'Japan', '19. Jh.', 'Blätter und Blüten, aus Papier geschnitten'),
     (60, 'China', '19. Jh.', 'Felder aus Gitter und eckigen Zeichen, schwarz auf Gaze gestickt, dazwischen Bänder aus Blüten'),
     (53, 'Mexiko', '19. Jh.', 'Bänder aus Blüten, Sternen und kleinen Tieren, in gezählten Stichen, Rot und Blau', 'Das Museum merkt an, dass solche Motive schon in den frühesten Musterbüchern des 16. Jahrhunderts stehen.'),
     (4, 'Ghana', '19. Jh.', 'schmale Bahnen in Gelb, Grün und Rot, zu einem Tuch gefügt'),
     (57, 'Ghana', 'frühes bis spätes 19. Jh.', 'acht schmale Bahnen, darin Blöcke mit Zickzack und Karo in Gelb, Rot, Grün und Schwarz', 'Das Museum nennt den Weber beim Namen: Nana Tiko.'),
     (63, 'Schweiz', '19. Jh.', 'ein Band aus Rauten, der Rand in Bögen'),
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
    n, land, zeit, sieht = R[k][:4]; zusatz = (' ' + e(R[k][4])) if len(R[k]) > 4 else ''; d = A[n]
    for q in ('stuecke/bild', 'stuecke/bild2', 'stuecke/seite'):
        if os.path.exists('%s/%s.jpg' % (q, d['id'])): shutil.copy('%s/%s.jpg' % (q, d['id']), 'probe/%s.jpg' % d['id'])
    return f'''      <figure class="stueck" data-halt="{k}">
        <a href="{e(d['url'])}"><img src="{d['id']}.jpg" alt="{e(d['kurz'])}: {e(sieht)}" loading="lazy"></a>
        <figcaption><p class="marke"><b>Halt {k + 1}</b> · {e(land)} · {e(zeit)}</p><p class="was">{e(d['kurz'])}. {e(sieht[0].upper() + sieht[1:])}.{zusatz}</p><p class="haus"><a href="{e(d['url'])}">{e(d['haus'])}, {e(d['nummer'])}</a><br><span lang="en">{e(d['herkunft'])}</span></p></figcaption>
      </figure>'''
F = [figur(k) for k in range(len(R))]
json.dump([{'halt': k + 1, 'n': r[0], 'id': A[r[0]]['id'], 'land': r[1], 'zeit': r[2], 'sieht': r[3]} for k, r in enumerate(R)], open('stuecke/reihe.json', 'w'), ensure_ascii=False, indent=1)
met = sum(1 for r in R if A[r[0]]['id'].startswith('met')); cma = sum(1 for r in R if A[r[0]]['id'].startswith('cma')); si = len(R) - met - cma
ZAHL = {13: 'Dreizehn', 20: 'Zwanzig', 25: 'Fünfundzwanzig'}[len(R)]
B = A[55]; shutil.copy('stuecke/seite/%s.jpg' % B['id'], 'probe/%s.jpg' % B['id'])
beleg = f'''      <figure class="stueck beleg">
        <a href="{e(B['url'])}"><img src="{B['id']}.jpg" alt="{e(B['kurz'])}: Streifen mit Blütenranken auf ockerfarbenem Grund" loading="lazy"></a>
        <figcaption><p class="marke"><b>Entwurf</b> · Frankreich; Schottland · Mitte 19. Jh.</p><p class="was">{e(B['kurz'])}. Streifen mit Blütenranken, mit dem Pinsel auf Pauspapier gemalt. Das Museum nennt als Ort beide Länder.</p><p class="haus"><a href="{e(B['url'])}">{e(B['haus'])}, {e(B['nummer'])}</a><br><span lang="en">{e(B['herkunft'])}</span></p></figcaption>
      </figure>'''
block = f'''      <p>{ZAHL} Stücke aus fünf Museen, geordnet nach ihrem Alter. Zwischen dem ersten und dem letzten liegen mehr als viertausend Jahre. Eine Verwandtschaft ist damit nicht behauptet. Die Stücke stehen nebeneinander, weil sie alle dieselbe Aufgabe lösen: eine Fläche zu ordnen.</p>
''' + '\n'.join(F[:SCHOTT]) + f'''
      <p class="jahr"><b>1820</b><span>Paisley · Schottland</span></p>
      <p>Halt {INDIEN + 1} war ein Schal aus Indien. Solche Schals kommen nach Europa, zuerst als Geschenke von Offizieren. In der Weberstadt Paisley gelingt es um 1820, sie nachzuahmen. Ein Chronist der Stadt schreibt:</p>
      <blockquote lang="en"><p>«This was an attempt to produce in the loom the effects which, in the Indian Cashmere Shawl, were produced by the needle.»</p><cite>Matthew Blair · The Paisley Shawl · 1904</cite></blockquote>
      <p>Was mit der Nadel entstand, kommt nun vom Webstuhl. Und das Muster heisst nach der Stadt, die es kopiert hat: Im deutschen Wörterbuch steht Paisley als Name eines Stoffmusters, ohne Ort.</p>
''' + beleg + '\n' + '\n'.join(F[SCHOTT:]) + f'''
      <p>Alle {ZAHL.lower()} Stücke liegen in New York, Cleveland oder Washington. Die Angaben unter den Bildern sind die des Museums, nicht die der Menschen, die das Stück gemacht haben. In der letzten Zeile steht, wie es ins Haus kam.</p>
'''
p = 'probe/index.html'; s = open(p).read()
import re
a = re.search(r'      <p>\w+ Stücke aus \w+ Museen, geordnet', s).start()
b0 = max(s.find('Stücke liegen in New York oder Cleveland.'), 0); b = s.index('</p>\n', b0) + 5
s = s[:a] + block + s[b:]
import re
s, n1 = re.subn(r'<li>Die \w+ Stücke: The Metropolitan Museum of Art.*?CC0\);', f'<li>Die {ZAHL.lower()} Stücke: The Metropolitan Museum of Art, New York ({met} Stücke, Open Access), The Cleveland Museum of Art ({cma} Stücke, CC0) und die Smithsonian Institution ({si} Stücke und der Schal-Entwurf, aus Cooper Hewitt, National Museum of African Art und National Museum of African American History and Culture; Bilder CC0);', s)
open(p, 'w').write(s); print(len(R), 'Halte; Met', met, 'Cleveland', cma, 'Smithsonian', si, '; Quellenzeile ersetzt:', n1, '; Indien Halt', INDIEN + 1, 'Schottland Halt', SCHOTT + 1)

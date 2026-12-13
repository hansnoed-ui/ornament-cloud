# gen3.py – dritte Runde (Smithsonian Open Access) an auswahl.json anhängen und die Auswahlseite neu bauen.
# Braucht kandidaten3.json und si_voll.json (Arbeitsordner der Sitzung) und die Bilder in seite/.
import json, html, re
A = [d for d in json.load(open('auswahl.json')) if d['n'] <= 44]
K = {t['k']: t for t in json.load(open('kandidaten3.json'))}; V = json.load(open('si_voll.json'))
IN9 = {27, 1, 5, 32, 9, 34, 23, 10, 12, 14, 15, 4, 19, 30, 25, 8, 41, 40, 42, 2, 53, 57, 58, 60, 63}      # stehen in Station 9 (reihe.json)
SONST = {45, 47, 48, 49, 51, 55}      # stehen als Beleg in Markt, Webstuhl, Hand und in der Paisley-Stelle von Station 9 («Empfehlung nehmen, in die passenden Stationen»)
# (Kürzel, Kurztitel, Land, Empfehlung, wofür)
NEU = [('S05', 'Musterbuch eines Handelsreisenden, 461 Stoffproben', 'England', 1, 'Markt'), ('S04', 'Musterkarte eines Handelsreisenden, bedruckte Stoffe', 'Frankreich', 0, 'Markt'),
       ('S02', 'Rezeptbuch eines Färbers mit Stoffproben', 'USA', 1, 'Markt'), ('S82', 'Patrone (mise-en-carte) für ein Seidengewebe', 'Frankreich', 1, 'Webstuhl'),
       ('S36', 'Gewebtes Bildnis von Joseph-Marie Jacquard', 'Frankreich', 1, 'Webstuhl'), ('S61', 'Färbeschablone, die Kettikat (Kasuri) nachahmt', 'Japan', 0, 'Webstuhl'),
       ('S86', 'Stopfmustertuch von 1811', 'Niederlande', 1, 'Hand'), ('S84', 'Stickmustertuch von T. Jäckel, 1830', 'Deutschland oder Schweiz', 0, 'Hand'),
       ('S92', 'Stickmustertuch', 'Mexiko', 1, 'Welt'), ('S90', 'Musterbuch für Spitzen, Faksimile von 1884 nach Pagano 1558', 'England', 0, 'Hand'),
       ('S79', 'Entwurf für einen gewebten Schal mit «indischen» Motiven', 'Frankreich; Schottland', 1, 'Welt'), ('S20', 'Baumwollstoff im Blockdruck, Jaipur', 'Indien', 0, 'Welt'),
       ('S43', 'Kente von Nana Tiko, Bonwire', 'Ghana', 1, 'Welt'), ('S39', 'Quilt im Sägezahnmuster, von versklavten Menschen genäht', 'USA', 1, 'Welt'),
       ('S37', 'Quilt im Neunfeldmuster, Lyles Station', 'USA', 0, 'Welt'), ('S50', 'Gaze mit geometrischer Stickerei', 'China', 1, 'Welt'),
       ('S07', 'Seidenstoff mit Rautengitter und Goldfolie', 'China', 0, 'Welt'), ('S55', 'Fragment mit drei gestickten Bändern', 'China', 0, 'Welt'),
       ('S104', 'Klöppelspitze aus Stroh und Seide, Appenzell', 'Schweiz', 1, 'Welt'), ('S106', 'Medaillon in Appenzeller Stickerei, Hans Caspar Ulrich', 'Schweiz', 0, 'Welt'),
       ('S31', 'Leinen im Reservedruck, blau, mit Edelweissborte', 'Schweiz', 0, 'Welt'), ('S34', 'Baumwolle im Walzendruck', 'Schweiz', 0, 'Welt'),
       ('S97', 'Rindenstoff mit Dreiecken', 'Kongo', 0, 'Welt'), ('S74', 'Gewebe mit grossem Zickzack', 'Peru', 0, 'Welt')]
def feld(ft, k, label=None, alle=False):
    x = [y.get('content', '') for y in ft.get(k, []) if label is None or y.get('label') == label]
    return '; '.join(x) if alle else (x[0] if x else '')
for i, (k, kurz, land, empf, fuer) in enumerate(NEU):
    t = K[k]; ft = V[k]['freetext']; dn = V[k]['dn']
    nummer = feld(ft, 'identifier'); hand = '; '.join('%s: %s' % (y.get('label'), y.get('content')) for y in ft.get('name', []) if y.get('label') in ('Maker', 'Manufacturer', 'Print Maker', 'Embroiderer', 'Created by'))
    A.append({'n': 45 + i, 'id': 'si-' + re.sub(r'[^0-9A-Za-z]+', '-', nummer).strip('-'), 'kurz': kurz, 'land': land, 'empf': empf, 'fuer': fuer, 'haus': feld(ft, 'dataSource'),
              'titel': re.sub(r'<[^>]+>', '', dn.get('title', {}).get('content', '')), 'kultur': '; '.join(x for x in [feld(ft, 'place', alle=True), hand] if x), 'zeit': feld(ft, 'date'),
              'material': feld(ft, 'physicalDescription', 'Medium'), 'masse': feld(ft, 'physicalDescription', 'Dimensions'), 'nummer': nummer, 'herkunft': feld(ft, 'creditLine'),
              'rechte': feld(ft, 'objectRights'), 'url': dn.get('record_link') or dn.get('guid'), 'bildquelle': t['bild'], 'si_id': t['id']})
json.dump(A, open('auswahl.json', 'w'), ensure_ascii=False, indent=1)
e = lambda t: html.escape(str(t or ''))
def karte(d):
    n = d['n']; drin = n in IN9 or n in SONST; neu = n > 44; an = drin
    marke = ' · <b>in Station 9</b>' if n in IN9 else (' · <b>in der Seite</b>' if n in SONST else '')
    fuer = f' · für «{e(d["fuer"])}»' if neu else ''
    rechte = f'\n    <dt>Rechte</dt><dd lang="en">Object: {e(d["rechte"])}. Image: CC0</dd>' if neu else ''
    return f'''<article class="stueck">
  <label class="wahl"><input type="checkbox" value="{n}"{' checked' if an else ''}><span class="nr">{n}</span><span class="ja">auswählen</span></label>
  <a class="bild" href="{e(d['url'])}"><img src="{d['id']}.jpg" alt="{e(d['kurz'])}" loading="lazy"></a>
  <h3>{e(d['kurz'])}</h3>
  <p class="land">{e(d['land'])}{fuer}{marke}</p>
  <dl>
    <dt>Titel im Museum</dt><dd lang="en">{e(d['titel'])}</dd>
    <dt>{'Ort, Hand' if neu else 'Kultur'}</dt><dd lang="en">{e(d['kultur']) or '–'}</dd>
    <dt>Zeit</dt><dd lang="en">{e(d['zeit']) or '–'}</dd>
    <dt>Material</dt><dd lang="en">{e(d['material']) or '–'}</dd>
    <dt>Erwerb</dt><dd lang="en">{e(d['herkunft'])}</dd>{rechte}
    <dt>Haus</dt><dd><a href="{e(d['url'])}">{e(d['haus'])}, {e(d['nummer'])}</a></dd>
  </dl>
</article>'''
s = open('seite/index.html').read()
kopf = s[:s.index('<main>')]; skript = s[s.index('<div class="leiste">'):]
kopf = re.sub(r'Auswahlseite mit \d+ gemeinfreien Sammlungsstücken', 'Auswahlseite mit 68 gemeinfreien Sammlungsstücken', kopf)
r3 = [d for d in A if d['n'] > 44]; r2 = [d for d in A if 26 < d['n'] <= 44]; r1 = [d for d in A if d['n'] <= 26]
rumpf = '''<main>
  <h1>Muster der Welt</h1>
  <p class="lead">68 Stücke aus offenen Museumssammlungen für die Musterseite. 31 stehen in der Probe: 25 als Halte in der Station «Welt», sechs als Belege in «Hand», «Markt», «Webstuhl» und bei Paisley. Die übrigen bleiben hier zur Wahl: Hake an oder ab, was du ändern willst, und kopiere unten die Nummern.</p>
  <p class="hinweis">Alle Angaben in Englisch stammen unverändert aus dem Datensatz des Museums, abgerufen am 13.12.2026. Die deutschen Kurztitel, die Zuordnung zu einer Station und die Empfehlung sind von Claude. Die Bilder der dritten Runde hat das Museum als CC0 freigegeben. Ein Tipp auf das Bild öffnet das Stück beim Museum.</p>
  <section><h2>Dritte Runde: 24 Stücke aus der Smithsonian Institution</h2><div class="raster">''' + '\n'.join(karte(d) for d in r3) + '''</div></section>
  <section><h2>Zweite Runde</h2><div class="raster">''' + '\n'.join(karte(d) for d in r2) + '''</div></section>
  <section><h2>Erste Runde</h2><div class="raster">''' + '\n'.join(karte(d) for d in r1) + '''</div></section>
  <section class="fehlt">
    <h2>Was sich weiterhin nicht fand</h2>
    <p>Bei der Smithsonian Institution sind zu Chilkat-Decken, Geweben der Diné und Stoffen der Kuba die Daten frei, die Bilder aber nicht: Unter je höchstens sechzig Treffern war kein Bild als CC0 freigegeben. Diese Stücke liegen im National Museum of Natural History und im National Museum of the American Indian. Freie Bilder kamen fast nur aus dem Cooper Hewitt (Entwurf und Textil), einzelne aus dem National Museum of African Art und dem National Museum of African American History and Culture.</p>
    <p>Arbeiten der Ndebele und von Malerinnen wie Esther Mahlangu oder Emily Kame Kngwarreye sind auch hier nicht gemeinfrei. Rijksmuseum, Wellcome und Europeana sind noch nicht durchsucht.</p>
  </section>
</main>
'''
open('seite/index.html', 'w').write(kopf + rumpf + skript); print(len(A), 'Stücke'); [print(d['n'], d['id'], '|', d['kultur'][:70], '|', d['rechte']) for d in r3]

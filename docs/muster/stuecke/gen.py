# gen.py – Auswahlseite aus auswahl.json (erste Runde) und kandidaten2.json (zweite Runde) bauen
import json, html, re
A = json.load(open('auswahl.json')); K2 = {s['id']: s for s in json.load(open('kandidaten2.json'))}
GEWAEHLT = {1, 2, 4, 5, 8, 9, 10, 12, 14, 15, 19, 23, 25}          # «Empfehlung nehmen», 13.12.2026: stehen in Station 9
NEU = [('met-44722', 'Krug (Guan), Majiayao-Kultur', 'China', 1), ('met-60507', 'Stoff mit geometrischem Muster', 'China', 0), ('met-50493', 'Stoff mit Päonien und Gitter', 'China', 0),
       ('met-314016', 'Schild aus dem Regenwald, Queensland', 'Australien', 1), ('met-40527', 'Schreibkasten mit Päonienranken', 'Korea', 0), ('met-307741', 'Flacher Stempel mit geometrischen Linien', 'Mexiko', 1),
       ('met-453344', 'Durchbrochenes Fenstergitter (Jali)', 'Indien', 0), ('met-452203', 'Wandfeld mit geometrischem Flechtwerk, Kairo zugeschrieben', 'Ägypten', 1), ('met-384017', 'Tapete «Daisy», William Morris', 'England', 0),
       ('met-448532', 'Stofffragment, bei Fustat gefunden', 'Ägypten', 0), ('cma-157441', 'Brokat mit Lotosblüten', 'China', 0), ('cma-155786', 'Brokat mit Hasen', 'China', 0),
       ('cma-115960', 'Besticktes Taschentuch', 'Schweiz', 0), ('cma-116063', 'Taschentuch mit Stickerei', 'Schweiz', 1), ('cma-168428', 'Halsschmuck mit Perlenfeld (umphapheni)', 'Südafrika', 1),
       ('cma-150514', 'Zeremonialgewand (Naaxein), Chilkat-Decke der Tlingit', 'Nordwestküste Amerikas', 1), ('cma-103622', 'Sarape aus Saltillo', 'Mexiko', 0), ('cma-98884', 'Brautgewand (Hwarot)', 'Korea', 0)]
alle = [dict(d) for d in A if d['n'] <= 26]
for k, (sid, kurz, land, empf) in enumerate(NEU):
    s = K2[sid]; alle.append({'n': 27 + k, 'id': sid, 'kurz': kurz, 'land': land, 'empf': empf, **{f: s[f] for f in ['haus', 'titel', 'kultur', 'zeit', 'material', 'masse', 'nummer', 'herkunft', 'url']}})
json.dump(alle, open('auswahl.json', 'w'), ensure_ascii=False, indent=1)
e = lambda t: html.escape(str(t or ''))
def karte(d):
    n = d['n']; drin = n in GEWAEHLT; an = drin or (n > 26 and d['empf'])
    marke = ' · <b>in Station 9</b>' if drin else (' · <b>Empfehlung</b>' if n > 26 and d['empf'] else '')
    return f'''<article class="stueck">
  <label class="wahl"><input type="checkbox" value="{n}"{' checked' if an else ''}><span class="nr">{n}</span><span class="ja">auswählen</span></label>
  <a class="bild" href="{e(d['url'])}"><img src="{d['id']}.jpg" alt="{e(d['kurz'])}" loading="lazy"></a>
  <h3>{e(d['kurz'])}</h3>
  <p class="land">{e(d['land'])}{marke}</p>
  <dl>
    <dt>Titel im Museum</dt><dd lang="en">{e(d['titel'])}</dd>
    <dt>Kultur</dt><dd lang="en">{e(d['kultur']) or '–'}</dd>
    <dt>Zeit</dt><dd lang="en">{e(d['zeit']) or '–'}</dd>
    <dt>Material</dt><dd lang="en">{e(d['material'])}</dd>
    <dt>Erwerb</dt><dd lang="en">{e(d['herkunft'])}</dd>
    <dt>Haus</dt><dd><a href="{e(d['url'])}">{e(d['haus'])}, {e(d['nummer'])}</a></dd>
  </dl>
</article>'''
s = open('seite/index.html').read()
kopf = s[:s.index('<main>')]; skript = s[s.index('<div class="leiste">'):]
kopf = kopf.replace('Auswahlseite mit 26 gemeinfreien Sammlungsstücken', 'Auswahlseite mit 44 gemeinfreien Sammlungsstücken')
rumpf = '''<main>
  <h1>Muster der Welt</h1>
  <p class="lead">44 Stücke aus offenen Museumssammlungen für die Station «Welt» der Musterseite. Dreizehn stehen schon dort. Oben kommen achtzehn neue aus der zweiten Suche dazu: Hake an, was du willst, und kopiere unten die Nummern.</p>
  <p class="hinweis">Alle Angaben in Englisch stammen unverändert aus dem Datensatz des Museums, abgerufen am 13.12.2026. Die deutschen Kurztitel und die Empfehlung sind von Claude. Alle Bilder sind vom Museum als gemeinfrei freigegeben. Ein Tipp auf das Bild öffnet das Stück beim Museum.</p>
  <section><h2>Zweite Runde: achtzehn neue Stücke</h2><div class="raster">''' + '\n'.join(karte(d) for d in alle if d['n'] > 26) + '''</div></section>
  <section><h2>Erste Runde</h2><div class="raster">''' + '\n'.join(karte(d) for d in alle if d['n'] <= 26) + '''</div></section>
  <section class="fehlt">
    <h2>Was sich weiterhin nicht fand</h2>
    <p>Arbeiten der Ndebele und von Malerinnen wie Esther Mahlangu oder Emily Kame Kngwarreye sind in diesen Sammlungen nicht gemeinfrei. Aus Südafrika und Australien gibt es je ein älteres Stück (41 und 30), aber keines aus einer lebenden Werkstatt.</p>
    <p>Die Sammlung der Smithsonian Institution liess sich nur anreissen: Ohne eigenen Zugangsschlüssel sperrt die Schnittstelle nach wenigen Anfragen. Rijksmuseum, Wellcome und Europeana sind noch nicht durchsucht.</p>
  </section>
</main>
'''
open('seite/index.html', 'w').write(kopf + rumpf + skript); print(len(alle), 'Stücke')

#!/usr/bin/env python3
"""ornament.world bauen (Lexikon der Kunsttheorie, Adresse ornament.cloud/world/).

Setzt die Navigation zusammen: tools/world/vorlage.html, die Personen aus src/world/personen.json,
die Zettel-Titel aus alpha/theorie/theorie.js und die Eintragsbilder aus world/bilder/bereich-N/.
Ausgabe: world/index.html. Aus der Wurzel des Repos aufrufen:

  python3 tools/world/bau.py                        nur neu bauen
  python3 tools/world/bau.py --personen DATEI       zuerst die Personen übernehmen (personen-auswahl.json)
  python3 tools/world/bau.py --bilder ORDNER        zuerst die Bilder aus ORDNER/bereich-N/ übernehmen
                                                    (Google-Schriften durch world/schrift/ ersetzt, noindex)

Die Bilder entstehen im Projektordner (kunsttheorie/lexikon/bilder/); im Repo liegen sie als Kopie,
weil die Seite ohne Build ausgeliefert wird. Die Versionsmarke ?v= jeder Bilderseite ist eine Prüfsumme
ihres Ordners: Sie ändert sich nur, wenn sich ein Bild ändert.
"""
import argparse, glob, hashlib, json, os, re, shutil, sys

WURZEL = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WELT = os.path.join(WURZEL, 'world')
BILDER = os.path.join(WELT, 'bilder')
PERSONEN = os.path.join(WURZEL, 'src', 'world', 'personen.json')
FELDER = ('n', 'j', 'g', 'b', 'z', 'r', 's')  # nur diese gehen auf die Seite (zx, zv usw. bleiben intern)

SCHRIFT_ALT = re.compile(r'<link rel="preconnect" href="https://fonts\.(?:googleapis|gstatic)\.com"[^>]*>\n|'
                         r'<link href="https://fonts\.googleapis\.com/css2\?[^"]*" rel="stylesheet">')
SCHRIFT_NEU = '<link rel="stylesheet" href="../../schrift/schriften.css?v=1">'


def bilderseite(html):
    """Bilderseite aus dem Projektordner für die Website: Schriften lokal, noindex, de-CH, ohne Artifact-Suchtext."""
    html = html.replace('<html lang="de">', '<html lang="de-CH">', 1)
    html = re.sub(r'<meta name="claude:search"[^>]*>\n', '', html)
    if 'fonts.googleapis.com/css2' in html:
        html = SCHRIFT_ALT.sub(lambda m: SCHRIFT_NEU if 'stylesheet' in m.group(0) else '', html)
    if 'name="robots"' not in html:
        html = html.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"', 1)
    if 'https://' in html:
        sys.exit('Bilderseite verweist noch auf eine fremde Adresse: ' + re.search(r'https://\S+', html).group(0))
    return html


def bilder_uebernehmen(quelle):
    for ordner in sorted(glob.glob(os.path.join(quelle, 'bereich-*/'))):
        name = os.path.basename(ordner.rstrip('/'))
        ziel = os.path.join(BILDER, name)
        shutil.rmtree(ziel, ignore_errors=True)
        os.makedirs(ziel)
        for datei in sorted(os.listdir(ordner)):
            if not re.fullmatch(r'[a-z0-9-]+\.(js|html)', datei):
                continue  # nur Szenen, basis.js und index.html; keine Proben oder Sicherungen
            text = open(os.path.join(ordner, datei), encoding='utf-8').read()
            if datei == 'index.html':
                text = bilderseite(text)
            open(os.path.join(ziel, datei), 'w', encoding='utf-8').write(text)


def zettel():
    s = open(os.path.join(WURZEL, 'alpha', 'theorie', 'theorie.js'), encoding='utf-8').read()
    i = s.index('var DATEN = ') + len('var DATEN = ')
    d, _ = json.JSONDecoder().raw_decode(s[i:])
    return {'B': [b['name'] for b in d['B']], 'Z': {z['id']: (z.get('kurz') or z.get('lt')) for z in d['Z']}}


def personen(Z):
    P = json.load(open(PERSONEN, encoding='utf-8'))
    for q in P:
        for k in ('z', 'r', 's', 'j'):
            q.setdefault(k, [] if k == 'z' else '')
        if q.get('h'):
            q['r'] = ', '.join(x for x in [q['r'], q['h']] if x)
        fehlt = [z for z in q['z'] if z not in Z]
        if fehlt:
            sys.exit(f"{q['n']}: Zettel {', '.join(fehlt)} gibt es in alpha/theorie/theorie.js nicht")
    P.sort(key=lambda q: (q['b'], q['g'], q.get('p', 0)))
    return [{k: q[k] for k in FELDER} for q in P]


def bilder():
    B = {}
    for ordner in sorted(glob.glob(os.path.join(BILDER, 'bereich-*/'))):
        name = os.path.basename(ordner.rstrip('/'))
        h = hashlib.sha1()
        for datei in sorted(os.listdir(ordner)):
            h.update(datei.encode() + open(os.path.join(ordner, datei), 'rb').read())
        marke = h.hexdigest()[:8]
        for js in sorted(glob.glob(ordner + '*.js')):
            for m in re.finditer(r"id:'([^']*)',wer:'([^']*)',titel:'([^']*)'", open(js, encoding='utf-8').read()):
                B[m.group(2)] = {'pfad': f'bilder/{name}/index.html?v={marke}#{m.group(1)}', 'titel': m.group(3)}
    return B


def main():
    a = argparse.ArgumentParser(description='ornament.world bauen')
    a.add_argument('--personen', help='personen-auswahl.json übernehmen')
    a.add_argument('--bilder', help='Ordner mit bereich-N/ übernehmen')
    o = a.parse_args()
    if o.personen:
        P = json.load(open(o.personen, encoding='utf-8'))
        json.dump(P, open(PERSONEN, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(PERSONEN, 'a').write('\n')
    if o.bilder:
        bilder_uebernehmen(o.bilder)
    ZD = zettel()
    P = personen(ZD['Z'])
    B = bilder()
    ohne = [q['n'] for q in P if q['n'] not in B]
    s = open(os.path.join(WURZEL, 'tools', 'world', 'vorlage.html'), encoding='utf-8').read()
    s = (s.replace('__PERSONEN__', json.dumps(P, ensure_ascii=False))
          .replace('__ZETTEL__', json.dumps(ZD, ensure_ascii=False, separators=(',', ':')))
          .replace('__BILDER__', json.dumps(B, ensure_ascii=False)))
    open(os.path.join(WELT, 'index.html'), 'w', encoding='utf-8').write(s)
    print(f'{len(P)} Personen, {len(B)} Bilder' + (f'; ohne Bild: {", ".join(ohne)}' if ohne else ''))


if __name__ == '__main__':
    main()

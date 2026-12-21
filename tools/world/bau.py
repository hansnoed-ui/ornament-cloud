#!/usr/bin/env python3
"""ornament.world bauen (Lexikon der Kunsttheorie, Adresse ornament.cloud/world/).

Setzt die Navigation zusammen: tools/world/vorlage.html, die Personen aus src/world/personen.json,
die Zettel-Titel aus alpha/theorie/theorie.js, die Eintragsbilder aus world/bilder/bereich-N/ und die
langen Einträge aus src/world/eintraege/bereich-N.json.
Ausgabe: world/index.html und world/eintraege/bereich-N.js. Aus der Wurzel des Repos aufrufen:

  python3 tools/world/bau.py                        nur neu bauen
  python3 tools/world/bau.py --personen DATEI       zuerst die Personen übernehmen (personen-auswahl.json)
  python3 tools/world/bau.py --bilder ORDNER        zuerst die Bilder aus ORDNER/bereich-N/ übernehmen
                                                    (Google-Schriften durch world/schrift/ ersetzt, noindex)
  python3 tools/world/bau.py --eintraege ORDNER     zuerst die langen Einträge aus ORDNER/bereich-N.json übernehmen

Die langen Einträge (Zentrales Verfahren, Leben, weitere Verfahren, Ort in der Theorie, Übersetzungen,
Nachbarn) lädt die Seite je Bereich nach, sobald jemand aus dem Bereich gezeigt wird: eine Datei
world/eintraege/bereich-N.js je Bereich, mit Prüfsumme als ?v=. Belege stehen nicht darin.

Die Bilder entstehen im Projektordner (kunsttheorie/lexikon/bilder/); im Repo liegen sie als Kopie,
weil die Seite ohne Build ausgeliefert wird. Die Versionsmarke ?v= jeder Bilderseite ist eine Prüfsumme
ihres Ordners: Sie ändert sich nur, wenn sich ein Bild ändert.

Englische Fassung (world/en/, seit 9.12.2026, Christian: «Nachher: englisch»): dieselbe Vorlage, jeder sichtbare
Text steht dort als ⟦deutsch¦english⟧. Die englischen Texte liegen in src/world/en/: personen.json
({"<deutscher Name>": {"s", "r", "bild", dazu "n" und "j", wo sie englisch anders lauten}}) und
eintraege/bereich-N.json (gleiche Felder wie deutsch, die Namen bleiben die deutschen Schlüssel).

  python3 tools/world/bau.py --en ORDNER            zuerst die englischen Texte aus ORDNER übernehmen
                                                    (personen-en.json, eintraege/bereich-N.json)

Bereichsnamen und Zettel-Titel kommen aus alpha/theorie/en/daten.js. Die Bilderseiten schalten mit &l=en um.

Teilen (seit 10.12.2026, Christian: «Eigene Adresse und Karte je Person»): Jede Person hat eine kleine Seite
world/p/<kurz>/ (englisch world/en/p/<kurz>/) mit eigener Vorschaukarte world/karten/<kurz>.jpg; <kurz> ist die Kennung
der Szene in der Bilderseite. Die Seite trägt nur den Kopf für Facebook, WhatsApp und Co. und führt mit ?p=<kurz> in die
Navigation, die dann das Bild dieser Person öffnet. Die Karten rechnet tools/world/karten.mjs (Playwright), nicht dieses Skript.
"""
import argparse, glob, hashlib, html, json, os, re, shutil, sys

WURZEL = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WELT = os.path.join(WURZEL, 'world')
BILDER = os.path.join(WELT, 'bilder')
PERSONEN = os.path.join(WURZEL, 'src', 'world', 'personen.json')
EINTRAEGE = os.path.join(WURZEL, 'src', 'world', 'eintraege')
EN = os.path.join(WURZEL, 'src', 'world', 'en')  # englische Texte: personen.json, eintraege/bereich-N.json
MARKE = re.compile(r'⟦(.*?)¦(.*?)⟧', re.S)  # ⟦deutsch¦english⟧ in der Vorlage
EINTRAG_FELDER = ('n', 'titel', 'verfahren', 'satz', 'leben', 'weitere', 'ort', 'uebersetzungen', 'nachbarn')
UEBERSETZUNGEN = ('praxis', 'agogik', 'therapie', 'bildung')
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


def zettel_en(ZD):
    """Bereichsnamen und Zettel-Titel der englischen Theorie-Seite, in der Reihenfolge und mit den Ids der deutschen."""
    s = open(os.path.join(WURZEL, 'alpha', 'theorie', 'en', 'daten.js'), encoding='utf-8').read()
    i = s.index('window.THEORIE_EN = ') + len('window.THEORIE_EN = ')
    d, _ = json.JSONDecoder().raw_decode(s[i:])
    fehlt = [z for z in ZD['Z'] if not (d['Z'].get(z) or {}).get('kurz') and not (d['Z'].get(z) or {}).get('lt')]
    if fehlt:
        sys.exit(f"alpha/theorie/en/daten.js: Zettel {', '.join(fehlt)} haben keinen englischen Titel")
    return {'B': [d['B'][str(n)]['name'] for n in range(1, len(ZD['B']) + 1)],
            'Z': {z: (d['Z'][z].get('kurz') or d['Z'][z].get('lt')) for z in ZD['Z']}}


def personen_en(P):
    """Englische Fassung der Personen. Der Name bleibt, ausser die Übersetzung nennt einen anderen; dann hält d den deutschen fest."""
    datei = os.path.join(EN, 'personen.json')
    U = json.load(open(datei, encoding='utf-8')) if os.path.exists(datei) else {}
    fremd = [n for n in U if n not in {q['n'] for q in P}]
    if fremd:
        sys.exit(f"src/world/en/personen.json: unbekannte Namen {', '.join(fremd)}")
    aus, namen, bild, fehlt = [], {}, {}, []
    for q in P:
        u = U.get(q['n']) or {}
        e = dict(q, s=text(u.get('s')), r=', '.join(x for x in [text(u.get('r')), text(u.get('h'))] if x), j=text(u.get('j')) or q['j'])
        if text(u.get('n')) and text(u['n']) != q['n']:
            e['n'], e['d'] = text(u['n']), q['n']
        if not e['s'] or not e['r']:
            fehlt.append(q['n'])
        namen[q['n']] = e['n']
        bild[q['n']] = text(u.get('bild'))
        aus.append(e)
    return aus, namen, bild, fehlt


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


SZENE_EN = re.compile(r'^(?:"([^"]+)"|([A-Za-z0-9_-]+)):\[("(?:[^"\\]|\\.)*")\s*,', re.M)


def szenen_en(ordner):
    """Englische Bildtitel je Szene aus bilder/bereich-N/en.js (Block S: id:["Titel","Fusstext"]); dieselben Wörter wie auf der Bilderseite."""
    datei = os.path.join(ordner, 'en.js')
    if not os.path.exists(datei):
        return {}
    js = open(datei, encoding='utf-8').read()
    block = js[js.find('S:{'):js.find('},T:{')] if '},T:{' in js else js
    return {m.group(1) or m.group(2): text(json.loads(m.group(3))) for m in SZENE_EN.finditer(block)}


def bilder(sprache='de', namen=None, titel=None, ohne=None):
    """Bild zum zentralen Verfahren je Person. Englisch: Pfad eine Ebene höher, &l=en, Titel aus en.js der Bilderseite
    (sonst aus src/world/en/personen.json, sonst deutsch; solche Namen sammelt «ohne»)."""
    B = {}
    for ordner in sorted(glob.glob(os.path.join(BILDER, 'bereich-*/'))):
        name = os.path.basename(ordner.rstrip('/'))
        h = hashlib.sha1()
        for datei in sorted(os.listdir(ordner)):
            h.update(datei.encode() + open(os.path.join(ordner, datei), 'rb').read())
        marke = h.hexdigest()[:8]
        en = szenen_en(ordner) if sprache == 'en' else {}
        for js in sorted(glob.glob(ordner + '*.js')):
            for m in re.finditer(r"id:'([^']*)',wer:'([^']*)',titel:'([^']*)'", open(js, encoding='utf-8').read()):
                if sprache == 'de':
                    B[m.group(2)] = {'pfad': f'bilder/{name}/index.html?v={marke}#{m.group(1)}', 'titel': m.group(3)}
                elif m.group(2) in namen:
                    t = en.get(m.group(1)) or (titel or {}).get(m.group(2))
                    if not t and ohne is not None:
                        ohne.append(m.group(2))
                    B[namen[m.group(2)]] = {'pfad': f'../bilder/{name}/index.html?v={marke}&l=en#{m.group(1)}', 'titel': t or m.group(3)}
    return B


def eintraege_uebernehmen(quelle):
    """Lange Einträge aus dem Projektordner ins Repo (nur bereich-N.json; die Liste der ungeprüften Stellen bleibt draussen)."""
    os.makedirs(EINTRAEGE, exist_ok=True)
    for datei in sorted(glob.glob(os.path.join(quelle, 'bereich-[1-9].json'))):
        liste = json.load(open(datei, encoding='utf-8'))
        ziel = os.path.join(EINTRAEGE, os.path.basename(datei))
        json.dump(liste, open(ziel, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(ziel, 'a').write('\n')


def en_uebernehmen(quelle):
    """Englische Texte aus dem Projektordner (kunsttheorie/lexikon/en/) ins Repo: personen-en.json und eintraege/bereich-N.json."""
    os.makedirs(os.path.join(EN, 'eintraege'), exist_ok=True)
    paare = [(os.path.join(quelle, 'personen-en.json'), os.path.join(EN, 'personen.json'))]
    paare += [(d, os.path.join(EN, 'eintraege', os.path.basename(d))) for d in sorted(glob.glob(os.path.join(quelle, 'eintraege', 'bereich-[1-9].json')))]
    for von, nach in paare:
        if not os.path.exists(von):
            continue
        json.dump(json.load(open(von, encoding='utf-8')), open(nach, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(nach, 'a').write('\n')


def teilseiten(P, B, sprache):
    """Je Person eine kleine Seite p/<kurz>/ mit eigenem Kopf für die Vorschau (og, twitter), die in die Navigation führt."""
    ziel = os.path.join(WELT, 'p') if sprache == 'de' else os.path.join(WELT, 'en', 'p')
    shutil.rmtree(ziel, ignore_errors=True)
    adresse = 'https://ornament.cloud/world/' + ('' if sprache == 'de' else 'en/')
    de = sprache == 'de'
    gesehen, ohne_karte = {}, []
    for q in P:
        b = B.get(q['n'])
        if not b:
            continue
        k = b['pfad'].split('#')[1]
        if k in gesehen:
            sys.exit(f'Teilen: Kennung «{k}» doppelt ({gesehen[k]}, {q["n"]})')
        gesehen[k] = q['n']
        karte = os.path.join(WELT, 'karten', k + '.jpg')
        bild = f'https://ornament.cloud/world/karten/{k}.jpg' if os.path.exists(karte) else adresse + 'og-world.jpg'
        if not os.path.exists(karte):
            ohne_karte.append(k)
        e = lambda x: html.escape(str(x), quote=True)
        titel = f"{q['n']}: {b['titel']}"
        satz = q['s'] or b['titel']
        alt = (f"Vorschau: {b['titel']}, ein bewegtes Bild zum zentralen Verfahren von {q['n']}" if de
               else f"Preview: {b['titel']}, a moving image of the central procedure of {q['n']}")
        weiter = f'../../?p={k}#faecher'
        seite = f'''<!DOCTYPE html>
<html lang="{'de-CH' if de else 'en-GB'}">
<head>
<meta charset="utf-8">
<!-- Erzeugt von tools/world/bau.py: Teilen-Seite für {e(q['n'])}. Nur der Kopf für die Vorschau; führt in die Navigation. -->
<title>{e(titel)} · ornament.cloud/world</title>
<meta name="description" content="{e(satz)}">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta property="og:type" content="article">
<meta property="og:site_name" content="ornament.cloud">
<meta property="og:locale" content="{'de_CH' if de else 'en_GB'}">
<meta property="og:url" content="{adresse}p/{k}/">
<meta property="og:title" content="{e(titel)}">
<meta property="og:description" content="{e(satz)}">
<meta property="og:image" content="{bild}">
<meta property="og:image:secure_url" content="{bild}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(titel)}">
<meta name="twitter:description" content="{e(satz)}">
<meta name="twitter:image" content="{bild}">
<style>html{{color-scheme:light dark}}body{{margin:0;padding:24px;font:17px/1.5 system-ui,sans-serif}}a{{color:inherit}}</style>
<script>location.replace({json.dumps(weiter)})</script>
</head>
<body>
<p><a href="{weiter}">ornament.cloud/world · {e(titel)}</a></p>
</body>
</html>
'''
        os.makedirs(os.path.join(ziel, k), exist_ok=True)
        open(os.path.join(ziel, k, 'index.html'), 'w', encoding='utf-8').write(seite)
    return len(gesehen), ohne_karte


def seite(vorlage, sprache, P, ZD, B, EV):
    """Die Vorlage für eine Sprache füllen: ⟦deutsch¦english⟧ auflösen, Daten einsetzen."""
    s = MARKE.sub(lambda m: m.group(1 if sprache == 'de' else 2), vorlage)
    if '⟦' in s or '⟧' in s or '¦' in s:
        sys.exit('Vorlage: eine Sprachmarke ⟦deutsch¦english⟧ ist nicht geschlossen')
    return (s.replace('__WURZEL__', '' if sprache == 'de' else '../')
             .replace('__PERSONEN__', json.dumps(P, ensure_ascii=False))
             .replace('__ZETTEL__', json.dumps(ZD, ensure_ascii=False, separators=(',', ':')))
             .replace('__BILDER__', json.dumps(B, ensure_ascii=False))
             .replace('__EINTRAEGE__', json.dumps(EV, separators=(',', ':'))))


def text(x):
    return re.sub(r'[ \t]+', ' ', str(x or '')).strip()


def eintraege(P, Z, quelle=EINTRAEGE, ziel=None, namen=None):
    """Schreibt world/eintraege/bereich-N.js und gibt die Versionsmarken je Bereich zurück.
    Englisch: quelle src/world/en/eintraege, ziel world/en/eintraege; namen übersetzt die deutschen Schlüssel in die gezeigten Namen."""
    ziel = ziel or os.path.join(WELT, 'eintraege')
    shutil.rmtree(ziel, ignore_errors=True)
    bereich = {q['n']: q['b'] for q in P}
    zeig = (lambda n: namen[n]) if namen else (lambda n: n)
    marken, anzahl = {}, 0
    for datei in sorted(glob.glob(os.path.join(quelle, 'bereich-[1-9].json'))):
        b = int(re.search(r'bereich-(\d)\.json$', datei).group(1))
        aus = []
        for e in json.load(open(datei, encoding='utf-8')):
            n = e.get('n')
            if bereich.get(n) != b:
                sys.exit(f'{os.path.relpath(datei, WURZEL)}: «{n}» steht nicht in Bereich {b} von src/world/personen.json')
            fremd = [k for k in e if k not in EINTRAG_FELDER]
            if fremd:
                sys.exit(f'{n}: unbekannte Felder {", ".join(fremd)} (Belege und interne Notizen gehören nicht auf die Seite)')
            weitere = []
            for w in e.get('weitere') or []:
                zz = [z for z in w.get('z') or []]
                fehlt = [z for z in zz if z not in Z]
                if fehlt:
                    sys.exit(f'{n}, «{w.get("name")}»: Zettel {", ".join(fehlt)} gibt es in alpha/theorie/theorie.js nicht')
                weitere.append({'name': text(w.get('name')), 'text': text(w.get('text')), **({'z': zz} if zz else {})})
            nachbarn = []
            for x in e.get('nachbarn') or []:
                if x.get('n') not in bereich:
                    sys.exit(f'{n}: Nachbar «{x.get("n")}» fehlt in src/world/personen.json')
                nachbarn.append({'n': zeig(x['n']), **({'warum': text(x['warum'])} if text(x.get('warum')) else {})})
            ue = e.get('uebersetzungen') or {}
            aus.append({'n': zeig(n), 'titel': text(e.get('titel')), 'verfahren': text(e.get('verfahren')), 'satz': text(e.get('satz')),
                        'leben': text(e.get('leben')), 'weitere': weitere, 'ort': text(e.get('ort')),
                        'uebersetzungen': {k: text(ue[k]) for k in UEBERSETZUNGEN if text(ue.get(k))}, 'nachbarn': nachbarn})
        if not aus:
            continue
        js = (f'/* ornament.world: lange Einträge, Bereich {b}. Erzeugt von tools/world/bau.py aus {os.path.relpath(quelle, WURZEL)}/; nicht von Hand ändern. */\n'
              f'OW_EINTRAEGE({b},' + json.dumps(aus, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ');\n')
        os.makedirs(ziel, exist_ok=True)
        open(os.path.join(ziel, f'bereich-{b}.js'), 'w', encoding='utf-8').write(js)
        marken[b] = hashlib.sha1(js.encode()).hexdigest()[:8]
        anzahl += len(aus)
    return marken, anzahl


def main():
    a = argparse.ArgumentParser(description='ornament.world bauen')
    a.add_argument('--personen', help='personen-auswahl.json übernehmen')
    a.add_argument('--bilder', help='Ordner mit bereich-N/ übernehmen')
    a.add_argument('--eintraege', help='Ordner mit bereich-N.json (lange Einträge) übernehmen')
    a.add_argument('--en', help='Ordner mit den englischen Texten übernehmen (personen-en.json, eintraege/bereich-N.json)')
    o = a.parse_args()
    if o.personen:
        P = json.load(open(o.personen, encoding='utf-8'))
        json.dump(P, open(PERSONEN, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(PERSONEN, 'a').write('\n')
    if o.bilder:
        bilder_uebernehmen(o.bilder)
    if o.eintraege:
        eintraege_uebernehmen(o.eintraege)
    if o.en:
        en_uebernehmen(o.en)
    ZD = zettel()
    P = personen(ZD['Z'])
    B = bilder()
    EV, lang = eintraege(P, ZD['Z'])
    ohne = [q['n'] for q in P if q['n'] not in B]
    vorlage = open(os.path.join(WURZEL, 'tools', 'world', 'vorlage.html'), encoding='utf-8').read()
    open(os.path.join(WELT, 'index.html'), 'w', encoding='utf-8').write(seite(vorlage, 'de', P, ZD, B, EV))
    print(f'{len(P)} Personen, {len(B)} Bilder, {lang} lange Einträge' + (f'; ohne Bild: {", ".join(ohne)}' if ohne else ''))
    zahl, ohne_karte = teilseiten(P, B, 'de')
    print(f'Teilen: {zahl} Seiten unter world/p/' + (f'; noch ohne Karte (tools/world/karten.mjs): {len(ohne_karte)}' if ohne_karte else ''))

    # Englische Fassung: world/en/index.html und world/en/eintraege/bereich-N.js
    PE, namen, titel, fehlt = personen_en(P)
    ZE = zettel_en(ZD)
    os.makedirs(os.path.join(WELT, 'en'), exist_ok=True)
    EVE, lang_en = eintraege(P, ZD['Z'], os.path.join(EN, 'eintraege'), os.path.join(WELT, 'en', 'eintraege'), namen)
    ohne_titel = []
    BE = bilder('en', namen, titel, ohne_titel)
    open(os.path.join(WELT, 'en', 'index.html'), 'w', encoding='utf-8').write(seite(vorlage, 'en', PE, ZE, BE, EVE))
    teilseiten(PE, BE, 'en')
    print(f'englisch: {len(PE) - len(fehlt)} von {len(PE)} Personen übersetzt, {len(BE) - len(ohne_titel)} Bildtitel, {lang_en} lange Einträge'
          + (f'; es fehlen noch: {", ".join(fehlt[:6])}{" …" if len(fehlt) > 6 else ""}' if fehlt else ''))


if __name__ == '__main__':
    main()

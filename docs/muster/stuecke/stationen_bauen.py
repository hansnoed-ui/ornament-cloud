# stationen_bauen.py – Sammlungsstücke der dritten Runde in die Stationen Hand, Markt und Webstuhl von probe/index.html schreiben
# (Christian, 13.12.2026: «Empfehlung nehmen, in die passenden Stationen»). Die Texte dazu sind ein Vorschlag von Claude.
# Läuft nur einmal: Steht ein Bild schon in der Seite, wird die Stelle übersprungen. Station 9 baut welt_bauen.py.
import json, html, shutil
A = {d['n']: d for d in json.load(open('stuecke/auswahl.json'))}
e = lambda t: html.escape(str(t or ''))
def beleg(n, marke, land, zeit, sieht):
    d = A[n]; shutil.copy('stuecke/seite/%s.jpg' % d['id'], 'probe/%s.jpg' % d['id'])
    return f'''      <figure class="stueck beleg">
        <a href="{e(d['url'])}"><img src="{d['id']}.jpg" alt="{e(d['kurz'])}: {e(sieht)}" loading="lazy"></a>
        <figcaption><p class="marke"><b>{marke}</b> · {e(land)} · {e(zeit)}</p><p class="was">{e(d['kurz'])}. {e(sieht[0].upper() + sieht[1:])}.</p><p class="haus"><a href="{e(d['url'])}">{e(d['haus'])}, {e(d['nummer'])}</a><br><span lang="en">{e(d['herkunft'])}</span></p></figcaption>
      </figure>
'''
def quelle(*ns):
    return '          <li>' + ' '.join(f'''<a href="{e(A[n]['url'])}">{e(A[n]['haus'])}, {e(A[n]['nummer'])}</a>: «{e(A[n]['titel'])}», {e(A[n]['zeit'])}.''' for n in ns) + ' Angaben aus dem Datensatz des Museums, abgerufen am 13.12.2026; Bild CC0. Die Beschreibung, was man sieht, ist von Claude.</li>\n'
p = 'probe/index.html'; s = open(p).read()
def vor(anker, neu, bereich):
    global s; a = s.index(f'id="{bereich}"'); i = s.index(anker, a); s = s[:i] + neu + s[i:]
def nach(anker, neu, bereich):
    global s; a = s.index(f'id="{bereich}"'); i = s.index(anker, a) + len(anker); s = s[:i] + neu + s[i:]
def quellen(neu, bereich):
    global s; a = s.index(f'id="{bereich}"'); i = s.index('        </ul>', a); s = s[:i] + neu + s[i:]

if A[51]['id'] + '.jpg' not in s:        # Station 1, Hand: Stopfmustertuch
    vor('      <p class="jahr"><b>1860</b><span>Gottfried Semper', '''      <p class="jahr"><b>1811</b><span>Niederlande · ein Mustertuch</span></p>
      <p>Eine Hand übt. Auf diesem Tuch sitzen sechs gestopfte Kreuze, dazu die Buchstaben IHS und die Jahrzahl. Wer es gemacht hat, weiss das Museum nicht. Das Wörterbuch nennt ein Mustertuch ein</p>
      <blockquote><p>«Tuch mit verschiedenen Stick- oder Wirkmustern, das zur Übung angefertigt wird und als Vorlage zum Sticken oder Wirken dient»</p><cite>DWDS · Artikel Mustertuch</cite></blockquote>
      <p>Übung und Vorlage in einem. Die Hand wiederholt, und was sie wiederholt hat, zeigt sie der nächsten.</p>
''' + beleg(51, 'Mustertuch', 'Niederlande', '1811', 'sechs Kreuze, jedes in anderen Farben gestopft, eines kariert, eines im Fischgrat; dazwischen zwei Blumen'), 'hand')
    quellen('          <li><a href="https://www.dwds.de/wb/Mustertuch">DWDS, Artikel «Mustertuch»</a>, Bedeutungsangabe nach Duden, Das große Wörterbuch der deutschen Sprache, 1999.</li>\n' + quelle(51), 'hand')

if A[45]['id'] + '.jpg' not in s:        # Station 2, Markt: Musterbuch und Rezeptbuch
    vor('      <p class="jahr"><b>1885</b><span>Grimm · Deutsches Wörterbuch</span></p>', '''      <p class="jahr"><b>1784</b><span>Manchester · ein Musterbuch</span></p>
      <p>Das Museum führt dieses Buch als Musterbuch eines Handelsreisenden: 461 Stoffproben, auf Karton geklebt und gefaltet wie ein Leporello, jede mit der Nummer des Herstellers. Aufgefaltet misst es gut zweieinhalb Meter. Das Wörterbuch kennt das Wort bis heute: eine «wie ein Buch gebundene größere Anzahl von Tapeten- oder Stoffmustern».</p>
''' + beleg(45, 'Musterbuch', 'England', '1784', 'eine Seite mit 27 Proben, gestreift, gewürfelt, getupft, jede mit einer Nummer von Hand'), 'markt')
    nach('Eine eigene Bedeutung «regelmässige Wiederholung» hat sein Artikel nicht.</p>\n', '''      <p>Aus denselben Jahren stammt ein Buch aus einer Stoffdruckerei in den USA: 189 Proben, daneben von Hand die Rezepte der Farben. Hier fallen Probe und Zeichnung zusammen: dieselbe Zeichnung, fünfmal anders gefärbt.</p>
''' + beleg(47, 'Rezeptbuch', 'USA', '1885–86', 'fünf Proben mit denselben Zweigen, in Rot, Blau, Braun und zwei dunklen Tönen; daneben Notizen von Hand'), 'markt')
    quellen('          <li><a href="https://www.dwds.de/wb/Musterbuch">DWDS, Artikel «Musterbuch»</a>, Bedeutung 2, nach Duden, Das große Wörterbuch der deutschen Sprache, 1999.</li>\n' + quelle(45, 47).replace('Angaben aus dem Datensatz', 'Hersteller des Rezeptbuchs laut Museum: Cocheco Print Works, Dover (New Hampshire). Angaben aus dem Datensatz'), 'markt')

if A[48]['id'] + '.jpg' not in s:        # Station 4, Webstuhl: Patrone und gewebtes Bildnis
    nach('<cite>Grimm 1885 · Artikel Muster</cite></blockquote>\n', '''      <p class="jahr"><b>1710–30</b><span>Lyon · eine Patrone</span></p>
      <p>So sieht ein solcher Abriss für den Webstuhl aus: Blumen, in Wasserfarbe und Gouache über eine Radierung gemalt. Im Bild erkennt man das feine Raster, in dem jedes Kästchen eine Farbe trägt. Das Museum nennt das Blatt «Point-paper (mise-en-carte)», einen Entwurf für ein Seidengewebe.</p>
''' + beleg(48, 'Patrone', 'Frankreich', '1710–30', 'grosse Blüten und ein schräges Gitter, auf gerastertes Papier gemalt'), 'webstuhl')
    nach('wurde der Zugjunge nach 1850 kaum mehr gebraucht.</p>\n', '''      <p>Um die Mitte des Jahrhunderts webt Michel-Marie Carquillat ein Bildnis von Jacquard in Seide, auf einem Webstuhl mit dessen Kartenwerk. Darunter, ebenfalls gewebt: der Webstuhl selbst.</p>
''' + beleg(49, 'Gewebtes Bild', 'Frankreich', 'Mitte 19. Jh.', 'oben ein sitzender Mann, unten ein Webstuhl, beides schwarz in weisse Seide gewebt'), 'webstuhl')
    quellen(quelle(48, 49).replace('Angaben aus dem Datensatz', 'Zur Patrone nennt das Museum Claude Seraucourt (1677–1756) als «Print Maker». Zum Bildnis: Jacquard «after a portrait by Jean-Claude Bonnefond», «woven on a loom equipped with a Jacquard mechanism by Carquillat». Angaben aus dem Datensatz'), 'webstuhl')

s = s.replace("document.querySelectorAll('figure.stueck')]", "document.querySelectorAll('figure.stueck[data-halt]')]")
open(p, 'w').write(s); print('Belege:', s.count('class="stueck beleg"'), 'Halte:', s.count('data-halt='))

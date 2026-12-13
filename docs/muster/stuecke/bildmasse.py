# bildmasse.py – jedem Bild eines Sammlungsstücks in probe/index.html Breite, Höhe und eine feste Anzeigegrösse geben.
# Grund (13.12.2026): Die Bilder laden erst beim Näherkommen. Ohne Masse wächst die Seite beim Laden, und ein Sprung über die Schiene
# landet an der falschen Stelle. Mit Seitenverhältnis und Breite ist der Platz schon vor dem Laden da. Läuft beliebig oft.
import re
from PIL import Image
p = 'probe/index.html'; s = open(p).read(); n = 0
def setz(m):
    global n; w, h = Image.open('probe/' + m.group(1)).size; n += 1
    return f'<img src="{m.group(1)}" width="{w}" height="{h}" style="aspect-ratio: {w} / {h}; width: min(100%, calc(40vh * {w} / {h}))"'
s = re.sub(r'<img src="((?:met|cma|si)-[^"]+\.jpg)"(?: width="\d+" height="\d+" style="[^"]*")?', setz, s)
open(p, 'w').write(s); print(n, 'Bilder mit Massen')

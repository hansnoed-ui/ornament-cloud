# Webmuster für webstuhl.py: Stufenrauten und Stufenzickzack, nach den Bauprinzipien andiner Gewebe (Treppe, Raute, Spiegelung),
# kein Nachbild eines bestimmten Stücks. Der Rapport wiederholt sich nicht ganz (Zettel 3/2): in jedem Band weicht eine Raute ab,
# und die Stelle der Abweichung wandert. 64 Spalten (Kettfäden) × 75 Reihen (je zwei Schüsse). Farben dezent, Naturtöne.
import numpy as np

SPALTEN, REIHEN = 64, 75
FARBE = {'grund': (0.62, 0.56, 0.45), 'terra': (0.39, 0.21, 0.13), 'indigo': (0.12, 0.16, 0.22), 'ocker': (0.43, 0.34, 0.17),
         'dunkel': (0.07, 0.055, 0.045), 'salbei': (0.19, 0.22, 0.15)}

def raute(u, v, anders, farben):
    du, dv = int(abs(u - 7.5) // 2), int(abs(v - 8) // 2); d = du + dv
    mitte, ring, rand = farben
    if anders:   # die abweichende Raute: Mitte und Ring vertauscht, der Rand fehlt
        return ring if d == 0 else mitte if d == 1 else 'grund' if d < 6 else 'salbei'
    return mitte if d == 0 else ring if d == 1 else rand if d == 2 else 'grund' if d < 6 else 'salbei'

def zickzack(i, v, hoch, richtung, farben):
    s = v // 2; s = s if s <= hoch // 4 else hoch // 2 - s        # Treppe hinauf, dann hinab
    k = ((i * richtung + 2 * s) // 4) % 4
    return farben[k]

def feld():
    """Farbnamen je (Reihe, Spalte)"""
    M = [['grund'] * SPALTEN for _ in range(REIHEN)]
    def streifen(r0, namen):
        for k, n in enumerate(namen): M[r0 + k] = [n] * SPALTEN
    streifen(0, ['dunkel', 'grund', 'terra', 'grund'])
    for r in range(4, 21):
        for i in range(SPALTEN): M[r][i] = raute(i % 16, r - 4, i // 16 == 1, ('ocker', 'terra', 'dunkel'))
    streifen(21, ['indigo', 'grund', 'indigo'])
    for r in range(24, 37):
        for i in range(SPALTEN): M[r][i] = zickzack(i, r - 24, 13, 1, ('grund', 'terra', 'grund', 'dunkel'))
    streifen(37, ['indigo', 'grund', 'indigo'])
    for r in range(40, 57):
        for i in range(SPALTEN): M[r][i] = raute((i + 8) % 16, r - 40, (i + 8) // 16 == 3, ('terra', 'indigo', 'dunkel'))
    streifen(57, ['indigo', 'grund', 'indigo'])
    for r in range(60, 73):
        for i in range(SPALTEN): M[r][i] = zickzack(i, r - 60, 13, -1, ('grund', 'ocker', 'grund', 'dunkel'))
    streifen(73, ['terra', 'dunkel'])
    return M

def farbfeld():
    M = feld(); return np.array([[FARBE[n] for n in zeile] for zeile in M], np.float32)

if __name__ == '__main__':
    import sys
    from PIL import Image
    F = farbfeld(); bild = (np.clip(F, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[::-1]      # Reihe 0 unten (dort beginnt das Gewebe)
    Image.fromarray(bild).resize((SPALTEN * 10, REIHEN * 10), Image.NEAREST).save(sys.argv[1])

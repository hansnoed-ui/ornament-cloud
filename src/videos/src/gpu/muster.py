# Webmuster für webstuhl.py: Stufenrauten und Stufenzickzack, nach den Bauprinzipien andiner Gewebe (Treppe, Raute, Spiegelung),
# kein Nachbild eines bestimmten Stücks. Der Rapport wiederholt sich nicht ganz (Zettel 3/2): in jedem Band weicht eine Raute ab,
# und die Stelle der Abweichung wandert. 64 Spalten (Kettfäden) × 98 Reihen (je vier Schüsse). Farben dezent, Naturtöne.
# Seit der zweiten Fassung ist ein Schriftband eingewoben (Christian: «Und sieht man dann etwas von den Texten?»): Zettel 3/2,
# «Ornament ist Wiederholung, die sich nicht ganz wiederholt.», in einer Schrift aus 3 × 5 Musterfeldern je Buchstabe (M, N, W breiter).
import numpy as np

SPALTEN, REIHEN = 64, 98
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

ZEICHEN = {'A': '010101111101101', 'B': '110101110101110', 'C': '011100100100011', 'D': '110101101101110', 'E': '111100110100111',
           'F': '111100110100100', 'G': '011100101101011', 'H': '101101111101101', 'I': '111010010010111', 'K': '101101110101101',
           'L': '100100100100111', 'M': '1000111011101011010110001', 'N': '10011101101110011001', 'O': '010101101101010', 'P': '110101110100100',
           'R': '110101110101101', 'S': '011100010001110', 'T': '111010010010010', 'U': '101101101101111', 'V': '101101101101010',
           'W': '1000110001101011101110001', 'Z': '111001010100111', ',': '000000000010100', '.': '000000000000010', ' ': '000000000000000'}
SCHRIFT = [('ORNAMENT IST', 'dunkel'), ('WIEDERHOLUNG,', 'dunkel'), ('DIE SICH', 'dunkel'), ('NICHT GANZ', 'terra'), ('WIEDERHOLT.', 'dunkel')]

def schriftband(M, r0):
    """fünf Zeilen ab Reihe r0 (36 Reihen hoch); die erste Zeile steht oben, wird also zuletzt gewebt"""
    for z, (text, farbe) in enumerate(SCHRIFT):
        unten = r0 + 1 + (len(SCHRIFT) - 1 - z) * 7; breite = sum(len(ZEICHEN[ch]) // 5 + 1 for ch in text) - 1; x0 = (SPALTEN - breite) // 2
        for ch in text:
            g = ZEICHEN[ch]; b = len(g) // 5
            for y in range(5):
                for x in range(b):
                    if g[y * b + x] == '1': M[unten + (4 - y)][x0 + x] = farbe
            x0 += b + 1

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
    schriftband(M, 40)                       # Reihen 40 bis 75
    streifen(76, ['indigo', 'grund', 'indigo'])
    for r in range(79, 96):
        for i in range(SPALTEN): M[r][i] = raute((i + 8) % 16, r - 79, (i + 8) // 16 == 3, ('terra', 'indigo', 'dunkel'))
    streifen(96, ['terra', 'dunkel'])
    return M

def farbfeld():
    M = feld(); return np.array([[FARBE[n] for n in zeile] for zeile in M], np.float32)

if __name__ == '__main__':
    import sys
    from PIL import Image
    F = farbfeld(); bild = (np.clip(F, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[::-1]      # Reihe 0 unten (dort beginnt das Gewebe)
    Image.fromarray(bild).resize((SPALTEN * 10, REIHEN * 10), Image.NEAREST).save(sys.argv[1])

# Datei vom Pod holen: python3 runter.py <datei auf dem Pod> <lokal>   (in Stücken über exec-pod; jedes Stück bis zu fünfmal)
import base64, sys, os, hashlib, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from rpmod import ex
quelle, ziel = sys.argv[1], sys.argv[2]
def sicher(befehl):
    for versuch in range(5):
        try:
            d = ex(befehl)
            if 'stdout' in d and not d.get('truncated') and d.get('exitCode') == 0: return d['stdout']
        except Exception: pass
        time.sleep(3 + 4 * versuch)
    raise SystemExit('Abruf fehlgeschlagen: ' + befehl[:80])
groesse, md5 = sicher(f'stat -c %s "{quelle}"; md5sum "{quelle}" | cut -c1-32').split(); groesse = int(groesse)
B = 700000
with open(ziel, 'wb') as f:
    for i in range((groesse + B - 1) // B): f.write(base64.b64decode(sicher(f'dd if="{quelle}" bs={B} skip={i} count=1 status=none | base64 -w0')))
daten = open(ziel, 'rb').read()
print(ziel, len(daten), 'Bytes', 'ok' if hashlib.md5(daten).hexdigest() == md5 else 'FEHLER')

# Neuen Pod mieten, einrichten (einrichten-malen.sh), prüfen, ob Cycles die Karte sieht (OptiX); sonst löschen und die nächste Karte.
# 16. Dezember 2026: drei von fünf gemieteten Karten waren unbrauchbar (cuInit-Fehler, Start hing, Blender nicht geladen).
#   python3 neupod.py NAME lokale/datei=/w/ziel …   (schreibt die Pod-ID in pod.id; danach den Pod löschen!)
import time, json, subprocess, sys, os
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER); os.chdir(HIER)
from rpmod import rufe
import rpmod
NAME = sys.argv[1]; DATEIEN = sys.argv[2:]
def hoch(lokal, ziel): subprocess.run(['python3', 'hoch.py', lokal, ziel], check=True, capture_output=True)
for versuch in range(4):
    for n, gpu in enumerate(["NVIDIA GeForce RTX 4090", "NVIDIA GeForce RTX 3090", "NVIDIA RTX A5000", "NVIDIA GeForce RTX 4080 SUPER"]):
        body = {"name": NAME, "cloud": os.environ.get("CLOUD", "COMMUNITY"), "gpu": {"id": gpu, "count": 1}, "image": "nvidia/cuda:12.4.1-base-ubuntu22.04",
                "env": {"NVIDIA_DRIVER_CAPABILITIES": "all"}, "disk": 40, "args": '{"entrypoint":["/bin/bash","-c"],"cmd":["sleep infinity"]}'}
        r = rufe('create-pod', {"Idempotency-Key": f"{NAME}-{versuch}-{n}-{int(time.time())}", "body": body}, zeit=180)
        print(gpu, r.get('id'), r.get('cost'), str(r.get('detail', ''))[:50], flush=True)
        if r.get('id'): break
    else: continue
    rpmod.POD = r['id']; open('pod.id', 'w').write(r['id']); ok = False
    for k in range(16):
        time.sleep(15); d = rpmod.ex('echo ok')
        if d.get('stdout', '').startswith('ok'): ok = True; break
    if ok:
        rpmod.ex('mkdir -p /w'); hoch(os.path.join(HIER, 'einrichten-malen.sh'), '/w0.sh'); rpmod.ex('nohup sh /w0.sh > /w/einrichten.log 2>&1 &')
        for k in range(40):
            time.sleep(15)
            if 'FERTIG' in rpmod.ex('tail -1 /w/einrichten.log').get('stdout', ''): break
        t = rpmod.ex('''cd /w && ./blender-4.2.3-linux-x64/blender -b --python-expr "import bpy; p=bpy.context.preferences.addons['cycles'].preferences; print('GERAETE', len(p.get_devices_for_type('OPTIX')))" 2>&1 | grep GERAETE''').get('stdout', '')
        print('Prüfung', t.strip(), flush=True)
        if 'GERAETE' in t and t.strip() != 'GERAETE 0':
            for dt in DATEIEN: hoch(dt.split('=')[0], dt.split('=')[1])
            print('BEREIT', r['id'], gpu, r.get('cost')); break
    print('unbrauchbar, loeschen', rufe('delete-pod', {'id': r['id']}), flush=True)
print(json.dumps([(p['id'], p['gpu']['id'], p['cost']) for p in rufe('list-pods', {})['pods']]))

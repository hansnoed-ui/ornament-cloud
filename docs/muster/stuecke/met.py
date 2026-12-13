# met.py – Suche im Metropolitan Museum (Open Access): je Anfrage die ersten gemeinfreien Stücke mit Bild
import json, sys, urllib.request, urllib.parse, time
B = 'https://collectionapi.metmuseum.org/public/collection/v1/'
def hol(u):
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40) as r: return json.load(r)
        except Exception as e: time.sleep(1.5)
    return None
A = json.load(open(sys.argv[1])); out = {}
for name, q in A.items():
    d = hol(B.replace('/v1/', '/v1.1/') + 'search?hasImages=true&limit=16&q=' + urllib.parse.quote(q)) or {}
    ids = (d.get('objectIDs') or [])[:14]; treffer = []
    for i in ids:
        o = hol(B + 'objects/%d' % i)
        if not o or not o.get('isPublicDomain') or not o.get('primaryImageSmall'): continue
        treffer.append({k: o.get(k) for k in ['objectID', 'title', 'culture', 'period', 'objectDate', 'medium', 'classification', 'country', 'region', 'artistDisplayName', 'accessionNumber', 'creditLine', 'objectURL', 'primaryImageSmall', 'department']})
        if len(treffer) >= 5: break
    out[name] = treffer; print('==', name, '(%d von %d)' % (len(treffer), d.get('total') or 0))
    for t in treffer: print('  ', t['objectID'], '|', (t['title'] or '')[:60], '|', t['culture'] or t['country'] or '', '|', t['objectDate'], '|', (t['medium'] or '')[:50])
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)

# si.py ANFRAGEN.json AUSGABE.json – Suche in Smithsonian Open Access (api.si.edu). Der Schlüssel kommt vom Netz der Sitzung (Kopfzeile),
# er steht nirgends in dieser Datei. Behalten werden nur Stücke, deren erstes Bild als CC0 freigegeben ist.
import json, sys, urllib.request, urllib.parse, time
def hol(u):
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r: return json.load(r)
        except Exception as e: err = e; time.sleep(2)
    print('fehler', err); return None
def ft(c, k): return '; '.join(x.get('content', '') for x in (c.get('freetext', {}).get(k) or []))
A = json.load(open(sys.argv[1])); out = {}
for name, q in A.items():
    d = hol('https://api.si.edu/openaccess/api/v1.0/search?rows=60&q=' + urllib.parse.quote(q + ' AND online_media_type:Images')) or {}
    rows = (d.get('response') or {}).get('rows') or []; tr = []
    for r in rows:
        c = r.get('content', {}); dn = c.get('descriptiveNonRepeating', {}); m = ((dn.get('online_media') or {}).get('media') or [{}])[0]
        if (m.get('usage') or {}).get('access') != 'CC0' or m.get('type') != 'Images': continue
        tr.append({'id': r.get('id'), 'titel': r.get('title'), 'haus': dn.get('data_source'), 'zeit': ft(c, 'date'), 'ort': ft(c, 'place'), 'kultur': ft(c, 'culture') or ft(c, 'name'), 'art': ft(c, 'objectType'), 'material': ft(c, 'physicalDescription'),
                   'nummer': ft(c, 'identifier'), 'herkunft': ft(c, 'creditLine'), 'url': dn.get('record_link') or dn.get('guid'), 'bild': m.get('content'), 'klein': m.get('thumbnail')})
        if len(tr) >= 6: break
    out[name] = tr; print('==', name, '(%d frei von %d)' % (len(tr), (d.get('response') or {}).get('rowCount') or 0))
    for t in tr: print('  ', (t['titel'] or '')[:54], '|', (t['haus'] or '')[:30], '|', t['zeit'][:26], '|', t['ort'][:34], '|', t['kultur'][:30])
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)

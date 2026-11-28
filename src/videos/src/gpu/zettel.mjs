// Zettel der Theorie (alpha/theorie/theorie.js) als kleine Datei für die Textilstücke: Nummer, Bereich, Verweise (Feld «quer»).
//   node zettel.mjs   → daten/zettel.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const s = readFileSync(new URL('../../../../alpha/theorie/theorie.js', import.meta.url), 'utf8');
const b = s.indexOf('{', s.indexOf('var DATEN')); let d = 0, e = b;
for (let i = b; i < s.length; i++) { const c = s[i]; if (c === '"') { i++; while (s[i] !== '"') { if (s[i] === '\\') i++; i++; } continue; } if (c === '{') d++; if (c === '}') { d--; if (d === 0) { e = i; break; } } }
const D = JSON.parse(s.slice(b, e + 1)), ids = new Set(D.Z.map(z => z.id));
const Z = D.Z.map(z => {
  const v = []; for (const m of JSON.stringify(z.quer ?? []).matchAll(/\b([1-9])\/([1-9][0-9]?)\b/g)) { const id = m[1] + '/' + m[2]; if (ids.has(id) && id !== z.id && !v.includes(id)) v.push(id); }
  return { id: z.id, b: z.b, j: z.j, v, kurz: (z.kurz || z.lt).replace(/<[^>]+>/g, ""), satz: z.satz.replace(/<[^>]+>/g, "") };
});
mkdirSync(new URL('daten/', import.meta.url), { recursive: true });
writeFileSync(new URL('daten/zettel.json', import.meta.url), JSON.stringify({ bereiche: D.B.map(x => ({ n: x.n, name: x.name })), zettel: Z }));
console.log(Z.length, 'Zettel,', Z.reduce((a, z) => a + z.v.length, 0), 'Verweise, höchstens', Math.max(...Z.map(z => z.v.length)), 'je Zettel');

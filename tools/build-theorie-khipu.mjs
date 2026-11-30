// Daten für das Khipu der Theorie (alpha/theorie/khipu/): Nummer, Bereich, Kurztitel, Satz und Verweise jedes Zettels,
// gelesen aus alpha/theorie/theorie.js. Nach jeder Änderung an den Zetteln neu bauen:
//   node tools/build-theorie-khipu.mjs
import { readFileSync, writeFileSync } from "node:fs";
const wurzel = new URL("../", import.meta.url);
const s = readFileSync(new URL("alpha/theorie/theorie.js", wurzel), "utf8");
const b = s.indexOf("{", s.indexOf("var DATEN")); let d = 0, e = b;
for (let i = b; i < s.length; i++) { const c = s[i]; if (c === '"') { i++; while (s[i] !== '"') { if (s[i] === "\\") i++; i++; } continue; } if (c === "{") d++; if (c === "}") { d--; if (d === 0) { e = i; break; } } }
const D = JSON.parse(s.slice(b, e + 1)), ids = new Set(D.Z.map((z) => z.id));
const rein = (t) => String(t).replace(/<[^>]+>/g, "");
const Z = D.Z.map((z) => ({ id: z.id, b: z.b, j: z.j, kurz: rein(z.kurz || z.lt), satz: rein(z.satz), v: (z.quer ?? []).map((q) => q[0]).filter((id) => ids.has(id) && id !== z.id) }));
const aus = `// erzeugt von tools/build-theorie-khipu.mjs aus alpha/theorie/theorie.js – nicht von Hand ändern\nexport const BEREICHE = ${JSON.stringify(D.B.map((x) => ({ n: x.n, name: x.name })))};\nexport const ZETTEL = ${JSON.stringify(Z)};\n`;
writeFileSync(new URL("alpha/theorie/khipu/daten.js", wurzel), aus);
console.log(`Khipu: ${Z.length} Zettel, ${Z.reduce((a, z) => a + z.v.length, 0)} Verweise`);

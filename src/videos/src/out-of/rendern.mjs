// Rechnet das Erklärvideo «Out Of». Aufruf: node rendern.mjs <musik.wav> <ziel-ordner> [Bilder zum Anschauen, z. B. 60,400]
// Die Musik (Strikk, The Dancer Reprise, Liquid Radio Remix) liegt nicht im Repository. Braucht playwright und ffmpeg.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join, extname, normalize } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [musik, ziel, stand] = process.argv.slice(2), WURZEL = fileURLToPath(new URL('../../../../', import.meta.url)), FPS = 30;
await mkdir(ziel, { recursive: true });
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = createServer(async (q, r) => { try { let p = normalize(decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; const d = await readFile(join(WURZEL, p)); r.writeHead(200, { 'content-type': ART[extname(p)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, ok)); const URLB = 'http://localhost:' + srv.address().port;

// Puls der Musik: Bass je Bild, 0 bis 1, klingt weich ab
const roh = execFileSync('ffmpeg', ['-v', 'error', '-i', musik, '-af', 'lowpass=f=110', '-ac', '1', '-ar', '6000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }), A = new Float32Array(roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length));
const puls = []; for (let i = 0, v = 0; i * 200 + 200 < A.length; i++) { let s = 0; for (let j = 0; j < 200; j++) s += A[i * 200 + j] ** 2; v = Math.max(v * .86, Math.min(1, Math.sqrt(s / 200) * 2.6)); puls.push(+v.toFixed(3)); }

const br = await chromium.launch();
// Bilder der echten Seite am Handy
const auf = async pfad => { const s = await br.newPage({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2.25 }); await s.goto(URLB + pfad + '#b=4.06&z=7/2&s=6'); await s.waitForTimeout(6000); const b = await s.screenshot({ type: 'png' }); await s.close(); return 'data:image/png;base64,' + b.toString('base64'); };
const [de, en] = await Promise.all([auf('/prozesse/'), auf('/prozesse/en/')]);
const seite = async () => { const s = await br.newPage({ viewport: { width: 1080, height: 1350 } }); s.on('pageerror', e => { console.error(String(e)); process.exit(1); }); await s.goto(URLB + '/src/videos/src/out-of/'); const n = await s.evaluate(([p, a, b]) => window.bereit(p, a, b), [puls, de, en]); return [s, n]; };

if (stand) { const L = stand.split(',').map(Number).sort((a, b) => a - b), [s] = await seite(); for (const f of L) { await s.evaluate(f => window.gehe(f), f); await writeFile(join(ziel, `bild-${String(f).padStart(4, '0')}.jpg`), Buffer.from(await s.evaluate(() => window.naechstes(.9)), 'base64')); } }
else {
  const T = 4, teile = await Promise.all([...Array(T).keys()].map(async i => { const [s, n] = await seite(), a = Math.round(n * i / T), e = Math.round(n * (i + 1) / T), datei = join(ziel, `teil-${i}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-threads', '1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', datei], { stdio: ['pipe', 'inherit', 'inherit'] });
    await s.evaluate(f => window.gehe(f), a);
    for (let f = a; f < e; f++) { const b = Buffer.from(await s.evaluate(() => window.naechstes()), 'base64'); if (!ff.stdin.write(b)) await new Promise(ok => ff.stdin.once('drain', ok)); if ((f - a) % 200 === 0) console.log('Teil', i, f - a, '/', e - a); }
    ff.stdin.end(); await new Promise(ok => ff.on('close', ok)); return [datei, n]; }));
  await writeFile(join(ziel, 'teile.txt'), teile.map(t => `file '${t[0].split('/').pop()}'`).join('\n'));
  const dauer = teile[0][1] / FPS;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(ziel, 'teile.txt'), '-i', musik, '-t', String(dauer), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `volume=-3.3dB,afade=t=in:d=0.05,afade=t=out:st=${dauer - 5}:d=5`, '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', join(ziel, 'out-of-erklaervideo-4x5.mp4')], { stdio: 'inherit' });
}
await br.close(); srv.close();

/* Finger im Sand.
   Ein Höhenfeld aus feinen Zellen: Der Finger gräbt eine Rinne, der Aushub häuft sich am Rand und rutscht nach, bis die Böschung hält.
   Gerechnet wird nur dort, wo sich etwas bewegt; Licht, Schatten und Körner malt die Grafikkarte (ohne WebGL2 eine einfachere 2D-Fassung). */
{
const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0,1); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 aus; uniform sampler2D H, F; uniform vec2 zellen, px; uniform float q, korn, nacht, spalte, hell, tief, front, zeit;
float h(vec2 z){ return texture(H, z/zellen).r; }
float wuerfel(vec2 p){ vec3 a = fract(vec3(p.xyx)*.1031); a += dot(a, a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float weich(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wuerfel(i),wuerfel(i+vec2(1,0)),f.x),mix(wuerfel(i+vec2(0,1)),wuerfel(i+vec2(1,1)),f.x),f.y); }
/* Eine Lage einzelner Körner: rund, zufällig gross, zufällig gesetzt. xy Neigung, z Farbwurf, w Deckung */
vec4 koerner(vec2 s, float dicht){
  vec2 i = floor(s), f = fract(s); float a = wuerfel(i), b = wuerfel(i+17.3), c = wuerfel(i+51.9), r = .2+.26*c;
  vec2 d = (f-vec2(.5)-(vec2(a,b)-.5)*(1.-2.*r))/r; float l = dot(d,d); return step(b,dicht)*vec4(d*1.1*smoothstep(1.,.2,l*.6), fract(a*7.+b*3.), smoothstep(1.,.72,l));
}
void main(){
  vec2 z = uv*zellen, ort = uv*px; float m = h(z), nass = texture(F, uv).r, e = max(1., 1.1/q);
  vec2 steig = vec2(h(z+vec2(e,0))-h(z-vec2(e,0)), h(z+vec2(0,e))-h(z-vec2(0,e)))/(2.*e);
  /* Körner in drei Grössen, die Lagen gegeneinander gedreht, damit kein Raster entsteht */
  vec2 s = mat2(.83,.557,-.557,.83)*ort/korn + 300.; vec2 k = floor(s); float a = wuerfel(k), b = wuerfel(k+91.7);
  vec4 g1 = koerner(mat2(.6,.8,-.8,.6)*ort/1.45+90., .6), g2 = koerner(mat2(.94,.34,-.34,.94)*ort/2.5+40., .1+.12*nass);
  steig += (vec2(a,b)-.5)*.38 + g1.xy*g1.w*.22 + g2.xy*g2.w*.32;
  vec3 n = normalize(vec3(-steig,1.)), L = normalize(vec3(-.72,-.52,.52)); float licht = max(dot(n,L),0.);
  /* Schlagschatten: zum Licht gehen und schauen, ob Sand davor liegt; weiter weg wird der Rand weicher */
  float sch = 0., an = L.z/length(L.xy), wurf = wuerfel(k+7.7)*.8; vec2 r = normalize(L.xy)/q;
  for(int i=1;i<=17;i++){ float t = float(i)-wurf; t = t*1.05+t*t*.03; sch = max(sch, ((h(z+r*t)-m)*q-t*an)/(.45+t*.13)); }
  sch = clamp(sch,0.,1.);
  /* Was tief liegt, sieht weniger Himmel */
  float um = 0.; for(int i=0;i<7;i++){ float w=float(i)*.8976; vec2 o=vec2(cos(w),sin(w))/q; um += h(z+o*4.)*.6 + h(z+(o.yx)*11.)*.4; } um = clamp((um/7.-m)*q*.075,-.1,.5);
  float ton = weich(ort*.021)*.6+weich(ort*.09)*.4;
  vec3 sand = mix(vec3(.80,.655,.475), vec3(.93,.835,.67), a*.55+.45*ton);
  sand = mix(sand, mix(vec3(.72,.53,.36), vec3(1.,.95,.86), g1.z), g1.w*.42);
  sand = mix(sand, g2.z<.3 ? vec3(.42,.33,.29) : g2.z<.62 ? vec3(.79,.56,.38) : vec3(1.,.97,.91), g2.w*.5);
  sand = mix(sand, vec3(.36,.29,.27), step(.988,b)*.5);
  /* Frisch gestört: feuchter Sand aus der Tiefe, dunkler und satter */
  sand *= mix(vec3(1.), vec3(.74,.665,.60), nass);
  vec3 sonne = mix(vec3(1.30,1.19,1.0), vec3(.60,.70,1.0), nacht), himmel = mix(vec3(.47,.44,.54), vec3(.13,.16,.33), nacht);
  float fall = 1.09-.24*dot(uv,vec2(.45,.55));
  vec3 f = sand*(himmel*(1.-um*1.55) + sonne*licht*(1.-sch*.93)*fall*1.02 + vec3(.13,.075,.035)*(1.-nacht*.8)*sch*(1.-um));
  /* Einzelne Quarzflächen blitzen */
  float gl = step(.9972, wuerfel(k+5.3))*smoothstep(.25,.9,licht)*(1.-sch); f += gl*mix(vec3(.62,.6,.55),vec3(.55,.65,.95),nacht)*(1.+nass*.5);
  f *= 1.+exp(-pow((uv.x-spalte)*9.,2.))*hell*.24;
  /* Wind: Schleier aus fliegenden Körnern um die Front */
  if(front>-900.){ float d = (z.x-front)*q, b0 = exp(-d*d/9000.); vec2 w = vec2(ort.x*.011-zeit*5.2, ort.y*.11+sin(ort.x*.018+zeit*2.)*1.1); float schl = smoothstep(.45,.95,weich(w)*.65+weich(w*vec2(2.7,2.3)+9.)*.35); f = mix(f, mix(vec3(.95,.86,.71),vec3(.42,.48,.70),nacht), b0*schl*(.35+.4*a)); }
  aus = vec4(pow(clamp(f*(1.+f*.12)/(1.+f*.16),0.,1.), vec3(.94)),1.);
}`;

/* Windwellen: Kämme quer zum Wind, mit den Gabelungen, die echter Sand hat. Jede Gabelung ist ein Punkt, um den die Phase einmal herumläuft. */
const glattRausch = (keim) => { const T = Float32Array.from({ length: 1024 }, wuerfel(keim)), w = (x, y) => T[((x * 57 + y * 131) % 1024 + 1024) % 1024]; return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); return (w(i, j) * (1 - a) + w(i + 1, j) * a) * (1 - b) + (w(i, j + 1) * (1 - a) + w(i + 1, j + 1) * a) * b; }; };
function wellen(W, N, q, keim) {
  const B = new Float32Array(W * N), G = new Float32Array(W * N), z = wuerfel(keim), n1 = glattRausch(keim + 1), n2 = glattRausch(keim + 2), S = 4, gw = Math.ceil(W / S) + 2, gh = Math.ceil(N / S) + 2, K = new Float32Array(gw * gh * 3), w = W * q, h = N * q;
  const gabeln = Array.from({ length: Math.round(w * h / 15000) }, (_, i) => [z() * w, z() * h, i % 2 ? 1 : -1]), kx = Math.PI * 2 / 21 * .36, ky = Math.PI * 2 / 21 * .933;
  for (let j = 0, o = 0; j < gh; j++) for (let i = 0; i < gw; i++, o += 3) {
    const x = i * S * q, y = j * S * q; let p = x * kx + y * ky + n1(x / 110, y / 80) * 7 + n2(x / 37, y / 30) * 1.3, a = .62 + .5 * n2(x / 90 + 7, y / 60); for (const g of gabeln) { const dx = x - g[0], dy = y - g[1], d = dx * dx + dy * dy; p += g[2] * Math.atan2(dy, dx); if (d < 900) a *= .3 + .7 * d / 900; }
    K[o] = Math.cos(p); K[o + 1] = Math.sin(p); K[o + 2] = a * 1.02 / q;
  }
  for (let y = 0, n = 0; y < N; y++) { const j = Math.floor(y / S), b = y / S - j; for (let x = 0; x < W; x++, n++) {
    const i = Math.floor(x / S), a = x / S - i, o = (j * gw + i) * 3, u = o + gw * 3, m = c => (K[o + c] * (1 - a) + K[o + 3 + c] * a) * (1 - b) + (K[u + c] * (1 - a) + K[u + 3 + c] * a) * b;
    let c = m(0), s = m(1); const l = Math.sqrt(c * c + s * s) || 1, amp = m(2) * Math.min(1, l * 1.5); c /= l; s /= l; const s2 = 2 * s * c, c2 = c * c - s * s;
    G[n] = (Math.sin(x * q * .013 + Math.sin(y * q * .02) * 1.4) * .7 + Math.sin(y * q * .03 + x * q * .008) * .6) / q; B[n] = G[n] - amp * (s + .27 * s2 + .07 * (s * c2 + c * s2)) + (RAUSCH[(n * 7) & 4095] - .5) * .12 / q;
  } }
  return { B, G };
}

/* Vorlagen haben nur wenige Punkte: Ecken zweimal abschneiden, damit der Finger im Bogen fährt */
const rund = s => { if (s.length < 3 || s.length > 14) return s; for (let q = 0; q < 2; q++) { const t = [s[0]]; for (let i = 0; i < s.length - 1; i++) { const [a, b] = [s[i], s[i + 1]]; t.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } t.push(s[s.length - 1]); s = t; } return s; };
const RAUSCH = Float32Array.from({ length: 4096 }, wuerfel(20261222));
let rz = 0; const rausch = () => RAUSCH[rz = (rz + 1) & 4095];

window.Sand = class {
  constructor(cv, { gemalt, geaendert } = {}) {
    Object.assign(this, { cv, gemalt, geaendert, modus: "zeichnen", zuege: [], reihe: [], ruhe: 0, spalten: 8, spalte: 0, hell: 0, dreh: new Map() });
    this.nacht = matchMedia("(prefers-color-scheme: dark)"); this.farbwechsel = () => { this.ganz(); this.anstossen(); }; this.nacht.addEventListener("change", this.farbwechsel);
    this.wurzel = new MutationObserver(this.farbwechsel); this.wurzel.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    this.grafik();
    cv.addEventListener("pointerdown", e => this.ab(e)); cv.addEventListener("pointermove", e => this.zug(e)); cv.addEventListener("pointerup", e => this.auf(e)); cv.addEventListener("pointercancel", e => this.auf(e, true));
    this.ro = new ResizeObserver(() => { if (cv.clientWidth !== this.w || cv.clientHeight !== this.h) { const erst = !this.w; this.messen(); this.zeige(!erst); } }); this.ro.observe(cv);
  }
  weg() { this.fort = true; this.ro.disconnect(); this.wurzel.disconnect(); this.nacht.removeEventListener("change", this.farbwechsel); clearTimeout(this.uhr); cancelAnimationFrame(this.bild); Rieseln.still(); if (this.gl) this.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  dunkel() { const t = document.documentElement.dataset.theme; return t ? t === "dark" : this.nacht.matches; }

  /* ---------- Fläche ---------- */
  grafik() {
    const gl = this.cv.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) { this.g = this.cv.getContext("2d"); return; }
    const teil = (art, text) => { const s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, teil(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, teil(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn("Sand ohne WebGL:", gl.getProgramInfoLog(pr)); return this.ersatz(); }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const o = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(o); gl.vertexAttribPointer(o, 2, gl.FLOAT, false, 0, 0);
    this.bilder = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.u = Object.fromEntries(["zellen", "px", "q", "korn", "nacht", "spalte", "hell", "tief", "front", "zeit", "H", "F"].map(n => [n, gl.getUniformLocation(pr, n)])); this.gl = gl; gl.uniform1i(this.u.H, 0); gl.uniform1i(this.u.F, 1); gl.enable(gl.SCISSOR_TEST);
    this.cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (!this.fort) this.ersatz(); }, { once: true });
  }
  /* Geht die Grafik verloren, übernimmt eine frische 2D-Leinwand am selben Ort */
  ersatz() {
    this.gl = null; const neu = this.cv.cloneNode(); const alt = this.cv; alt.replaceWith(neu); this.cv = neu; this.g = neu.getContext("2d");
    neu.addEventListener("pointerdown", e => this.ab(e)); neu.addEventListener("pointermove", e => this.zug(e)); neu.addEventListener("pointerup", e => this.auf(e)); neu.addEventListener("pointercancel", e => this.auf(e, true));
    if (this.H) { this.ganz(); this.anstossen(); }
  }
  messen() {
    const w = this.w = this.cv.clientWidth, h = this.h = this.cv.clientHeight; if (!w || !h) return;
    /* Feinheit nach Fläche: am Handy rund ein Pixel je Zelle. Auflösung beginnt hoch und sinkt, wenn das Gerät nicht nachkommt. */
    const q = this.q = Math.max(1, Math.sqrt(w * h / 240000)), W = this.W = Math.ceil(w / q), N = this.N = Math.ceil(h / q); this.d ??= Math.min(devicePixelRatio || 1, 3);
    this.keim = 7; Object.assign(this, wellen(W, N, q, this.keim)); this.neu = new Uint8Array(W * N); this.F = new Uint8Array(W * N); this.H = this.B.slice();
    /* Rahmen des Zeichens (in Zellen): unter dem Titel, Platz für den Finger rundum */
    this.k = Math.min(w * .78, h * .6, 460) / q; const breit = w > 900; this.x0 = W * (breit ? .7 : .5) - this.k / 2; this.y0 = N * (breit ? .52 : .59) - this.k / 2; this.R = Math.max(5.5, this.k * q * .037) / q; this.T = this.R * .66;
    if (this.gl) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, W, N, 0, gl.RED, gl.FLOAT, this.H); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, W, N, 0, gl.RED, gl.UNSIGNED_BYTE, this.F); this.schaerfe(); }
    else { this.cv.width = W; this.cv.height = N; }
    this.ganz();
  }
  schaerfe() { this.cv.width = Math.round(this.w * this.d); this.cv.height = Math.round(this.h * this.d); this.gl.viewport(0, 0, this.cv.width, this.cv.height); this.voll = true; }
  ganz() { this.schmutz = [0, 0, this.W, this.N]; this.voll = true; }
  beruehrt(x0, y0, x1, y1) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.W, Math.ceil(x1)); y1 = Math.min(this.N, Math.ceil(y1)); const s = this.schmutz, a = this.aktiv;
    this.schmutz = s ? [Math.min(s[0], x0), Math.min(s[1], y0), Math.max(s[2], x1), Math.max(s[3], y1)] : [x0, y0, x1, y1];
    this.aktiv = a ? [Math.min(a[0], x0), Math.min(a[1], y0), Math.max(a[2], x1), Math.max(a[3], y1)] : [x0, y0, x1, y1];
  }

  /* ---------- Sand bewegen (alle Masse in Zellen) ---------- */
  stempel(x, y, R, T, vx, vy) {
    const { H, W, N, G, F } = this, A = R * 1.75, x0 = Math.max(0, Math.ceil(x - A)), x1 = Math.min(W - 1, Math.floor(x + A)), y0 = Math.max(0, Math.ceil(y - A)), y1 = Math.min(N - 1, Math.floor(y + A)); let weg = 0, summe = 0; const rand = [];
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i - x, dy = j - y, d = Math.sqrt(dx * dx + dy * dy); if (d > A) continue; const n = j * W + i; this.neu[n] = 1;
      if (d < R) { const soll = G[n] - T * (1 - (d / R) ** 2.2) + (rausch() - .5) * .14; if (H[n] > soll) { weg += H[n] - soll; H[n] = soll; } if (d < R * .93) F[n] = Math.max(F[n], 205 + rausch() * 50); }
      else { const vorn = (dx * vx + dy * vy) / d, g = (1 - (d - R) / (A - R)) * (.25 + rausch() * 1.5) * (vorn < -.35 ? .15 : 1 + vorn * .5); summe += g; rand.push(n, g); const f = (1 - (d - R) / (A - R)) * 150 * rausch(); if (f > F[n]) F[n] = f; }
    }
    if (summe) { const k = weg / summe; for (let i = 0; i < rand.length; i += 2) H[rand[i]] += rand[i + 1] * k; }
    if (weg > R * 1.5) for (let i = 0; i < 2; i++) if (rausch() < .5) this.kruemel(x, y, R);
    this.beruehrt(x - A - 3, y - A - 3, x + A + 3, y + A + 3); this.ruhe = 26;
  }
  /* Klümpchen feuchten Sands, die der Finger zur Seite wirft */
  kruemel(x, y, R) {
    const { H, F, W, N, q } = this, w = rausch() * 6.283, l = R * (1.35 + rausch() ** 2 * 1.5), r = (1 + rausch() * 1.5) / q, a = x + Math.cos(w) * l, b = y + Math.sin(w) * l;
    for (let j = Math.max(0, Math.ceil(b - r)); j <= Math.min(N - 1, b + r); j++) for (let i = Math.max(0, Math.ceil(a - r)); i <= Math.min(W - 1, a + r); i++) { const d = ((i - a) ** 2 + (j - b) ** 2) / (r * r); if (d < 1) { const n = j * W + i; H[n] += Math.sqrt(1 - d) * r * .55; F[n] = Math.max(F[n], 150); this.neu[n] = 1; } }
    this.beruehrt(a - r - 2, b - r - 2, a + r + 2, b + r + 2);
  }
  strecke(a, b, R, T, tu) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(l / (R * .34)));
    for (let i = 1; i <= n; i++) tu ? tu(a[0] + dx * i / n, a[1] + dy * i / n) : this.stempel(a[0] + dx * i / n, a[1] + dy * i / n, R, T, l ? dx / l : 0, l ? dy / l : 0);
  }
  /* Handfläche: ebnet ein und hinterlässt nur ganz feine Streichspuren */
  streiche(x, y, R, vx, vy) {
    const { H, W, N, G, F, q } = this, x0 = Math.max(0, Math.ceil(x - R)), x1 = Math.min(W - 1, Math.floor(x + R)), y0 = Math.max(0, Math.ceil(y - R)), y1 = Math.min(N - 1, Math.floor(y + R));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = i - x, dy = j - y, d = Math.hypot(dx, dy) / R; if (d >= 1) continue; const n = j * W + i, quer = (dx * vy - dy * vx) * q, k = Math.min(1, (1 - d) * 1.5) ** 1.4 * .42; this.neu[n] = 1;
      H[n] += (G[n] + (Math.sin(quer * 1.45) * .055 + Math.sin(quer * 2.3 + 1) * .04 + Math.sin(quer * .31 + 2) * .05) / q + (d > .84 ? .16 / q : 0) - H[n]) * k; F[n] += (46 - F[n]) * k * .6;
    }
    this.beruehrt(x - R - 2, y - R - 2, x + R + 2, y + R + 2); this.ruhe = Math.max(this.ruhe, 6);
  }
  /* Böschung: Wo es zu steil ist, rutscht Sand nach */
  rutsche([x0, y0, x1, y1]) {
    const { H, W, N } = this, S = .78; x1 = Math.min(x1, W - 1); y1 = Math.min(y1, N - 1); x0 = Math.max(x0, 1); let bewegt = 0;
    for (let j = y0; j < y1; j++) for (let i = x0, n = j * W + x0; i < x1; i++, n++) {
      const h = H[n]; let m = 0, d = h - H[n + 1]; if (d > S) { d = (d - S) * .24; H[n + 1] += d; m -= d; } else if (d < -S) { d = (d + S) * .24; H[n + 1] += d; m -= d; }
      d = h - H[n + W]; if (d > S) { d = (d - S) * .24; H[n + W] += d; m -= d; } else if (d < -S) { d = (d + S) * .24; H[n + W] += d; m -= d; }
      d = h - H[n + W + 1]; if (d > S * 1.41) { d = (d - S * 1.41) * .12; H[n + W + 1] += d; m -= d; } else if (d < -S * 1.41) { d = (d + S * 1.41) * .12; H[n + W + 1] += d; m -= d; }
      d = h - H[n + W - 1]; if (d > S * 1.41) { d = (d - S * 1.41) * .12; H[n + W - 1] += d; m -= d; } else if (d < -S * 1.41) { d = (d + S * 1.41) * .12; H[n + W - 1] += d; m -= d; }
      if (m) { H[n] = h + m; bewegt++; }
    }
    return bewegt;
  }
  /* Wind: Eine Böe läuft von links nach rechts und legt neue Wellen. Was seit ihrem Beginn gezeichnet wird, bleibt stehen. */
  wehe(sofort) {
    this.reihe = []; if (sofort || RUHIG.matches) { this.H.set(this.B); this.F.fill(0); this.neu.fill(0); this.ganz(); this.welle = null; }
    else { if (this.welle == null) { this.keim++; Object.assign(this, wellen(this.W, this.N, this.q, this.keim)); } this.neu.fill(0); this.welle = -30 / this.q; } this.anstossen();
  }
  welleWeiter(f) {
    const { H, B, F, W, N, neu, q } = this, breit = 130 / q, v = this.welle; for (let i = Math.max(0, Math.floor(v - breit)); i < Math.min(W, v); i++) { const t = (v - i) / breit; for (let j = 0, n = i; j < N; j++, n += W) if (!neu[n]) { const k = Math.min(1, (.03 + t * t * .5) * (.4 + RAUSCH[(n * 13) & 4095] * 1.2) * f); H[n] += (B[n] - H[n]) * k; F[n] *= 1 - k; } }
    this.beruehrt(v - breit - 1, 0, v + 1, N); this.voll = true; this.welle += Math.max(6, W / 62) * f; if (this.welle > W + breit * 1.3) { for (let n = 0; n < H.length; n++) if (!neu[n]) { H[n] = B[n]; F[n] = 0; } this.ganz(); this.welle = null; }
  }
  /* Der frische Sand trocknet langsam und bleibt eine Spur dunkler */
  trocknen() { clearTimeout(this.uhr); if (this.fort || document.hidden) return; this.uhr = setTimeout(() => { if (this.finger || this.reihe.length || this.welle != null) return this.trocknen(); const { F } = this; let da = 0; for (let n = 0; n < F.length; n++) if (F[n] > 96) { F[n] -= 5; da++; } if (da > 40) { this.ganz(); this.anstossen(); this.trocknen(); } }, 420); }

  /* ---------- Zeichen und Muster in den Sand schreiben ---------- */
  zeige(sofort) {
    if (!this.W) return; sofort ||= !this.gezeigt; this.dreh.clear(); this.wehe(sofort); this.gezeigt = true; const w = [];
    if (!this.zuege.length) {
      this.spalten = 8; const { k, x0, y0, f = 1 } = this.sicht || this; /* sicht: verkleinert, wenn unten eine Tafel liegt */
      if (!this.leer) Zeichen.striche.forEach(s => w.push({ p: rund(s).map(([x, y]) => [x0 + x * k, y0 + y * k]), R: this.R * f, T: this.T * f }));
    } else {
      this.plan = { n: 4, zuege: this.zuege, richtung: "beides", farben: FARBEN.ornament, art: 2, dreh: 0, andere: this.andere || [1, 2] };
      const rahmen = this.zuege.includes("Rahmen und wiederkehren"); const hoch = this.h - (this.verdeckt || 0); /* was unter der Tafel liegt, zählt nicht */ this.zeilen = Math.max(rahmen ? 4 : 2, Math.round(hoch / (rahmen ? 78 : 112))); this.s = hoch / this.q / this.zeilen; this.spalten = rahmen ? Math.max(4, Math.floor(this.W / this.s)) : Math.ceil(this.W / this.s); this.rand = (this.W - this.spalten * this.s) / 2;
      const mr = (this.zeilen - 1) / 2, mc = (this.spalten - 1) / 2, felder = []; for (let r = 0; r < this.zeilen; r++) for (let c = 0; c < this.spalten; c++) felder.push([Math.hypot(r - mr, (c - mc)) + ((r * 7 + c * 3) % 5) * .01, r, c]);
      felder.sort((a, b) => a[0] - b[0]).forEach(([, r, c]) => w.push(...this.feld(r, c)));
    }
    this.schreibe(w, sofort);
  }
  /* Striche eines Felds, nach den Regeln des gewählten Zugs verwandelt */
  feld(r, c) {
    const o = zelle(this.plan, r, c, this.zeilen, this.spalten), s = this.s, R = Math.max(3.4 / this.q, s * .045), hat = z => this.zuege.includes(z); if (o.da < .5) return [];
    const d = o.dreh + (this.dreh.get(r + "," + c) || 0) * Math.PI / 2, co = Math.cos(d), si = Math.sin(d), k = s * o.gr * .94, mx = this.rand + (c + .5) * s, my = (r + .5) * s;
    const hin = ([x, y]) => { const a = (x - .5 + o.vx) * k * o.sx, b = (y - .5 + o.vy) * k * o.sy; return [mx + a * co - b * si, my + a * si + b * co]; };
    if (hat("Übersetzen")) return abtasten(Zeichen.form, 10).map((p, i) => ({ p: [hin(p)], R: R * (.8 + .75 * Math.abs(Math.sin(i * 1.1))), T: R }));
    const g = { R: hat("Verkörpern") ? R * 1.75 : o.akzent ? R * 1.35 : R, T: R * (o.akzent ? 1.25 : .8) }, striche = o.kopie ? abschrift(Zeichen.form, o.kopie) : Zeichen.form;
    if (!hat("Lösen")) return striche.map(q => ({ p: rund(q).map(hin), ...g }));
    const aus = []; striche.forEach(q => { let t = []; rund(q).map(hin).forEach(p => { if (Math.abs(p[0] - mx) < s * .46 && Math.abs(p[1] - my) < s * .46) t.push(p); else { if (t.length) aus.push({ p: t, ...g }); t = []; } }); if (t.length) aus.push({ p: t, ...g }); }); return aus;
  }
  schreibe(w, sofort) {
    this.reihe.push(...w); const lang = this.reihe.reduce((l, e) => l + 4 + e.p.reduce((a, p, i) => i ? a + Math.hypot(p[0] - e.p[i - 1][0], p[1] - e.p[i - 1][1]) : a, 0), 0);
    this.tempo = Math.max(4.5 / this.q, lang / (this.zuege.length ? 170 : 95)); if (sofort || RUHIG.matches) { while (this.reihe.length) this.fuehre(1e9); for (let i = 0; i < 14; i++) this.rutsche([1, 0, this.W, this.N]); this.ganz(); this.aktiv = null; this.ruhe = 0; } this.anstossen();
  }
  fuehre(weit) {
    while (weit > 0 && this.reihe.length) {
      const e = this.reihe[0]; e.i ??= 0; const a = e.p[e.i]; if (e.i === 0 && !e.los) { e.los = 1; this.stempel(a[0], a[1], e.R, e.T, 0, 0); weit -= 4; }
      const b = e.p[e.i + 1]; if (!b) { this.reihe.shift(); continue; } const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l <= weit) { this.strecke(a, b, e.R, e.T); e.i++; weit -= l || .01; } else { const m = [a[0] + (b[0] - a[0]) * weit / l, a[1] + (b[1] - a[1]) * weit / l]; this.strecke(a, m, e.R, e.T); e.p[e.i] = m; weit = 0; }
      this.stift = [e.p[Math.min(e.i, e.p.length - 1)][0] / this.W];
    }
  }
  setzeZug(zuege) { this.zuege = zuege; this.griff(); this.laut = true; this.zeige(); }

  /* Nach dem Zeichnen bleibt das Zeichen stehen: Der Finger scrollt wieder die Seite */
  festhalten(an) { this.fest = an; this.griff(); }
  griff() { this.cv.style.touchAction = this.fest || this.zuege.length ? "manipulation" : "none"; this.cv.style.cursor = this.fest && !this.zuege.length ? "default" : ""; }

  /* ---------- Finger ---------- */
  ort(e) { const b = this.cv.getBoundingClientRect(); return [(e.clientX - b.left) / this.q, (e.clientY - b.top) / this.q]; }
  ab(e) {
    if (e.button || !e.isPrimary || !this.W) return; Rieseln.wecken(); this.unten = this.letzt = this.ort(e); this.zeit = e.timeStamp; this.weit = 0; if (this.zuege.length || this.fest) return;
    this.cv.setPointerCapture(e.pointerId); this.finger = true;
    if (this.reihe.length) { this.reihe = []; }
    if (this.modus === "zeichnen") { if (!Zeichen.eigen && !this.leer) { this.wehe(); this.laut = true; } this.strich = [this.letzt]; this.stempel(...this.letzt, this.R, this.T * .8, 0, 0); Tasten.puls(9); }
    this.anstossen();
  }
  zug(e) {
    if (!this.finger || !e.isPrimary) return; const alle = e.getCoalescedEvents?.() || []; for (const q of alle.length ? alle : [e]) {
      const p = this.ort(q), l = Math.hypot(p[0] - this.letzt[0], p[1] - this.letzt[1]); if (l < .8) continue; const vx = (p[0] - this.letzt[0]) / l, vy = (p[1] - this.letzt[1]) / l;
      if (this.modus === "zeichnen") { this.strecke(this.letzt, p, this.R, this.T); this.strich.push(p); }
      else { const R = 36 / this.q; this.strecke(this.letzt, p, R * .6, 0, (x, y) => this.streiche(x, y, R, vx, vy)); this.loesche(p, R * .82); }
      const dt = Math.max(4, q.timeStamp - this.zeit); this.zeit = q.timeStamp; this.weit += l * this.q; Rieseln.reibe(l * this.q / dt, p[0] / this.W, this.modus !== "zeichnen"); if (this.weit > 15) { this.weit = 0; Tasten.puls(this.modus === "zeichnen" ? 6 + Math.min(8, l * 2) : 5); } this.letzt = p;
    }
    this.anstossen();
  }
  auf(e, abbruch) {
    if (!this.unten || !e.isPrimary) return; Rieseln.wecken(); Rieseln.ausklingen(); const p = this.ort(e), tipp = Math.hypot(p[0] - this.unten[0], p[1] - this.unten[1]) * this.q < 9; this.unten = null;
    if (this.zuege.length) { if (tipp && !abbruch) this.tippe(p); return; }
    if (!this.finger) return; this.finger = false;
    if (this.modus === "zeichnen") {
      const { k, x0, y0 } = this, s = []; for (const [x, y] of this.strich) { const n = [(x - x0) / k, (y - y0) / k].map(v => Math.round(v * 1000) / 1000), l = s[s.length - 1]; if (!l || Math.hypot(n[0] - l[0], n[1] - l[1]) > .018) s.push(n); }
      Zeichen.setzen([...(Zeichen.eigen ? Zeichen.striche.slice(-11) : []), s]); this.leer = false; this.strich = null; this.gemalt?.();
    } else if (this.geloescht) { this.geloescht = false; if (Zeichen.striche.length) Zeichen.setzen(Zeichen.striche); else { Zeichen.setzen(VORLAGEN[Zeichen.vorlage], false); this.leer = true; } this.geaendert?.(); }
  }
  /* Was glattgestrichen ist, gehört nicht mehr zum Zeichen */
  loesche([x, y], R) {
    if (!Zeichen.eigen && this.leer) return; const k = this.k, a = (x - this.x0) / k, b = (y - this.y0) / k, r = R / k, neu = []; let weg = false;
    for (const s of Zeichen.striche) { let t = []; for (const p of s) if (Math.hypot(p[0] - a, p[1] - b) < r) { weg = true; if (t.length > 1) neu.push(t); t = []; } else t.push(p); if (t.length > 1 || (t.length && s.length === 1)) neu.push(t); }
    if (weg) { Zeichen.striche = neu; Zeichen.eigen = true; this.geloescht = true; }
  }
  wind() { Rieseln.wecken(); if (Zeichen.striche.length) Zeichen.setzen(VORLAGEN[Zeichen.vorlage], false); this.leer = true; this.laut = true; this.wehe(); Tasten.puls(20); this.geaendert?.(); }
  tippe([x, y]) {
    const c = Math.floor((x - this.rand) / this.s), r = Math.floor(y / this.s); if (c < 0 || c >= this.spalten || r < 0 || r >= this.zeilen) return; const id = r + "," + c;
    if (this.zuege.includes("Abweichen")) { this.andere = [r, c]; this.laut = true; this.zeige(); }
    else { this.dreh.set(id, (this.dreh.get(id) || 0) + 1); const mx = this.rand + (c + .5) * this.s, my = (r + .5) * this.s; for (let i = 0; i < 9; i++) this.streiche(mx, my, this.s * .66, 0, 1); this.zuegeLaut(); this.schreibe(this.feld(r, c)); }
    Klang.ton(1 - (r + .5) / this.zeilen, c / this.spalten); Tasten.puls(12);
  }
  zuegeLaut() { this.laut = true; }
  spalteAn(i) { this.spalte = (i + .5) / this.spalten; this.hell = 1; this.anstossen(); }

  /* ---------- Bild ---------- */
  /* Liegt ein Druck darüber, ruht der Sand */
  ruhen(an) { if (an === !!this.pause) return; this.pause = an; if (an) { cancelAnimationFrame(this.bild); this.bild = 0; Rieseln.ausklingen(); } else this.anstossen(); }
  anstossen() { if (!this.fort && !this.pause && !this.bild && this.H) this.bild = requestAnimationFrame(() => { this.bild = 0; this.schritt(); }); }
  schritt() {
    const t0 = performance.now(), dt = Math.min(60, t0 - (this.vorher || 0)); let weiter = false; this.vorher = t0; 
    if (this.gl && this.weiter && dt < 60) { this.takt = (this.takt ?? 16) * .9 + dt * .1; if (this.takt > 27 && this.d > 1.3) { this.d *= .78; this.takt = 14; this.schaerfe(); } }
    if (this.welle != null) { this.welleWeiter(dt / 16.7); weiter = true; if (this.laut) Rieseln.wehe(this.welle / this.W); }
    if (this.reihe.length && (this.welle == null || this.welle > this.W * .75)) { this.fuehre(this.tempo * dt / 16.7); weiter = true; if (this.laut) Rieseln.reibe(.5, this.stift?.[0] ?? .5, false, .6); }
    if (!this.reihe.length && this.laut && this.welle == null) { this.laut = false; Rieseln.ausklingen(); }
    if (this.ruhe > 0 && this.aktiv) { this.ruhe--; const b = this.rutsche(this.aktiv), a = this.aktiv; if (b) this.beruehrt(...a); if (!this.ruhe || (b < 4 && !this.finger)) { this.ruhe = 0; } weiter ||= this.ruhe > 0; }
    if (!this.ruhe || (this.reihe.length && this.ruhe % 8 === 0)) this.aktiv = null;
    if (this.hell > .01) { this.hell *= .93; weiter = this.voll = true; } else if (this.hell) { this.hell = 0; this.voll = true; }
    this.male(); this.last = performance.now() - t0; this.weiter = weiter; if (weiter) this.anstossen(); else if (this.H) this.trocknen();
  }
  male() {
    const { gl, W, N, H, schmutz: s } = this; this.schmutz = null;
    if (gl) {
      const da = s && s[2] > s[0] && s[3] > s[1]; if (!da && !this.voll) return;
      if (da) { gl.pixelStorei(gl.UNPACK_ROW_LENGTH, W); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, s[0]); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, s[1]); [[gl.FLOAT, H], [gl.UNSIGNED_BYTE, this.F]].forEach(([art, feld], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texSubImage2D(gl.TEXTURE_2D, 0, s[0], s[1], s[2] - s[0], s[3] - s[1], gl.RED, art, feld); }); }
      /* Nur malen, was sich geändert hat, samt dem Schatten daneben */
      const f = this.cv.width / W, g = this.cv.height / N, r = 32 / this.q, [x0, y0, x1, y1] = this.voll ? [0, 0, W, N] : [Math.max(0, s[0] - r), Math.max(0, s[1] - r), Math.min(W, s[2] + r), Math.min(N, s[3] + r)]; this.voll = false;
      gl.scissor(Math.floor(x0 * f), Math.floor(this.cv.height - y1 * g), Math.ceil((x1 - x0) * f) + 1, Math.ceil((y1 - y0) * g) + 1);
      const u = this.u; gl.uniform2f(u.zellen, W, N); gl.uniform2f(u.px, this.w, this.h); gl.uniform1f(u.q, this.q); gl.uniform1f(u.korn, Math.max(.42, 1.15 / this.d)); gl.uniform1f(u.nacht, this.dunkel() ? .74 : 0); gl.uniform1f(u.spalte, this.spalte); gl.uniform1f(u.hell, this.hell); gl.uniform1f(u.tief, this.T); gl.uniform1f(u.front, this.welle ?? -1000); gl.uniform1f(u.zeit, performance.now() / 1000 % 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); return;
    }
    if (!s) return; const b = s[2] - s[0], h = s[3] - s[1]; if (b < 1 || h < 1) return; const bild = this.g.createImageData(b, h), D = bild.data, n8 = this.dunkel(), f = n8 ? [.62, .66, .86] : [1, .9, .74];
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < b; i++, k += 4) { const x = i + s[0], y = j + s[1], n = y * W + x, dx = H[n + (x < W - 1 ? 1 : 0)] - H[n - (x ? 1 : 0)], dy = H[n + (y < N - 1 ? W : 0)] - H[n - (y ? W : 0)], a = RAUSCH[(n * 7 + (y * 131)) & 4095], l = Math.max(.22, Math.min(1.12, .8 + (dx + dy) * .3 + (a - .5) * .2 - Math.max(0, this.G[n] - H[n]) / this.T * .3 - this.F[n] * .0007)) * (n8 ? 175 : 235); D[k] = l * f[0]; D[k + 1] = l * f[1]; D[k + 2] = l * f[2]; D[k + 3] = 255; }
    this.g.putImageData(bild, s[0], s[1]);
  }
};

/* ---------- Rieseln: Rauschen und einzelne Körner, Lautstärke und Farbe folgen dem Tempo ---------- */
window.Rieseln = {
  wecken() { if (Klang.an && Klang.bereit() && !this.an) this.bauen(); },
  bauen() {
    const c = Klang.ctx, n = c.sampleRate * 2, puffer = tu => { const b = c.createBuffer(1, n, c.sampleRate); tu(b.getChannelData(0)); const q = c.createBufferSource(); q.buffer = b; q.loop = true; return q; };
    const rausch = puffer(d => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
    const korn = puffer(d => { for (let k = 0; k < 900; k++) { let i = Math.floor(Math.random() * (n - 400)), a = .15 + Math.random() ** 3 * .85; const f = .25 + Math.random() * .9, l = 25 + Math.random() * 120; for (let j = 0; j < l * 3; j++) d[i + j] += Math.sin(j * f) * a * Math.exp(-j / l * 2.4); } });
    this.band = c.createBiquadFilter(); this.band.type = "bandpass"; this.band.frequency.value = 2600; this.band.Q.value = .6;
    const hoch = c.createBiquadFilter(); hoch.type = "highpass"; hoch.frequency.value = 1500;
    this.g1 = c.createGain(); this.g2 = c.createGain(); this.g1.gain.value = this.g2.gain.value = 0; this.pan = c.createStereoPanner(); this.q2 = korn;
    rausch.connect(this.band); this.band.connect(this.g1); korn.connect(hoch); hoch.connect(this.g2); this.g1.connect(this.pan); this.g2.connect(this.pan); this.pan.connect(c.destination); rausch.start(); korn.start(); this.an = true;
  },
  /* tempo in Pixel je Millisekunde */
  reibe(tempo, x, flach, leise = 1) {
    if (!this.an || !Klang.an) return; const t = Klang.ctx.currentTime, v = Math.min(1, tempo / 1.4), l = Math.sqrt(v) * leise;
    this.g1.gain.setTargetAtTime(l * (flach ? .27 : .18), t, .035); this.g2.gain.setTargetAtTime(l * (flach ? .14 : .36), t, .03); this.band.frequency.setTargetAtTime((flach ? 1300 : 2100) + v * 2600, t, .05); this.q2.playbackRate.setTargetAtTime(.75 + v * .6, t, .05); this.pan.pan.setTargetAtTime(Math.max(-.7, Math.min(.7, x * 1.2 - .6)), t, .05);
    clearTimeout(this.uhr); this.uhr = setTimeout(() => this.ausklingen(), 90);
  },
  /* Wind: tiefer, schwillt an und ab */
  wehe(x) { if (!this.an || !Klang.an) return; const t = Klang.ctx.currentTime, v = Math.sin(Math.max(0, Math.min(1, x)) * Math.PI); this.g1.gain.setTargetAtTime(.05 + v * .26, t, .09); this.g2.gain.setTargetAtTime(v * .12, t, .1); this.band.frequency.setTargetAtTime(420 + v * 900 + Math.sin(t * 5) * 90, t, .12); this.pan.pan.setTargetAtTime(Math.max(-.7, Math.min(.7, x * 1.2 - .6)), t, .1); clearTimeout(this.uhr); this.uhr = setTimeout(() => this.ausklingen(), 160); },
  /* Der Finger ruht: Das Rauschen hört auf, ein paar Körner rieseln nach */
  ausklingen() { if (!this.an) return; clearTimeout(this.uhr); const t = Klang.ctx.currentTime; this.g1.gain.setTargetAtTime(0, t, .05); this.g2.gain.setTargetAtTime(0, t, .22); },
  still() { if (this.an) { const t = Klang.ctx.currentTime; this.g1.gain.setTargetAtTime(0, t, .02); this.g2.gain.setTargetAtTime(0, t, .02); } }
};
/* ---------- Vibration: kurze Stösse nach zurückgelegtem Weg, wo das Gerät sie zulässt ---------- */
window.Tasten = { an: true, geht: "vibrate" in navigator && matchMedia("(pointer: coarse)").matches, puls(ms) { if (this.an && this.geht) try { navigator.vibrate(Math.round(ms)); } catch (e) { /* vom Browser gesperrt */ } } };
}

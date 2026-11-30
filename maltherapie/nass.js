// Nass in Nass (30. November 2026): ein Blatt Papier, auf dem Wasser und Pigment sich verhalten wie beim Malen.
// Christian: «weitere Animationen, Richtung Papier und Flüssigfarbe, Web und Video, auch erste Schritte für die Maltherapie».
//
// Das Modell, stark vereinfacht nach Curtis u. a., «Computer-Generated Watercolor» (SIGGRAPH 1997):
//   - Papier: Höhe (Korn, Fasern) und Durchlässigkeit; Wasser läuft den Fasern nach und sammelt sich in den Tälern.
//   - Wasser fliesst vom höheren zum tieferen Stand, nie mehr, als da ist (der Fluss ist erhaltend: kein Wasser und kein
//     Pigment entsteht oder verschwindet unterwegs). In trockenes Papier dringt es nur, wo genug nachkommt; so bleibt der
//     Rand stehen, wird unregelmässig und trocknet zuerst. Weil die dünne Kante zuerst verdunstet, fliesst Wasser aus der
//     Mitte nach und trägt Pigment mit: der dunkle Trockenrand entsteht von selbst.
//   - Pigment schwebt im Wasser und setzt sich ab, in den Tälern des Papiers schneller (Körnung). Ist das Wasser weg, liegt alles.
//   - Farbe als optische Dichte: Pigmente werden addiert und das Licht exponentiell geschwächt (Beer-Lambert). So mischen sich
//     Farben wie Pigmente, nicht wie Licht: Gelb und Ultramarin geben ein trübes Grün.
// Ist das Blatt trocken, ruht die Rechnung. Kein Ton, nichts blinkt; bei «weniger Bewegung» ein stilles Bild.
//
// Gebrauch: new Blatt(canvas, { lang: 640, saat: 7 }); blatt.tropfen(x, y, { farbe: "ultramarin" }); blatt.laufen();
// Für Filme: blatt.schritt(n); blatt.zeichne(); (bitgleich bei gleicher Saat und gleicher Folge).

export const PIGMENTE = {
  ultramarin: { name: "Ultramarin", hex: "#2c3c9c" },
  krapplack: { name: "Krapplack", hex: "#a1263d" },
  kadmiumgelb: { name: "Kadmiumgelb", hex: "#e3b52a" },
  viridian: { name: "Viridian", hex: "#1f6b5b" },
  coelinblau: { name: "Coelinblau", hex: "#3b8cbd" },
  kobaltviolett: { name: "Kobaltviolett", hex: "#6b3f8e" },
  umbra: { name: "Umbra", hex: "#6a4e3a" },
  zinnober: { name: "Zinnober", hex: "#c8432f" },
};

const PAPIER = [0.955, 0.962, 0.958];          // lineares Weiss des Blatts (etwas heller als der Seitengrund)
export const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export function dichte(hex) {                          // optische Dichte, bei der das Pigment voll seine Farbe zeigt
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => lin(v / 255));
  return c.map((v, i) => -Math.log(Math.max(v, 0.004) / PAPIER[i]));
}

const KOPF = "#version 300 es\nprecision highp float;precision highp int;\n";
const ECKEN = KOPF + "const vec2 E[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 uv;void main(){vec2 p=E[gl_VertexID];uv=p*.5+.5;gl_Position=vec4(p,0,1);}";

// Papier: Korn, Wolken und Fasern aus ganzzahligem Rauschen (auf jeder Grafikkarte gleich). p in Zellen der Rechnung.
const PAPIERFN = `
uniform uint saat;uniform int art;
uint hsh(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v.x;}
float zuf(ivec2 i,uint k){return float(hsh(uvec3(uvec2(i+65536),saat*7919u+k))&0xffffffu)/16777215.;}
float rau(vec2 p,uint k){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);ivec2 j=ivec2(i);
  return mix(mix(zuf(j,k),zuf(j+ivec2(1,0),k),f.x),mix(zuf(j+ivec2(0,1),k),zuf(j+ivec2(1,1),k),f.x),f.y);}
vec2 leinwand(vec2 p){                          // rohes Baumwollgewebe: Kette und Schuss, im Wechsel oben
  vec2 q=p/4.2+vec2(rau(p/23.,20u),rau(p/29.,21u))*.35;
  float x=1.-abs(2.*fract(q.y)-1.),y=1.-abs(2.*fract(q.x)-1.);
  float oben=mod(floor(q.x)+floor(q.y),2.);
  float faden=mix(x,y,oben),wolke=rau(p/40.,22u)*.6+rau(p/9.,23u)*.4;
  return vec2(.55*faden+.3*wolke+.15*rau(p/1.3,24u),.7+.5*faden+.3*wolke);
}
vec2 papier(vec2 p){
  if(art==1)return leinwand(p);
  float wolke=rau(p/46.,1u)*.55+rau(p/17.,2u)*.3+rau(p/7.,3u)*.15;
  float korn=rau(p/2.3,4u)*.6+rau(p/1.1,5u)*.4;
  float faser=0.;
  for(int k=0;k<4;k++){float a=float(k)*1.7+.4;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 q=r*p;
    float n=rau(vec2(q.x/44.,q.y/4.),uint(10+k));faser=max(faser,smoothstep(.68,.96,n));}
  float h=.5*wolke+.38*korn+.1*faser;
  float durch=.6+.6*faser+.4*wolke;            // Durchlässigkeit: entlang der Fasern läuft Wasser leichter
  return vec2(h,durch);
}`;

const PAPIERBILD = KOPF + PAPIERFN + `
in vec2 uv;out vec4 o;void main(){o=vec4(papier(gl_FragCoord.xy-.5),0,0);}`;

const FLUSS = KOPF + `
uniform sampler2D tA,tB,tP;uniform ivec2 N;uniform float k,g,wNass,wHalt,trockenWid,verd,absatz,diff,wTrocken,fang;uniform vec2 neig;
in vec2 uv;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;
vec4 A(ivec2 q){return texelFetch(tA,clamp(q,ivec2(0),N-1),0);}
vec2 P(ivec2 q){return texelFetch(tP,clamp(q,ivec2(0),N-1),0).xy;}
// Wasser von a nach b (a, b: Zustand; pa, pb: Papier; o: Lage von b gegen a; m: Gewicht der Richtung)
float fl(vec4 a,vec2 pa,vec4 b,vec2 pb,vec2 o,float m){
  float d=(a.x+g*pa.x)-(b.x+g*pb.x)+dot(neig,o);
  if(d<=0.||a.x<=0.)return 0.;
  float kk=k*m*.5*(pa.y+pb.y);
  float trocken=1.-smoothstep(0.,wNass,b.x);
  kk*=mix(1.,trockenWid*pb.y*pb.y*smoothstep(wHalt,wHalt*2.5,a.x),trocken);   // in trockenes Papier nur, wo genug nachkommt
  return kk*min(d,a.x);
}
void main(){
  ivec2 i=ivec2(gl_FragCoord.xy);vec4 a=A(i);vec4 b=texelFetch(tB,i,0);vec2 pa=P(i);
  vec3 ca=a.yzw/max(a.x,1e-4);float dw=0.,rand=0.;vec3 dS=vec3(0),durch=vec3(0);
  for(int n=0;n<8;n++){
    ivec2 o=n<4?ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1))[n]:ivec2[4](ivec2(1,1),ivec2(-1,1),ivec2(1,-1),ivec2(-1,-1))[n-4];
    float m=n<4?1.:.6;ivec2 j=i+o;if(any(lessThan(j,ivec2(0)))||any(greaterThanEqual(j,N)))continue;
    vec4 c=A(j);vec2 pc=P(j);vec3 cc=c.yzw/max(c.x,1e-4);rand+=m*(1.-smoothstep(0.,wNass,c.x));
    float ein=fl(c,pc,a,pa,-vec2(o),m),aus=fl(a,pa,c,pc,vec2(o),m);
    dw+=ein-aus;dS+=ein*cc-aus*ca;durch+=ein*cc;
    dS+=diff*m*min(a.x,c.x)*(cc-ca);                       // Pigment verteilt sich im Wasser
  }
  float w=a.x+dw;vec3 S=max(a.yzw+dS,0.);vec3 D=b.xyz;
  if(a.x>0.)w-=verd*(.5+.6*rand);   // rand: Anteil trockener Nachbarn (0 … 6,4)
  if(w<=wTrocken){D+=S;S=vec3(0);w=0.;}
  else{vec3 ab=min(S,S*absatz*(.35+1.3*(1.-pa.x))+fang*durch*(.5+pa.y*.5));D+=ab;S-=ab;}   // fang: die Faser hält Pigment aus dem durchfliessenden Wasser fest  // in den Tälern setzt sich mehr ab: Körnung
  oA=vec4(w,S);oB=vec4(D,max(b.w*.99997,smoothstep(0.,.35,w)));   // w von B: Wellung (das Papier wellt sich, wo es nass war)
}`;

const TUPFEN = KOPF + `
uniform sampler2D tA,tB,tP;uniform vec2 mitte,radius;uniform float menge;uniform vec3 pig;uniform float trocken,ganz;
in vec2 uv;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;
void main(){ivec2 i=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(tA,i,0);vec4 b=texelFetch(tB,i,0);
  vec2 d=(gl_FragCoord.xy-mitte)/radius;vec2 pp=texelFetch(tP,i,0).xy;
  float r=length(d)+.12*(pp.y-1.)+.06*sin(atan(d.y,d.x)*3.+mitte.x);
  float f=ganz>0.?1.:smoothstep(1.,.78,r)*(.75+.25*smoothstep(1.,0.,r));
  if(f<.002){oA=a;oB=b;return;}
  float w=menge*f;
  if(trocken>0.){oA=a;oB=vec4(b.xyz+pig*w,b.w);return;}   // trockener Pinsel: gleich auf das Papier
  oA=vec4(a.x+w,a.yzw+pig*w);oB=b;}`;

const PRUEF = KOPF + `
uniform sampler2D tA;uniform ivec2 N;out vec4 o;
void main(){ivec2 f=ivec2(gl_FragCoord.xy),g=(N+15)/16,a=f*g;float m=0.;
  for(int y=0;y<64;y++){if(y>=g.y)break;for(int x=0;x<64;x++){if(x>=g.x)break;ivec2 q=a+ivec2(x,y);if(q.x<N.x&&q.y<N.y)m=max(m,texelFetch(tA,q,0).x);}}
  o=vec4(m>0.?1.:0.,0,0,1);}`;

const BILD = KOPF + `
uniform sampler2D tA,tB,tP;uniform vec2 N;uniform vec3 weiss;uniform float sanft,relief,nassDunkel;uniform vec3 blick;uniform int modus;
in vec2 uv;out vec4 o;
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
  vec2 q=(uv-.5)/blick.z+blick.xy;   // blick: Mitte (x, y) und Vergrösserung der Kamera
  vec4 a=texture(tA,q);vec4 b=texture(tB,q);
  if(modus==2){o=vec4(clamp(a.x*2.,0.,1.),clamp(b.w,0.,1.),0,1);return;}
  vec2 e=1./N;float h=texture(tP,q).x,hx=texture(tP,q+vec2(e.x,0)).x-texture(tP,q-vec2(e.x,0)).x,hy=texture(tP,q+vec2(0,e.y)).x-texture(tP,q-vec2(0,e.y)).x;
  vec3 nrm=normalize(vec3(-hx*1.6*relief,-hy*1.6*relief,1.));float licht=.94+.06*relief*dot(nrm,normalize(vec3(-.5,.6,.65)))+.03*relief*(h-.5);
  float nass=smoothstep(0.,.06,a.x);
  vec3 dens=b.xyz+a.yzw*.92;
  vec3 c=weiss*licht*exp(-dens);
  if(modus==1){o=vec4(srgb(clamp(weiss*exp(-dens),0.,1.)),1);return;}
  c*=1.-nassDunkel*nass;                                          // nasses Papier ist dunkler
  c+=nass*.018*pow(max(dot(reflect(-normalize(vec3(-.4,.5,1.)),nrm),vec3(0,0,1)),0.),40.);  // und glänzt ein wenig
  o=vec4(srgb(clamp(c*sanft,0.,1.)),1);
}`;

export class Blatt {
  VERD = 0.00009;   // Verdunstung je Schritt (ein Tropfen trocknet in 10 bis 20 Sekunden)
  constructor(canvas, { lang = 640, saat = 7, schritte = 10, neigung = [0, 0], grund = "papier", weiss = PAPIER, absatz = 0.0014, fang = 0 } = {}) {
    this.absatz = absatz; this.fang = fang;
    this.cv = canvas; this.saat = saat; this.proSchritt = schritte; this.neig = neigung; this.lang = lang;
    this.art = grund === "leinwand" ? 1 : 0; this.weiss = weiss;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: true, powerPreference: "low-power" });
    if (!gl) throw new Error("kein WebGL2");
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("keine Gleitkomma-Ziele");
    this.gl = gl;
    const prog = (fs) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, ECKEN], [gl.FRAGMENT_SHADER, fs]]) {
        const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh);
      }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    this.pFluss = prog(FLUSS); this.pTupfen = prog(TUPFEN); this.pBild = prog(BILD); this.pPapier = prog(PAPIERBILD); this.pPruef = prog(PRUEF);
    this.pruefTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.pruefTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 16, 16);
    this.pruefFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.pruefFb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.pruefTex, 0); this.pruefPx = new Uint8Array(16 * 16 * 4);
    this.vao = gl.createVertexArray();
    this.groesse();
    this.zaehler = 0; this.lauf = false;
  }

  // Rechengitter nach dem Seitenverhältnis der Leinwand; lange Seite = lang Zellen
  groesse() {
    const gl = this.gl, r = this.cv.width / this.cv.height;
    const W = r >= 1 ? this.lang : Math.round(this.lang * r), H = r >= 1 ? Math.round(this.lang / r) : this.lang;
    this.N = [W, H];
    const tex = () => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    };
    this.papier = tex(); const fp = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fp); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.papier, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.viewport(0, 0, W, H); gl.useProgram(this.pPapier.p); gl.bindVertexArray(this.vao);
    gl.uniform1ui(this.pPapier.u.saat, this.saat); gl.uniform1i(this.pPapier.u.art, this.art); gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.ziele = [0, 1].map(() => {
      const A = tex(), B = tex(), fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, A, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, B, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("Ziel unvollständig");
      return { A, B, fb };
    });
    this.neu();
  }

  neu() {
    const gl = this.gl;
    for (const z of this.ziele) { gl.bindFramebuffer(gl.FRAMEBUFFER, z.fb); gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); }
    this.akt = 0; this.nass = false;
  }

  _pass(pr, setze) {
    const gl = this.gl, von = this.ziele[this.akt], nach = this.ziele[1 - this.akt];
    gl.bindFramebuffer(gl.FRAMEBUFFER, nach.fb); gl.viewport(0, 0, this.N[0], this.N[1]);
    gl.useProgram(pr.p); gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, von.A); gl.uniform1i(pr.u.tA, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, von.B); gl.uniform1i(pr.u.tB, 1);
    if (pr.u.tP) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.papier); gl.uniform1i(pr.u.tP, 2); }
    setze(pr.u);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.akt = 1 - this.akt;
  }

  // x, y in 0 … 1 (oben links 0, 0); radius in Anteilen der kurzen Seite
  tropfen(x, y, { farbe = "ultramarin", menge = 1, radius = 0.09, staerke = 1, trocken = false, ganz = false } = {}) {
    const D = farbe ? dichte(PIGMENTE[farbe]?.hex || farbe) : [0, 0, 0], kurz = Math.min(...this.N);
    this._pass(this.pTupfen, (u) => {
      this.gl.uniform2f(u.mitte, x * this.N[0], (1 - y) * this.N[1]);
      this.gl.uniform2f(u.radius, radius * kurz, radius * kurz);
      this.gl.uniform1f(u.menge, menge); this.gl.uniform1f(u.trocken, trocken ? 1 : 0); this.gl.uniform1f(u.ganz, ganz ? 1 : 0);
      this.gl.uniform3f(u.pig, D[0] * staerke, D[1] * staerke, D[2] * staerke);
    });
    if (!trocken) this.nass = true;
  }

  // das ganze Blatt mit dem Schwamm anfeuchten: darauf läuft die Farbe aus (nass in nass)
  befeuchten(menge = 0.15) { this.tropfen(0.5, 0.5, { farbe: null, menge, ganz: true }); }

  // ein Pinselzug von (x0, y0) nach (x1, y1): viele kleine Tupfen
  zug(x0, y0, x1, y1, art = {}) {
    const kurz = Math.min(...this.N), r = art.radius ?? 0.035;
    const l = Math.hypot((x1 - x0) * this.N[0], (y1 - y0) * this.N[1]), n = Math.max(1, Math.ceil(l / (r * kurz * 0.5)));
    for (let k = 1; k <= n; k++) this.tropfen(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, { menge: 0.16, staerke: 1, ...art, radius: r });
  }

  schritt(n = this.proSchritt) {
    const gl = this.gl;
    for (let s = 0; s < n; s++) this._pass(this.pFluss, (u) => {
      gl.uniform2i(u.N, this.N[0], this.N[1]);
      gl.uniform1f(u.k, 0.1); gl.uniform1f(u.g, 0.035); gl.uniform1f(u.wNass, 0.01); gl.uniform1f(u.wHalt, 0.05);
      gl.uniform1f(u.trockenWid, 0.55); gl.uniform1f(u.verd, this.VERD); gl.uniform1f(u.absatz, this.absatz); gl.uniform1f(u.fang, this.fang);
      gl.uniform1f(u.diff, 0.1); gl.uniform1f(u.wTrocken, 0.0015);
      gl.uniform2f(u.neig, this.neig[0], -this.neig[1]);
    });
    this.zaehler += n;
  }

  // liegt irgendwo noch Wasser? (liest 16 × 16 Felder zurück; nicht in jedem Bild aufrufen)
  pruefen() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.pruefFb); gl.viewport(0, 0, 16, 16); gl.useProgram(this.pPruef.p); gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ziele[this.akt].A); gl.uniform1i(this.pPruef.u.tA, 0);
    gl.uniform2i(this.pPruef.u.N, this.N[0], this.N[1]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, 16, 16, gl.RGBA, gl.UNSIGNED_BYTE, this.pruefPx);
    this.nass = this.pruefPx.some((v, i) => i % 4 === 0 && v > 0);
    return this.nass;
  }
  get trocken() { return !this.nass; }

  zeichne({ sanft = 1, blick = [0.5, 0.5, 1], modus = 0 } = {}) {
    const gl = this.gl, z = this.ziele[this.akt], pr = this.pBild;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.useProgram(pr.p); gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, z.A); gl.uniform1i(pr.u.tA, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, z.B); gl.uniform1i(pr.u.tB, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.papier); gl.uniform1i(pr.u.tP, 2); gl.uniform2f(pr.u.N, this.N[0], this.N[1]);
    gl.uniform3f(pr.u.weiss, ...this.weiss); gl.uniform1f(pr.u.sanft, sanft); gl.uniform3f(pr.u.blick, ...blick); gl.uniform1i(pr.u.modus, modus);
    gl.uniform1f(pr.u.relief, this.art ? 2.2 : 1); gl.uniform1f(pr.u.nassDunkel, this.art ? 0.13 : 0.045);   // rohe Leinwand: Gewebe deutlicher, nass viel dunkler
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // läuft, bis das Blatt trocken ist; danach ruht die Grafikkarte
  laufen() {
    if (this.lauf) return; this.lauf = true; this.bilder = 0;
    const takt = () => {
      if (!this.lauf) return;
      this.schritt(); this.zeichne();
      if (++this.bilder % 60 === 0 && !this.pruefen()) { this.lauf = false; return; }
      requestAnimationFrame(takt);
    };
    requestAnimationFrame(takt);
  }
  halt() { this.lauf = false; }
}

// ---------- auf der Seite: das Startbild des Malraums ----------
// <figure class="bild" data-nass> … </figure>: das Blatt ersetzt den Platzhalter; ohne WebGL2 bleibt er stehen.
function einrichten(fig) {
  const cv = document.createElement("canvas"), ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  cv.className = "nass__blatt"; cv.setAttribute("role", "img");
  cv.setAttribute("aria-label", "Ein nasses Blatt Papier. Tippen setzt einen Farbtropfen, Ziehen malt nass in nass.");
  const dpr = Math.min(devicePixelRatio || 1, 2), r = fig.getBoundingClientRect();
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  let blatt;
  try { blatt = new Blatt(cv, { lang: r.width > 700 ? 680 : 420, saat: 7 }); } catch (e) { return; }
  fig.querySelector(".bild__flaeche")?.setAttribute("hidden", "");
  fig.classList.add("nass"); fig.prepend(cv);

  const leiste = document.createElement("div"); leiste.className = "nass__leiste";
  let farbe = "ultramarin";
  const knopf = (name, titel, fn, cls) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.title = titel; b.setAttribute("aria-label", titel); b.addEventListener("click", fn); leiste.append(b); return b; };
  const farben = Object.entries(PIGMENTE).map(([id, p]) => {
    const b = knopf(id, p.name, () => { farbe = id; farben.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }, "nass__farbe");
    b.style.setProperty("--pig", p.hex); b.setAttribute("aria-pressed", String(id === farbe)); return b;
  });
  const wasser = knopf("wasser", "Klares Wasser", () => { farbe = null; farben.forEach((x) => x.setAttribute("aria-pressed", "false")); }, "nass__wasser");
  wasser.textContent = "Wasser";
  const neu = knopf("neu", "Neues Blatt", () => { blatt.neu(); blatt.zeichne(); }, "nass__neu"); neu.textContent = "Neues Blatt";
  const legende = document.createElement("figcaption"); legende.className = "nass__legende";
  legende.textContent = "Tippen setzt einen Tropfen, Ziehen malt nass in nass. Nichts davon wird gespeichert.";
  fig.after(leiste); leiste.after(legende);

  // Anfang: zwei Tropfen, die sich berühren; mit «weniger Bewegung» gleich trocken gerechnet
  const anfang = () => {
    const quer = cv.width > cv.height;
    blatt.tropfen(quer ? 0.44 : 0.42, quer ? 0.42 : 0.38, { farbe: "ultramarin", radius: quer ? 0.2 : 0.17, menge: 0.9 });
    blatt.tropfen(quer ? 0.58 : 0.61, quer ? 0.58 : 0.53, { farbe: "kadmiumgelb", radius: quer ? 0.15 : 0.13, menge: 0.8 });
  };
  blatt.zeichne();

  const ort = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
  let zuletzt = null, sichtbar = false, begonnen = ruhig;   // mit «weniger Bewegung» beginnt nichts von selbst
  cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId); const [x, y] = ort(e); zuletzt = [x, y];
    blatt.tropfen(x, y, { farbe, radius: farbe ? 0.07 : 0.11, menge: farbe ? 0.8 : 0.6 }); if (sichtbar) blatt.laufen();
  });
  cv.addEventListener("pointermove", (e) => {
    if (!zuletzt || !cv.hasPointerCapture(e.pointerId)) return;
    const [x, y] = ort(e); blatt.zug(zuletzt[0], zuletzt[1], x, y, { farbe }); zuletzt = [x, y];
  });
  const los = () => { zuletzt = null; };
  cv.addEventListener("pointerup", los); cv.addEventListener("pointercancel", los);
  cv.style.touchAction = "none";

  new IntersectionObserver(([e]) => {
    sichtbar = e.isIntersecting;
    if (!sichtbar) { blatt.halt(); return; }
    if (!begonnen) { begonnen = true; setTimeout(() => { anfang(); blatt.laufen(); }, 500); }
    else if (!blatt.trocken) blatt.laufen();
  }, { threshold: 0.3 }).observe(cv);
  document.addEventListener("visibilitychange", () => { if (document.hidden) blatt.halt(); else if (sichtbar && !blatt.trocken) blatt.laufen(); });
  cv.addEventListener("webglcontextlost", (e) => {           // am Handy jederzeit möglich: dann wieder der stille Platzhalter
    e.preventDefault(); blatt.halt(); cv.remove(); leiste.remove(); legende.remove();
    fig.classList.remove("nass"); fig.querySelector(".bild__flaeche")?.removeAttribute("hidden");
  });
  window.__nass = blatt;
}

if (typeof document !== "undefined") document.querySelectorAll("[data-nass]").forEach(einrichten);

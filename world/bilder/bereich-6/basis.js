// Gemeinsame Bausteine der Lexikon-Bilder
(function(){'use strict';
var LX=window.LX={szenen:[],K:{},ROT:[185,178,164],ELF:[241,232,214],GOLD:[222,178,104]};
LX.themen={dunkel:{g:'#070708',gr:[7,7,8],schrift:[241,232,214],rot:[185,178,164],gold:[222,178,104],s:1,sf:'0,0,0'},
  hell:{g:'#ffffff',gr:[255,255,255],schrift:[28,26,23],rot:[111,104,92],gold:[154,116,50],s:.45,sf:'70,52,28'}};
LX.setze=function(n){LX.thema=LX.themen[n]?n:'dunkel';LX.T=LX.themen[LX.thema];LX.ROT=LX.T.rot;LX.ELF=LX.T.schrift;LX.GOLD=LX.T.gold;if(document.body)document.body.classList.toggle('hell',LX.thema==='hell');var w=document.getElementById('themawort');if(w)w.textContent=LX.thema==='hell'?'Dunkel':'Hell'};
LX.setze('dunkel');
LX.sch=function(a){return 'rgba('+LX.T.sf+','+(a*LX.T.s).toFixed(3)+')'};
LX.ruhig=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
LX.rng=function(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
LX.ease=function(x){x=Math.max(0,Math.min(1,x));return x*x*x*(x*(6*x-15)+10)};
LX.rgba=function(c,a){return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')'};
var korn=null;
LX.korn=function(){if(korn)return korn;korn=document.createElement('canvas');korn.width=korn.height=128;var kc=korn.getContext('2d'),im=kc.createImageData(128,128),r=LX.rng(7);
  for(var i=0;i<im.data.length;i+=4){var v=r()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=11}kc.putImageData(im,0,0);return korn};
// Grund: fast schwarz, ein warmes Licht von oben links, feines Korn
LX.grund=function(W,H,D){var o=document.createElement('canvas');o.width=W*D;o.height=H*D;var c=o.getContext('2d');
  c.fillStyle=LX.T.g;c.fillRect(0,0,W*D,H*D);var hell=LX.thema==='hell';
  var g=c.createRadialGradient(W*D*.2,H*D*.22,0,W*D*.2,H*D*.22,Math.max(W,H)*D*.95);
  if(hell){g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,0)')}/* hell: reines Weiss ohne Vignette und Korn (Christian 10.12.2026: «weiss als hintergrund der hellen version») */
  else{g.addColorStop(0,'rgba(58,46,36,.5)');g.addColorStop(.5,'rgba(30,24,20,.25)');g.addColorStop(1,'rgba(0,0,0,0)')}
  if(hell)return o;c.fillStyle=g;c.fillRect(0,0,W*D,H*D);c.fillStyle=c.createPattern(LX.korn(),'repeat');c.fillRect(0,0,W*D,H*D);return o};
// Feld für das Bild und kleines Etikett darunter
LX.feld=function(K){var x0=K.seite,y0=K.oben,w=K.W-2*K.seite,h=K.H-K.oben-K.unten-30;return{x0:x0,y0:y0,w:w,h:h,cx:x0+w/2,cy:y0+h/2,m:Math.min(w,h)}};
LX.etikett=function(K,txt,a){var c=K.ctx,F=LX.feld(K);c.save();c.fillStyle=LX.rgba(LX.ELF,.6*(a===undefined?1:a));c.font='500 11px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='alphabetic';try{c.letterSpacing='3px'}catch(e){}c.fillText(txt.toUpperCase(),F.cx,F.y0+F.h+24);try{c.letterSpacing='0px'}catch(e){}c.restore()};
LX.mix=function(a,b,u){return a+(b-a)*u};
// Federnde Ankunft: schwingt leicht über das Ziel hinaus
LX.feder=function(x){if(x<=0)return 0;if(x>=1)return 1;return 1-Math.exp(-5.2*x)*Math.cos(8.5*x)*(1-x)};
LX.schein=function(c,x,y,R,col,a){if(a<=0||R<=0)return;var g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,LX.rgba(col,a));g.addColorStop(1,LX.rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,6.3);c.fill()};
// ---- Werkzeuge für Stofflichkeit (Fassung 4) ----
LX.hash=function(x,y){var n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
LX.rausch=function(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),h=LX.hash;
  return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v};
LX.fbm=function(x,y,o){var s=0,a=.5,i;for(i=0;i<(o||5);i++){s+=a*LX.rausch(x,y);x*=2.03;y*=2.03;a*=.5}return s};
LX.lw=function(w,h){var o=document.createElement('canvas');o.width=Math.max(1,Math.round(w));o.height=Math.max(1,Math.round(h));return o};
// Textur aus einer Funktion je Bildpunkt: fn(x,y,p) schreibt p[0..3]
LX.tex=function(w,h,fn){var o=LX.lw(w,h),c=o.getContext('2d'),im=c.createImageData(o.width,o.height),D=im.data,p=[0,0,0,255],x,y,j=0;
  for(y=0;y<o.height;y++)for(x=0;x<o.width;x++,j+=4){p[3]=255;fn(x,y,p);D[j]=p[0];D[j+1]=p[1];D[j+2]=p[2];D[j+3]=p[3]}c.putImageData(im,0,0);return o};
// Weicher Schatten einer Form (nur unter der Grundtransformation aufrufen)
LX.weich=function(c,D,pfad,farbe,blur,dx,dy){c.save();c.shadowColor=farbe;c.shadowBlur=blur*D;c.shadowOffsetX=(6000+(dx||0))*D;c.shadowOffsetY=(dy||0)*D;c.translate(-6000,0);c.fillStyle='#000';c.beginPath();pfad();c.fill();c.restore()};
LX.schf=function(a){return LX.thema==='hell'?'rgba(70,52,28,'+a+')':'rgba(0,0,0,'+Math.min(1,a*1.7)+')'};
var lager={};
// Papier mit Fasern und Wolken; Ton je Thema
LX.papier=function(art){var k='p'+(art||'')+LX.thema;if(lager[k])return lager[k];var hell=LX.thema==='hell',b=art==='xuan'?(hell?[246,240,226]:[214,203,180]):art==='roh'?(hell?[214,200,172]:[168,154,128]):(hell?[252,249,242]:[222,214,197]);
  return lager[k]=LX.tex(384,384,function(x,y,p){var f=LX.rausch(x*.9,y*.07)*LX.rausch(x*.05+9,y*.8),w=LX.fbm(x*.012,y*.012,4),g=LX.hash(x,y),v=1-.07*(w-.5)-.1*Math.max(0,f-.42)-.035*(g-.5);
    if(art==='roh'){var ke=.5+.5*Math.sin(x*1.9),sc=.5+.5*Math.sin(y*1.9);v*=.88+.12*Math.max(ke,sc)-.06*(LX.rausch(x*.3,y*2)-.5)}
    p[0]=b[0]*v;p[1]=b[1]*v;p[2]=b[2]*v})};
// Kein Blatt mehr: das Bild steht direkt auf dem Seitengrund (Christian 9.12.: «in den Seitenhintergrund einarbeiten»)
LX.blatt=function(K,x,y,w,h,art,o){if(o&&o.innen){var c=K.ctx;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();o.innen();c.restore()}};
// Saum: der Seitengrund legt sich weich über die Ränder eines Rechtecks, so dass das Bild ohne Kante ausläuft
LX.saum=function(K,x,y,w,h,f){var g=K.grund;if(!g)return;var xe=Math.ceil(x+w)+1,ye=Math.ceil(y+h)+1;x=Math.floor(x)-1;y=Math.floor(y)-1;w=xe-x;h=ye-y;var k=[x,y,w,h,f||0,K.D].join(','),L=g._s||(g._s={n:0}),o=L[k];
  if(!o){if(L.n>10){L=g._s={n:0}}var D=K.D;o=LX.lw(w*D,h*D);var c=o.getContext('2d');c.drawImage(g,-x*D,-y*D);f=(f||Math.min(w,h)*.07)*D;c.globalCompositeOperation='destination-out';c.shadowColor='#000';c.shadowBlur=f;c.fillStyle='#000';for(var i=0;i<2;i++)c.fillRect(f*1.15,f*1.15,o.width-f*2.3,o.height-f*2.3);L[k]=o;L.n++}
  K.ctx.drawImage(o,x,y,w,h)};
// Beleuchtete Kugel als Sprite: matte oder glänzende Oberfläche
LX.kugel=function(col,glanz){var k='k'+col.join(',')+'|'+(glanz||0);if(lager[k])return lager[k];var S=128,o=LX.lw(S,S),c=o.getContext('2d');
  function f(m,z){return 'rgb('+col.map(function(v){return Math.max(0,Math.min(255,m>1?v+(255-v)*(m-1):v*m))|0}).join(',')+')'}
  var g=c.createRadialGradient(S*.36,S*.3,S*.03,S*.5,S*.5,S*.5);g.addColorStop(0,f(1.5));g.addColorStop(.28,f(1.12));g.addColorStop(.62,f(.72));g.addColorStop(.88,f(.38));g.addColorStop(1,f(.3));
  c.beginPath();c.arc(S/2,S/2,S/2-1,0,6.3);c.fillStyle=g;c.fill();c.save();c.clip();
  var w=c.createRadialGradient(S*.72,S*.8,0,S*.72,S*.8,S*.42);w.addColorStop(0,'rgba(255,240,215,.2)');w.addColorStop(1,'rgba(255,240,215,0)');c.fillStyle=w;c.fillRect(0,0,S,S);
  if(glanz){var s=c.createRadialGradient(S*.34,S*.27,0,S*.34,S*.27,S*.2);s.addColorStop(0,'rgba(255,255,255,'+glanz+')');s.addColorStop(.35,'rgba(255,255,255,'+glanz*.35+')');s.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=s;c.fillRect(0,0,S,S)}
  c.restore();return lager[k]=o};
// Lichtfleck zum Addieren
LX.add=function(){return LX.thema==='hell'?'multiply':'lighter'};
LX.glut=function(col){var hell=LX.thema==='hell',k='g'+col.join(',')+hell;if(lager[k])return lager[k];var o=LX.lw(128,128),c=o.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64),s=col.join(',');
  g.addColorStop(0,hell?'rgba('+s+',1)':'rgba(255,252,240,1)');g.addColorStop(.07,hell?'rgba('+s+',.95)':'rgba(255,248,226,.95)');g.addColorStop(.16,'rgba('+s+',.6)');g.addColorStop(.4,'rgba('+s+',.16)');g.addColorStop(1,'rgba('+s+',0)');c.fillStyle=g;c.fillRect(0,0,128,128);return lager[k]=o};
// Raum ohne Tafel: nur zuschneiden; am Ende läuft das Bild weich in den Seitengrund aus
LX.raum=function(K,F){var c=K.ctx;c.save();c.beginPath();c.rect(F.x0,F.y0,F.w,F.h);c.clip()};
LX.raumEnde=function(K,F){K.ctx.restore();LX.saum(K,F.x0,F.y0,F.w,F.h)};
// Lichtboden im hellen wie im dunklen Thema: weicher See aus Licht
LX.see=function(c,x,y,R,fl,a){c.save();c.translate(x,y);c.scale(1,fl||.22);var hell=LX.thema==='hell',g=c.createRadialGradient(0,0,0,0,0,R),s=hell?'255,255,255,':'222,178,104,';g.addColorStop(0,'rgba('+s+((a||1)*(hell?.85:.14))+')');g.addColorStop(1,'rgba('+s+'0)');c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,6.3);c.fill();c.restore()};
// Weicher Bodenschatten als Sprite (für viele kleine Körper)
LX.schatten=function(){var k='s'+LX.thema;if(lager[k])return lager[k];var o=LX.lw(96,96),c=o.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48),hell=LX.thema==='hell',s=hell?'70,52,28,':'0,0,0,';
  g.addColorStop(0,'rgba('+s+(hell?.5:.8)+')');g.addColorStop(.45,'rgba('+s+(hell?.26:.5)+')');g.addColorStop(1,'rgba('+s+'0)');c.fillStyle=g;c.fillRect(0,0,96,96);return lager[k]=o};
// Kugel mit Schatten auf dem Tisch; hl = Helligkeit 0..1 (dunkle und helle Fassung überblendet)
LX.koerper=function(c,x,y,rx,ry,col,hl,glanz){var s=LX.schatten();c.drawImage(s,x-rx*.75,y+ry*.45,rx*2.5,ry*1.1);var d=col.map(function(v){return v*.42|0});
  if(hl<1)c.drawImage(LX.kugel(d,glanz?glanz*.4:0),x-rx,y-ry,rx*2,ry*2);if(hl>0){c.globalAlpha=Math.min(1,hl);c.drawImage(LX.kugel(col,glanz),x-rx,y-ry,rx*2,ry*2);c.globalAlpha=1}};
})();
// ---- Englisch: Bilderseite mit ?l=en oder &l=en; Texte je Bereich in en.js (Titel, Fusstext, Etiketten, Wörter im Bild) ----
(function(){var LX=window.LX;LX.en=/[?&]l=en(&|$)/.test(location.search);LX.EN={S:{},T:{},R:[]};LX.fehlt={};
var merk={},nm=0;
LX.ue=function(s){if(!LX.en||typeof s!=='string')return s;var m=merk[s];if(m!==undefined)return m;var E=LX.EN,r=E.T[s],i;
  if(r===undefined)for(i=0;i<E.R.length;i++)if(E.R[i][0].test(s)){r=s.replace(E.R[i][0],E.R[i][1]);break}
  if(r===undefined){r=s;if(/[A-Za-zÄÖÜäöü]{3}/.test(s))LX.fehlt[s]=1}
  if(nm++>3000){merk={};nm=0}merk[s]=r;return r};
if(!LX.en)return;
var e0=LX.etikett;LX.etikett=function(K,txt,a){txt=LX.ue(txt);LX._roh=1;try{e0(K,txt,a)}finally{LX._roh=0}};
var P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(P)['fillText','strokeText','measureText'].forEach(function(n){var f=P[n];P[n]=function(s){if(!LX._roh&&typeof s==='string')arguments[0]=LX.ue(s);return f.apply(this,arguments)}});
var s0=LX.setze;LX.setze=function(n){s0(n);var w=document.getElementById('themawort');if(w)w.textContent=LX.thema==='hell'?'Dark':'Light'};
LX.zv='Central procedure';
LX.enFertig=function(){LX.szenen.forEach(function(q){var e=LX.EN.S[q.id];if(e){q.titel=e[0];q.fuss=e[1]}else LX.fehlt['Szene '+q.id]=1;if(LX.EN.W&&LX.EN.W[q.wer])q.wer=LX.EN.W[q.wer]});
  document.documentElement.lang='en';var A={zurueck:'Previous picture',weiter:'Next picture',thema:'Switch between light and dark'},k,el;
  for(k in A){el=document.getElementById(k);if(el)el.setAttribute('aria-label',A[k])}el=document.querySelector('nav');if(el)el.setAttribute('aria-label','Pictures')};
})();

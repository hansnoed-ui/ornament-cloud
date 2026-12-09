// Ruth Asawa: die Schlaufe, die in sich selbst eintritt. Eine hängende Form aus Drahtschlaufen wächst von oben, dreht sich langsam und wirft ihren Schatten auf den Grund.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'asawa',wer:'Ruth Asawa',titel:'Die Schlaufe, die in sich selbst eintritt',
 fuss:'Ein Draht, Schlaufe um Schlaufe von oben nach unten geführt: Die Form wölbt sich, zieht sich ein und trägt in ihrer Mitte eine zweite, kleinere, ohne Naht. Sie dreht sich langsam, ihr Schatten liegt daneben. Antippen lässt eine neue wachsen.',
 neu:function(K){var F,t0=null,seed=1,P=null;
  function plan(s){var r=LX.rng(s*17+3),n=3+(r()<.4?1:0),L=[],i;for(i=0;i<n;i++)L.push(.55+r()*.45);L[(n/2)|0]=1;return{n:n,L:L,in:(n/2)|0,tw:2.2+r()*1.2}}
  function rad(v){var x=v*P.n,k=Math.min(P.n-1,Math.floor(x)),f=x-k;return P.L[k]*(.1+.9*Math.pow(Math.sin(Math.PI*f),.62))}
  function rin(v){var a=(P.in+.2)/P.n,b=(P.in+.8)/P.n;if(v<a||v>b)return -1;return .42*Math.pow(Math.sin(Math.PI*(v-a)/(b-a)),.7)}
  function netz(c,cx,top,H,R,rot,g,fn,n,M,dx,dy,sk,eins){var fam,k,j,pf=new Path2D(),pb=new Path2D();
    for(fam=-1;fam<=1;fam+=2)for(k=0;k<n;k++){var th0=k/n*6.283+rot,lx=0,ly=0,lz=0,da=false;for(j=0;j<=M;j++){var v=j/M;if(v>g)break;var r=fn(v);if(r<0){da=false;continue}var th=th0+fam*v*P.tw*3.1,x=Math.cos(th)*r*R,z=Math.sin(th)*r*R,X=cx+dx+x*sk,Y=top+dy+v*H+z*.07;
        if(da){var p=(eins||z+lz>0)?pf:pb;p.moveTo(lx,ly);p.lineTo(X,Y)}lx=X;ly=Y;lz=z;da=true}}
    return[pf,pb]}
  return{bauen:function(){F=LX.feld(K);if(!P)P=plan(seed)},
   tippen:function(){},los:function(t,tipp){if(tipp){seed++;P=plan(seed);t0=t}},
   bild:function(t){var c=K.ctx;if(t0===null)t0=t;var tt=t-t0;if(!LX.ruhig&&tt>95){seed++;P=plan(seed);t0=t;tt=0}
    var g=LX.ruhig?1:ease(tt/13),aus=LX.ruhig?1:1-ease((tt-90)/5),m=F.m,hell=LX.thema==='hell',H=Math.min(F.h*.8,m*1.5),R=Math.min(m*.3,F.w*.27),top=F.y0+F.h*.1,cx=F.cx-m*.1,rot=LX.ruhig?.4:t*.2,sw=Math.sin(t*.23)*m*.008;
    // Schatten auf dem Seitengrund
    var S=netz(c,cx,top,H,R,rot+.5,g,rad,16,40,m*.36,m*.025,1.12,true),S2=netz(c,cx,top,H,R,rot+.5,g,rin,9,40,m*.36,m*.025,1.12,true);
    c.lineWidth=1.6;c.strokeStyle=LX.schf(.1*aus);c.stroke(S[0]);c.stroke(S2[0]);
    // Aufhängung
    c.strokeStyle=LX.rgba(LX.ELF,.35*aus);c.lineWidth=.6;c.beginPath();c.moveTo(cx,F.y0-6);c.lineTo(cx+sw,top);c.stroke();
    var A=netz(c,cx+sw,top,H,R,rot,g,rad,16,40,0,0,1,false),B=netz(c,cx+sw,top,H,R,-rot*1.3,g,rin,9,40,0,0,1,false),dr=hell?[98,74,34]:[222,178,104],li=hell?[160,124,58]:[255,232,180];
    c.lineCap='round';c.lineWidth=.7;c.strokeStyle=LX.rgba(dr,.28*aus);c.stroke(A[1]);
    c.strokeStyle=LX.rgba(dr,.4*aus);c.stroke(B[1]);c.lineWidth=.85;c.strokeStyle=LX.rgba(li,.85*aus);c.stroke(B[0]);
    c.lineWidth=.9;c.strokeStyle=LX.rgba(dr,.82*aus);c.stroke(A[0]);
    // Glanz: ein Streifen Licht auf der Vorderseite
    c.save();c.beginPath();c.rect(cx+sw-R*.55,top,R*.4,H);c.clip();c.strokeStyle=LX.rgba(li,(hell?.5:.6)*aus);c.lineWidth=.9;c.stroke(A[0]);c.restore();
    // wo der Draht gerade geführt wird
    if(g<1&&g>0){var v=g,r=rad(v);LX.schein(c,cx+sw,top+v*H,R*r*1.1+6,LX.GOLD,.16)}
    LX.etikett(K,g<1?'Schlaufe um Schlaufe':'Form in der Form',1)}}}});
})();

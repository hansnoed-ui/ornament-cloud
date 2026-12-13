// Eva Hesse: hängen lassen. Schnüre und Bahnen hängen von einer Linie, sacken durch und dunkeln nach; jede Hängung fällt anders aus.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'hesse',wer:'Eva Hesse',titel:'Hängen lassen',
 fuss:'Von einer Linie hängen Schnüre und dünne Bahnen aus einem weichen, gummiartigen Stoff. Niemand legt ihre Form fest: Sie geben unter dem eigenen Gewicht nach, sacken durch, verschlingen sich, und mit der Zeit werden sie dunkler. Die Form macht das Material, zusammen mit der Schwerkraft. Antippen hängt alles neu auf; es fällt jedes Mal anders.',
 neu:function(K){var F,S,t0=null,hin=-9,g0=0,R=[],B=[],saat=71;
  function haengen(t){var z=LX.rng(saat++),i;R=[];B=[];for(i=0;i<9;i++){var a=.06+z()*.6,b=a+.14+z()*.3;if(b>.96)b=.96;R.push({a:a,b:b,s:.25+z()*.55,w:z()*6.3,k:(z()-.5)*.5,d:z()*1.5})}
   for(i=0;i<4;i++)B.push({x:.1+i*.22+z()*.06,w:.1+z()*.06,l:.42+z()*.3,w2:z()*6.3,d:z()*2});g0=t}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){haengen(t);hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(t0===null){t0=t;haengen(LX.ruhig?t-30:t)}if(!LX.ruhig&&t-g0>26)haengen(t);
    var al=t-g0,x0=F.x0+F.w*.06,W=F.w*.88,yb=F.y0+F.h*.1,Hh=F.h*.8,alt=ease(al/22),hell=LX.thema==='hell';
    // Bahnen
    for(i=0;i<B.length;i++){var b=B[i],p=ease((al-b.d*.4)/7),L=Hh*b.l*(.55+.45*p),bx=x0+W*b.x,bw=W*b.w,col=LX.mix?null:null;
     var g=c.createLinearGradient(0,yb,0,yb+L);var cr=[LX.mix(LX.GOLD[0],hell?92:120,alt),LX.mix(LX.GOLD[1],hell?66:86,alt),LX.mix(LX.GOLD[2],hell?40:60,alt)].map(Math.round);
     g.addColorStop(0,LX.rgba(cr,.2));g.addColorStop(1,LX.rgba(cr,.5+.2*alt));c.fillStyle=g;c.beginPath();c.moveTo(bx,yb);c.lineTo(bx+bw,yb);
     for(j=0;j<=12;j++){var u=1-j/12,sw=Math.sin(u*7+b.w2+t*.25)*bw*.07*p;c.lineTo(bx+bw*u+sw*.3,yb+L+Math.sin(u*3.1416)*bw*.5*p+Math.sin(u*9+b.w2)*4*p)}c.closePath();c.fill();
     c.strokeStyle=LX.rgba(cr,.55);c.lineWidth=1;for(j=1;j<4;j++){c.beginPath();c.moveTo(bx+bw*j/4,yb);c.quadraticCurveTo(bx+bw*j/4+Math.sin(b.w2+j)*bw*.12*p,yb+L*.5,bx+bw*j/4+Math.sin(b.w2*2+j)*bw*.08*p,yb+L);c.stroke()}}
    // Schnüre
    for(i=0;i<R.length;i++){var r=R[i],q=ease((al-r.d*.5)/9),ax=x0+W*r.a,bx2=x0+W*r.b,sag=Hh*r.s*(.18+.82*q),sw2=Math.sin(t*.4+r.w)*5*q;
     c.strokeStyle=LX.rgba(i%3===0?LX.ROT:LX.ELF,.85);c.lineWidth=i%3===0?1.8:1.2;c.lineCap='round';c.beginPath();c.moveTo(ax,yb);
     c.bezierCurveTo(ax+(bx2-ax)*(.1+r.k*q)+sw2,yb+sag*1.3,bx2-(bx2-ax)*(.1-r.k*q)+sw2,yb+sag*1.35,bx2,yb);c.stroke()}
    c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=2;c.beginPath();c.moveTo(x0-4,yb);c.lineTo(x0+W+4,yb);c.stroke();
    LX.etikett(K,t-hin<2.2?'Neu aufgehängt':(al<9?'Es gibt nach':'Es sackt und dunkelt nach'),1)}}}});
})();

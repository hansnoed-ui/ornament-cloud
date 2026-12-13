// Ada Lovelace: rechnen wie weben. Lochkarten ziehen vorbei, das Muster wächst Zeile um Zeile.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'lovelace',wer:'Ada Lovelace',titel:'Rechnen wie weben',
 fuss:'Oben ziehen Lochkarten vorbei, unten wächst Zeile um Zeile ein Muster. So steuerte man damals Webstühle. 1843 beschrieb die Mathematikerin eine geplante Rechenmaschine, die mit solchen Karten arbeiten sollte, und sah weiter als ihr Erfinder: Was Zahlen verarbeitet, kann auch Töne oder Bilder ordnen, wenn man die Regeln kennt. Antippen wechselt die Karten.',
 neu:function(K){var F,S,u,M,tl=null,hin=-9,R=[],n=0,va=0,ph=0,NC=22,gelegt=false;
  function bits(r,v){var b=[],c,x;for(c=0;c<NC;c++){if(v===0)x=(Math.abs((c+r)%12-6)+Math.abs((c-r+1200)%12-6))%4<2;else if(v===1)x=(c+2*r)%5<2;else x=(c*r+c+r)%7<3;b.push(x?1:0)}return b}
  function reihe(t){R.push({b:bits(n,va),g:t});n++;while(R.length>M)R.shift()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);u=F.w/(NC+1);M=Math.max(4,Math.floor(F.h*.7/u));while(R.length>M)R.shift()},
   tippen:function(){},los:function(t,tipp){if(tipp){va=(va+1)%3;hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null){tl=t;if(LX.ruhig)for(i=0;i<M;i++)reihe(t-9)}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;
    if(!LX.ruhig){ph+=dt;if(ph>=.5&&!gelegt){reihe(t);gelegt=true}if(ph>=1.1){ph-=1.1;gelegt=false}}
    var q=ph/1.1,x0=F.cx-NC*u/2,kh=F.h*.11,ky=F.y0+F.h*.03,dx=q<.32?(1-ease(q/.32))*F.w*.55:(q>.72?-ease((q-.72)/.28)*F.w*.55:0),ka=q<.32?ease(q/.32):(q>.72?1-ease((q-.72)/.28):1),B=bits(gelegt?n-1:n,va);
    // Karte
    c.save();c.translate(dx,0);c.globalAlpha=ka;c.fillStyle=LX.rgba(LX.ELF,.1);c.strokeStyle=LX.rgba(LX.ELF,.6);c.lineWidth=1;c.beginPath();c.rect(x0-u*.4,ky,NC*u+u*.8,kh);c.fill();c.stroke();
    for(j=0;j<NC;j++){if(B[j]){c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(x0+(j+.5)*u,ky+kh*.5,u*.3,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.GOLD,.9);c.stroke()}}c.restore();c.globalAlpha=1;
    var yW=F.y0+F.h*.22;c.lineCap='round';
    // Fäden von der Karte zur neuen Zeile
    if(q>.36&&q<.72&&R.length){var fa=Math.sin((q-.36)/.36*3.1416),yz=yW+(R.length-1)*u+u/2;c.strokeStyle=LX.rgba(LX.GOLD,.4*fa);c.lineWidth=.8;c.beginPath();for(j=0;j<NC;j++)if(B[j]){c.moveTo(x0+(j+.5)*u,ky+kh*.5);c.lineTo(x0+(j+.5)*u,yz)}c.stroke()}
    for(i=0;i<R.length;i++){var r=R[i],y=yW+i*u+u/2,ag=t-r.g,a=ease(ag/.4),gl=Math.max(0,1-ag/1.6);
      c.strokeStyle=LX.rgba(LX.ELF,.3*a);c.lineWidth=u*.3;c.beginPath();for(j=0;j<NC;j++)if(!r.b[j]){var x=x0+(j+.5)*u;c.moveTo(x-u*.34,y);c.lineTo(x+u*.34,y)}c.stroke();
      c.strokeStyle=LX.rgba(LX.ROT,.95*a);c.lineWidth=u*.46;c.beginPath();for(j=0;j<NC;j++)if(r.b[j]){var x2=x0+(j+.5)*u;c.moveTo(x2,y-u*.34);c.lineTo(x2,y+u*.34)}c.stroke();
      if(gl>0){c.strokeStyle=LX.rgba(LX.GOLD,.8*gl);c.lineWidth=u*.46;c.beginPath();for(j=0;j<NC;j++)if(r.b[j]){var x3=x0+(j+.5)*u;c.moveTo(x3,y-u*.34);c.lineTo(x3,y+u*.34)}c.stroke()}}
    LX.etikett(K,t-hin<2.4?'Andere Karten, anderes Muster':'Karte '+Math.max(1,n)+': eine Zeile mehr',1)}}}});
})();

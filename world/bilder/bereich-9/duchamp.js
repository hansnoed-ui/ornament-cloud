// Marcel Duchamp: den Zufall zum Mass nehmen. Ein gerader Faden fällt, bleibt krumm liegen, und nach ihm wird ein Lineal geschnitten.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'duchamp',wer:'Marcel Duchamp',titel:'Den Zufall zum Mass nehmen',
 fuss:'Ein gerader Faden, einen Meter lang, fällt aus einem Meter Höhe und bleibt liegen, wie er will. Der Künstler machte das 1913 dreimal, klebte die Fäden fest und liess nach jeder Kurve ein Holzlineal schneiden. So hatte er drei neue Masse, jedes einen Meter lang und jedes anders krumm. Der Zufall wird hier nicht ausgestellt, sondern aufbewahrt und weiterverwendet wie ein Werkzeug. Antippen lässt den nächsten Faden fallen.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,off=0,D=5,T=19;
  function kurve(k,rund){var r=LX.rng(31+k*7+rund*53),a=[r()-.5,r()-.5,r()-.5],p=[r()*6,r()*6,r()*6];return function(u){return a[0]*Math.sin(u*3.1+p[0])+a[1]*.7*Math.sin(u*6.3+p[1])+a[2]*.35*Math.sin(u*11+p[2])}}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},
   los:function(t,tipp){if(tipp){var zz=(tt+off)%T,nb=zz<2*D+.01?(Math.floor(zz/D)+1)*D:T;off+=nb-zz;hin=t}},
   bild:function(t){var c=K.ctx,k,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=16.5;else tt+=dt;
    var z=tt+off,rund=Math.floor(z/T),zz=z%T,x0=F.x0+F.w*.1,x1=F.x0+F.w*.9,ys=F.y0+F.h*.05,aus=zz>T-1.2?1-ease((zz-(T-1.2))/1.2):1;c.lineCap='round';c.lineJoin='round';c.save();c.globalAlpha=aus;
    // der gespannte Faden oben, wartet
    var kk=Math.min(2,Math.floor(zz/D));if(zz<3*D&&zz-kk*D<.25||zz>=3*D){}
    c.strokeStyle=LX.rgba(LX.ELF,.22);c.lineWidth=1;c.setLineDash([2,6]);c.beginPath();c.moveTo(x0,ys);c.lineTo(x1,ys);c.stroke();c.setLineDash([]);
    for(k=0;k<3;k++){var zk=zz-k*D;if(zk<0)continue;var p=ease(zk/1.7),f=kurve(k,rund),yk=F.y0+F.h*(.3+.25*k),y=LX.mix(ys,yk,p*p),amp=S*.11*p,q=ease((zk-2.3)/1.8),N=40,P=[];
      for(j=0;j<=N;j++){var u=j/N,fl=Math.sin(u*9+tt*7+k)*(1-p)*p*10;P.push([LX.mix(x0,x1,u)+f(u+.37)*amp*.35,y+f(u)*amp+fl])}
      if(q>0){var yb=yk+S*.1;c.beginPath();c.moveTo(P[0][0],P[0][1]+6);for(j=1;j<=N;j++)c.lineTo(P[j][0],P[j][1]+6);c.lineTo(P[N][0],yb);c.lineTo(P[0][0],yb);c.closePath();c.fillStyle=LX.rgba(LX.ROT,.14*q);c.fill();c.strokeStyle=LX.rgba(LX.ROT,.75*q);c.lineWidth=1.2;c.stroke();
        c.strokeStyle=LX.rgba(LX.ROT,.5*q);c.lineWidth=1;c.beginPath();for(j=1;j<10;j++){var xm=LX.mix(P[0][0],P[N][0],j/10);c.moveTo(xm,yb);c.lineTo(xm,yb-(j%5===0?9:5))}c.stroke()}
      c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=1.8;c.beginPath();c.moveTo(P[0][0],P[0][1]);for(j=1;j<=N;j++)c.lineTo(P[j][0],P[j][1]);c.stroke();
      if(p>=1&&zk<3){var bl=1-ease((zk-1.7)/1.3);LX.schein(c,P[N>>1][0],P[N>>1][1],S*.12,LX.GOLD,.45*bl)}}
    c.restore();var zc=zz-kk*D;
    LX.etikett(K,t-hin<1.6?'Der nächste Faden fällt':(zz>=3*D?'Drei Zufälle, drei Lineale':(zc<1.7?'Faden '+(kk+1)+' von 3 fällt':(zc<2.6?'Er bleibt liegen, wie er will':'Nach ihm wird ein Lineal geschnitten'))),1)}}}});
})();

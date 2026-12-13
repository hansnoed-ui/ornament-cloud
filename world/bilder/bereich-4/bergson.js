// Henri Bergson: die Dauer. Oben die Zeit der Uhr als einzelne Perlen, unten die gelebte Zeit als ein Band, das fliesst und sein Vorher mitträgt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'bergson',wer:'Henri Bergson',titel:'Die Dauer',
 fuss:'Oben die Zeit der Uhr: gleiche Perlen, eine nach der anderen, jede für sich. Unten die gelebte Zeit: ein Band, das fliesst und in dem das Vorher noch mitschwingt. Dann gehen die Perlen im Band auf. Wer die Dauer zerschneidet, hat sie schon verloren. Antippen wechselt.',
 neu:function(K){var F,t0=null,tl=null,e=0,zw=null,N=10;
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp)zw={z:e>.5?0:1,t:t}},
   bild:function(t){var c=K.ctx,i,k;if(t0===null)t0=t;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var tt=Math.max(0,t-t0)%24,ziel=LX.ruhig?0:(tt>10&&tt<21?1:0);if(zw){if(t-zw.t<7)ziel=zw.z;else zw=null}
    e+=(ziel-e)*Math.min(1,dt*1.3);var m=F.m,yo=F.cy-F.h*.26,yu=F.cy+F.h*.14,x0=F.x0+F.w*.06,W=F.w*.88,amp=F.h*.085,tick=Math.floor(t/.8)%N,tf=(t/.8)%1,E=ease(e);
    function band(x,tz){return yu+Math.sin(x*.021-tz*.9)*amp+Math.sin(x*.012+tz*.55)*amp*.6}
    // das Band mit seinem Nachklang
    for(k=6;k>=0;k--){var tz=t-k*.42,a=(k?.1:.5+.4*E)*(1-k/8),th=(5+3*Math.sin(t*.4))*(1+E*.5)+k*3.2;c.fillStyle=LX.rgba(LX.ROT,a);c.beginPath();for(i=0;i<=40;i++){var x=x0+W*i/40,y=band(x,tz)-th*(.35+.65*i/40);if(i)c.lineTo(x,y);else c.moveTo(x,y)}for(i=40;i>=0;i--){var x2=x0+W*i/40;c.lineTo(x2,band(x2,tz)+th*(.35+.65*i/40))}c.closePath();c.fill()}
    LX.schein(c,x0+W,band(x0+W,t),30,LX.ROT,.3);
    // die Perlen der Uhr
    c.strokeStyle=LX.rgba(LX.ELF,.25*(1-E));c.lineWidth=.6;c.beginPath();c.moveTo(x0,yo);c.lineTo(x0+W,yo);c.stroke();
    var R=Math.min(m*.035,W/N*.3);for(i=0;i<N;i++){var px=x0+W*(i+.5)/N,py=LX.mix(yo,band(px,t),E),an=i===tick?1-tf*.6:i<tick?.35:.12;c.globalAlpha=1-E*.92;LX.koerper(c,px,py,R,R,[214,206,190],an,.7);c.globalAlpha=1;if(i===tick&&E<.5)LX.schein(c,px,py,R*3,LX.GOLD,.35*(1-tf)*(1-E*2))}
    c.save();c.fillStyle=LX.rgba(LX.ELF,.6);c.font='500 11px "Barlow Condensed",sans-serif';try{c.letterSpacing='3px'}catch(q){}c.globalAlpha=1-E;c.fillText('UHR',x0,yo-R-14);c.globalAlpha=1;c.fillText('DAUER',x0,yu+amp*1.9+24);c.restore();
    LX.etikett(K,E<.5?'Gemessen und gelebt':'Die Perlen gehen im Band auf',Math.abs(E-.5)*2)}}}});
})();

// Marina Abramović: gegenübersitzen. Ein Punkt bleibt, das Gegenüber wechselt; jede Begegnung legt einen Ring um den bleibenden Punkt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'abramovic',wer:'Marina Abramović',titel:'Gegenübersitzen',
 fuss:'Zwei Stühle, zwei Punkte, dazwischen nur der Blick. Der eine Punkt bleibt, zweieinhalb Monate lang. Der andere steht nach einer Weile auf, und jemand Neues setzt sich. Die Form ist immer dieselbe; den Unterschied macht, wer gegenübersitzt. Jede Begegnung legt einen feinen Ring um den, der bleibt. Antippen lässt die nächste Person Platz nehmen.',
 neu:function(K){var F,t0=null,hin=-9,n=0,dauer=5,r=LX.rng(9),von=0;
  function naechst(t){n++;t0=t;dauer=3.6+r()*5.5;von=r()}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp){naechst(t);hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null){t0=t;n=1}var tt=LX.ruhig?3:t-t0;if(tt>dauer+2.2)naechst(t),tt=0;
    var ax=F.cx-F.m*.2,bx=F.cx+F.m*.2,y=F.cy,kommt=ease(tt/1.5),geht=ease((tt-dauer)/1.6),da=kommt*(1-geht);
    // Ringe um die Bleibende
    var NR=Math.min(n-1+ (da>.9?1:0),46);c.lineWidth=1;for(i=0;i<NR;i++){var rr=F.m*.05+i*F.m*.0075;c.strokeStyle=LX.rgba(LX.ROT,.14+.3*(i===NR-1?da:0)+.1*(i/Math.max(1,NR)));c.beginPath();c.arc(ax,y,rr,0,6.3);c.stroke()}
    // der Blick
    if(da>0){var px=LX.mix(F.x0+F.w+20,bx,kommt)+geht*F.m*.1,py=y+geht*F.m*.34+ (1-kommt)*(von-.5)*F.m*.5;
      if(da>.5){var s=(da-.5)*2,g=c.createLinearGradient(ax,0,bx,0);g.addColorStop(0,LX.rgba(LX.GOLD,.9*s));g.addColorStop(.5,LX.rgba(LX.GOLD,(.45+.25*Math.sin(t*1.3))*s));g.addColorStop(1,LX.rgba(LX.GOLD,.9*s));c.strokeStyle=g;c.lineWidth=1.4;c.beginPath();c.moveTo(ax+8,y);c.lineTo(bx-7,y);c.stroke();var w=(t*.22)%1;LX.schein(c,LX.mix(ax,bx,w),y,7,LX.GOLD,.55*s);LX.schein(c,LX.mix(bx,ax,(w+.5)%1),y,7,LX.GOLD,.55*s)}
      c.fillStyle=LX.rgba(LX.ELF,.9*(1-geht));c.beginPath();c.arc(px,py,5,0,6.3);c.fill()}
    // die zwei Stühle: kurze Striche
    c.strokeStyle=LX.rgba(LX.ELF,.3);c.lineWidth=1;c.beginPath();c.moveTo(ax-9,y+12);c.lineTo(ax+9,y+12);c.moveTo(bx-9,y+12);c.lineTo(bx+9,y+12);c.stroke();
    LX.schein(c,ax,y,22,LX.GOLD,.3);c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(ax,y,6,0,6.3);c.fill();
    LX.etikett(K,t-hin<2?'Jemand Neues setzt sich':da>.9?'Begegnung '+n+' von 1545':geht>0?'Der Stuhl wird frei':'Begegnung '+n,1)}}}});
})();

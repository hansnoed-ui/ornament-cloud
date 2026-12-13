// Gloria Anzaldúa: auf der Grenze wohnen. Ein Strich öffnet sich zu einem Streifen, in dem zwei Seiten ineinanderlaufen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'anzaldua',wer:'Gloria Anzaldúa',titel:'Auf der Grenze wohnen',
 fuss:'Erst ist die Grenze ein Strich zwischen zwei Seiten. Dann öffnet sie sich zu einem Streifen, in dem beide Seiten ineinanderlaufen, und jemand lebt darin. Die Dichterin wuchs in Texas an der Grenze zu Mexiko auf. 1987 schrieb sie darüber ein Buch in mehreren Arten Englisch und Spanisch, halb Aufsatz, halb Gedicht. Antippen macht den Streifen breiter.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,bon=0,bw=1;
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){bon+=.1;if(bon>.34)bon=0;hin=t}},
   bild:function(t){var c=K.ctx,i,y,x;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig){tt=12;bw=F.w*.3}else tt+=dt;
    var ziel=F.w*(.3*ease((tt-.6)/8)+bon)+1;bw+=(ziel-bw)*Math.min(1,dt*3);var bl=F.cx-bw/2,br=F.cx+bw/2,y0=F.y0,y1=F.y0+F.h,off=ease((bw-4)/30);
    LX.raum(K,F);c.lineCap='round';
    c.strokeStyle=LX.rgba(LX.ELF,.24);c.lineWidth=1;c.beginPath();for(x=F.x0+4;x<bl-3;x+=9){c.moveTo(x,y0);c.lineTo(x,y1)}for(y=y0+4;y<y1;y+=9){c.moveTo(br+3,y);c.lineTo(F.x0+F.w,y)}c.stroke();
    if(off>0){c.strokeStyle=LX.rgba(LX.ELF,.1*off);c.beginPath();for(x=bl+4;x<br;x+=9){c.moveTo(x,y0);c.lineTo(x,y1)}for(y=y0+4;y<y1;y+=9){c.moveTo(bl,y);c.lineTo(br,y)}c.stroke();
      var n=Math.max(2,Math.round(bw/13));for(i=0;i<n;i++){c.strokeStyle=LX.rgba(i%2?LX.GOLD:LX.ROT,.8*off);c.lineWidth=1.6;c.beginPath();for(y=y0;y<=y1;y+=8){x=bl+bw*(i+.5)/n+Math.sin(y*.03+tt*.5+i*1.7)*Math.min(bw*.3,11);if(y===y0)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}
      var px=F.cx+Math.sin(tt*.4)*bw*.3,py=F.cy+Math.sin(tt*.27)*F.h*.36;LX.schein(c,px,py,20,LX.GOLD,.85*off);c.fillStyle=LX.rgba(LX.ELF,off);c.beginPath();c.arc(px,py,4.6,0,6.3);c.fill()}
    if(off<1){c.strokeStyle=LX.rgba(LX.ELF,.9*(1-off));c.lineWidth=1.6;c.beginPath();c.moveTo(F.cx,y0);c.lineTo(F.cx,y1);c.stroke()}
    LX.raumEnde(K,F);
    LX.etikett(K,t-hin<2.2?(bon?'Der Streifen wird breiter':'Wieder schmal'):(off<.5?'Die Grenze: ein Strich':'Ein Streifen, in dem jemand wohnt'),1)}}}});
})();

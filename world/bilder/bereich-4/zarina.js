// Zarina: Grundrisse drucken. Haus um Haus wird als Holzschnitt abgedruckt; ein goldener Faden näht die Orte aneinander.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'zarina',wer:'Zarina',titel:'Grundrisse drucken',
 fuss:'Ein Grundriss wird abgedruckt, mit der Maserung des Holzes. Dann der nächste, an einem anderen Ort. Ein goldener Faden näht die Häuser aneinander. So wird aus vielen verlassenen Wohnungen ein einziger Weg: Zuhause ist, was man mitnimmt. Antippen druckt das nächste Haus.',
 neu:function(K){var F,t0=null,P=[],ORT=['Aligarh','Bangkok','Paris','Tokio','New York'],S,D=3.3,
   POS=[[-.27,-.36],[.25,-.2],[-.22,.02],[.27,.2],[-.2,.38]];
  function plan(seed,s,ink){var o=LX.lw(s*K.D,s*K.D),c=o.getContext('2d'),r=LX.rng(seed),i;c.scale(K.D,K.D);var w=s*(.62+r()*.3),h=s*(.62+r()*.3),x=(s-w)/2,y=(s-h)/2;
    c.strokeStyle='rgb('+ink.join(',')+')';c.lineWidth=3.2;c.lineCap='square';c.beginPath();
    var tx=x+w*(.25+r()*.5);c.moveTo(tx+9,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.lineTo(x,y);c.lineTo(tx-5,y);c.stroke();
    c.lineWidth=2.2;c.beginPath();var vx=x+w*(.35+r()*.3),hy=y+h*(.35+r()*.3);c.moveTo(vx,y);c.lineTo(vx,hy-8);c.moveTo(vx,hy+4);c.lineTo(vx,y+h);
    if(r()<.8){c.moveTo(x,hy);c.lineTo(vx-10,hy)}if(r()<.7){c.moveTo(vx+8,hy+h*.12);c.lineTo(x+w,hy+h*.12)}c.stroke();
    c.fillStyle='rgb('+ink.join(',')+')';if(r()<.6)c.fillRect(vx+w*.08,y+h*.1,w*.12,w*.12);
    // Maserung: feine helle Züge nehmen Farbe weg
    c.globalCompositeOperation='destination-out';c.strokeStyle='rgba(0,0,0,.62)';c.lineWidth=.7;c.beginPath();for(i=0;i<34;i++){var yy=i/34*s+r()*3,ph=r()*6;c.moveTo(0,yy);for(var xx=0;xx<=s;xx+=6)c.lineTo(xx,yy+Math.sin(xx*.05+ph)*1.6)}c.stroke();
    c.fillStyle='rgba(0,0,0,.5)';for(i=0;i<70;i++)c.fillRect(r()*s,r()*s,1.1,1.1);return o}
  return{bauen:function(){F=LX.feld(K);S=F.m*.3;var ink=LX.thema==='hell'?[24,22,20]:[236,228,212];for(var i=0;i<5;i++)P[i]=plan(i*9+4,S,ink)},
   tippen:function(){},los:function(t,tipp){if(tipp&&t0!==null){var tt=t-t0;t0-=D-(tt%D)}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?22:Math.max(0,t-t0)%(5*D+9),aus=tt>5*D+6.5?1-ease((tt-5*D-6.5)/2.5):1,sy=Math.min(1,F.h/F.m*.9),jetzt=Math.min(4,Math.floor(tt/D));
    function ort(i){return[F.cx+POS[i][0]*F.m,F.cy+POS[i][1]*F.m*sy]}
    c.globalAlpha=aus;
    // Faden
    c.strokeStyle=LX.rgba(LX.GOLD,1);c.lineWidth=1.3;c.setLineDash([5,4]);c.lineCap='butt';
    for(i=1;i<5;i++){var f=ease((tt-i*D+.3)/1.3);if(f<=0)continue;var a=ort(i-1),b=ort(i),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2-14;c.beginPath();c.moveTo(a[0],a[1]);var n=18,k;for(k=1;k<=n*f;k++){var u=k/n,x=(1-u)*(1-u)*a[0]+2*u*(1-u)*mx+u*u*b[0],y=(1-u)*(1-u)*a[1]+2*u*(1-u)*my+u*u*b[1];c.lineTo(x,y)}c.stroke()}
    c.setLineDash([]);
    for(i=0;i<5;i++){var e=ease((tt-i*D-.5)/1.5);if(e<=0)continue;var p=ort(i);c.save();c.beginPath();c.rect(p[0]-S/2,p[1]-S/2,S*e,S);c.clip();c.globalAlpha=aus*(.55+.45*e);c.drawImage(P[i],p[0]-S/2,p[1]-S/2,S,S);c.restore();
      if(e<1){c.strokeStyle=LX.rgba(LX.ELF,.35);c.lineWidth=1;c.beginPath();c.moveTo(p[0]-S/2+S*e,p[1]-S/2);c.lineTo(p[0]-S/2+S*e,p[1]+S/2);c.stroke()}}
    c.globalAlpha=1;LX.etikett(K,'Haus '+(jetzt+1)+' · '+ORT[jetzt],aus)}}}});
})();

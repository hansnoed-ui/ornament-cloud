// Elaine Scarry: ein Ding als Antwort auf einen Schmerz. Eine Linie zittert unter einem Gewicht; darunter wächst eine Form, die es aufnimmt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'scarry',wer:'Elaine Scarry',titel:'Ein Ding als Antwort auf einen Schmerz',
 fuss:'Eine Linie, auf die ein Gewicht drückt. Sie biegt sich und zittert. Darunter wächst aus wenigen Strichen eine einfache Form, die das Gewicht aufnimmt: Die Linie richtet sich auf und wird ruhig. So lassen sich Dinge lesen, ein Stuhl etwa oder ein Mantel: als Antwort auf etwas, das ein Körper nicht allein tragen soll. Antippen legt ein neues Gewicht auf.',
 neu:function(K){var F,S,t0=null,hin=-9,n=0;
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){t0=t;n++;hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?14:(t-t0)%22,last=ease(tt/1.6)*(1-ease((tt-19)/2)),bau=ease((tt-5)/6)*(1-ease((tt-19.5)/2)),ruh=bau,zit=last*(1-ruh);
    var xa=F.x0+F.w*.14,xb=F.x0+F.w*.86,y=F.cy-S*.05,sag=S*.2*last*(1-ruh*.92),gx=F.cx+(n%3-1)*F.w*.1,P=[];
    for(i=0;i<=40;i++){var u=i/40,x=LX.mix(xa,xb,u),d=(x-gx)/(F.w*.3),yy=y+sag*Math.exp(-d*d*2.2)+Math.sin(u*40+t*31)*2.6*zit*Math.exp(-d*d)+Math.sin(u*17-t*23)*1.6*zit;P.push([x,yy])}
    var gy=y+sag-S*.055;
    // die Stütze
    if(bau>0){var by=y+S*.012,fu=y+S*.3,w=F.w*.17,Sg=[[gx-w,fu,gx-w,by+8],[gx+w,fu,gx+w,by+8],[gx-w*1.15,by+8,gx+w*1.15,by+8],[gx-w,fu-S*.1,gx+w,fu-S*.1]];c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=2.6;c.lineCap='round';
     for(i=0;i<4;i++){var q=ease(bau*4-i);if(q<=0)continue;c.beginPath();c.moveTo(Sg[i][0],Sg[i][1]);c.lineTo(LX.mix(Sg[i][0],Sg[i][2],q),LX.mix(Sg[i][1],Sg[i][3],q));c.stroke()}LX.schein(c,gx,by+8,F.w*.2,LX.ROT,.18*bau)}
    c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=2.2;c.lineJoin='round';c.lineCap='round';c.beginPath();for(i=0;i<P.length;i++){if(i)c.lineTo(P[i][0],P[i][1]);else c.moveTo(P[i][0],P[i][1])}c.stroke();
    c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(xa,P[0][1],3,0,6.3);c.arc(xb,P[40][1],3,0,6.3);c.fill();
    // das Gewicht
    var fy=LX.mix(F.y0-20,gy,ease(tt/1.4))-ease((tt-19)/2)*S*.5,r=S*.055;if(tt<21){if(zit>.05){c.strokeStyle=LX.rgba(LX.GOLD,.5*zit);c.lineWidth=1;for(i=0;i<3;i++){c.beginPath();c.arc(gx,fy,r+6+i*7+((t*14)%7),0,6.3);c.stroke()}}
     LX.schein(c,gx,fy,r*2.4,LX.GOLD,.3);c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(gx,fy,r,0,6.3);c.fill();c.fillStyle=LX.rgba(LX.GOLD,.85);c.beginPath();c.arc(gx,fy,r,0,6.3);c.fill()}
    LX.etikett(K,t-hin<2.2?'Ein neues Gewicht':(tt<5?'Die Last drückt':(tt<11?'Etwas wird gebaut':(tt<19?'Das Ding trägt mit':'Die Last ist fort'))),1)}}}});
})();

// Geeta Kapur: mehrere Uhren. Zeitlinien mit je eigenem Anfang; ein senkrechter Faden geht durch alle.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kapur',wer:'Geeta Kapur',titel:'Die Frage umstellen',
 fuss:'Lange galt eine einzige Zeitlinie: Die moderne Kunst beginnt an einem Ort, alle anderen kommen später. Hier kommen weitere Linien dazu, jede mit ihrem eigenen Anfang. Der senkrechte Faden geht durch alle und trifft die Anfänge zu verschiedenen Zeiten. Antippen fügt eine Linie hinzu.',
 neu:function(K){var F,t0=null,hin=-9,nz=0,L=[],M=[.3,.62,.16,.78,.46,.88,.56],MAX=7;
  function dazu(t){L.push({g:t,y:null,m:M[L.length]})}
  return{bauen:function(){F=LX.feld(K);for(var i=0;i<L.length;i++)L[i].y=null},tippen:function(){},
   los:function(t,tipp){if(tipp){if(L.length>=MAX)L.length=1;else dazu(t);nz=t+3.4;hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null){t0=t;dazu(t-2);nz=t+2.2;if(LX.ruhig)while(L.length<5)dazu(t-9)}
    var tt=LX.ruhig?4.5:Math.max(0,t-t0),n=L.length,aus=1;
    if(!LX.ruhig){if(n<MAX&&t>nz){dazu(t);nz=t+(L.length>=MAX?8:3.2)}else if(n>=MAX){aus=1-ease((t-(nz-1.2))/1.2);if(t>nz){L.length=1;nz=t+3.2}}}
    n=L.length;var gap=Math.min(F.h*.14,F.h*.84/n),xa=F.x0+F.w*.05,xb=F.x0+F.w*.95,sx=xa+(xb-xa)*((tt/9)%1);
    for(i=0;i<n;i++){var l=L[i],ty=F.cy+(i-(n-1)/2)*gap;l.y=l.y===null?ty:l.y+(ty-l.y)*.08;var p=ease((t-l.g)/1.3),al=(i?aus:1),mx=xa+(xb-xa)*l.m,gl=Math.exp(-Math.pow((sx-mx)/(F.w*.045),2));
     c.strokeStyle=LX.rgba(i?LX.ELF:LX.ROT,(i?.45:.9)*al);c.lineWidth=i?1:1.6;c.beginPath();c.moveTo(xa,l.y);c.lineTo(xa+(xb-xa)*p,l.y);c.stroke();
     for(var k=1;k<10;k++){var kx=xa+(xb-xa)*k/10;if(kx<xa+(xb-xa)*p){c.strokeStyle=LX.rgba(LX.ELF,.25*al);c.beginPath();c.moveTo(kx,l.y-3);c.lineTo(kx,l.y+3);c.stroke()}}
     if(p>l.m){LX.schein(c,mx,l.y,10+gl*16,LX.GOLD,(.3+gl*.6)*al);c.fillStyle=LX.rgba(LX.GOLD,al);c.beginPath();c.arc(mx,l.y,3.2+gl*1.6,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.GOLD,.8*al);c.lineWidth=1.2;c.beginPath();c.moveTo(mx,l.y-9);c.lineTo(mx,l.y+9);c.stroke()}}
    var g=c.createLinearGradient(0,F.y0,0,F.y0+F.h);g.addColorStop(0,LX.rgba(LX.ELF,0));g.addColorStop(.2,LX.rgba(LX.ELF,.6));g.addColorStop(.8,LX.rgba(LX.ELF,.6));g.addColorStop(1,LX.rgba(LX.ELF,0));c.strokeStyle=g;c.lineWidth=1;c.beginPath();c.moveTo(sx,F.y0+F.h*.04);c.lineTo(sx,F.y0+F.h*.96);c.stroke();
    LX.etikett(K,t-hin<2.2?(n===1?'Wieder eine einzige Uhr':'Noch eine Uhr'):(n===1?'Eine Zeitlinie, ein Anfang':n+' Zeitlinien, '+n+' Anfänge'),1)}}}});
})();

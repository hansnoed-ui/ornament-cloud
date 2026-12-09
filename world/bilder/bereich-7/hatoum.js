// Mona Hatoum: ein Ding vergrössern, bis es droht. Eine kleine gelochte Fläche wächst, klappt auf und überragt den Menschen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'hatoum',wer:'Mona Hatoum',titel:'Ein Ding vergrössern, bis es droht',
 fuss:'Eine kleine Fläche mit regelmässigen Löchern, wie man sie aus der Küche kennt. Daneben ein schmaler Strich als Mass für einen Menschen. Die Fläche wächst, klappt auf wie eine spanische Wand und überragt den Strich. An der Form ändert sich nichts, nur an der Grösse: Jetzt sind die Löcher Schneiden. Antippen stellt das Ding wieder klein hin.',
 neu:function(K){var F,S,t0=null,hin=-9;
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){t0=t-.2;hin=t}},
   bild:function(t){var c=K.ctx,i,j,k;if(t0===null)t0=t;var tt=LX.ruhig?12:(t-t0)%24,g=ease((tt-1.5)/9)*(1-ease((tt-21)/2.5)),u=LX.mix(.16,1,g),auf=ease((tt-3)/7)*(1-ease((tt-21)/2.5));
    var bod=F.y0+F.h*.9,mh=F.h*.36,mx=F.x0+F.w*.16,Hh=F.h*.8*u,pw=F.w*.21*u,ox=F.x0+F.w*.36+(1-u)*F.w*.12;
    c.strokeStyle=LX.rgba(LX.ELF,.25);c.lineWidth=1;c.beginPath();c.moveTo(F.x0+F.w*.04,bod);c.lineTo(F.x0+F.w*.96,bod);c.stroke();
    c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(mx,bod);c.lineTo(mx,bod-mh+9);c.stroke();c.beginPath();c.arc(mx,bod-mh+4,4.5,0,6.3);c.stroke();
    for(k=0;k<3;k++){var sk=(k%2?-1:1)*.22*auf,xa=ox+k*pw*(1-.12*auf),xb=xa+pw*(1-.12*auf),ya=bod-(k%2?0:pw*sk*0),dy=pw*sk;
     c.fillStyle=LX.rgba(LX.ELF,.07+.05*(k%2));c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=1.4;c.lineJoin='round';c.beginPath();c.moveTo(xa,bod-(k%2?dy:0)*-1*0);c.moveTo(xa,bod+(k%2?-dy:0)*0);
     var y1=bod-(k%2?Math.abs(dy):0),y2=bod-(k%2?0:Math.abs(dy));c.beginPath();c.moveTo(xa,y1);c.lineTo(xb,y2);c.lineTo(xb,y2-Hh);c.lineTo(xa,y1-Hh);c.closePath();c.fill();c.stroke();
     for(j=0;j<9;j++)for(i=0;i<4;i++){var fx=(i+.5+(j%2?.25:-.25)*.6)/4,fy=(j+.7)/9.6,hx=LX.mix(xa,xb,fx),hy=LX.mix(y1,y2,fx)-Hh*(1-fy),r=pw*.075;
      c.strokeStyle=LX.rgba(LX.ELF,.85);c.lineWidth=1+u*.5;c.beginPath();c.arc(hx,hy,r,3.1416,6.2832);c.stroke();
      if(g>.35){var bl=(g-.35)/.65*(.5+.5*Math.sin(t*1.1+i*1.3+j*.7+k));c.strokeStyle=LX.rgba(LX.GOLD,bl*.9);c.lineWidth=1.2;c.beginPath();c.moveTo(hx-r,hy+.5);c.lineTo(hx+r,hy+.5);c.stroke()}}}
    LX.etikett(K,t-hin<2.2?'Wieder klein':(g<.3?'In der Hand: eine Reibe':(g<.85?'Sie wächst':'Körpergross: eine Wand, die schneidet')),1)}}}});
})();

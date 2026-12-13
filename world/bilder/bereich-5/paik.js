// Nam June Paik: ins Gerät eingreifen. Ein Feld aus Bildzeilen; ein Magnet biegt sie zu Schlaufen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'paik',wer:'Nam June Paik',titel:'Ins Gerät eingreifen',
 fuss:'Ein Fernsehbild besteht aus Zeilen, die ein Lichtpunkt sehr schnell nacheinander schreibt. Ein Magnet lenkt diesen Punkt ab: Die Zeilen biegen sich zu Bögen und Schlaufen. Aus dem Gerät, das nur empfängt, wird ein Instrument, und man sieht, woraus das Bild gemacht ist. Antippen oder Halten zieht den Magneten an die Stelle des Fingers.',
 neu:function(K){var F,mx=null,my=null,zx=null,zy=null,frei=-99,tl=null,hin=-9;
  return{bauen:function(){F=LX.feld(K)},tippen:function(x,y,t){zx=x;zy=y;frei=t;hin=t},ziehen:function(x,y){zx=x;zy=y;frei=tl},los:function(){},
   bild:function(t){var c=K.ctx,i,k;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var m=F.m;if(t-frei>6||zx===null){zx=F.cx+Math.sin(t*.37)*F.w*.3;zy=F.cy+Math.sin(t*.53+1)*F.h*.28}if(mx===null){mx=zx;my=zy}mx+=(zx-mx)*Math.min(1,dt*3.5);my+=(zy-my)*Math.min(1,dt*3.5);
    var Z=34,N=72,S=m*m*.05,x0=F.x0,W=F.w,zeit=(t*.55)%1;
    LX.raum(K,F);c.lineCap='round';c.lineJoin='round';
    for(k=0;k<3;k++){c.strokeStyle=LX.rgba(k===1?LX.ROT:LX.ELF,k===1?.85:.6);c.lineWidth=k===1?1.2:.8;c.beginPath();for(i=k;i<Z;i+=3){var y=F.y0+F.h*(i+.5)/Z;for(var j=0;j<=N;j++){var x=x0+W*j/N,dx=x-mx,dy=y-my,d2=dx*dx+dy*dy,st=S/(d2+m*m*.012),wi=st*1.5,px=mx+(dx*Math.cos(wi)-dy*Math.sin(wi))*(1+st*.25),py=my+(dx*Math.sin(wi)+dy*Math.cos(wi))*(1+st*.25);if(j)c.lineTo(px,py);else c.moveTo(px,py)}}c.stroke()}
    // der schreibende Lichtpunkt
    var zi=Math.floor(zeit*Z),yy=F.y0+F.h*(zi+.5)/Z,xx=x0+W*((zeit*Z)%1),ddx=xx-mx,ddy=yy-my,s2=S/(ddx*ddx+ddy*ddy+m*m*.012),w2=s2*1.5;LX.schein(c,mx+(ddx*Math.cos(w2)-ddy*Math.sin(w2))*(1+s2*.25),my+(ddx*Math.sin(w2)+ddy*Math.cos(w2))*(1+s2*.25),10,LX.GOLD,.8);
    LX.raumEnde(K,F);
    // der Magnet: ein Hufeisen
    c.save();c.translate(mx,my);c.rotate(Math.sin(t*.3)*.3);var g=m*.07;c.lineCap='butt';c.strokeStyle=LX.thema==='hell'?'rgb(146,40,58)':'rgb(204,78,98)';c.lineWidth=g*.42;c.beginPath();c.arc(0,-g*.1,g*.6,Math.PI,0);c.lineTo(g*.6,g*.5);c.moveTo(-g*.6,-g*.1);c.lineTo(-g*.6,g*.5);c.stroke();c.strokeStyle=LX.thema==='hell'?'rgb(200,196,188)':'rgb(232,226,214)';c.beginPath();c.moveTo(g*.6,g*.5);c.lineTo(g*.6,g*.86);c.moveTo(-g*.6,g*.5);c.lineTo(-g*.6,g*.86);c.stroke();c.restore();
    LX.etikett(K,t-hin<2.4?'Der Magnet ist hier':'Die Zeilen biegen sich',1)}}}});
})();

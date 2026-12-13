// Rebecca Horn: den Körper verlängern. Lange Finger tasten beide Wände zugleich ab und hinterlassen feine Spuren.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'horn',wer:'Rebecca Horn',titel:'Den Körper verlängern',
 fuss:'Ein Punkt steht mitten in einem schmalen Raum. Von ihm gehen zwei Bündel langer Finger aus, leicht und biegsam, und tasten die Wände links und rechts zugleich ab. Wo sie entlangstreichen, bleibt eine feine Spur. Die Verlängerung ist kein Werkzeug: Sie verschiebt, wo der eigene Körper aufhört. Antippen lässt die Finger an einer neuen Stelle ansetzen.',
 neu:function(K){var F,S,L,lc,tl=null,tt=0,hin=-9,py=.5,zy=.5,nz=0;
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);L=LX.lw(F.w*K.D,F.h*K.D);lc=L.getContext('2d');lc.scale(K.D,K.D)},tippen:function(){},
   los:function(t,tipp){if(tipp){zy=.18+Math.random()*.64;if(Math.abs(zy-py)<.15)zy=py>.5?.22:.78;hin=t;nz=t+7}},
   bild:function(t){var c=K.ctx,i,s;if(tl===null){tl=t;nz=t+6}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){tt+=dt;if(t>nz){zy=.18+Math.random()*.64;nz=t+7}}
    py+=(zy-py)*Math.min(1,dt*.7);var xl=F.x0+F.w*.1,xr=F.x0+F.w*.9,cx=F.cx,y=F.y0+F.h*(py+.03*Math.sin(tt*.5));
    lc.globalCompositeOperation='destination-out';lc.fillStyle='rgba(0,0,0,'+(dt*.09)+')';lc.fillRect(0,0,F.w,F.h);lc.globalCompositeOperation='source-over';
    c.drawImage(L,F.x0,F.y0,F.w,F.h);
    c.strokeStyle=LX.rgba(LX.ELF,.5);c.lineWidth=1.5;c.beginPath();c.moveTo(xl,F.y0+F.h*.03);c.lineTo(xl,F.y0+F.h*.97);c.moveTo(xr,F.y0+F.h*.03);c.lineTo(xr,F.y0+F.h*.97);c.stroke();
    for(s=-1;s<=1;s+=2)for(i=0;i<5;i++){var wx=s<0?xl:xr,ey=y+(i-2)*F.h*.045+Math.sin(tt*(.7+i*.13)+i*1.7+s)*F.h*.035+(zy-py)*F.h*.25*(i+1)/5,hx=cx+s*7,hy=y+(i-2)*3;
     c.strokeStyle=LX.rgba(LX.ELF,.85);c.lineWidth=1.3;c.lineCap='round';c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo(cx+s*(wx-cx)*s*.5,LX.mix(hy,ey,.5)+Math.sin(tt*.9+i)*7+10,wx-s*2,ey);c.stroke();
     LX.schein(c,wx-s*2,ey,7,LX.ROT,.7);c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(wx-s*2,ey,1.8,0,6.3);c.fill();
     if(!LX.ruhig){lc.fillStyle=LX.rgba(LX.ROT,.14);lc.beginPath();lc.arc(wx-F.x0-s*(3+i*1.6),ey-F.y0,1,0,6.3);lc.fill()}}
    LX.schein(c,cx,y,20,LX.GOLD,.4);c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(cx,y,5,0,6.3);c.fill();
    LX.etikett(K,t-hin<2.2?'An neuer Stelle angesetzt':'Beide Wände zugleich',1)}}}});
})();

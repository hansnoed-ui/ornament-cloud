// Kazuo Shiraga: mit den Füssen malen. Ein Körper hängt am Seil und zieht breite, zähe Bahnen durch die Farbe am Boden.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'shiraga',wer:'Kazuo Shiraga',titel:'Mit den Füssen malen',
 fuss:'Die Malfläche liegt am Boden, dick mit Farbe bedeckt. Von der Decke hängt ein Seil. Wer sich daran festhält, kann barfuss durch die Farbe gleiten, mit dem ganzen Gewicht, in weiten Schwüngen. Jede Bahn ist die Spur eines Körpers, der pendelt; korrigieren lässt sich nichts. Antippen gibt dem Seil einen neuen Schwung.',
 neu:function(K){var F,S,L,lc,tl=null,tt=0,hin=-9,sw=null,vor=null,nz=0,saat=4;
  function schwung(t){var z=LX.rng(saat++);sw={g:t,ax:.34+z()*.1,ay:.26+z()*.1,fx:.9+z()*.6,fy:1.3+z()*.7,px:z()*6.3,py:z()*6.3,ro:z()*3.14};vor=null}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);L=LX.lw(F.w*K.D,F.h*K.D);lc=L.getContext('2d');lc.scale(K.D,K.D);vor=null},tippen:function(){},
   los:function(t,tipp){if(tipp){schwung(t);hin=t;nz=t+13}},
   bild:function(t){var c=K.ctx;if(tl===null){tl=t;schwung(t);nz=t+12}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){tt+=dt;if(t>nz){schwung(t);nz=t+12}}
    var hell=LX.thema==='hell',rot=hell?[142,26,44]:[168,36,56],al=LX.ruhig?3:t-sw.g,d=Math.exp(-al*.075),u=al*1.25,cx=F.cx,cy=F.cy+F.h*.12;
    var x=cx+Math.cos(sw.ro)*Math.sin(u*sw.fx+sw.px)*F.w*sw.ax*d-Math.sin(sw.ro)*Math.sin(u*sw.fy+sw.py)*F.w*sw.ay*d,y=cy+(Math.sin(sw.ro)*Math.sin(u*sw.fx+sw.px)*sw.ax+Math.cos(sw.ro)*Math.sin(u*sw.fy+sw.py)*sw.ay)*F.h*.62*d;
    if(!LX.ruhig){lc.globalCompositeOperation='destination-out';lc.fillStyle='rgba(0,0,0,'+(dt*.05)+')';lc.fillRect(0,0,F.w,F.h);lc.globalCompositeOperation='source-over';
     if(vor&&d>.06){var dx=x-vor[0],dy=y-vor[1],v=Math.sqrt(dx*dx+dy*dy),w=Math.max(4,S*.05-v*1.3),nx=-dy/(v+.01),ny=dx/(v+.01),a=[vor[0]-F.x0,vor[1]-F.y0],b=[x-F.x0,y-F.y0];lc.lineCap='round';
      lc.strokeStyle=LX.rgba(rot,.82);lc.lineWidth=w;lc.beginPath();lc.moveTo(a[0],a[1]);lc.lineTo(b[0],b[1]);lc.stroke();
      lc.strokeStyle='rgba(20,4,10,.75)';lc.lineWidth=1.8;lc.beginPath();lc.moveTo(a[0]+nx*w*.48,a[1]+ny*w*.48);lc.lineTo(b[0]+nx*w*.48,b[1]+ny*w*.48);lc.stroke();
      lc.strokeStyle='rgba(255,196,206,.6)';lc.lineWidth=1.3;lc.beginPath();lc.moveTo(a[0]-nx*w*.3,a[1]-ny*w*.3);lc.lineTo(b[0]-nx*w*.3,b[1]-ny*w*.3);lc.stroke();
      lc.strokeStyle='rgba(40,6,16,.55)';lc.lineWidth=1.2;lc.beginPath();lc.moveTo(a[0]+nx*w*.12,a[1]+ny*w*.12);lc.lineTo(b[0]+nx*w*.12,b[1]+ny*w*.12);lc.stroke();lc.strokeStyle='rgba(20,4,10,.6)';lc.lineWidth=1.4;lc.beginPath();lc.moveTo(a[0]-nx*w*.5,a[1]-ny*w*.5);lc.lineTo(b[0]-nx*w*.5,b[1]-ny*w*.5);lc.stroke()}vor=[x,y]}
    c.drawImage(L,F.x0,F.y0,F.w,F.h);
    var hx=cx,hy=F.y0+2;c.strokeStyle=LX.rgba(LX.ELF,.8);c.lineWidth=1.4;c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo(LX.mix(hx,x,.5),LX.mix(hy,y,.5)+6,x,y-8);c.stroke();
    c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(hx,hy,3,0,6.3);c.fill();LX.schein(c,x,y,18,LX.ROT,.5);c.fillStyle=LX.rgba(LX.ELF,.95);c.beginPath();c.ellipse(x,y,7,5,0,0,6.3);c.fill();
    LX.etikett(K,t-hin<2.2?'Ein neuer Schwung':(d>.2?'Die Spur eines ganzen Körpers':'Der Schwung läuft aus'),1)}}}});
})();

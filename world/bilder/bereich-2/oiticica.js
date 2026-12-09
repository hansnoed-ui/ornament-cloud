// Hélio Oiticica: die Farbe aus dem Bild holen. Ein Raster aus Farbflächen löst sich von der Ebene und hängt als Tafeln im Raum.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'oiticica',wer:'Hélio Oiticica',titel:'Die Farbe aus dem Bild holen',
 fuss:'Neun Farbflächen liegen als Raster flach auf dem Grund. Langsam lösen sie sich, drehen in die Tiefe und hängen an Fäden im Raum; ihre Schatten fallen auf die Seite. Aus dem Bild wird ein Ort, um den man herumgehen könnte. Antippen dreht einmal herum.',
 neu:function(K){var F,t0=null,tl=null,r=LX.rng(81),T=[],i,dreh=0,dz=0,
   FA=[[222,178,104],[240,214,150],[207,154,160],[241,228,196],[190,146,64],[184,112,124],[232,196,120],[214,170,150],[158,116,56]];
  for(i=0;i<9;i++)T.push({gx:i%3-1,gy:((i/3)|0)-1,z:(r()-.5)*2.6,ry:(r()-.5)*2.5,dy:(r()-.5)*.3,c:FA[i],p:r()*6.28});
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp)dz+=6.2832},
   bild:function(t){var c=K.ctx,n;if(t0===null)t0=t;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;dreh+=(dz-dreh)*Math.min(1,dt*.7);
    var tt=LX.ruhig?30:Math.max(0,t-t0)%72,e=tt<1.2?0:tt<7.7?ease((tt-1.2)/6.5):tt<60?1:tt<67?1-ease((tt-60)/7):0,hell=LX.thema==='hell',a=Math.min(F.w/4.6,F.h/5),cx=F.cx-a*.25*e,cy=F.cy+a*.1,yaw=(dreh+Math.sin(t*.12)*.5)*Math.min(1,e*1.5),cyw=Math.cos(yaw),syw=Math.sin(yaw),f=11,Q=[];
    T.forEach(function(q){var hw=.47,hh=.47,ry=q.ry*e+Math.sin(t*.11+q.p)*.07*e,px=q.gx,py=q.gy+q.dy*e,pz=q.z*e,ux=Math.cos(ry),uz=Math.sin(ry),ecken=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(v){var x=px+v[0]*hw*ux,z=pz+v[0]*hw*uz,y=py+v[1]*hh;return[x*cyw+z*syw,y,-x*syw+z*cyw]}),
        nx=-uz*cyw+ux*syw,nz=uz*syw+ux*cyw,zm=(ecken[0][2]+ecken[2][2])/2;Q.push({q:q,E:ecken,z:zm,nz:nz,nx:nx})});
    function pro(p){var s=f/(f-p[2]);return[cx+p[0]*a*s,cy+p[1]*a*s]}
    // Schatten auf der Seite
    if(e>.01){Q.forEach(function(o){c.beginPath();o.E.forEach(function(p,i){var k=(p[2]+2.2)*e,x=cx+(p[0]+.3*k)*a,y=cy+(p[1]+.2*k)*a;if(i)c.lineTo(x,y);else c.moveTo(x,y)});c.closePath();c.fillStyle=LX.schf(.1*Math.min(1,e*2));c.fill()})}
    Q.sort(function(p,q){return p.z-q.z});
    Q.forEach(function(o){var P=o.E.map(pro),li=.74+.3*Math.abs(o.nz*.85-o.nx*.5),rueck=o.nz<0,col=o.q.c.map(function(v){return Math.max(0,Math.min(255,v*li*(rueck?.86:1)*(hell?.96:1)))|0});
      // Faden
      if(e>.05){var ob=[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2];c.strokeStyle=LX.rgba(LX.ELF,.3*e);c.lineWidth=.5;c.beginPath();c.moveTo(ob[0],ob[1]);c.lineTo(ob[0],F.y0-10);c.stroke()}
      c.beginPath();P.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.closePath();var g=c.createLinearGradient(0,P[0][1],0,P[3][1]);g.addColorStop(0,'rgb('+col.map(function(v){return Math.min(255,v*1.05)|0}).join(',')+')');g.addColorStop(1,'rgb('+col.map(function(v){return v*.93|0}).join(',')+')');c.fillStyle=g;c.fill();
      c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(P[0][0],P[0][1]);c.lineTo(P[1][0],P[1][1]);c.stroke();c.strokeStyle=LX.schf(.25);c.beginPath();c.moveTo(P[1][0],P[1][1]);c.lineTo(P[2][0],P[2][1]);c.lineTo(P[3][0],P[3][1]);c.stroke()});
    LX.etikett(K,e<.5?'Raster':'Raum',Math.abs(e-.5)*2)}}}});
})();

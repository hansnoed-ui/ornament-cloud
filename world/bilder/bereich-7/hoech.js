// Hannah Höch: schneiden und neu zusammensetzen. Gemusterte Flächen werden zerschnitten und mit sichtbaren Fugen neu gesetzt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'hoech',wer:'Hannah Höch',titel:'Schneiden und neu zusammensetzen',
 fuss:'Vier ruhige Flächen, jede mit ihrem Muster, wie Seiten aus einer Zeitschrift. Schnitte gehen hindurch. Die Stücke lösen sich, drehen sich und setzen sich zu etwas Neuem zusammen. Nichts wird verborgen: Man sieht jede Fuge und dass jedes Teil von woanders kommt. Gerade der Abstand zwischen den Teilen macht das Bild. Antippen schneidet neu.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,um=-9,P=[],M=[],saat=5;
  function muster(){var D=K.D,i,o,x,cs=[];for(i=0;i<4;i++){o=LX.lw(24*D,24*D);x=o.getContext('2d');x.scale(D,D);
    if(i===0){x.fillStyle=LX.rgba(LX.ROT,.85);x.fillRect(0,0,24,24)}
    if(i===1){x.fillStyle=LX.rgba(LX.ELF,.12);x.fillRect(0,0,24,24);x.strokeStyle=LX.rgba(LX.ELF,.9);x.lineWidth=2;for(var k=0;k<4;k++){x.beginPath();x.moveTo(0,k*6+3);x.lineTo(24,k*6+3);x.stroke()}}
    if(i===2){x.fillStyle=LX.rgba(LX.GOLD,.25);x.fillRect(0,0,24,24);x.fillStyle=LX.rgba(LX.GOLD,1);for(var a=0;a<2;a++)for(var b=0;b<2;b++){x.beginPath();x.arc(a*12+6,b*12+6,3,0,6.3);x.fill()}}
    if(i===3){x.fillStyle=LX.rgba(LX.ELF,.06);x.fillRect(0,0,24,24);x.strokeStyle=LX.rgba(LX.ROT,.95);x.lineWidth=1.2;x.beginPath();x.moveTo(0,0);x.lineTo(24,24);x.moveTo(24,0);x.lineTo(0,24);x.moveTo(12,-12);x.lineTo(36,12);x.moveTo(-12,12);x.lineTo(12,36);x.stroke()}
    cs.push(K.ctx.createPattern(o,'repeat'))}return cs}
  function teile(){var z=LX.rng(77),Q=[],i;for(i=0;i<4;i++){var x0=(i%2)-1,y0=Math.floor(i/2)-1,a=.25+z()*.5,b=.25+z()*.5;
    if(z()<.5){Q.push({m:i,p:[[x0,y0],[x0+a,y0],[x0+b,y0+1],[x0,y0+1]]});Q.push({m:i,p:[[x0+a,y0],[x0+1,y0],[x0+1,y0+1],[x0+b,y0+1]]})}
    else{Q.push({m:i,p:[[x0,y0],[x0+1,y0],[x0+1,y0+a],[x0,y0+b]]});Q.push({m:i,p:[[x0,y0+b],[x0+1,y0+a],[x0+1,y0+1]]});Q.push({m:i,p:[[x0,y0+b],[x0+1,y0+1],[x0,y0+1]]})}}
   Q.forEach(function(q){var mx=0,my=0;q.p.forEach(function(v){mx+=v[0];my+=v[1]});q.cx=mx/q.p.length;q.cy=my/q.p.length;q.a=[0,0,0];q.b=[0,0,0]});return Q}
  function neu(t){var z=LX.rng(saat++);P.forEach(function(q,i){q.a=[LX.mix(q.a[0],q.b[0],1),q.b[1],q.b[2]];q.a=q.b.slice();q.b=[(z()-.5)*1.5-q.cx*.35,(z()-.5)*1.3-q.cy*.35,(z()-.5)*1.9]});um=t}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);M=muster();if(!P.length)P=teile()},tippen:function(){},los:function(t,tipp){if(tipp){neu(t-.9);hin=t;nz=t+8}},
   bild:function(t){var c=K.ctx,i,j;if(t0===null){t0=t;nz=t+2.2;if(LX.ruhig){neu(t-9)}}if(!LX.ruhig&&t>nz){neu(t);nz=t+8.5}
    var u=Math.min(S*.27,F.w*.25),cx=F.cx,cy=F.cy,sch=um>0?Math.max(0,1-Math.abs(t-um-.5)/.6):0;
    for(i=0;i<P.length;i++){var q=P[i],p=LX.ruhig?1:ease((t-um-.9-i*.08)/2.2),dx=LX.mix(q.a[0],q.b[0],p),dy=LX.mix(q.a[1],q.b[1],p),ro=LX.mix(q.a[2],q.b[2],p);
     c.save();c.translate(cx+(q.cx+dx)*u,cy+(q.cy+dy)*u);c.rotate(ro);c.beginPath();for(j=0;j<q.p.length;j++){var x=(q.p[j][0]-q.cx)*u,y=(q.p[j][1]-q.cy)*u;if(j)c.lineTo(x,y);else c.moveTo(x,y)}c.closePath();
     c.fillStyle=LX.rgba(LX.T.gr,1);c.fill();c.fillStyle=M[q.m];c.fill();c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=1.2;c.lineJoin='round';c.stroke();if(sch>0){c.strokeStyle=LX.rgba(LX.GOLD,sch);c.lineWidth=2.2;c.stroke()}c.restore()}
    LX.etikett(K,t-hin<2.2?'Neu geschnitten':(um<0?'Vier ganze Seiten':'Die Fugen bleiben sichtbar'),1)}}}});
})();

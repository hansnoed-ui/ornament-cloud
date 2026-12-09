// Gego: ein Netz ohne Mitte. Draht an Draht geknüpft, zwei gewölbte Lagen im Raum; es dreht sich langsam, sein Schatten liegt auf dem Grund.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'gego',wer:'Gego',titel:'Ein Netz ohne Mitte',
 fuss:'Kurze Drähte, an den Enden verknüpft, bilden zwei gewölbte Lagen im Raum. Kein Punkt ist die Mitte, jeder Knoten hält nur seine Nachbarn. Das Netz dreht sich langsam und zeichnet sich als Schatten auf den Grund. Antippen verschiebt die Knoten.',
 neu:function(K){var F,N=[],E=[],seed=1,u=1,tl=null,naechste=null,i,j,s;
  function ort(s,i,j,sd){var a=(i-3+.5*(j%2))+(LX.hash(i+sd*7.3,j+s*3.1)-.5)*.5,b=(j-2.5)*.87+(LX.hash(j+sd*2.9,i+s*8.7)-.5)*.5,z=(LX.fbm(i*.55+sd*1.7,j*.55+s*5,3)-.5)*2.4+(s?-1:1)*(.11*a*a-.14*b*b);
    if(s){var ca=Math.cos(1.25),sa=Math.sin(1.25),x=a*ca+z*sa,zz=-a*sa+z*ca;return[x+.4,b*.92+.3,zz]}return[a,b,z]}
  for(s=0;s<2;s++)for(j=0;j<6;j++)for(i=0;i<7;i++){var p=ort(s,i,j,seed);N.push({s:s,i:i,j:j,a:p,z:p,p:p.slice()})}
  function id(s,i,j){return s*42+j*7+i}
  for(s=0;s<2;s++)for(j=0;j<6;j++)for(i=0;i<7;i++){var h=function(k){return LX.hash(i*3.7+k,j*5.1+s*11)>.13};if(i<6&&h(1))E.push([id(s,i,j),id(s,i+1,j),s===0&&j===2]);if(j<5){if(h(2))E.push([id(s,i,j),id(s,i,j+1),false]);var d=i+(j%2?1:-1);if(d>=0&&d<7&&h(3))E.push([id(s,i,j),id(s,d,j+1),false])}}
  function neu(t){seed++;N.forEach(function(n){n.a=n.p.slice();n.z=ort(n.s,n.i,n.j,seed)});u=0;naechste=t+12}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp&&u>.5)neu(t)},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+8;if(!LX.ruhig&&t>naechste)neu(t);
    u=Math.min(1,u+dt*.3);var e=ease(u),m=F.m,hell=LX.thema==='hell',sk=Math.min(F.w/9.2,F.h/7.4),cx=F.cx-sk*.7,cy=F.cy,yaw=LX.ruhig?-.4:-.4+.7*Math.sin(t*.17),cy_=Math.cos(yaw),sy_=Math.sin(yaw),ct=Math.cos(.28),stt=Math.sin(.28),P=[],f=16;
    N.forEach(function(q){for(var k=0;k<3;k++)q.p[k]=LX.mix(q.a[k],q.z[k],e);var x=q.p[0]*cy_+q.p[2]*sy_,z=-q.p[0]*sy_+q.p[2]*cy_,y=q.p[1]*ct-z*stt,z2=q.p[1]*stt+z*ct,pe=f/(f-z2),kk=z2+5;P.push([cx+x*sk*pe,cy+y*sk*pe,z2,cx+(x+.34*kk+.2)*sk,cy+(y+.1*kk)*sk])});
    // Schatten
    c.beginPath();E.forEach(function(g){c.moveTo(P[g[0]][3],P[g[0]][4]);c.lineTo(P[g[1]][3],P[g[1]][4])});c.lineCap='round';c.strokeStyle=LX.schf(.09);c.lineWidth=1.5;c.stroke();
    var dr=hell?[52,48,46]:[226,218,202],BU=[[],[],[],[]],GO=[[],[],[],[]],k;
    E.forEach(function(g){var d=Math.max(0,Math.min(.999,((P[g[0]][2]+P[g[1]][2])/2+4)/8));(g[2]?GO:BU)[(d*4)|0].push(g)});
    for(k=0;k<4;k++){var d=(k+.5)/4;[BU,GO].forEach(function(B,gi){if(!B[k].length)return;c.beginPath();B[k].forEach(function(g){c.moveTo(P[g[0]][0],P[g[0]][1]);c.lineTo(P[g[1]][0],P[g[1]][1])});c.strokeStyle=gi?LX.rgba(LX.ROT,.5+.5*d):LX.rgba(dr,.2+.7*d);c.lineWidth=(gi?1:.55)+.75*d;c.stroke()})}
    P.forEach(function(p){var d=Math.max(0,Math.min(1,(p[2]+4)/8));c.fillStyle=LX.rgba(dr,.3+.7*d);c.beginPath();c.arc(p[0],p[1],.8+1.1*d,0,6.3);c.fill()});
    LX.etikett(K,'Knoten an Knoten',1)}}}});
})();

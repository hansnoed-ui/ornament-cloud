// Meschac Gaba: ein Museum ohne Haus. Zwölf offene Raumumrisse fügen sich zusammen, lösen sich und stehen wieder anders.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'gaba',wer:'Meschac Gaba',titel:'Ein Museum ohne Haus',
 fuss:'Zwölf Räume, jeder an einer Seite offen. Sie fügen sich zu einem Grundriss, lösen sich wieder und stehen an einem anderen Ort anders beisammen. Ein Gebäude, das sie für immer festhält, gibt es nicht. Das Museum ist, was die Räume gerade miteinander bilden. Antippen stellt sie neu auf.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,k=0,um=-9,A=[];
  function lagen(){var z=LX.rng(66),i,L=[[],[],[],[]];for(i=0;i<12;i++){L[0].push([(i%4-1.5)*1.16,(Math.floor(i/4)-1)*.96,0]);var a=i/12*6.283;L[1].push([Math.cos(a)*2.7,Math.sin(a)*2.25,a+1.571]);L[2].push([(i%6-2.5)*1.14,(i<6?-.85:.85)+((i%2)?.28:-.28),i<6?3.1416:0]);L[3].push([(z()-.5)*6.2,(z()-.5)*4.6,(z()-.5)*2.2])}return L}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);A=lagen()},tippen:function(){},
   los:function(t,tipp){if(tipp){k++;um=t;hin=t;nz=t+7}},
   bild:function(t){var c=K.ctx,i;if(t0===null){t0=t;k=3;um=t+.3;k=4;nz=t+6}if(!LX.ruhig&&t>nz){k++;um=t;nz=t+6.5}
    var u=Math.min(S*.115,F.w*.1),von=A[(k+3)%4],nach=A[k%4];
    for(i=0;i<12;i++){var p=LX.ruhig?1:ease((t-um-i*.07)/1.7),x=F.cx+LX.mix(von[i][0],nach[i][0],p)*u,y=F.cy+LX.mix(von[i][1],nach[i][1],p)*u,r=LX.mix(von[i][2],nach[i][2],p),w=u*.5,h=u*.4,g=i===4;
     c.save();c.translate(x,y);c.rotate(r);c.fillStyle=LX.rgba(g?LX.GOLD:LX.ELF,g?.14:.06);c.fillRect(-w,-h,2*w,2*h);c.strokeStyle=LX.rgba(g?LX.GOLD:LX.ELF,.9);c.lineWidth=1.3;c.lineJoin='round';c.lineCap='round';
     c.beginPath();c.moveTo(-w*.3,h);c.lineTo(-w,h);c.lineTo(-w,-h);c.lineTo(w,-h);c.lineTo(w,h);c.lineTo(w*.3,h);c.stroke();
     c.fillStyle=LX.rgba(g?LX.GOLD:LX.ELF,.6);c.beginPath();c.arc(((i*37)%7-3)/3*w*.5,((i*53)%5-2)/2*h*.4,1.6,0,6.3);c.fill();c.restore()}
    LX.etikett(K,t-hin<2.2?'Neu aufgestellt':'Zwölf Räume, kein Haus',1)}}}});
})();

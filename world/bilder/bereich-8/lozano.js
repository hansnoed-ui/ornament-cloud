// Lee Lozano: sich entziehen. Ein Punkt kappt seine Verbindungen, eine nach der anderen, und geht an den Rand.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'lozano',wer:'Lee Lozano',titel:'Sich entziehen',
 fuss:'Ein Punkt mitten in einem Netz. Eine Verbindung nach der anderen wird gekappt, und zwar von ihm selbst. Um 1970 beschloss die Malerin, sich aus der Kunstwelt zurückzuziehen: keine Eröffnungen, keine Ausstellungen, am Ende keine Kontakte mehr. Sie verstand den Rückzug als Werk. Das Netz bleibt bestehen, der Punkt steht draussen. Antippen kappt die nächste Verbindung.',
 neu:function(K){var F,S,tl=null,tt=0,off=0,hin=-9,was='',P=[],E=[],L=[0,2,3,5,6,8,9],ZT=[],i;for(i=0;i<7;i++)ZT.push(1.6+i*2.1);
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(41),Rx=F.w*.44,Ry=F.h*.4;P=[];E=[];for(var i=0;i<11;i++){var a=i/11*6.283+(z()-.5)*.3,r=.66+z()*.32;P.push([F.cx+Math.cos(a)*Rx*r,F.cy+Math.sin(a)*Ry*r])}
    for(i=0;i<11;i++){E.push([i,(i+1)%11]);if(i%2===0)E.push([i,(i+4)%11])}},
   tippen:function(){},
   los:function(t,tipp){if(!tipp)return;var z=(tt+off)%27,i;hin=t;for(i=0;i<7;i++)if(z<ZT[i]){off+=ZT[i]-z;was='Eine Verbindung gekappt';return}off+=27-z;was='Von vorn'},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=21;else tt+=dt;
    var z=(tt+off)%27,A=ease(z/.8)*(1-ease((z-24.5)/2)),weg=ease((z-16)/4),sx=LX.mix(F.cx,F.x0+F.w*.9,weg),sy=LX.mix(F.cy,F.y0+F.h*.93,weg),n=0;
    c.lineCap='round';
    for(i=0;i<E.length;i++){var a=P[E[i][0]],b=P[E[i][1]];c.strokeStyle=LX.rgba(LX.ELF,.28*A);c.lineWidth=1;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
      var f=(tt*.13+i*.37)%1;c.fillStyle=LX.rgba(LX.ELF,.55*A*Math.sin(f*3.1416));c.beginPath();c.arc(LX.mix(a[0],b[0],f),LX.mix(a[1],b[1],f),1.6,0,6.3);c.fill()}
    for(i=0;i<7;i++){var q=ease((z-ZT[i])/.9),o=P[L[i]];if(z>=ZT[i])n++;if(q>=1)continue;var ex=LX.mix(F.cx,o[0],q),ey=LX.mix(F.cy,o[1],q);
      c.strokeStyle=LX.rgba(LX.ROT,.85*A);c.lineWidth=1.6;c.beginPath();c.moveTo(o[0],o[1]);c.lineTo(ex,ey);c.stroke();if(q>0){LX.schein(c,ex,ey,16,LX.GOLD,.9*(1-q)*A);c.fillStyle=LX.rgba(LX.GOLD,A*(1-q));c.beginPath();c.arc(ex,ey,2.4,0,6.3);c.fill()}}
    for(i=0;i<11;i++){c.fillStyle=LX.rgba(LX.ELF,.9*A);c.beginPath();c.arc(P[i][0],P[i][1],3.6,0,6.3);c.fill()}
    LX.schein(c,sx,sy,S*.11,LX.ROT,.55*A*(1-.6*weg));c.fillStyle=LX.rgba(LX.ROT,A*(1-weg));c.beginPath();c.arc(sx,sy,7.5,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.ROT,A);c.lineWidth=1.8;c.beginPath();c.arc(sx,sy,7.5,0,6.3);c.stroke();
    LX.etikett(K,t-hin<2.2?was:(n<7?'Noch '+(7-n)+' Verbindungen':(weg<1?'Keine Verbindung mehr':'Draussen: der Rückzug ist das Werk')),1)}}}});
})();

// Bruce Nauman: das Quadrat abgehen. Ein Quadrat aus Klebeband; jemand geht den Rand ab, Schritt vor Schritt, Runde um Runde.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'nauman',wer:'Bruce Nauman',titel:'Das Quadrat abgehen',
 fuss:'Ein Quadrat aus Klebeband auf dem Atelierboden. Jemand geht den Rand ab, Fuss vor Fuss, mit schwingenden Hüften, vorwärts und rückwärts. Es gibt keine Geschichte, nur eine Regel und einen Körper, der sie ausführt. Die Schritte bleiben hier als feine Spur liegen, Runde um Runde. Antippen lässt ihn in die andere Richtung gehen.',
 neu:function(K){var F,S,tl=null,hin=-9,s=0,dir=1,rest=0,fuss=0,T=[],weg=0;
  function ort(q,off){q=((q%4)+4)%4;var e=Math.floor(q),f=q-e,E=[[-1,-1],[1,-1],[1,1],[-1,1]],a=E[e],b=E[(e+1)%4],nx=-(b[1]-a[1])/2,ny=(b[0]-a[0])/2;return[LX.mix(a[0],b[0],f)+nx*off,LX.mix(a[1],b[1],f)+ny*off]}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){dir=-dir;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null){tl=t;if(LX.ruhig)for(i=0;i<60;i++){s+=4/36;T.push([s,(i%2?1:-1)*.05])}}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;
    if(!LX.ruhig){rest+=dt;while(rest>=.5){rest-=.5;s+=dir*4/36;weg+=4/36;fuss=1-fuss;T.push([s,(fuss?1:-1)*.05]);if(T.length>420)T.shift()}}
    var R=Math.min(F.w*.34,S*.36),cx=F.cx,cy=F.cy+S*.04;function P(v){return[cx+v[0]*R+v[1]*R*.22,cy+v[1]*R*.56]}
    // Klebeband
    c.strokeStyle=LX.rgba(LX.ELF,.5);c.lineWidth=5;c.lineJoin='round';c.beginPath();var E=[[-1,-1],[1,-1],[1,1],[-1,1]];for(i=0;i<4;i++){var p=P(E[i]);if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.closePath();c.stroke();
    for(i=0;i<T.length;i++){var q=P(ort(T[i][0],T[i][1])),al=.16+.5*Math.pow(i/T.length,3);c.fillStyle=LX.rgba(LX.ROT,al);c.beginPath();c.ellipse(q[0],q[1],4.2,2.2,0,0,6.3);c.fill()}
    // der Gehende
    var f=ease(Math.min(1,rest/.38)),sa=s-dir*4/36*(1-f),o=P(ort(sa,0)),hu=Math.sin((weg+f*4/36)*36/4*3.1416)*7,hub=Math.sin(f*3.1416)*3;
    c.fillStyle=LX.sch(.4);c.beginPath();c.ellipse(o[0],o[1]+2,10,4,0,0,6.3);c.fill();
    c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(o[0],o[1]-hub);c.quadraticCurveTo(o[0]+hu*1.6,o[1]-S*.07,o[0]-hu*.5,o[1]-S*.14);c.stroke();
    c.fillStyle=LX.rgba(LX.ELF,.95);c.beginPath();c.arc(o[0]-hu*.5,o[1]-S*.14-7,5,0,6.3);c.fill();LX.schein(c,o[0],o[1],14,LX.GOLD,.5);
    LX.etikett(K,t-hin<2.2?(dir>0?'Jetzt vorwärts':'Jetzt rückwärts'):'Runde '+(Math.floor(weg/4)+1),1)}}}});
})();

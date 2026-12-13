// Tatsumi Hijikata: mit Wortbildern tanzen. Eine Linie aus Gelenken gibt einem inneren Bild nach, langsam, von einer Stelle her.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'hijikata',wer:'Tatsumi Hijikata',titel:'Mit Wortbildern tanzen',
 fuss:'Eine stehende Linie aus wenigen Gelenken: ein Körper. Er bekommt keine Schritte vorgegeben, sondern ein Bild in Worten, und lässt es in sich geschehen. Die Linie sinkt, krümmt sich, hebt eine Stelle gegen einen Widerstand und hält inne. Jede Verformung beginnt an einem anderen Gelenk und kommt langsam. Antippen gibt ein neues Bild in den Körper.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,nz=0,um=-9,k=0,ur=3,A=[],B=[],
  PO=[[.05,-.04,.03,0,-.03,.02,0],[.5,-.95,.25,.6,.95,1.2,.5],[-.25,.5,-.75,-.2,.5,.9,1.3],[.9,-1.5,-.1,.35,.2,-.5,-.9],[.15,-.35,.3,-.6,-1.0,-1.25,-.4],[-.6,1.1,.2,-.4,-.95,-.5,.5]];
  function wechsel(t){A=cur(t);var n;do{n=1+Math.floor(Math.random()*(PO.length-1))}while(n===k);k=n;B=PO[k];ur=Math.floor(Math.random()*7);um=t}
  function cur(t){var R=[];for(var i=0;i<7;i++){var p=ease((t-um-Math.abs(i-ur)*.55)/4.2);R.push(LX.mix(A[i],B[i],p))}return R}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!A.length){A=PO[0].slice();B=PO[0].slice()}},tippen:function(){},los:function(t,tipp){if(tipp){wechsel(t);hin=t;nz=t+8}},
   bild:function(t){var c=K.ctx,i;if(tl===null){tl=t;nz=t+1.6;if(LX.ruhig){A=PO[2];B=PO[2]}}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){tt+=dt;if(t>nz){wechsel(t);nz=t+7.5}}
    var W=cur(t),bod=F.cy+S*.3,L=[.17,.16,.1,.1,.09,.06,.07],x=F.cx,y=bod,P=[[x,y]],bew=um>0?Math.sin(Math.min(1,(t-um)/6)*3.1416):0;
    for(i=0;i<7;i++){var a=W[i]+Math.sin(tt*9+i*2.3)*.012*bew+Math.sin(tt*.6+i)*.015,l=L[i]*S*.9;x+=Math.sin(a)*l;y-=Math.cos(a)*l;if(y>bod-3)y=bod-3;P.push([x,y])}
    var mx=0;for(i=0;i<P.length;i++)mx+=P[i][0];mx=mx/P.length-F.cx;
    c.strokeStyle=LX.rgba(LX.ELF,.25);c.lineWidth=1;c.beginPath();c.moveTo(F.x0+F.w*.08,bod);c.lineTo(F.x0+F.w*.92,bod);c.stroke();
    c.save();c.translate(-mx*.7,0);c.fillStyle=LX.sch(.35);c.beginPath();c.ellipse(F.cx+mx,bod+4,S*.13,5,0,0,6.3);c.fill();
    if(um>0&&t-um<5){var o=P[Math.min(7,ur+1)];LX.schein(c,o[0],o[1],26,LX.ROT,.75*(1-(t-um)/5))}
    c.strokeStyle=LX.rgba(LX.ELF,.96);c.lineWidth=4;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(P[0][0],P[0][1]);for(i=1;i<P.length;i++)c.lineTo(P[i][0],P[i][1]);c.stroke();
    for(i=1;i<P.length-1;i++){c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(P[i][0],P[i][1],2.2,0,6.3);c.fill()}
    c.fillStyle=LX.rgba(LX.ELF,.96);c.beginPath();c.arc(P[7][0],P[7][1],S*.03,0,6.3);c.fill();c.restore();
    LX.etikett(K,t-hin<2.4?'Ein neues Bild im Körper':(bew>.15?'Der Körper gibt nach':'Er hält inne'),1)}}}});
})();

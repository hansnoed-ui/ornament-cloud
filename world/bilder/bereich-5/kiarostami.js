// Abbas Kiarostami: denselben Weg noch einmal. Ein Zickzackweg am Hügel, oben ein Baum; ein Punkt geht ihn wieder und wieder, jedes Mal in anderem Licht.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kiarostami',wer:'Abbas Kiarostami',titel:'Denselben Weg noch einmal',
 fuss:'Ein Zickzackweg führt einen Hügel hinauf, oben steht ein Baum. Ein kleiner Punkt geht ihn, wieder und wieder. Der Weg bleibt derselbe; das Licht ist jedes Mal anders, und die früheren Gänge bleiben als blasse Spuren. Wiederholen heisst hier nicht, dasselbe zu sehen. Antippen schickt den Punkt noch einmal los.',
 neu:function(K){var F,t0=null,gang=0,D=7.5,W=[],hin=-9,LICHT=[[222,178,104],[111,163,184],[207,154,160],[236,226,204],[150,170,120]];
  function auf(u,ver){var n=W.length-1,f=Math.max(0,Math.min(.9999,u))*n,i=Math.floor(f),a=W[i],b=W[i+1],v=f-i;return[a[0]+(b[0]-a[0])*v+ver*3,a[1]+(b[1]-a[1])*v+ver*2]}
  return{bauen:function(){F=LX.feld(K);var m=F.m,bx=F.cx,by=F.y0+F.h*.93,i;W=[];for(i=0;i<=7;i++){var f=i/7;W.push([bx+(i%2?1:-1)*m*.3*(1-f*.72)-m*.02,by-f*F.h*.66])}},
   tippen:function(){},los:function(t,tipp){if(tipp){gang++;t0=t;hin=t}},
   bild:function(t){var c=K.ctx,i,k;if(t0===null)t0=t;var u=LX.ruhig?.6:(t-t0)/D;if(u>1.12){gang++;t0=t;u=0}var m=F.m,li=LICHT[gang%5],bx=F.cx,by=F.y0+F.h*.93,gp=W[W.length-1];
    // Licht dieses Gangs und der Hügel
    LX.schein(c,F.cx+m*.3*Math.cos(gang*1.3),F.y0+F.h*.2,m*.7,li,LX.thema==='hell'?.2:.13);
    c.beginPath();c.moveTo(F.x0,by+F.h*.05);c.bezierCurveTo(F.x0+F.w*.2,by-F.h*.3,bx-m*.3,gp[1]-F.h*.02,gp[0],gp[1]-F.h*.02);c.bezierCurveTo(bx+m*.32,gp[1]-F.h*.02,F.x0+F.w*.82,by-F.h*.32,F.x0+F.w,by+F.h*.05);c.closePath();var g=c.createLinearGradient(0,gp[1],0,by+F.h*.05);g.addColorStop(0,LX.rgba(li,.3));g.addColorStop(.5,LX.rgba(LX.ELF,.1));g.addColorStop(1,LX.rgba(LX.ELF,0));c.fillStyle=g;c.fill();
    // der Baum
    c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=1.6;c.beginPath();c.moveTo(gp[0],gp[1]-F.h*.02);c.lineTo(gp[0],gp[1]-F.h*.1);c.stroke();c.fillStyle=LX.rgba(LX.ELF,.85);c.beginPath();c.arc(gp[0],gp[1]-F.h*.13,F.h*.045,0,6.3);c.fill();
    // der Weg und die Spuren früherer Gänge
    c.lineJoin='round';c.lineCap='round';c.strokeStyle=LX.rgba(LX.ELF,.5);c.lineWidth=1.2;c.beginPath();W.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.stroke();
    for(k=Math.max(0,gang-5);k<gang;k++){var ver=((k*7)%5-2)*.6;c.strokeStyle=LX.rgba(LICHT[k%5],.38);c.lineWidth=1;c.setLineDash([1,4]);c.beginPath();for(i=0;i<=28;i++){var q=auf(i/28,ver);if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1])}c.stroke()}c.setLineDash([]);
    var uu=Math.min(1,u),ver2=((gang*7)%5-2)*.6;c.strokeStyle=LX.rgba(LX.ROT,.95);c.lineWidth=1.6;c.beginPath();for(i=0;i<=40;i++){var f=uu*i/40,p=auf(f,ver2);if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.stroke();
    var pk=auf(uu,ver2),a=u>1?1-(u-1)/.12:1;LX.schein(c,pk[0],pk[1],15,LX.ROT,.5*a);c.fillStyle=LX.rgba(LX.ROT,a);c.beginPath();c.arc(pk[0],pk[1]-2,3.2,0,6.3);c.fill();
    LX.etikett(K,t-hin<2.4?'Noch einmal':'Gang '+(gang+1),1)}}}});
})();

// Adriana Cavarero: die Stimme hören, bevor sie etwas sagt. Sieben Ringe, jeder mit eigenem Verlauf.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'cavarero',wer:'Adriana Cavarero',titel:'Die Stimme hören, bevor sie etwas sagt',
 fuss:'Sieben Ringe, jeder mit eigenem Verlauf, keiner wie ein anderer. Einer nach dem anderen beginnt zu schwingen. Die Philosophin sagt: Bevor eine Stimme etwas sagt, hört man, dass da jemand ist, und zwar genau diese eine Person. Die Philosophie hat lange nur auf die Worte geachtet. Sie achtet auf die Stimme, die sich an jemanden wendet. Antippen lässt die nächste erklingen.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,k=0,k0=.3,V=[];
  function ring(c,v,r,amp,ph){c.beginPath();for(var i=0;i<=80;i++){var a=i/80*6.2832,s=0;for(var j=0;j<6;j++)s+=v.a[j]*Math.sin((j+2)*a+v.p[j]+ph*(j+1));var rr=r*(1+amp*s);if(i)c.lineTo(v.x+Math.cos(a)*rr,v.y+Math.sin(a)*rr);else c.moveTo(v.x+Math.cos(a)*rr,v.y+Math.sin(a)*rr)}c.closePath();c.stroke()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(3),dx=F.w*.33,dy=F.h*.34;V=[];for(var i=0;i<7;i++){var a=[],p=[];for(var j=0;j<6;j++){a.push((z()-.3)*.11);p.push(z()*6.283)}var w=i?(i-1)/6*6.2832+.5:0;V.push({x:F.cx+(i?Math.cos(w)*dx:0),y:F.cy+(i?Math.sin(w)*dy:0),a:a,p:p})}},
   tippen:function(){},los:function(t,tipp){if(tipp){k=(k+1)%7;k0=tt;hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=1.2;else tt+=dt;
    var z=tt-k0;if(z>3.8&&!LX.ruhig){k=(k+1)%7;k0=tt;z=0}var r0=S*.088;c.lineJoin='round';
    for(i=0;i<7;i++){if(i===k&&z>=0)continue;c.strokeStyle=LX.rgba(LX.ELF,.38);c.lineWidth=1.1;ring(c,V[i],r0,1,0)}
    if(z>=0){var v=V[k],sw=Math.exp(-z*.7);LX.schein(c,v.x,v.y,r0*2.4,LX.ROT,.35*sw+.1);for(j=0;j<3;j++){var f=(z*.45+j/3)%1;c.strokeStyle=LX.rgba(LX.ROT,.45*(1-f)*Math.min(1,z*2));c.lineWidth=1;ring(c,v,r0*(1+f*1.5),1,0)}
      c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=2.2;ring(c,v,r0,1+.6*Math.sin(z*10)*sw,Math.sin(z*7)*.12*sw)}
    LX.etikett(K,'Stimme '+(k+1)+' von 7: keine gleicht der anderen',1)}}}});
})();

// Joseph Beuys: für jeden Baum einen Stein. Ein Keil aus Steinen wird kleiner, während die Bäume mehr werden.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'beuys',wer:'Joseph Beuys',titel:'Für jeden Baum einen Stein',
 fuss:'Oben liegt ein Keil aus Steinen. Einer nach dem anderen wandert an einen Platz, und neben jedem wächst ein Baum. 1982 liess der Künstler in Kassel siebentausend Basaltsteine vor dem Museum aufschütten. Ein Stein durfte nur weg, wenn dafür irgendwo in der Stadt eine Eiche gepflanzt wurde. Fünf Jahre lang zeigte der Haufen, wie viel noch zu tun war. Der Stein bleibt, wie er ist, der Baum wächst weiter. Antippen pflanzt den nächsten Baum.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,off=0,N=21,E=1.3,T=1+21*1.3+8,ST=[];
  function stein(c,x,y,g,al,w){c.save();c.translate(x,y);c.rotate(w);c.beginPath();c.moveTo(-g*.5,-g*.2);c.lineTo(-g*.2,-g*.34);c.lineTo(g*.42,-g*.26);c.lineTo(g*.5,g*.1);c.lineTo(g*.2,g*.32);c.lineTo(-g*.4,g*.28);c.closePath();c.fillStyle=LX.rgba(LX.ELF,.5*al);c.fill();c.strokeStyle=LX.rgba(LX.ELF,.95*al);c.lineWidth=1.1;c.stroke();c.restore()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var r=LX.rng(82),g=S*.062,i=0,ro,j;ST=[];for(ro=0;ro<6;ro++)for(j=0;j<=ro;j++){ST.push({ax:F.cx+(j-ro/2)*g*1.05,ay:F.y0+F.h*.04+ro*g*.72,w:(r()-.5)*.8,k:r()})}
    var ord=[];for(i=0;i<N;i++)ord.push(i);ord.reverse();for(i=0;i<N;i++){var o=ST[ord[i]];o.i=i;o.bx=F.x0+F.w*(.09+(i%7)*.137+(r()-.5)*.02);o.by=F.y0+F.h*(.53+Math.floor(i/7)*.2+(r()-.5)*.015);o.h=F.h*(.06+r()*.025)}
    this.g=g},tippen:function(){},
   los:function(t,tipp){if(tipp){var zz=(tt+off)%T,n=Math.floor((zz-1)/E)+1,nb=n<N?1+n*E:T;if(zz<1)nb=1;off+=nb-zz;hin=t}},
   bild:function(t){var c=K.ctx,i,g=this.g;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=1+N*E+3;else tt+=dt;
    var zz=(tt+off)%T,aus=zz>T-1.4?1-ease((zz-(T-1.4))/1.4):1,rest=0;c.lineCap='round';c.lineJoin='round';c.save();c.globalAlpha=aus;
    for(i=0;i<N;i++){var o=ST[i],z=zz-1-o.i*E,p=ease(z/1.5);if(z<0)rest++;var x=LX.mix(o.ax,o.bx,p),y=LX.mix(o.ay,o.by,p)-Math.sin(p*3.1416)*S*.05;
      if(z>.9){var w=ease((z-.9)/7),bx=o.bx+g*.75,h=o.h*w,sw=Math.sin(tt*.8+o.k*6)*1.5*w;c.strokeStyle=LX.rgba(LX.ROT,.9);c.lineWidth=1+1.2*w;c.beginPath();c.moveTo(bx,o.by+g*.3);c.quadraticCurveTo(bx,o.by-h*.5,bx+sw,o.by-h);c.stroke();
        var R=g*(.2+.42*w);c.fillStyle=LX.rgba(LX.ROT,.3);c.beginPath();c.arc(bx+sw,o.by-h-R*.5,R,0,6.3);c.arc(bx+sw-R*.6,o.by-h-R*.1,R*.7,0,6.3);c.arc(bx+sw+R*.6,o.by-h-R*.15,R*.72,0,6.3);c.fill();
        if(z<2.2)LX.schein(c,bx,o.by,S*.07,LX.GOLD,.5*(1-(z-.9)/1.3))}
      stein(c,x,y,g,1,o.w*(1-p))}
    c.restore();
    LX.etikett(K,t-hin<1.6?'Ein Baum, ein Stein':(rest>0?(zz<1?'Ein Keil aus Steinen':'Noch '+rest+(rest===1?' Stein':' Steine')+' im Keil'):'Der Keil ist weg, die Bäume wachsen'),1)}}}});
})();

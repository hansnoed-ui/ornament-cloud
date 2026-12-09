// Emily Dickinson: Hefte nähen. Beschriebene Bögen legen sich aufeinander, ein Faden heftet sie; Heft um Heft wandert in die Reihe.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'dickinson',wer:'Emily Dickinson',titel:'Hefte nähen',
 fuss:'Fünf beschriebene Bögen legen sich aufeinander. Ein blauer Faden geht durch zwei Löcher am Falz und wird verknotet. Das Heft wandert nach unten in die Reihe, das nächste beginnt. So ordnete sie ihre Gedichte selbst, ohne Verlag und ohne Leser. Antippen heftet schneller.',
 neu:function(K){var F,t0=null,T=9,HER=[[-1,-.4],[1,-.2],[-.8,.7],[.9,.6],[0,-1]];
  function bogen(c,w,h,seed,pap,a){var r=LX.rng(seed),i,x,y;c.globalAlpha=a;c.shadowColor=LX.schf(.22);c.shadowBlur=9*K.D;c.shadowOffsetY=3*K.D;c.fillStyle='rgb('+pap.join(',')+')';c.fillRect(-w/2,-h/2,w,h);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
    c.strokeStyle=LX.rgba(LX.thema==='hell'?[40,36,30]:[50,44,36],.6);c.lineWidth=.8;c.beginPath();
    for(i=0;i<7;i++){y=-h*.36+i*h*.12;x=-w*.36;var ende=w*(.12+r()*.26);while(x<ende){var l=4+r()*13;c.moveTo(x,y+(r()-.5));c.lineTo(Math.min(ende,x+l),y+(r()-.5));x+=l+3;if(r()<.22){c.moveTo(x+1,y);c.lineTo(x+7,y);x+=11}}}
    c.stroke();c.globalAlpha=1}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp&&t0!==null)t0-=1.6},
   bild:function(t){var c=K.ctx;if(t0===null)t0=t;var tg=LX.ruhig?6.5:Math.max(0,t-t0),nr=Math.floor(tg/T),tt=tg-nr*T,hell=LX.thema==='hell',pap=hell?[253,250,243]:[224,216,198],
      w=F.m*.5,h=F.m*.64,cx=F.cx,cy=F.cy-F.m*.07,i,weg=ease((tt-7.2)/1.8),reihe=F.y0+F.h-16,slot=function(n){var sp=Math.min(22,F.w/11);return F.cx+((n%10)-4.5)*sp};
    // Reihe der fertigen Hefte
    for(i=Math.max(0,nr-9);i<nr;i++){c.save();c.translate(slot(i),reihe);c.fillStyle='rgb('+pap.join(',')+')';c.shadowColor=LX.schf(.2);c.shadowBlur=4*K.D;c.shadowOffsetY=1.5*K.D;c.fillRect(-6,-9,12,18);c.shadowColor='transparent';c.strokeStyle=LX.rgba(LX.ROT,.95);c.lineWidth=1;c.beginPath();c.moveTo(-4.5,-4);c.lineTo(-4.5,4);c.stroke();c.restore()}
    var sk=1-weg*(1-12/w),px=LX.mix(cx,slot(nr),weg),py=LX.mix(cy,reihe,weg);
    c.save();c.translate(px,py);c.scale(sk,sk);
    for(i=0;i<5;i++){var e=ease((tt-i*.55)/.9);if(e<=0)continue;c.save();c.translate((1-e)*HER[i][0]*F.m*.5+(i-2)*1.6*(1-weg),(1-e)*HER[i][1]*F.m*.4+(i-2)*-1.3*(1-weg));c.rotate((1-e)*HER[i][0]*.3+(i-2)*.012*Math.sin(nr*3+i));bogen(c,w,h,nr*17+i*5+3,pap,Math.min(1,e*1.6));c.restore()}
    // Faden am Falz
    var f=ease((tt-3.4)/2),x=-w/2+7,y1=-h*.24,y2=h*.24;if(f>0){c.fillStyle=LX.rgba([30,26,22],.7);[y1,y2].forEach(function(y){c.beginPath();c.arc(x,y,1.3,0,6.3);c.fill()});
      c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=1.5;c.lineCap='round';c.beginPath();c.moveTo(x,y1);c.lineTo(x,y1+(y2-y1)*Math.min(1,f*1.4));c.stroke();
      var kn=ease((f-.7)/.3);if(kn>0){c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+9*kn,-7*kn,x+15*kn,-2*kn);c.moveTo(x,0);c.quadraticCurveTo(x+8*kn,8*kn,x+13*kn,10*kn);c.stroke();c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(x,0,2.1*kn,0,6.3);c.fill()}}
    c.restore();
    LX.etikett(K,'Heft '+(nr%40+1)+' von 40',1)}}}});
})();

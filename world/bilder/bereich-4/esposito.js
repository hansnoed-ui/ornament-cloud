// Elena Esposito: mit offener Zukunft rechnen. Von der Gegenwart geht ein Fächer möglicher Verläufe aus; er verschiebt sich mit jedem Schritt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'esposito',wer:'Elena Esposito',titel:'Mit offener Zukunft rechnen',
 fuss:'Links die feste Linie dessen, was geschehen ist. Vom hellen Punkt der Gegenwart geht ein Fächer möglicher Verläufe aus. Mit jedem Schritt verschiebt sich der ganze Fächer: Jede Gegenwart hat ihre eigene Zukunft, und die früheren Fächer bleiben blass zurück. Antippen gibt dem Verlauf eine Wendung.',
 neu:function(K){var F,t0=null,T=22,KN=[],seed=3;
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},
   los:function(t,tipp){if(tipp&&t0!==null){var u=((t-t0)%T)/T;KN.push({u:u,d:(KN.length%2?1:-1)*(.35+.2*Math.sin(t))})}},
   bild:function(t){var c=K.ctx,i,k;if(t0===null)t0=t;var tg=Math.max(0,t-t0);if(tg>=T){t0=t;tg=0;KN=[];seed+=7}
    var up=LX.ruhig?.55:.04+.9*tg/(T-2.5),aus=tg>T-2.5?1-ease((tg-T+2.5)/2.5):1;up=Math.min(.94,up);var m=F.m,x0=F.x0+F.w*.03,W=F.w*.94;
    function weg(u){var y=(LX.fbm(u*2.6+seed,seed*.7,3)-.5)*m*.5;for(var j=0;j<KN.length;j++)if(u>KN[j].u)y+=(u-KN[j].u)*KN[j].d*m;return F.cy+Math.max(-F.h*.42,Math.min(F.h*.42,y))}
    function faecher(u0,a,lw){var y0=weg(u0),ph=u0*5+seed;c.lineWidth=lw;for(k=-4;k<=4;k++){c.strokeStyle=LX.rgba(k===0?LX.ROT:LX.ELF,a*(1-Math.abs(k)*.1));c.beginPath();c.moveTo(x0+u0*W,y0);for(i=1;i<=16;i++){var du=(1-u0)*i/16,y=y0+du*(k*.3+Math.sin(ph+k)*.12)*m*1.15+Math.sin(du*7+k*1.3+ph)*m*.07*du*2;c.lineTo(x0+(u0+du)*W,Math.max(F.y0,Math.min(F.y0+F.h,y)))}c.stroke()}}
    LX.raum(K,F);c.globalAlpha=aus;
    // vergangene Zukünfte
    for(var q=.04;q<up-.12;q+=.2)faecher(q,.1,.6);
    faecher(up,.5,.8);
    // Vergangenheit: feste Linie
    c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=2;c.lineCap='round';c.lineJoin='round';c.beginPath();for(i=0;i<=60;i++){var u=up*i/60,x=x0+u*W,y=weg(u);if(i)c.lineTo(x,y);else c.moveTo(x,y)}c.stroke();
    c.globalAlpha=1;LX.raumEnde(K,F);
    var px=x0+up*W,py=weg(up);LX.schein(c,px,py,26+3*Math.sin(t*2),LX.ROT,.35*aus);c.fillStyle=LX.rgba(LX.ROT,aus);c.beginPath();c.arc(px,py,4,0,6.3);c.fill();
    LX.etikett(K,'Gegenwart und ihre Zukünfte',aus)}}}});
})();

// Clarice Lispector: den Augenblick schreiben. Eine Schreibspur, deren Spitze scharf ist und deren Ende vergeht.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'lispector',wer:'Clarice Lispector',titel:'Den Augenblick schreiben',
 fuss:'Eine Linie schreibt, Zeile um Zeile. Scharf ist nur die Spitze: das Jetzt. Was eben noch dastand, verblasst schon, während weitergeschrieben wird. Der Text hält den Augenblick nicht fest, er geht mit ihm mit. Antippen setzt einen Punkt, der etwas länger bleibt.',
 neu:function(K){var F,t0=null,P=[],sl=0,MK=[],DAU=17,V=58,will=false;
  function stift(s){var Lz=F.w*.84,ZE=Math.max(5,Math.min(8,Math.floor(F.h/46))),ges=s*V,z=Math.floor(ges/Lz),xx=ges-z*Lz,zh=F.h/(ZE+.4),wort=LX.rausch(s*.9,z*3.1),hoch=wort>.27?1:0,a=s*8.6;
    return{x:F.x0+F.w*.08+xx+Math.sin(a)*8*hoch,y:F.y0+zh*(.7+(z%ZE))+(Math.cos(a)*7*(.5+LX.rausch(s*1.7,2))+Math.sin(a*.31)*6*LX.rausch(s*2,7)-(LX.rausch(s*3.1,9)>.72?9:0))*hoch,auf:!hoch||xx<2}}
  return{bauen:function(){F=LX.feld(K);P=[];sl=0},tippen:function(){},los:function(t,tipp){if(tipp)will=true},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var s=Math.max(0,t-t0);if(LX.ruhig&&!P.length){for(var q=0;q<5;q+=.012){var o=stift(q);o.t=q+(s-5);P.push(o)}sl=s}
    while(sl<s){sl+=.012;var p=stift(sl);p.t=sl;P.push(p)}while(P.length&&s-P[0].t>DAU)P.shift();
    var sp=P[P.length-1];if(will&&sp){MK.push({x:sp.x,y:sp.y,t:s});will=false}
    c.lineCap='round';c.lineJoin='round';
    // in Altersstufen bündeln
    for(var b=0;b<9;b++){var a=1-(b+.5)/9;c.strokeStyle=LX.rgba(LX.ELF,(Math.pow(a,1.25)*.95).toFixed(3));c.lineWidth=.9+.8*a;c.beginPath();var vor=null;for(i=0;i<P.length;i++){var st=Math.min(8,Math.floor((s-P[i].t)/DAU*9));if(st===b&&vor&&!P[i].auf&&!vor.auf){c.moveTo(vor.x,vor.y);c.lineTo(P[i].x,P[i].y)}vor=P[i]}c.stroke()}
    MK=MK.filter(function(m){return s-m.t<14});MK.forEach(function(m){var a=1-ease((s-m.t-6)/8);c.fillStyle=LX.rgba(LX.ROT,a);c.beginPath();c.arc(m.x,m.y,3,0,6.3);c.fill()});
    if(sp){LX.schein(c,sp.x,sp.y,20,LX.ROT,.4);c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(sp.x,sp.y,2.4,0,6.3);c.fill()}
    LX.etikett(K,'Jetzt',1)}}}});
})();

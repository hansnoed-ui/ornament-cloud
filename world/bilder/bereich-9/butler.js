// Judith Butler: die Wiederholung zeigen. Derselbe Strich, immer wieder, bis die Figur fest aussieht.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'butler',wer:'Judith Butler',titel:'Die Wiederholung zeigen',
 fuss:'Derselbe Strich wird wieder und wieder an dieselbe Stelle gesetzt, bis eine Figur dasteht, die fest aussieht, als wäre sie immer schon da gewesen. Butler beschrieb 1990 so das Geschlecht: Es entsteht aus Handlungen, die täglich wiederholt werden. Weil keine Wiederholung der vorigen ganz gleicht, kann es auch anders werden. Antippen setzt den nächsten Strich leicht daneben.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,N=[],rest=0,ende=-99,z=LX.rng(4),nn=0;
  function strich(c,ox,oy,p){var x=F.cx+ox,y=F.cy+oy;c.beginPath();c.moveTo(x-.2*S,y+.3*S);c.bezierCurveTo(x-.36*S,y-.2*S,x+.1*S,y-.44*S,x+.24*S,y-.1*S);if(p>.5)c.bezierCurveTo(x+.34*S,y+.2*S,x+.02*S,y+.32*S,x-.04*S,y+.02*S);c.stroke()}
  function neu(gold,t){nn++;var ab=gold||nn%11===0,s=z()<.5?-1:1;N.push({x:ab?s*S*(gold?.06:.035):(z()-.5)*1.2,y:ab?-s*S*.02:(z()-.5)*1.2,gold:gold,ab:ab,g:t});if(N.length>=46)ende=tt+2.5}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h*.95)},tippen:function(){},los:function(t,tipp){if(tipp&&ende<0){neu(true,t);hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null){tl=t;if(LX.ruhig)for(i=0;i<30;i++)neu(false,t-9)}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){tt+=dt;rest+=dt;if(rest>.42&&ende<0){rest=0;neu(false,t)}}
    if(ende>0&&tt>ende+1.6){N=[];ende=-99;nn=0}var A=ende>0?1-ease((tt-ende)/1.4):1;c.lineCap='round';c.lineJoin='round';c.lineWidth=S*.075;
    for(i=0;i<N.length;i++){var o=N[i],p=ease((t-o.g)/.4);c.strokeStyle=o.gold?LX.rgba(LX.GOLD,.5*A):(o.ab?LX.rgba(LX.ROT,.42*A):LX.rgba(LX.ELF,.11*A));strich(c,o.x,o.y,p)}
    LX.etikett(K,t-hin<2.4?'Daneben gesetzt: man sieht die Schichten':'Wiederholung '+Math.max(1,N.length)+(N.length>18?': sieht aus wie immer schon da':''),1)}}}});
})();

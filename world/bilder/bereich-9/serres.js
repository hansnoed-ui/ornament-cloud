// Michel Serres: den Dritten in der Leitung suchen. Zwischen zwei Punkten läuft ein Signal; ein Dritter setzt sich dazwischen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'serres',wer:'Michel Serres',titel:'Den Dritten in der Leitung suchen',
 fuss:'Zwischen zwei Punkten läuft ein Signal hin und her. Dann setzt sich ein Dritter auf die Leitung. Das Signal stockt, zweigt ab, und es entsteht ein Weg, den es vorher nicht gab. Der Philosoph nannte diesen Dritten 1980 den Parasiten: Mitesser, ungebetener Gast und Rauschen zugleich. Er stört, aber ohne ihn geschähe nichts Neues. Antippen setzt den Dritten an eine andere Stelle.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,C={p:.5,s:-1,g:3},ALT=[],z=LX.rng(15);
  function ende(o){var x=LX.mix(F.x0+F.w*.1,F.x0+F.w*.9,o.p);return[x,F.cy,x+F.w*.13*(o.p<.5?1:-1),F.cy+o.s*F.h*.34]}
  function ast(c,o,q,al,col){var e=ende(o);c.strokeStyle=LX.rgba(col,al);c.lineWidth=1.5;c.beginPath();c.moveTo(e[0],e[1]);for(var j=1;j<=18;j++){var u=q*j/18,v=1-u;c.lineTo(v*v*e[0]+2*v*u*e[0]+u*u*e[2],v*v*e[1]+2*v*u*(e[1]+o.s*F.h*.2)+u*u*e[3])}c.stroke();if(q>=1){c.fillStyle=LX.rgba(col,al);c.beginPath();c.arc(e[2],e[3],5,0,6.3);c.fill()}}
  function aufAst(o,u){var e=ende(o),v=1-u;return[v*v*e[0]+2*v*u*e[0]+u*u*e[2],v*v*e[1]+2*v*u*(e[1]+o.s*F.h*.2)+u*u*e[3]]}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},
   los:function(t,tipp){if(tipp){if(tt>C.g+1){C.w=tt;ALT.push(C);if(ALT.length>3)ALT.shift()}C={p:.24+z()*.52,s:-C.s,g:tt};hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=12;else tt+=dt;
    var ax=F.x0+F.w*.1,bx=F.x0+F.w*.9,y=F.cy,z1=tt-C.g,da=z1>0,q=ease((z1-1.6)/2.2),e=ende(C);c.lineCap='round';c.lineJoin='round';
    c.strokeStyle=LX.rgba(LX.ELF,.5);c.lineWidth=1.3;c.beginPath();c.moveTo(ax,y);c.lineTo(bx,y);c.stroke();
    for(i=0;i<ALT.length;i++){var al=1-ease((tt-ALT[i].w)/3);if(al>0)ast(c,ALT[i],1,.5*al,LX.ELF)}
    if(da&&q>0)ast(c,C,q,.95,LX.ROT);
    // Signale
    for(i=0;i<4;i++){var f=(tt*.3+i/4)%2,u=f<1?f:2-f,hin2=f<1,px=LX.mix(ax,bx,u),py=y;
      if(da){var d=u-C.p;if(q<1&&Math.abs(d)<.06&&z1<3.8){px=e[0]+d*F.w*.8+Math.sin(tt*14+i)*3;py=y+Math.cos(tt*11+i*2)*3}
        else if(q>=1&&i%2===1){var w=(tt*.3+i/4)%1;if(w<.5)px=LX.mix(ax,e[0],w*2);else{var m=aufAst(C,(w-.5)*2);px=m[0];py=m[1]}}}
      LX.schein(c,px,py,9,LX.ELF,.6);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(px,py,2.3,0,6.3);c.fill()}
    c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(ax,y,6,0,6.3);c.fill();c.beginPath();c.arc(bx,y,6,0,6.3);c.fill();
    if(da){var la=ease(z1/.5),cy2=LX.mix(y-C.s*-F.h*.0-F.h*.2,y,la);LX.schein(c,e[0],cy2,S*.09,LX.GOLD,.7*la);c.fillStyle=LX.rgba(LX.GOLD,la);c.beginPath();c.arc(e[0],cy2,6.5,0,6.3);c.fill()}
    LX.etikett(K,t-hin<2.2?'Der Dritte sitzt jetzt woanders':(!da?'Zwei, so scheint es':(q<=0?'Der Dritte stört':(q<1?'Etwas zweigt ab':'Ein Weg, den es vorher nicht gab'))),1)}}}});
})();

// Apichatpong Weerasethakul: zwei Zeiten in einem Raum. Ein stiller Raum, zwei Lichter, die sich durchdringen, ohne sich zu mischen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'apichatpong',wer:'Apichatpong Weerasethakul',titel:'Zwei Zeiten in einem Raum',
 fuss:'Ein stiller Raum, ein Tisch. Darin zwei Gegenwarten: eine warme und eine kühle, die jetzige und eine frühere. Sie sitzen am selben Tisch und gehen durcheinander hindurch, ohne sich zu stören. Die Vergangenheit ist hier nicht vorbei, sie ist im selben Zimmer. Antippen lässt die frühere Zeit hervortreten.',
 neu:function(K){var F,vor=-99,tl=null,e=0,hin=-9;
  function gestalt(c,x,y,h,col,a,t,ph){var g=LX.glut(col),w=h*.5;c.save();c.globalCompositeOperation=LX.add();c.globalAlpha=a;c.drawImage(g,x-w,y-h*1.05,w*2,h*1.5);c.drawImage(g,x-w*.5,y-h*1.25+Math.sin(t*.5+ph)*2,w,w);c.restore()}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp){vor=t-vor<7?-99:t;hin=t}},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var zi=t-vor<7?1:0;e+=(zi-e)*Math.min(1,dt*1.5);var E=ease(e),m=F.m,cx=F.cx,cy=F.cy,w=Math.min(F.w*.46,m*.6),h=m*.34,
      warm=LX.thema==='hell'?[176,120,40]:[236,180,96],kuehl=LX.ROT;
    // der Raum: Rückwand, Boden, Fluchtlinien
    c.strokeStyle=LX.rgba(LX.ELF,.34);c.lineWidth=.8;c.beginPath();c.rect(cx-w*.62,cy-h*.95,w*1.24,h*1.3);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){var ex=cx+q[0]*w*.62,ey=q[1]<0?cy-h*.95:cy+h*.35;c.moveTo(ex,ey);c.lineTo(ex+q[0]*w*.34,ey+q[1]*h*.42)});c.stroke();
    // Fenster mit wanderndem Licht
    c.strokeStyle=LX.rgba(LX.ELF,.4);c.strokeRect(cx+w*.2,cy-h*.72,w*.26,h*.5);LX.schein(c,cx+w*.33,cy-h*.47,w*.3,LX.mix?warm:warm,.16+.06*Math.sin(t*.3));
    var ta=cy+h*.52;LX.see(c,cx,ta+h*.2,w*.9,.3,1);
    // zwei Gegenwarten: sie wandern langsam und gehen durcheinander hindurch
    var d=Math.sin(t*.22)*w*.34,x1=cx-w*.2+d,x2=cx+w*.2-d;gestalt(c,x1,ta,h*.9,warm,.85*(1-E*.55),t,0);gestalt(c,x2,ta,h*.9,kuehl,.4+.6*E,t,2);
    // der Tisch
    c.strokeStyle=LX.rgba(LX.ELF,.85);c.lineWidth=1.6;c.lineCap='round';c.beginPath();c.moveTo(cx-w*.42,ta);c.lineTo(cx+w*.42,ta);c.moveTo(cx-w*.34,ta);c.lineTo(cx-w*.36,ta+h*.34);c.moveTo(cx+w*.34,ta);c.lineTo(cx+w*.36,ta+h*.34);c.stroke();
    c.save();c.font='500 11px "Barlow Condensed",sans-serif';try{c.letterSpacing='2.5px'}catch(q){}c.textAlign='center';c.fillStyle=LX.rgba(warm,.9*(1-E*.5));c.fillText('JETZT',x1,ta+h*.62);c.fillStyle=LX.rgba(kuehl,.5+.5*E);c.fillText('FRÜHER',x2,ta+h*.62+14);c.restore();
    LX.etikett(K,E>.5?'Die frühere Zeit tritt hervor':'Beide im selben Zimmer',t-hin<2.6?1:Math.abs(E-.5)*2)}}}});
})();

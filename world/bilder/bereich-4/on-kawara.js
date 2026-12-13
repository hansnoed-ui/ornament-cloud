// On Kawara: das Tagesbild. Das Datum des Tages entsteht, während der Tag abläuft; was bis Mitternacht nicht fertig ist, wird verworfen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'on-kawara',wer:'On Kawara',titel:'Das Tagesbild',
 fuss:'Das Datum von heute entsteht, Zug um Zug, während unten der Tag abläuft. Ist es vor Mitternacht fertig, kommt es zu den anderen Tagen. Ist es nicht fertig, wird es verworfen. Dieselbe Regel, jeden Tag neu erfüllt: Das Bild sagt nur, dass es diesen Tag gab. Antippen ändert nichts an der Frist.',
 neu:function(K){var F,t0=null,T=9,MON=['JAN.','FEB.','MÄRZ','APR.','MAI','JUNI','JULI','AUG.','SEPT.','OKT.','NOV.','DEZ.'],heute=new Date(),hin=-9;
  function tag(n){var d=new Date(heute.getFullYear(),heute.getMonth(),heute.getDate()+n);return{g:d.getDate()+'. '+MON[d.getMonth()]+' '+d.getFullYear(),k:d.getDate()+'.'+(d.getMonth()+1)+'.'+d.getFullYear()}}
  function fehl(n){return n%4===2}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp)hin=t},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tg=LX.ruhig?5:Math.max(0,t-t0),nr=Math.floor(tg/T),u=(tg-nr*T)/T,m=F.m,d=tag(nr),f=fehl(nr),cy=F.cy+F.h*.06,
      gr=Math.min(m*.15,F.w*.13),fort=f?Math.min(.58,u*.66):Math.min(1,u/.7),weg=f?ease((u-.9)/.1):ease((u-.9)/.1);
    // die Reihe der fertigen Tage
    c.font='300 11px "IBM Plex Mono",monospace';c.textAlign='center';var z=0;for(i=nr-1;i>=0&&z<6;i--){if(fehl(i))continue;c.fillStyle=LX.rgba(LX.ELF,.62-z*.09);c.fillText(tag(i).k,F.cx,F.y0+F.h*.3-z*17-(1-weg)*0);z++}
    // das Datum von heute
    c.font='300 '+gr+'px "Hanken Grotesk",system-ui,sans-serif';try{c.letterSpacing='-1px'}catch(e){}var w=c.measureText(d.g).width,x0=F.cx-w/2;
    c.save();c.beginPath();c.moveTo(x0-4,cy-gr);for(var y=cy-gr;y<=cy+gr*.5;y+=4)c.lineTo(x0-4+(w+8)*fort+Math.sin(y*.5+nr)*2.5,y);c.lineTo(x0-4,cy+gr*.5);c.closePath();c.clip();
    c.fillStyle=LX.rgba(LX.ROT,f?1-weg:1);c.textBaseline='alphabetic';c.textAlign='left';
    if(!f&&weg>0){c.translate(0,-(cy-(F.y0+F.h*.3))*weg);c.globalAlpha=1-weg*.6}c.fillText(d.g,x0,cy);c.restore();try{c.letterSpacing='0px'}catch(e){}
    if(fort<1&&weg<=0){var px=x0-4+(w+8)*fort;LX.schein(c,px,cy-gr*.35,14,LX.ROT,.35)}
    // der Tag läuft ab
    var lx=F.x0+F.w*.1,lw=F.w*.8,ly=cy+gr*1.2;c.strokeStyle=LX.rgba(LX.ELF,.3);c.lineWidth=.7;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+lw,ly);for(i=0;i<=4;i++){c.moveTo(lx+lw*i/4,ly-3);c.lineTo(lx+lw*i/4,ly+3)}c.stroke();
    var uu=Math.min(1,u/.9);c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=1.4;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+lw*uu,ly);c.stroke();c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(lx+lw*uu,ly,3,0,6.3);c.fill();
    c.font='300 10px "IBM Plex Mono",monospace';c.fillStyle=LX.rgba(LX.ELF,.55);c.textAlign='left';c.fillText('0 Uhr',lx,ly+18);c.textAlign='right';c.fillText('Mitternacht',lx+lw,ly+18);
    LX.etikett(K,t-hin<2.6?'Die Frist bleibt':f&&u>.86?'Nicht fertig · verworfen':u>.72&&!f?'Fertig vor Mitternacht':'Heute',1)}}}});
})();

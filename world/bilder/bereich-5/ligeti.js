// György Ligeti: hundert Metronome. Hundert Pendel, jedes in seinem Tempo; eines nach dem anderen bleibt stehen, bis ein einziges schwingt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'ligeti',wer:'György Ligeti',titel:'Hundert Metronome',
 fuss:'Hundert Taktgeber werden aufgezogen und losgelassen, jeder in seinem Tempo. Zuerst ist es ein Flimmern ohne Ordnung. Dann läuft einer nach dem anderen ab, Muster treten hervor, zuletzt schwingt ein einziger. Dann ist es still. Niemand spielt; das Stück ist die Zeit, die die Federn brauchen. Antippen zieht alle wieder auf.',
 neu:function(K){var F,M=[],t0=null,hin=-9,r=LX.rng(3),ende=0;
  function auf(){M=[];ende=0;for(var i=0;i<100;i++){var d=i===37?24:4+Math.pow(r(),1.4)*17;M.push({p:.42+r()*.9,d:d,ph:r()*6.28});ende=Math.max(ende,d)}}
  return{bauen:function(){F=LX.feld(K);if(!M.length)auf()},tippen:function(){},los:function(t,tipp){if(tipp){auf();t0=t;hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?ende-3:Math.max(0,t-t0);if(tt>ende+4.5){auf();t0=t;tt=0}var zw=Math.min(F.w,F.h*1.0)/10,x0=F.cx-zw*5,y0=F.cy-zw*5,L=zw*.62,n=0,aufz=ease(tt/.7);
    c.lineCap='round';
    // stehende zuerst (blass), dann die schwingenden
    c.strokeStyle=LX.rgba(LX.ELF,.22);c.lineWidth=1;c.beginPath();for(i=0;i<100;i++){var m=M[i];if(tt<m.d)continue;var x=x0+(i%10+.5)*zw,y=y0+(Math.floor(i/10)+.85)*zw,w=.12*Math.sin(m.ph);c.moveTo(x,y);c.lineTo(x+Math.sin(w)*L,y-Math.cos(w)*L)}c.stroke();
    c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=1.3;c.beginPath();var S=[];for(i=0;i<100;i++){var q=M[i];if(tt>=q.d)continue;n++;var x2=x0+(i%10+.5)*zw,y2=y0+(Math.floor(i/10)+.85)*zw,aus=Math.min(1,(q.d-tt)/1.2),w2=Math.sin(tt/q.p*6.2832+q.ph)*.62*aus*aufz;c.moveTo(x2,y2);var ex=x2+Math.sin(w2)*L,ey=y2-Math.cos(w2)*L;c.lineTo(ex,ey);S.push([x2+Math.sin(w2)*L*.6,y2-Math.cos(w2)*L*.6])}c.stroke();
    c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();S.forEach(function(s){c.moveTo(s[0]+2.2,s[1]);c.arc(s[0],s[1],2.2,0,6.3)});c.fill();
    if(n===1&&S.length)LX.schein(c,S[0][0],S[0][1],22,LX.ROT,.5);
    LX.etikett(K,t-hin<2.2?'Alle aufgezogen':n===0?'Stille':n===1?'Das letzte':n+' von 100 ticken',1)}}}});
})();

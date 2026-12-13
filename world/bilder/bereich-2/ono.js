// Yoko Ono: die Anweisung als Werk. Ein getippter Satz; darunter führt ihn jede Hand anders aus.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'ono',wer:'Yoko Ono',titel:'Die Anweisung als Werk',
 fuss:'Oben steht ein Satz, der sagt, was zu tun ist. Darunter wird er ausgeführt, wieder und wieder, und keine Ausführung gleicht der anderen: Der Satz bleibt, das Werk entsteht jedes Mal neu. Antippen führt ihn noch einmal aus.',
 neu:function(K){var F,t0=null,r=LX.rng(90),A=[],naechste=null,zahl=0,TX=LX.en?['Draw a circle in the air.','Keep it.']:['Zeichne einen Kreis in die Luft.','Behalte ihn.'];
  function neu(t){zahl++;A.push({t:t,cx:(r()-.5)*.16,cy:(r()-.5)*.12,R:.2+r()*.13,a0:r()*6.28,dir:r()<.5?1:-1,el:.82+r()*.3,ro:r()*3,w1:.02+r()*.05,k1:2+(r()*3|0),p1:r()*6,dr:(r()-.5)*.14,ue:-.25+r()*.6,dau:3+r()*3.5,br:.9+r()*.9});if(A.length>7)A.shift();naechste=t+7.5}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp&&t0!==null&&t-t0>3)neu(t)},
   bild:function(t){var c=K.ctx,n,j;if(t0===null)t0=t;var tt=LX.ruhig?99:t-t0,m=F.m,ges=TX[0].length+TX[1].length,zeig=Math.floor(tt/.055);
    if(naechste===null&&tt>ges*.055+.6)neu(t);if(naechste!==null&&!LX.ruhig&&t>naechste)neu(t);
    // die Anweisung, getippt
    c.save();c.font='300 '+Math.max(12,Math.min(15,F.w*.04))+'px "IBM Plex Mono",monospace';c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=LX.rgba(LX.ELF,.92);var tw=c.measureText(TX[0]).width,tx=F.cx-tw/2,ty=F.y0+Math.max(18,F.h*.07);
    var a=TX[0].slice(0,zeig),b=TX[1].slice(0,Math.max(0,zeig-TX[0].length-6));c.fillText(a,tx,ty);c.fillText(b,tx,ty+22);
    if(zeig<ges+8&&Math.floor(tt*2.4)%2===0){var cu=b.length||zeig>TX[0].length?[tx+c.measureText(b).width,ty+22]:[tx+c.measureText(a).width,ty];c.fillStyle=LX.rgba(LX.ROT,.9);c.fillRect(cu[0]+2,cu[1]-12,1.5,14)}c.restore();
    // die Ausführungen
    var cy0=F.cy+F.h*.07,Rm=Math.min(m,F.h*.8);c.lineCap='round';c.lineJoin='round';
    A.forEach(function(q,i){var e=LX.ruhig?1:Math.min(1,(t-q.t)/q.dau),letzte=i===A.length-1,al=letzte?1:Math.max(.12,.5-.09*(A.length-1-i)),ges2=6.283+q.ue,M=90,bis=Math.ceil(M*ease(e)),kopf=null;if(e<=0)return;
      c.beginPath();for(j=0;j<=bis;j++){var u=j/M,th=q.a0+q.dir*u*ges2,rr=q.R*Rm*(1+q.w1*Math.sin(q.k1*th+q.p1)+q.dr*u+.012*Math.sin(th*9+q.p1)),x0=Math.cos(th)*rr,y0=Math.sin(th)*rr*q.el,x=F.cx+q.cx*m+x0*Math.cos(q.ro)-y0*Math.sin(q.ro),y=cy0+q.cy*m+x0*Math.sin(q.ro)+y0*Math.cos(q.ro);if(j)c.lineTo(x,y);else c.moveTo(x,y);kopf=[x,y]}
      c.strokeStyle=letzte?LX.rgba(LX.ROT,.95):LX.rgba(LX.ELF,al);c.lineWidth=letzte?q.br*1.25:q.br*.8;c.stroke();
      if(letzte&&e<1&&kopf){LX.schein(c,kopf[0],kopf[1],12,LX.GOLD,.4);c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(kopf[0],kopf[1],1.8,0,6.3);c.fill()}});
    LX.etikett(K,zahl?'Ausführung '+zahl:'Anweisung',1)}}}});
})();

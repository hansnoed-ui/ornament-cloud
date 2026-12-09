// Berthe Morisot: den Blick einer anderen malen. Zwei Perlen, dazwischen ein Schleier aus Stoff; einmal hindurch gesehen, einmal darauf.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'morisot',wer:'Berthe Morisot',titel:'Den Blick einer anderen malen',
 fuss:'Zwei Perlen auf einem Tisch, dazwischen hängt ein Schleier, der sich im Luftzug bewegt. Ein Faden verbindet die Perlen wie ein Blick. Antippen wechselt: einmal sieht man durch den Stoff hindurch, einmal bleibt der Blick auf seinen Falten liegen.',
 neu:function(K){var F,u=0,ziel=0,tl=null,naechste=null;
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp){ziel=1-ziel;naechste=t+11.2}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;if(!LX.ruhig&&t>naechste){ziel=1-ziel;naechste=t+9.1}
    u+=(ziel-u)*Math.min(1,dt*0.8);if(LX.ruhig)u=ziel;var e=ease(u),m=F.m,hell=LX.thema==='hell',tt=LX.ruhig?0:t,
      ax=F.cx-m*.36,ay=F.cy+m*.3,ar=m*.085,bx=F.cx+m*.2,by=F.cy-m*.06,br=m*.058,vx0=F.cx-m*.2,vw=m*.62,vy0=F.y0+m*.03,vh=F.cy+m*.2-vy0,kx=LX.mix(ax,bx,.6),ky=LX.mix(ay-ar*.2,by,.6);
    LX.see(c,F.cx,F.cy+m*.26,m*.8,.3,1);
    // hintere Perle und der Teil des Blicks hinter dem Stoff
    LX.koerper(c,bx,by,br,br,[236,226,210],1,.85);c.beginPath();c.moveTo(kx,ky);c.lineTo(bx-br*.8,by+br*.3);c.strokeStyle=LX.rgba(LX.ROT,.9);c.lineWidth=1.2;c.stroke();
    // Stange und Schleier: Spalte für Spalte, Falten fangen Licht
    var n=Math.ceil(vw/1.5),al=LX.mix(.2,.93,e),bo=[];
    c.fillStyle=LX.schf(.3);c.fillRect(vx0-m*.05+2,vy0+3,vw+m*.1,2.5);
    for(i=0;i<n;i++){var a=i/n,x=vx0+a*vw,ph=a*15+Math.sin(tt*.21+a*3)*1.3,ph2=a*37-tt*.13,s=Math.cos(ph)*.7+Math.cos(ph2)*.3,hh=Math.sin(ph)*.7+Math.sin(ph2)*.3,sh=Math.max(.5,Math.min(1.08,.84+.26*s)),un=vy0+vh+hh*m*.012+Math.sin(a*Math.PI)*m*.03;
      var v=hell?sh:sh*.88,d=al*(.74+.26*Math.abs(hh))*(i%2?.9:1);c.fillStyle='rgba('+(252*v|0)+','+(248*v|0)+','+(240*v|0)+','+d.toFixed(3)+')';c.fillRect(x,vy0,1.6,un-vy0);if(i%7===0)bo.push([x,un])}
    // Saum und Schatten des Stoffs auf dem Tisch
    c.beginPath();bo.forEach(function(p,j){if(j)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.strokeStyle='rgba(255,255,255,'+(.5*al).toFixed(3)+')';c.lineWidth=1.2;c.stroke();
    c.save();c.translate(0,5);c.strokeStyle=LX.schf(.2+.2*e);c.lineWidth=3;c.stroke();c.restore();
    var sg=c.createLinearGradient(0,vy0,0,vy0+12);sg.addColorStop(0,LX.schf(.3));sg.addColorStop(1,LX.schf(0));c.fillStyle=sg;c.fillRect(vx0,vy0,vw,12);
    c.fillStyle=hell?'#8d8068':'#b9a780';c.fillRect(vx0-m*.05,vy0-2.5,vw+m*.1,3);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(vx0-m*.05,vy0-2.5,vw+m*.1,.8);
    // vordere Perle und der Blick bis zum Stoff
    c.beginPath();c.moveTo(ax+ar*.75,ay-ar*.55);c.lineTo(kx,ky);c.strokeStyle=LX.rgba(LX.ROT,.95);c.lineWidth=1.2;c.stroke();
    if(e>.02){c.save();c.globalCompositeOperation=hell?'source-over':'lighter';LX.schein(c,kx,ky,m*.07,hell?[255,252,240]:[222,178,104],.8*e);c.restore();c.beginPath();c.arc(kx,ky,2.2,0,6.3);c.fillStyle=LX.rgba(LX.ROT,e);c.fill()}
    LX.koerper(c,ax,ay,ar,ar,[240,231,216],1,.9);
    LX.etikett(K,u<.5?'Hindurch':'Darauf',Math.abs(u-.5)*2)}}}});
})();

// Hilma af Klint: für später malen. Ein Bild entsteht und bleibt blass, während die Jahre laufen; erst spät tritt es in Farbe hervor.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'af-klint',wer:'Hilma af Klint',titel:'Für später malen',
 fuss:'Ringe und eine Spirale entstehen und bleiben blass, als lägen sie unter einem Tuch. Unten laufen die Jahre. Sie wollte, dass ihre Bilder erst lange nach ihrem Tod gezeigt werden; erst dann tritt die Farbe hervor. Antippen lässt die Jahre schneller laufen.',
 neu:function(K){var F,t0=null,SEG=[6,8,12,16],RR=[.42,.6,.79,1];
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp&&t0!==null)t0-=3},
   bild:function(t){var c=K.ctx;if(t0===null)t0=t;var tt=LX.ruhig?20:Math.max(0,t-t0)%28,hell=LX.thema==='hell',R=F.m*.43,cx=F.cx,cy=F.cy,
      g=ease(tt/2.6),jahr=Math.round(1907+79*Math.min(1,Math.max(0,tt-1)/15)),e=ease((jahr-1968)/18),aus=tt>25.5?1-ease((tt-25.5)/2.5):1,
      FA=[LX.ROT,LX.GOLD,hell?[163,90,102]:[207,154,160],hell?[60,56,50]:[241,232,214]],i,k;
    function zeichne(farbig,a){if(a<=.004)return;c.lineCap='butt';
      for(i=0;i<4;i++){var n=SEG[i],r=R*RR[i],dr=Math.sin(t*.05*(i%2?1:-1)+i)*.25;c.lineWidth=R*(.05+.012*i);
        for(k=0;k<n;k++){var a0=dr+k/n*6.2832,a1=a0+6.2832/n*.86*g;c.strokeStyle=LX.rgba(farbig?FA[(k+i)%4]:LX.ELF,a*(farbig?(k%2?.95:.7):.5));c.beginPath();c.arc(cx,cy,r,a0,a1);c.stroke()}}
      // Spirale in der Mitte
      c.lineCap='round';c.lineWidth=1.6;c.strokeStyle=LX.rgba(farbig?FA[0]:LX.ELF,a*(farbig?1:.6));c.beginPath();var N=Math.round(120*g),th;for(k=0;k<=N;k++){th=k/120*15.7;var rr=R*.3*th/15.7,x=cx+Math.cos(th+t*.08)*rr,y=cy+Math.sin(th+t*.08)*rr;if(k)c.lineTo(x,y);else c.moveTo(x,y)}c.stroke();
      // zwei kleine Kreise: ein Paar
      [[-1,1],[1,0]].forEach(function(q){c.fillStyle=LX.rgba(farbig?FA[q[1]]:LX.ELF,a*(farbig?.95:.4)*g);c.beginPath();c.arc(cx+q[0]*R*.6,cy,R*.045,0,6.3);c.fill()})}
    LX.see(c,cx,cy,R*1.25,1,.6+.4*e);
    zeichne(false,.3*(1-e)*aus);zeichne(true,e*aus);
    if(e>.02)LX.schein(c,cx,cy,R*.5,LX.GOLD,.14*e*aus);
    var wort=jahr<1944?'gemalt, kaum gezeigt':jahr<1964?'verschlossen':jahr<1986?'wartet':'gezeigt';
    c.save();c.fillStyle=LX.rgba(LX.ELF,.85*aus);c.font='300 15px "IBM Plex Mono",monospace';c.textAlign='center';c.fillText(String(jahr),cx,F.y0+F.h+4);c.restore();
    LX.etikett(K,wort,aus)}}}});
})();

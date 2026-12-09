// Carmen Herrera: die Kante. Klebband, Farbe, Band ab: ein Keil mit scharfem Rand. Dann laufen die Jahre, und das Bild bleibt, wie es ist.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'herrera',wer:'Carmen Herrera',titel:'Die Kante',
 fuss:'Zwei Streifen Klebband, eine Farbe, das Band wird abgezogen: Übrig bleibt ein Keil mit messerscharfem Rand. Dann laufen die Jahre, und am Bild ändert sich nichts. Sie malte so sechs Jahrzehnte lang, fast ohne Publikum; die Kante wartete. Antippen lässt die Jahre schneller laufen.',
 neu:function(K){var F,t0=null;
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp&&t0!==null)t0-=2.5},
   bild:function(t){var c=K.ctx;if(t0===null)t0=t;var tt=LX.ruhig?22:Math.max(0,t-t0)%28,m=F.m,aus=tt>25.5?1-ease((tt-25.5)/2.5):1,
      P1=[F.cx-m*.4,F.cy-m*.36],P2=[F.cx+m*.44,F.cy+m*.06],P3=[F.cx-m*.4,F.cy+m*.36],
      band=ease(tt/1.5),farbe=ease((tt-1.4)/3),ab=ease((tt-4.6)/2.4),jahr=Math.round(1948+56*Math.min(1,Math.max(0,tt-7)/13)),hell=LX.thema==='hell';
    function keil(){c.beginPath();c.moveTo(P1[0],P1[1]);c.lineTo(P2[0],P2[1]);c.lineTo(P3[0],P3[1]);c.closePath()}
    c.globalAlpha=aus;
    // leiser Schatten, damit die Fläche auf dem Grund liegt
    if(farbe>0){c.save();keil();c.clip();var xr=P1[0]-4+(P2[0]-P1[0]+12)*farbe;c.beginPath();c.moveTo(P1[0]-6,P1[1]-6);for(var y=P1[1]-6;y<=P3[1]+6;y+=6)c.lineTo(xr+Math.sin(y*.21)*5*(1-farbe)+Math.sin(y*.05)*9*(1-farbe),y);c.lineTo(P1[0]-6,P3[1]+6);c.closePath();
      var g=c.createLinearGradient(P1[0],P1[1],P2[0],P3[1]);var b=LX.ROT,sh=.5+.5*Math.sin(t*.25);g.addColorStop(0,'rgb('+b.map(function(v){return Math.min(255,v*(1.02+.05*sh))|0}).join(',')+')');g.addColorStop(1,'rgb('+b.map(function(v){return v*(.93+.04*sh)|0}).join(',')+')');c.fillStyle=g;c.fill();c.restore()}
    // Klebband aussen an den beiden langen Kanten; wird vom Spitz her abgezogen
    [[P1,P2,-1],[P3,P2,1]].forEach(function(q){var A=q[0],B=q[1],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.sqrt(dx*dx+dy*dy),nx=-dy/l*q[2]*-1,ny=dx/l*q[2]*-1,bw=10,von=0,bis=band*(1-ab);if(bis<=0.001)return;
      var ex=A[0]-dx*.06,ey=A[1]-dy*.06,L=1.12*bis;c.save();c.shadowColor=LX.schf(.2);c.shadowBlur=3*K.D;c.shadowOffsetY=1*K.D;c.fillStyle=hell?'rgba(226,204,140,.93)':'rgba(214,196,140,.9)';c.beginPath();c.moveTo(ex,ey);c.lineTo(ex+dx*L,ey+dy*L);c.lineTo(ex+dx*L+nx*bw,ey+dy*L+ny*bw);c.lineTo(ex+nx*bw,ey+ny*bw);c.closePath();c.fill();c.restore();
      if(ab>0&&ab<1){c.strokeStyle=hell?'rgba(196,172,104,.95)':'rgba(190,172,120,.95)';c.lineWidth=bw*.8;c.lineCap='butt';c.beginPath();var zx=ex+dx*L+nx*bw*.5,zy=ey+dy*L+ny*bw*.5;c.moveTo(zx,zy);c.quadraticCurveTo(zx+nx*20,zy+ny*20,zx-dx*.08+nx*30,zy-dy*.08+ny*30-8);c.stroke()}});
    c.globalAlpha=1;
    if(jahr>=2004){var z=ease((tt-20)/1.2)*aus;c.fillStyle=LX.rgba(LX.GOLD,z);c.beginPath();c.arc(P2[0]+m*.07,P2[1],4*z,0,6.3);c.fill();LX.schein(c,P2[0]+m*.07,P2[1],22,LX.GOLD,.3*z)}
    c.save();c.fillStyle=LX.rgba(LX.ELF,.85*aus*ease((tt-6)/1.2));c.font='300 15px "IBM Plex Mono",monospace';c.textAlign='center';c.fillText(String(jahr),F.cx,F.y0+F.h+4);c.restore();
    LX.etikett(K,tt<1.5?'Klebband':tt<4.6?'Farbe':tt<7?'Band ab':jahr<2004?'die Kante wartet':'2004 · zum ersten Mal verkauft',aus)}}}});
})();

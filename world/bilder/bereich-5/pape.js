// Lygia Pape: Fäden wie Licht spannen. Bündel feiner goldener Fäden; je nach Standpunkt leuchten sie auf oder treten zurück.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'pape',wer:'Lygia Pape',titel:'Fäden wie Licht spannen',
 fuss:'Bündel dünner goldener Fäden stehen schräg im Raum, vom Boden bis zur Decke. Je nachdem, wo man steht, leuchten einige auf wie Lichtstrahlen, andere verschwinden fast. Das Ganze ist von keinem Punkt aus zu sehen; es entsteht im Gehen. Antippen wechselt den Standpunkt.',
 neu:function(K){var F,B=[],v=0,vz=null,tl=null,hin=-9,r=LX.rng(22),NB=5,nr=0;
  return{bauen:function(){F=LX.feld(K);r=LX.rng(22);B=[];for(var i=0;i<NB;i++){var x=(i+.5)/NB;B.push({ob:x+(r()-.5)*.5,un:x+(r()-.5)*.16,br:.07+r()*.05,v:i/(NB-1),z:r()})}},
   tippen:function(){},los:function(t,tipp){if(tipp){nr=(nr+1+((Math.random()*(NB-1))|0))%NB;vz={v:B[nr].v,t:t};hin=t}},
   bild:function(t){var c=K.ctx,i,k;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var zi=LX.ruhig?.5:.5+.5*Math.sin(t*.42-1.2);if(vz){if(t-vz.t<5)zi=vz.v;else vz=null}v+=(zi-v)*Math.min(1,dt*2);
    var x0=F.x0+F.w*.04,W=F.w*.92,yo=F.y0+F.h*.02,yu=F.y0+F.h*.98,dunkel=LX.thema!=='hell';
    // Boden und Decke: zwei leise Linien
    c.strokeStyle=LX.rgba(LX.ELF,.16);c.lineWidth=.7;c.beginPath();c.moveTo(x0,yu);c.lineTo(x0+W,yu);c.stroke();
    B.forEach(function(b,j){var h=Math.exp(-Math.pow((v-b.v)/.2,2)),a=.1+.9*h,par=(v-.5)*W*.12*(b.z-.5);
      if(h>.05){c.save();c.globalCompositeOperation=LX.add();c.globalAlpha=.5*h;var g=c.createLinearGradient(0,yo,0,yu);g.addColorStop(0,LX.rgba(LX.GOLD,dunkel?.5:.22));g.addColorStop(1,LX.rgba(LX.GOLD,0));c.fillStyle=g;c.beginPath();c.moveTo(x0+b.ob*W+par,yo);c.lineTo(x0+(b.ob+b.br)*W+par,yo);c.lineTo(x0+(b.un+b.br)*W,yu);c.lineTo(x0+b.un*W,yu);c.closePath();c.fill();c.restore()}
      c.strokeStyle=LX.rgba(dunkel?[244,214,150]:LX.GOLD,a);c.lineWidth=.5+.5*h;c.beginPath();for(k=0;k<16;k++){var f=k/15;c.moveTo(x0+(b.ob+b.br*f)*W+par,yo);c.lineTo(x0+(b.un+b.br*f)*W,yu)}c.stroke();
      if(h>.4)LX.see(c,x0+(b.un+b.br/2)*W,yu,W*b.br*1.6,.25,h)});
    // der Standpunkt
    var sx=x0+W*(.08+.84*v),sy=F.y0+F.h+6;c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(sx,sy,3.5,0,6.3);c.fill();LX.schein(c,sx,sy,14,LX.ROT,.4);
    LX.etikett(K,t-hin<2.6?'Ein anderer Standpunkt':'Im Gehen',1)}}}});
})();

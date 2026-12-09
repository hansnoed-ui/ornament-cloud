// Tania Bruguera: eine Minute freie Rede. Ein Mikrofon, ein Ring, der sich in einer Minute schliesst; einer nach dem anderen tritt heran.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'bruguera',wer:'Tania Bruguera',titel:'Eine Minute freie Rede',
 fuss:'In der Mitte ein Mikrofon. Wer will, tritt heran und hat eine Minute; solange der Ring sich schliesst, gehört der Raum dieser Stimme. Dann kommt die nächste Person. Die Künstlerin sagt nichts. Sie hat eine Form gebaut, die andere füllen, jedes Mal anders. Hier läuft die Minute im Zeitraffer. Antippen lässt jemanden ans Mikrofon.',
 neu:function(K){var F,t0=null,hin=-9,n=1,r=LX.rng(77),MIN=7,art=[1,.6,2.3];
  function naechst(t){n++;t0=t;art=[.6+r()*.9,.3+r()*.7,1.4+r()*2.4]}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp){naechst(t);hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?MIN*.6:t-t0;if(tt>MIN+1.3){naechst(t);tt=0}
    var u=Math.min(1,Math.max(0,(tt-.9)/MIN*1.15)),spricht=tt>.9&&u<1,R=F.m*.3,cx=F.cx,cy=F.cy,an=ease(tt/.9),ab=ease((tt-MIN-.1)/1.1);
    // Wellen der Stimme
    if(spricht||LX.ruhig){for(i=0;i<6;i++){var w=((tt*art[0]*.5+i/6)%1),rr=F.m*.05+w*R*.86,st=.5+.5*Math.sin(tt*art[2]+i*1.7);c.strokeStyle=LX.rgba(LX.ELF,(.1+.42*st*art[1])*(1-w));c.lineWidth=1+st;c.beginPath();c.arc(cx,cy,rr,-.9+Math.sin(tt*.7+i)*.5,.9+Math.cos(tt*.5+i)*.5);c.stroke();c.beginPath();c.arc(cx,cy,rr,Math.PI-.9+Math.cos(tt*.6+i)*.5,Math.PI+.9+Math.sin(tt*.4+i)*.5);c.stroke()}}
    // der Ring der Minute
    c.strokeStyle=LX.rgba(LX.ELF,.14);c.lineWidth=1;c.beginPath();c.arc(cx,cy,R,0,6.3);c.stroke();
    c.strokeStyle=LX.rgba(LX.GOLD,.95);c.lineWidth=2;c.lineCap='round';c.beginPath();c.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+u*6.2832);c.stroke();var ex=cx+Math.cos(-Math.PI/2+u*6.2832)*R,ey=cy+Math.sin(-Math.PI/2+u*6.2832)*R;LX.schein(c,ex,ey,12,LX.GOLD,.7*(spricht?1:.3));
    // das Mikrofon
    c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=1.4;c.beginPath();c.arc(cx,cy,5,0,6.3);c.moveTo(cx,cy+5);c.lineTo(cx,cy+F.m*.1);c.stroke();
    // die Wartenden
    for(i=0;i<5;i++){var wx=cx-R-26-i*15+ (1-an)*-15*0,al=.7-i*.11;c.fillStyle=LX.rgba(LX.ELF,al);c.beginPath();c.arc(wx- (1-an)*15+15,cy+R*.74,4,0,6.3);c.fill()}
    // wer spricht
    var sx=LX.mix(cx-R-11,cx-16,an)+ab*(R+60),sy=LX.mix(cy+R*.74,cy,an)-ab*R*.2;if(spricht)LX.schein(c,sx,sy,16,LX.ROT,.5);c.fillStyle=LX.rgba(spricht?LX.ROT:LX.ELF,.95*(1-ab));c.beginPath();c.arc(sx,sy,5.4,0,6.3);c.fill();
    var sek=Math.round(u*60);LX.etikett(K,t-hin<2?'Die Nächste am Mikrofon':u>=1?'Die Minute ist um':'Stimme '+n+' · 0:'+(sek<10?'0':'')+sek,1)}}}});
})();

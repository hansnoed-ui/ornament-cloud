// Chantal Akerman: die Dauer aushalten. Eine Kartoffel wird geschält, in der Zeit, die das braucht; die Uhr läuft mit.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'akerman',wer:'Chantal Akerman',titel:'Die Dauer aushalten',
 fuss:'Eine Kartoffel wird geschält, rundherum, in einem Band. Dann die nächste. Die Uhr unten zeigt die Zeit, die wirklich vergeht, seit das Bild läuft. Nichts wird gekürzt und nichts geschnitten: Zusehen heisst hier, die Dauer einer Arbeit zu teilen. Antippen verkürzt nichts.',
 neu:function(K){var F,t0=null,T=16,hin=-9;
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp)hin=t},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tg=Math.max(0,t-t0),nr=Math.floor(tg/T),tt=tg-nr*T,m=F.m,rx=m*.21,ry=m*.155,
      SCH=[146,108,66],FL=[238,218,156],p=Math.min(1,(tt/12.5)+Math.sin(tt*1.7)*.008),weg=ease((tt-13.2)/2.4),neu=ease(tt/1.1),
      cx=LX.mix(F.cx,F.x0+F.w*.8,weg)-(1-neu)*F.w*.25,cy=LX.mix(F.cy-m*.06,F.y0+F.h*.84,weg),sk=1-weg*.62,a0=-1.9,a1=a0+6.2832*p,r=LX.rng(nr*7+2),dreh=(r()-.5)*.5;
    LX.see(c,F.cx,F.cy+m*.02,m*.62,.6,1);
    // fertige Kartoffeln rechts unten, wartende links
    for(i=0;i<Math.min(nr,5);i++)LX.koerper(c,F.x0+F.w*.8+((i%3)-1)*rx*.62,F.y0+F.h*.84-Math.floor(i/3)*ry*.5+(i%2)*3,rx*.38,ry*.38,FL,1,.25);
    for(i=0;i<3;i++)LX.koerper(c,F.x0+F.w*.16+(i-1)*rx*.55,F.y0+F.h*.84+(i%2)*4,rx*.38,ry*.36,SCH,1,0);
    c.save();c.translate(cx,cy);c.rotate(dreh);c.scale(sk,sk);c.globalAlpha=Math.min(1,neu*1.5);
    LX.koerper(c,0,0,rx,ry,FL,1,.3);
    if(p<1){var gy=-ry*1.15+ry*2.3*p;c.save();c.beginPath();c.moveTo(-rx*1.3,gy+ry*.22);c.lineTo(rx*1.3,gy-ry*.22);c.lineTo(rx*1.3,ry*1.4);c.lineTo(-rx*1.3,ry*1.4);c.closePath();c.clip();LX.koerper(c,0,0,rx,ry,SCH,1,0);
      // Augen der Kartoffel
      c.fillStyle='rgba(70,48,28,.5)';for(i=0;i<5;i++){c.beginPath();c.ellipse((r()-.5)*rx*1.3,(r()-.5)*ry*1.2,2.2,1.2,r()*3,0,6.3);c.fill()}c.restore();
      // Messerstelle und Schale als hängendes Band
      var ph=tt*1.9,kx=Math.cos(ph)*rx*Math.sqrt(Math.max(0,1-Math.pow((gy)/ry/1.05,2)))*.96,ky=gy-Math.cos(ph)*ry*.2,Lg=m*.5*p,n=22,k;
      c.lineCap='round';c.lineJoin='round';
      [[7.5,SCH,1],[3,[226,204,150],.75]].forEach(function(q,j){c.strokeStyle=LX.rgba(q[1],q[2]);c.lineWidth=q[0];c.beginPath();c.moveTo(kx,ky);for(k=1;k<=n;k++){var u=k/n,yy=ky+u*Lg,xx=kx+Math.sin(u*9+tt*1.2)*m*.035*u+(j?1.6:0)+u*m*.05;c.lineTo(xx,yy)}c.stroke()});
      c.strokeStyle=LX.rgba(LX.thema==='hell'?[90,96,110]:[200,206,220],.95);c.lineWidth=2;c.beginPath();c.moveTo(kx-3,ky+1);c.lineTo(kx+m*.15,ky-m*.05);c.stroke()}
    c.restore();c.globalAlpha=1;
    var s=Math.floor(tg),uhr=('0'+Math.floor(s/60)).slice(-2)+':'+('0'+s%60).slice(-2);
    c.save();c.fillStyle=LX.rgba(LX.ROT,1);c.font='300 15px "IBM Plex Mono",monospace';c.textAlign='center';c.fillText(uhr,F.cx,F.y0+F.h+4);c.restore();
    LX.etikett(K,t-hin<2.6?'Es dauert, so lange es dauert':'Kartoffel '+(nr+1),1)}}}});
})();

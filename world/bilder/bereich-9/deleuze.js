// Gilles Deleuze: wiederholen, damit sich etwas unterscheidet. Eine Linie, zwölfmal nachgezogen, jedes Mal fast gleich.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'deleuze',wer:'Gilles Deleuze',titel:'Wiederholen, damit sich etwas unterscheidet',
 fuss:'Oben eine Linie. Darunter wird sie nachgezogen, und wieder, und wieder, jedes Mal fast gleich. Nach zwölf Zeilen steht unten eine ganz andere Linie, und keine Zeile war ein Sprung. Der Philosoph zeigte 1968: Wiederholung bringt nicht dasselbe zurück. Jede Wiederkehr ist ein neuer Fall, und aus kleinen Unterschieden entsteht das Neue. Antippen beginnt mit einer neuen ersten Linie.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,z0=0,saat=2,H=[],NR=12;
  function saeen(){var z=LX.rng(saat*13+1),k,j,h=[];for(j=0;j<5;j++)h.push([(z()-.5)*1.6/(1+j*.5),z()*6.283]);H=[h];for(k=1;k<NR;k++){h=h.map(function(q,j){return[q[0]+(z()-.5)*.42/(1+j*.25),q[1]+(z()-.5)*.5]});H.push(h)}}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!H.length)saeen()},tippen:function(){},los:function(t,tipp){if(tipp){saat++;saeen();z0=tt;hin=t}},
   bild:function(t){var c=K.ctx,k,x;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=15;else tt+=dt;
    var z=tt-z0;if(z>19&&!LX.ruhig){saat++;saeen();z0=tt;z=0}var A=1-ease((z-17.3)/1.5),x0=F.x0+F.w*.06,x1=F.x0+F.w*.94,a=F.h*.028,n=0;c.lineCap='round';c.lineJoin='round';
    for(k=0;k<NR;k++){var p=ease((z-.3-k*1.0)/.95);if(p<=0)break;n=k+1;var y=F.y0+F.h*(.06+.88*k/(NR-1)),h=H[k],m=k/(NR-1),col=[LX.mix(LX.ELF[0],LX.ROT[0],m)|0,LX.mix(LX.ELF[1],LX.ROT[1],m)|0,LX.mix(LX.ELF[2],LX.ROT[2],m)|0],xe=LX.mix(x0,x1,p),ly=y;
      c.strokeStyle=LX.rgba(k===NR-1?LX.GOLD:col,(.45+.5*m)*A);c.lineWidth=k===0||k===NR-1?2.2:1.5;c.beginPath();for(x=x0;x<=xe;x+=3){var u=(x-x0)/(x1-x0),s=0;for(var j=0;j<5;j++)s+=h[j][0]*Math.sin((j+1)*u*4.1+h[j][1]);ly=y+a*s;if(x===x0)c.moveTo(x,ly);else c.lineTo(x,ly)}c.stroke();
      if(p<1){LX.schein(c,xe,ly,12,LX.GOLD,.9*A);c.fillStyle=LX.rgba(LX.ELF,A);c.beginPath();c.arc(xe,ly,2.2,0,6.3);c.fill()}}
    LX.etikett(K,t-hin<2.2?'Eine neue erste Linie':(n<=1?'Die erste Linie':(n<NR||z<12.4?'Wiederholung '+(n-1)+': fast wie die vorige':'Elfmal fast dasselbe: eine andere Linie')),1)}}}});
})();

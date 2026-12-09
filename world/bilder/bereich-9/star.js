// Susan Leigh Star: das Ding in der Mitte. Dieselbe Form zeigt von drei Seiten drei Umrisse.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'star',wer:'Susan Leigh Star',titel:'Das Ding in der Mitte finden',
 fuss:'In der Mitte liegt ein Ding. Von drei Seiten fällt Licht darauf, und jedes Mal zeigt es einen anderen Umriss. Der Kern bleibt derselbe. Die Soziologin nannte solche Dinge 1989 Grenzobjekte: ein Formular, eine Karte, ein präpariertes Tier im Museum. Verschiedene Leute können damit arbeiten, ohne sich einig zu sein, was es ist. Antippen wechselt die Seite.',
 neu:function(K){var F,S,R,tl=null,tt=0,hin=-9,k=0,k0=0,NAM=['Für die Sammlerin: ein Fundstück','Für den Forscher: ein Beleg','Für die Verwaltung: eine Nummer'],WI=[-2.62,-.52,1.5708];
  function form(c,i,x,y,r){c.beginPath();if(i===0)c.arc(x,y,r,0,6.3);else if(i===1){c.moveTo(x,y-r*1.25);c.lineTo(x+r*1.15,y+r*.8);c.lineTo(x-r*1.15,y+r*.8);c.closePath()}else c.rect(x-r*.92,y-r*.92,r*1.84,r*1.84)}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);R=S*.19},tippen:function(){},los:function(t,tipp){if(tipp){k=(k+1)%3;k0=tt;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=2;else tt+=dt;
    var z=tt-k0;if(z>4.6&&!LX.ruhig){k=(k+1)%3;k0=tt;z=0}var p=ease(z/.7),col=[LX.ROT,LX.GOLD,LX.ELF],cx=F.cx,cy=F.cy,d=Math.min(F.w*.43,F.h*.43);
    for(i=0;i<3;i++){var lx=cx+Math.cos(WI[i])*d,ly=cy+Math.sin(WI[i])*d*(F.h/F.w>1?1:.9),an=i===k;if(an){LX.schein(c,lx,ly,S*.3,LX.GOLD,.4*p);c.strokeStyle=LX.rgba(LX.GOLD,.3*p);c.lineWidth=1;c.beginPath();for(var j=-1;j<2;j++){c.moveTo(lx,ly);c.lineTo(cx-Math.sin(WI[i])*j*R*.9,cy+Math.cos(WI[i])*j*R*.9)}c.stroke()}
      c.fillStyle=LX.rgba(an?LX.GOLD:LX.ELF,an?1:.45);c.beginPath();c.arc(lx,ly,an?5:3.4,0,6.3);c.fill()}
    // Projektion auf der anderen Seite
    var qx=cx-Math.cos(WI[k])*d*.78,qy=cy-Math.sin(WI[k])*d*.78;form(c,k,qx,qy,R*.42);c.fillStyle=LX.rgba(col[k],.3*p);c.fill();
    for(i=0;i<3;i++){form(c,i,cx,cy,R);c.strokeStyle=LX.rgba(LX.ELF,.2);c.lineWidth=1;c.stroke()}
    c.drawImage(LX.kugel(LX.ROT,.35),cx-R*.5,cy-R*.5,R,R);
    form(c,k,cx,cy,R);c.strokeStyle=LX.rgba(col[k],p);c.lineWidth=2.6;c.lineJoin='round';c.stroke();
    LX.etikett(K,NAM[k],1)}}}});
})();

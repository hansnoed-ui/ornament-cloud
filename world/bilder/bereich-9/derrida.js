// Jacques Derrida: den Rahmen befragen. Ein Band zwischen innen und aussen gehört bald zum einen, bald zum andern.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'derrida',wer:'Jacques Derrida',titel:'Den Rahmen befragen',
 fuss:'Innen ein Muster aus Strichen, aussen eines aus Punkten, dazwischen ein Band. Das Band nimmt einmal die Striche an, einmal die Punkte. Der Philosoph fragte 1978: Gehört der Rahmen zum Bild oder zur Wand? Vom Bild aus gesehen zählt er zur Wand, von der Wand aus zum Bild. Was als blosses Beiwerk gilt, entscheidet also mit, was als Werk gilt. Dazu gehören auch der Sockel, der Titel und die Unterschrift. Antippen kippt das Band auf die andere Seite.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,ph=0,mm=.5;
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},
   los:function(t,tipp){if(tipp){ph+=Math.PI;hin=t}},
   bild:function(t){var c=K.ctx,i,x,y;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig){tt=9;mm=.5}else tt+=dt;
    var m=.5-.5*Math.cos(tt*.42+ph);m=m*m*(3-2*m);if(!LX.ruhig)mm+=(m-mm)*Math.min(1,dt*3.5);
    var iw=F.w*.4,ih=F.h*.36,b=S*.085,ix=F.cx-iw/2,iy=F.cy-ih/2,ox=ix-b,oy=iy-b,ow=iw+2*b,oh=ih+2*b,dr=(tt*5)%11;
    function striche(al){c.strokeStyle=LX.rgba(LX.ROT,al);c.lineWidth=1.3;c.beginPath();for(i=-oh;i<ow+oh;i+=11){c.moveTo(ox+i+dr,oy);c.lineTo(ox+i+dr-oh*.7,oy+oh)}c.stroke()}
    function punkte(al){c.fillStyle=LX.rgba(LX.ELF,al);var g=13,n=0;c.beginPath();for(y=F.y0+g/2;y<F.y0+F.h;y+=g)for(x=F.x0+g/2+((n++)%2)*g/2;x<F.x0+F.w;x+=g){var r=1.5+.5*Math.sin(tt*.9+x*.03+y*.04);c.moveTo(x+r,y);c.arc(x,y,r,0,6.3)}c.fill()}
    LX.raum(K,F);
    c.save();c.beginPath();c.rect(F.x0,F.y0,F.w,F.h);c.rect(ox,oy,ow,oh);c.clip('evenodd');punkte(.5);c.restore();
    c.save();c.beginPath();c.rect(ix,iy,iw,ih);c.clip();striche(.85);c.restore();
    c.save();c.beginPath();c.rect(ox,oy,ow,oh);c.rect(ix,iy,iw,ih);c.clip('evenodd');if(mm>.02)striche(.85*mm);if(mm<.98)punkte(.5*(1-mm));c.restore();
    c.strokeStyle=LX.rgba(LX.GOLD,.35+.6*(1-mm));c.lineWidth=1.2;c.strokeRect(ix,iy,iw,ih);c.strokeStyle=LX.rgba(LX.GOLD,.35+.6*mm);c.strokeRect(ox,oy,ow,oh);
    LX.raumEnde(K,F);
    LX.etikett(K,t-hin<1.8?'Das Band kippt':(mm>.78?'Der Rahmen gehört zum Bild':(mm<.22?'Der Rahmen gehört zur Wand':'Weder ganz Bild noch ganz Wand')),1)}}}});
})();

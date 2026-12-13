// Homi K. Bhabha: den dritten Raum beschreiben. Zwei Linienmuster überlagern sich; im Überlappen entsteht ein drittes, das in keinem steckt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'bhabha',wer:'Homi K. Bhabha',titel:'Den dritten Raum beschreiben',
 fuss:'Zwei Kreise aus feinen Linien schieben sich übereinander. Wo sie sich decken, erscheint ein drittes Muster aus breiten Wellen, das in keinem der beiden steckt. Der Literaturwissenschaftler aus Mumbai beschrieb 1994 so, was geschieht, wenn Kulturen aufeinandertreffen. Es entsteht keine Mischung aus zwei fertigen Teilen, sondern ein eigener Raum, in dem Bedeutungen neu ausgehandelt werden. Keine Kultur ist rein, jede ist schon aus solchen Begegnungen entstanden. Antippen dreht eines der Muster ein wenig.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,dz=0,d=0;
  function gitter(c,cx,cy,R,w,col,al,ab){c.save();c.beginPath();c.arc(cx,cy,R,0,6.3);c.clip();c.translate(cx,cy);c.rotate(w);c.strokeStyle=LX.rgba(col,al);c.lineWidth=ab*.42;c.beginPath();for(var y=-R;y<=R;y+=ab){c.moveTo(-R,y);c.lineTo(R,y)}c.stroke();c.restore()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},
   los:function(t,tipp){if(tipp){dz+=.07;hin=t}},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig){tt=14;d=dz}else{tt+=dt;d+=(dz-d)*Math.min(1,dt*2.5)}
    var an=ease(tt/3.2),R=S*.37,ab=Math.max(4.6,S*.016),ver=F.w*LX.mix(.34,.17,an)+Math.sin(tt*.21)*F.w*.015,ax=F.cx-ver,bx=F.cx+ver,y=F.cy,w1=.32+Math.sin(tt*.07)*.05,w2=w1+.085+Math.sin(tt*.16)*.035+d;
    gitter(c,ax,y,R,w1,LX.ELF,.8,ab);gitter(c,bx,y,R,w2,LX.ROT,.9,ab*1.03);
    c.strokeStyle=LX.rgba(LX.ELF,.35);c.lineWidth=1;c.beginPath();c.arc(ax,y,R,0,6.3);c.stroke();c.strokeStyle=LX.rgba(LX.ROT,.45);c.beginPath();c.arc(bx,y,R,0,6.3);c.stroke();
    if(ver<R){var h=Math.sqrt(R*R-ver*ver),wk=Math.atan2(h,ver);c.strokeStyle=LX.rgba(LX.GOLD,.75*an);c.lineWidth=1.4;c.beginPath();c.arc(ax,y,R,-wk,wk);c.arc(bx,y,R,Math.PI-wk,Math.PI+wk);c.closePath();c.stroke()}
    LX.etikett(K,t-hin<2.2?'Gedreht: das dritte Muster ist ein anderes':(an<.6?'Zwei Muster nähern sich':'Wo beide sich decken: ein drittes Muster'),1)}}}});
})();

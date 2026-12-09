// Ana Mendieta: den Umriss zurücklassen. Ein Umriss drückt sich in den Grund, füllt sich und wird vom Wind mitgenommen; eine Spur bleibt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'mendieta',wer:'Ana Mendieta',titel:'Den Umriss zurücklassen',
 fuss:'Ein körniger Grund wie Sand oder Erde. Ein schlichter Umriss in Körpergrösse drückt sich ein, füllt sich mit Blüten und wird dann vom Wind langsam verweht. Der Körper war da und ist es nicht mehr; was bleibt, ist eine schwache Spur und ein Foto. Das Werk gehört dem Ort und dem Wetter. Antippen legt an anderer Stelle einen neuen Umriss.',
 neu:function(K){var F,S,G,tl=null,hin=-9,U=[],saat=3;
  function innen(x,y){var a=(x*x)/(.36*.36)+(y-.12)*(y-.12)/(.88*.88);var k=x*x+(y+.82)*(y+.82);return a<1||k<.2*.2}
  function neu(t){var z=LX.rng(saat++),B=[],n=0;while(B.length<150&&n++<3000){var x=(z()-.5)*.8,y=(z()-.5)*2.1;if(innen(x,y))B.push({x:x,y:y,d:z(),f:z()<.3,w:z()*6.3})}
   var ox=.28+z()*.44,oy=.32+z()*.36;if(U.length){var l=U[U.length-1];if(Math.abs(l.ox-ox)<.2)ox=l.ox>.5?.3:.7}if(U.length>3)U.shift();U.push({g:t,ox:ox,oy:oy,ro:(z()-.5)*.5,B:B})}
  function pfad(c,s){c.beginPath();c.ellipse(0,.12*s,.36*s,.88*s,0,0,6.3);c.moveTo(.2*s,-.82*s);c.arc(0,-.82*s,.2*s,0,6.3)}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var D=K.D,z=LX.rng(83);G=LX.lw(F.w*D,F.h*D);var g=G.getContext('2d');g.scale(D,D);for(var i=0;i<2600;i++){g.fillStyle=LX.rgba(LX.ELF,.05+z()*.14);var x=z()*F.w,y=z()*F.h,ed=Math.min(x,y,F.w-x,F.h-y)/(S*.14);g.globalAlpha=Math.min(1,ed);g.fillRect(x,y,1+z()*1.3,1+z()*1.3)}},tippen:function(){},
   los:function(t,tipp){if(tipp){neu(t);hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null){tl=t;neu(LX.ruhig?t-6:t)}var cur=U[U.length-1];if(!LX.ruhig&&t-cur.g>17){neu(t);cur=U[U.length-1]}
    c.drawImage(G,F.x0,F.y0,F.w,F.h);var s=Math.min(F.h*.2,F.w*.24),ph='';
    for(i=0;i<U.length;i++){var u=U[i],al=t-u.g,ein=ease(al/2.6),wind=ease((al-8)/7),x=F.x0+F.w*u.ox,y=F.y0+F.h*u.oy,letzter=i===U.length-1;
     c.save();c.translate(x,y);c.rotate(u.ro);pfad(c,s);c.fillStyle=LX.sch(.5*ein*(1-.75*wind));c.fill('nonzero');c.strokeStyle=LX.rgba(LX.ELF,(.7*ein)*(1-.72*wind));c.lineWidth=1.2;c.stroke();
     for(j=0;j<u.B.length;j++){var b=u.B[j],k=ease((al-2.4-b.d*3.6)/1.2);if(k<=0)continue;var w=Math.max(0,wind*1.5-b.d*.5),wx=w*w*s*3.4,wy=Math.sin(b.w+al*.8)*s*.5*w-w*s*.5,a=k*(1-ease(w/1.1));if(a<=0)continue;
      c.fillStyle=LX.rgba(b.f?LX.GOLD:LX.ROT,a*.95);c.beginPath();c.arc(b.x*s+wx,b.y*s+wy,(b.f?2.1:2.7)*k,0,6.3);c.fill()}c.restore();
     if(letzter)ph=al<2.6?'Eingedrückt':(al<8?'Mit Blüten gefüllt':'Der Wind nimmt es mit')}
    LX.etikett(K,t-hin<2.2?'Ein neuer Umriss':ph,1)}}}});
})();

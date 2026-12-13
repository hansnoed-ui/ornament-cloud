// Boris Groys: die Grenze des Archivs verschieben. Oben das Aufbewahrte, unten das Gewöhnliche; ein Zeichen wechselt die Seite.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'groys',wer:'Boris Groys',titel:'Die Grenze des Archivs verschieben',
 fuss:'Über der Linie steht, was aufbewahrt wird, geordnet und wenig. Darunter treibt das Gewöhnliche, lose und viel. Der Philosoph fragt, wie etwas neu wird. Seine Antwort: Neu ist nicht, was es noch nie gab. Neu ist, was jemand aus dem Gewöhnlichen über die Grenze holt, in Museum, Bibliothek oder Sammlung. Dabei verschiebt sich die Grenze. Antippen holt das nächste Zeichen herüber.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,Z=[],nA=0,next=1.5,yL=0,z=LX.rng(61),weg=-99;
  function lose(g){return{k:Math.floor(z()*6),a:false,bx:.06+z()*.88,by:.56+z()*.4,ph:z()*6.283,g:g,x:null,y:null}}
  function hol(t){if(weg>0)return;if(nA>=15){weg=tt;return}var L=Z.filter(function(q){return !q.a&&tt-q.g>1});if(!L.length)return;var q=L[Math.floor(z()*L.length)];q.a=true;q.sl=nA++;q.ga=tt;Z.push(lose(tt))}
  function zeichen(c,k,x,y,s){c.beginPath();if(k===0)c.arc(x,y,s,0,6.3);else if(k===1)c.rect(x-s*.85,y-s*.85,s*1.7,s*1.7);else if(k===2){c.moveTo(x,y-s);c.lineTo(x+s,y+s*.8);c.lineTo(x-s,y+s*.8);c.closePath()}else if(k===3){c.moveTo(x-s,y-s);c.lineTo(x+s,y+s);c.moveTo(x+s,y-s);c.lineTo(x-s,y+s)}else if(k===4)c.arc(x,y+s*.4,s,3.3,6.1);else{c.moveTo(x-s,y);c.lineTo(x+s,y)}c.stroke()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!Z.length){var i;for(i=0;i<4;i++){var q=lose(-9);q.a=true;q.sl=nA++;q.ga=-9;Z.push(q)}for(i=0;i<24;i++)Z.push(lose(-9))}Z.forEach(function(q){q.x=null});yL=0},
   tippen:function(){},los:function(t,tipp){if(tipp){hol(t);next=tt+4.2;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig)tt+=dt;
    if(tt>next&&!LX.ruhig){hol(t);next=tt+4.2}
    if(weg>0&&tt-weg>1.5){Z=Z.filter(function(q){return !q.a||q.sl<4});nA=4;weg=-99}
    var rows=Math.ceil(nA/5),zl=F.y0+F.h*(.16+.085*rows);yL=yL?yL+(zl-yL)*Math.min(1,dt*2):zl;c.lineCap='round';c.lineJoin='round';
    c.strokeStyle=LX.rgba(LX.ELF,.55);c.lineWidth=1;c.beginPath();c.moveTo(F.x0,yL);c.lineTo(F.x0+F.w,yL);c.stroke();
    for(i=0;i<Z.length;i++){var q=Z[i],tx,ty,al,s;
      if(q.a){var row=Math.floor(q.sl/5),nr=Math.min(5,nA-row*5);tx=F.x0+F.w*((q.sl%5)+.5)/nr;ty=F.y0+F.h*(.07+row*.085)}else{tx=F.x0+q.bx*F.w+Math.sin(tt*.5+q.ph)*7;ty=F.y0+q.by*F.h+Math.cos(tt*.4+q.ph*2)*6}
      if(q.x===null){q.x=tx;q.y=ty}var kk=Math.min(1,dt*(q.a?2.4:6));q.x+=(tx-q.x)*kk;q.y+=(ty-q.y)*kk;
      if(q.a){var gl=Math.max(0,1-(tt-q.ga)/2.2),w=weg>0&&q.sl>=4?1-ease((tt-weg)/1.4):1;if(gl>0)LX.schein(c,q.x,q.y,20,LX.GOLD,.8*gl*w);c.strokeStyle=LX.rgba(gl>.3?LX.GOLD:LX.ROT,w);c.lineWidth=1.9;zeichen(c,q.k,q.x,q.y,7.5)}
      else{c.strokeStyle=LX.rgba(LX.ELF,.4*ease((tt-q.g)/1.2));c.lineWidth=1.2;zeichen(c,q.k,q.x,q.y,6)}}
    LX.etikett(K,t-hin<2.4?'Herübergeholt: jetzt gilt es als neu':(weg>0?'Von vorn':'Aufbewahrt: '+nA),1)}}}});
})();

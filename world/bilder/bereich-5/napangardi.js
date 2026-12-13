// Dorothy Napangardi: Wege als Netz. Kein Nachbild ihrer Malerei: Ein Licht geht über die Fläche und lässt Schritt um Schritt Punkte zurück; aus Wegen wird eine Karte.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'napangardi',wer:'Dorothy Napangardi',titel:'Wege als Netz',
 fuss:'Ein Licht geht über die Fläche und lässt bei jedem Schritt einen Punkt zurück. Dann ein zweites, ein drittes. Wo Wege sich kreuzen, wird es dichter. Aus dem Nacheinander der Schritte entsteht das Nebeneinander einer Karte. Das Bild ahmt ihre Malerei nicht nach; es zeigt nur diesen Gedanken. Antippen setzt einen neuen Weg an.',
 neu:function(K){var F,L,lc,G=[],tl=null,start=null,tipp=null,hin=-9,nr=0;
  function geher(x,y){nr++;G.push({x:x,y:y,a:Math.random()*6.28,s:nr*3.7,d:0,alt:0})}
  return{bauen:function(){F=LX.feld(K);L=LX.lw(F.w*K.D,F.h*K.D);lc=L.getContext('2d');lc.scale(K.D,K.D);G=[];start=null},
   tippen:function(x,y){tipp=[x,y]},los:function(){},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(start===null){start=t;geher(F.w*.2,F.h*.3);geher(F.w*.75,F.h*.7)}
    if(tipp){geher(Math.max(4,Math.min(F.w-4,tipp[0]-F.x0)),Math.max(4,Math.min(F.h-4,tipp[1]-F.y0)));tipp=null;hin=t}
    var tt=t-start,aus=tt>38?1-ease((tt-38)/3):1;if(tt>41.5){lc.clearRect(0,0,F.w,F.h);G=[];start=null;aus=0}
    if(G.length<3&&start!==null&&!LX.ruhig&&Math.random()<dt*.5)geher(Math.random()*F.w,Math.random()*F.h);
    var sch=LX.ruhig?0:3;G=G.filter(function(g){for(var k=0;k<sch;k++){g.a+=(LX.rausch(g.x*.01+g.s,g.y*.01)-.5)*.13;var v=46*dt/3;g.x+=Math.cos(g.a)*v*3;g.y+=Math.sin(g.a)*v*3;g.d+=v*3;g.alt+=dt/3;
        if(g.x<6||g.x>F.w-6){g.a=Math.PI-g.a;g.x=Math.max(6,Math.min(F.w-6,g.x))}if(g.y<6||g.y>F.h-6){g.a=-g.a;g.y=Math.max(6,Math.min(F.h-6,g.y))}
        if(g.d>5.2){g.d=0;lc.fillStyle=LX.rgba(LX.ELF,.8);lc.beginPath();lc.arc(g.x,g.y,1.25,0,6.3);lc.fill()}}return g.alt<11});
    c.globalAlpha=aus;c.drawImage(L,F.x0,F.y0,F.w,F.h);c.globalAlpha=1;
    G.forEach(function(g){var a=Math.min(1,g.alt*3)*Math.min(1,(11-g.alt)*2)*aus;LX.schein(c,F.x0+g.x,F.y0+g.y,16,LX.ROT,.5*a);c.fillStyle=LX.rgba(LX.ROT,a);c.beginPath();c.arc(F.x0+g.x,F.y0+g.y,2.6,0,6.3);c.fill()});
    LX.saum(K,F.x0,F.y0,F.w,F.h,F.m*.05);
    LX.etikett(K,t-hin<2.6?'Ein neuer Weg':'Schritt um Schritt',aus)}}}});
})();

// Pauline Oliveros: tiefes Zuhören. Ein Ton setzt ein und breitet sich als Ring aus; der Ring bleibt lange im Raum, während neue Töne dazukommen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'oliveros',wer:'Pauline Oliveros',titel:'Tiefes Zuhören',
 fuss:'Ein Ton setzt als Punkt ein und breitet sich als Ring aus. In einem Raum mit sehr langem Nachhall bleibt er eine Dreiviertelminute stehen, während neue Töne dazukommen. Früheres und Späteres klingen zugleich. Zuhören heisst hier: das ganze Feld aufnehmen und doch bei einem Ton bleiben. Antippen setzt einen Ton.',
 neu:function(K){var F,T=[],naechst=null,tipp=null,hin=-9,r=LX.rng(8),HALL=17;
  return{bauen:function(){F=LX.feld(K)},tippen:function(x,y){tipp=[x,y]},los:function(){},
   bild:function(t){var c=K.ctx;if(naechst===null){naechst=t+.3;if(LX.ruhig)for(var i=0;i<5;i++)T.push({x:F.x0+F.w*(.2+r()*.6),y:F.y0+F.h*(.2+r()*.6),t:t-2-i*3,R:F.m*(.2+r()*.3),g:0})}
    if(tipp){T.push({x:tipp[0],y:tipp[1],t:t,R:F.m*(.22+r()*.25),g:1});tipp=null;hin=t}
    if(!LX.ruhig&&t>naechst){T.push({x:F.x0+F.w*(.15+r()*.7),y:F.y0+F.h*(.15+r()*.7),t:t,R:F.m*(.16+r()*.34),g:0});naechst=t+1.6+r()*1.6}
    T=T.filter(function(q){return t-q.t<HALL});
    LX.raum(K,F);T.forEach(function(q){var u=t-q.t,e=1-Math.exp(-u*.9),a=Math.pow(1-u/HALL,1.3),R=q.R*e;
      c.strokeStyle=LX.rgba(q.g?LX.GOLD:LX.ROT,.75*a);c.lineWidth=1+2.2*Math.exp(-u*1.2);c.beginPath();c.arc(q.x,q.y,R,0,6.3);c.stroke();
      c.strokeStyle=LX.rgba(q.g?LX.GOLD:LX.ROT,.28*a);c.lineWidth=.7;c.beginPath();c.arc(q.x,q.y,R*.62,0,6.3);c.moveTo(q.x+R*1.3,q.y);c.arc(q.x,q.y,R*1.3,0,6.3);c.stroke();
      if(u<1.4){var k=1-u/1.4;LX.schein(c,q.x,q.y,22*k+6,q.g?LX.GOLD:LX.ROT,.7*k);c.fillStyle=LX.rgba(q.g?LX.GOLD:LX.ROT,k);c.beginPath();c.arc(q.x,q.y,3.5*k,0,6.3);c.fill()}});
    LX.raumEnde(K,F);
    LX.etikett(K,t-hin<2.4?'Ein Ton':T.length+(T.length===1?' Ton':' Töne')+' im Raum',1)}}}});
})();

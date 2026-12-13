// Wendy Hui Kyong Chun: Gewohnheit. Ein Punkt wiederholt seine Runde, die Spur wird tiefer, Ähnliche rücken zusammen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'chun',wer:'Wendy Hui Kyong Chun',titel:'Die Gewohnheit sichtbar machen',
 fuss:'Ein Punkt läuft seine Runde, immer wieder. Mit jeder Wiederholung wird die Spur tiefer. Andere Punkte mit ähnlichen Runden rücken näher. Die Medienforscherin beschreibt so das Netz: Es lebt nicht vom Neuen, sondern von Gewohnheiten, und es führt Ähnliche zu Ähnlichen, bis alle im selben Kreis laufen. Antippen wirft den Punkt kurz aus der Bahn.',
 neu:function(K){var F,S,R,tl=null,tt=0,hin=-9,tap=-99,O=[];
  function pos(a,dx,dy){return[F.cx+dx+R*(1+.16*Math.sin(3*a+.6))*Math.cos(a),F.cy+dy+R*.8*(1+.16*Math.cos(2*a))*Math.sin(a)]}
  function ich(z){var a=z*.9,p=pos(a,0,0),ag=z-tap;if(ag>0&&ag<3.6){var k=Math.sin(ag/3.6*3.1416)*R*.42*(1+.25*Math.sin(ag*5));p[0]+=Math.cos(a+.6)*k*.8-Math.cos(a)*k*.5;p[1]+=Math.sin(a+.6)*k*.8-Math.sin(a)*k*.5}return p}
  function bahn(c,dx,dy){c.beginPath();for(var i=0;i<=90;i++){var p=pos(i/90*6.2832,dx,dy);if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.closePath()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);R=Math.min(F.w*.34,F.h*.36);var z=LX.rng(5);O=[];for(var i=0;i<6;i++)O.push({f:i/6*6.283+z(),v:.82+z()*.2,p:z()*6.283})},
   tippen:function(){},los:function(t,tipp){if(tipp){tap=tt;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=30;else tt+=dt;
    var n=tt*.9/6.2832,sh=.12+.88*Math.exp(-tt/20),drau=tt-tap>0&&tt-tap<3.6;c.lineJoin='round';c.lineCap='round';
    for(i=0;i<6;i++){var o=O[i],dx=Math.cos(o.f)*R*.6*sh,dy=Math.sin(o.f)*R*.52*sh;bahn(c,dx,dy);c.strokeStyle=LX.rgba(LX.ELF,.1+.06*(1-sh));c.lineWidth=1;c.stroke();
      var q=pos(tt*LX.mix(.9,o.v,sh)+o.p*sh,dx,dy);c.fillStyle=LX.rgba(LX.ELF,.75);c.beginPath();c.arc(q[0],q[1],3,0,6.3);c.fill()}
    bahn(c,0,0);c.strokeStyle=LX.rgba(LX.ROT,Math.min(.85,.16+.07*n));c.lineWidth=Math.min(8,1.4+.5*n);c.stroke();
    bahn(c,0,0);c.strokeStyle=LX.sch(Math.min(.5,.05*n));c.lineWidth=Math.min(3,.3*n);c.stroke();
    var col=drau?LX.GOLD:LX.ELF;for(i=1;i<26;i++){var p=ich(tt-i*.035),al=(1-i/26);c.fillStyle=LX.rgba(drau?LX.GOLD:LX.ROT,.5*al);c.beginPath();c.arc(p[0],p[1],3.2*al+.6,0,6.3);c.fill()}
    var m=ich(tt);LX.schein(c,m[0],m[1],20,drau?LX.GOLD:LX.ROT,.8);c.fillStyle=LX.rgba(col,1);c.beginPath();c.arc(m[0],m[1],4.6,0,6.3);c.fill();
    LX.etikett(K,t-hin<3.6?(t-hin<1.9?'Aus der Bahn, für einen Augenblick':'Die Spur holt ihn zurück'):'Runde '+(Math.floor(n)+1)+': die Spur wird tiefer',1)}}}});
})();

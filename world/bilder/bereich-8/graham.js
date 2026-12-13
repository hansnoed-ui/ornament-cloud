// Dan Graham: sich beim Sehen zusehen. Ein Punkt vor Glas; sein Spiegelbild jetzt und ein Bild, das einige Sekunden später folgt (im Raum von 1974: acht Sekunden).
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'graham',wer:'Dan Graham',titel:'Sich beim Sehen zusehen',
 fuss:'Ein Lichtpunkt zieht seine Bahn vor einer Scheibe aus Glas. Im Glas erscheint er zweimal: als Spiegelbild im selben Augenblick und als blasses Bild, das einige Sekunden später folgt. 1974 baute der Künstler Räume mit Kamera, Bildschirm und Spiegel, in denen man sich selbst mit acht Sekunden Verspätung begegnet. Man beginnt, sich beim Sehen zuzusehen. Antippen lenkt den Punkt ab; sein spätes Bild folgt erst danach.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,TP=[];
  function pos(z){var x=F.x0+F.w*.25+F.w*.15*Math.sin(.43*z+.5),y=F.cy+F.h*.34*Math.sin(.31*z);for(var i=0;i<TP.length;i++){var ag=z-TP[i].g;if(ag>0){var k=Math.exp(-ag/2.2)*(1-Math.exp(-ag*5));x+=TP[i].x*k;y+=TP[i].y*k}}return[Math.min(F.cx-14,Math.max(F.x0+6,x)),Math.min(F.y0+F.h-6,Math.max(F.y0+6,y))]}
  function spur(c,z,sp,col,a0,r){for(var k=1;k<28;k++){var p=pos(z-k*.06),al=1-k/28;c.fillStyle=LX.rgba(col,a0*al);c.beginPath();c.arc(sp?2*F.cx-p[0]:p[0],p[1],r*al+.5,0,6.3);c.fill()}}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},
   tippen:function(){},los:function(t,tipp){if(tipp){var p=pos(tt);TP.push({g:tt,x:(p[0]>F.x0+F.w*.25?-1:1)*F.w*.14,y:(p[1]>F.cy?-1:1)*F.h*.24});if(TP.length>4)TP.shift();hin=t}},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=8;else tt+=dt;
    var y1=F.y0+F.h*.02,y2=F.y0+F.h*.98;
    // Glas
    c.lineCap='round';c.strokeStyle=LX.rgba(LX.ELF,.14);c.lineWidth=7;c.beginPath();c.moveTo(F.cx,y1);c.quadraticCurveTo(F.cx+12,F.cy,F.cx,y2);c.stroke();
    c.strokeStyle=LX.rgba(LX.ELF,.6);c.lineWidth=1.3;c.beginPath();c.moveTo(F.cx,y1);c.quadraticCurveTo(F.cx+12,F.cy,F.cx,y2);c.stroke();
    var gu=(tt*.07)%1,gy=LX.mix(y1,y2,gu),gx=F.cx+12*2*gu*(1-gu);LX.schein(c,gx,gy,13,LX.ELF,.28*Math.sin(gu*3.1416));
    var m=pos(tt),al3=ease((tt-3)/.6),d=pos(tt-3);
    spur(c,tt,false,LX.ROT,.5,3.4);spur(c,tt,true,LX.ELF,.12,2.4);if(al3>0)spur(c,tt-3,true,LX.ROT,.28*al3,3);
    c.strokeStyle=LX.rgba(LX.ELF,.55);c.lineWidth=1.2;c.beginPath();c.arc(2*F.cx-m[0],m[1],5,0,6.3);c.stroke();
    if(al3>0){LX.schein(c,2*F.cx-d[0],d[1],18,LX.ROT,.5*al3);c.fillStyle=LX.rgba(LX.ROT,.8*al3);c.beginPath();c.arc(2*F.cx-d[0],d[1],4.6,0,6.3);c.fill()}
    LX.schein(c,m[0],m[1],22,LX.GOLD,.8);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(m[0],m[1],4.8,0,6.3);c.fill();
    LX.etikett(K,t-hin<4.4?(t-hin<3?'Abgelenkt: das späte Bild weiss es noch nicht':'Jetzt folgt es'):'Im Glas: jetzt und einige Sekunden später',1)}}}});
})();

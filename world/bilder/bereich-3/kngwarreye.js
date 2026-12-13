// Emily Kame Kngwarreye: die Linie vom Körper auf die Leinwand. Dieselben Bahnen, erst auf einer Wölbung, dann auf der Fläche.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kngwarreye',wer:'Emily Kame Kngwarreye',titel:'Die Linie vom Körper auf die Leinwand',
 fuss:'Bahnen, wie die Hand sie zieht: erst über eine Wölbung, dann über die Fläche. Die Hand bleibt dieselbe. Antippen wechselt hin und zurück.',
 neu:function(K){var f,cx,cy,u=0,ziel=0,t1=null,naechste=null,r=LX.rng(1910),B=[];
  for(var i=0;i<11;i++)B.push({a:r()*6.28,b:r()*6.28,w:.7+r()*.6,d:(r()-.5)*.02});
  return{
   bauen:function(){f=Math.min(K.W-2*K.seite-10,K.H-K.oben-K.unten-34);cx=K.W/2;cy=K.oben+(K.H-K.oben-K.unten-30)/2},
   tippen:function(x,y,t){ziel=ziel>.5?0:1;naechste=t+9},
   bild:function(t){var c=K.ctx,i,j;if(t1===null)t1=t;var dt=Math.max(0,Math.min(.05,t-t1));t1=t;if(naechste===null)naechste=t+2.2;if(!LX.ruhig&&t>naechste){ziel=ziel>.5?0:1;naechste=t+9}
    u+=(ziel-u)*Math.min(1,dt*.7);var e=ease(u),n=2+7*e,hw=f*(.36+.1*e),hh=f*(.42+.06*e),P=new Path2D();
    // Umriss: von der Wölbung zum Rechteck
    for(i=0;i<=120;i++){var a=i/120*6.28318,ca=Math.cos(a),sa=Math.sin(a),x=cx+hw*Math.sign(ca)*Math.pow(Math.abs(ca),2/n),y=cy+hh*Math.sign(sa)*Math.pow(Math.abs(sa),2/n);i?P.lineTo(x,y):P.moveTo(x,y)}P.closePath();
    c.save();c.shadowColor=LX.sch(.7);c.shadowBlur=24;c.shadowOffsetX=5;c.shadowOffsetY=9;c.fillStyle='#2a2522';c.fill(P);c.restore();
    c.save();c.clip(P);
    // Wölbung: Licht von oben links, das mit der Fläche verschwindet
    var g=c.createRadialGradient(cx-hw*.35,cy-hh*.4,0,cx,cy,hh*1.15);g.addColorStop(0,'rgba(150,132,116,'+(.55*(1-e)+.06)+')');g.addColorStop(.6,'rgba(60,50,44,'+(.25*(1-e))+')');g.addColorStop(1,'rgba(0,0,0,'+(.55*(1-e))+')');c.fillStyle=g;c.fillRect(cx-hw,cy-hh,2*hw,2*hh);
    c.lineCap='round';c.lineJoin='round';
    for(i=0;i<11;i++){var b=B[i],v=(i+.5)/11-.5;c.beginPath();
      for(j=0;j<=40;j++){var s=j/40-.5,xx=cx+s*2*hw*1.02,bog=(1-e)*hh*.3*(1-4*s*s)*(v<0?-1:1)*(Math.abs(v)*1.6+.15),hand=f*.011*(Math.sin(s*9+b.a)+.6*Math.sin(s*21+b.b)),yy=cy+v*2*hh*(.86+.1*e)+bog+hand+b.d*f;j?c.lineTo(xx,yy):c.moveTo(xx,yy)}
      c.strokeStyle=i===6?LX.rgba(LX.themen.dunkel.rot,.95):'rgba(240,232,214,.93)';c.lineWidth=f*.026*b.w;c.stroke()}
    c.restore();
    var na=Math.abs(e-.5)*2;c.fillStyle=LX.rgba(LX.ELF,.6*na);c.font='500 11px "Barlow Condensed",sans-serif';c.textAlign='center';try{c.letterSpacing='3px'}catch(er){}c.fillText(e<.5?'WÖLBUNG':'FLÄCHE',cx,cy+hh+30);try{c.letterSpacing='0px'}catch(er){}}}}});
})();

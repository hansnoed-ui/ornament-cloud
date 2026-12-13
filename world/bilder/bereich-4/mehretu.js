// Julie Mehretu: Schichten. Plan, Schleier, Schwarm und Farbe legen sich übereinander, bis mehrere Zeiten in einem Bild liegen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'mehretu',wer:'Julie Mehretu',titel:'Schichten',
 fuss:'Zuerst feine Linien wie von einem Bauplan. Darüber ein Schleier, darüber ein Schwarm kurzer Tuschezeichen, zuletzt wenige klare Farbbahnen. Nichts wird gelöscht; jede Schicht bleibt unter der nächsten lesbar. Antippen hebt die Schichten auseinander.',
 neu:function(K){var F,t0=null,L=[],auf=0,az=0,tl=null,NAME=['Plan','Schleier','Schwarm','Farbe'];
  function ebene(fn){var o=LX.lw(F.w*K.D,F.h*K.D),c=o.getContext('2d');c.scale(K.D,K.D);fn(c,F.w,F.h);return o}
  return{bauen:function(){F=LX.feld(K);var hell=LX.thema==='hell',ink=hell?[28,26,23]:[241,232,214];
    L[0]=ebene(function(c,w,h){var r=LX.rng(4),i,vx=w*.62,vy=h*.4;c.strokeStyle=LX.rgba(ink,.42);c.lineWidth=.5;c.beginPath();
      for(i=0;i<26;i++){var a=i/26*6.283+.1;c.moveTo(vx+Math.cos(a)*w*.05,vy+Math.sin(a)*w*.05);c.lineTo(vx+Math.cos(a)*w*1.2,vy+Math.sin(a)*w*1.2)}
      for(i=1;i<7;i++){c.moveTo(vx+w*.09*i,vy);c.ellipse(vx,vy,w*.09*i,w*.05*i,-.2,0,6.283)}
      for(i=0;i<9;i++){var x=r()*w*.8,y=r()*h*.8,ww=20+r()*70,hh=14+r()*50;c.rect(x,y,ww,hh);if(r()<.6){c.moveTo(x+ww*.5,y);c.lineTo(x+ww*.5,y+hh)}}
      for(i=0;i<8;i++){var y2=h*(.1+r()*.8);c.moveTo(0,y2);c.lineTo(w,y2+(r()-.5)*h*.3)}c.stroke()});
    L[1]=ebene(function(c,w,h){var tx=LX.tex(72,72,function(x,y,p){var v=LX.fbm(x*.045+3,y*.045,4);p[0]=hell?92:170;p[1]=hell?104:184;p[2]=hell?140:230;p[3]=Math.max(0,v-.4)*(hell?300:240)*Math.max(0,Math.min(1,Math.min(x,71-x,y,71-y)/16))});c.imageSmoothingEnabled=true;c.drawImage(tx,0,0,w,h)});
    L[2]=ebene(function(c,w,h){var r=LX.rng(31),i,k;c.strokeStyle=LX.rgba(ink,.8);c.lineCap='round';c.lineWidth=.9;c.beginPath();
      for(i=0;i<620;i++){var gx=r(),gy=r(),d=LX.fbm(gx*3+1,gy*3,3);if(d<.42)continue;var x=gx*w,y=gy*h,a=LX.fbm(gx*2.2,gy*2.2+7,3)*9,l=3+r()*9;c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+(r()-.5)*4,y+Math.sin(a)*l*.5+(r()-.5)*4,x+Math.cos(a)*l,y+Math.sin(a)*l)}c.stroke();
      c.lineWidth=2.4;c.strokeStyle=LX.rgba(ink,.72);c.beginPath();for(k=0;k<7;k++){var x0=r()*w,y0=r()*h,a2=r()*6.28;c.moveTo(x0,y0);c.bezierCurveTo(x0+Math.cos(a2)*50,y0+Math.sin(a2)*50,x0+Math.cos(a2+1)*90,y0+Math.sin(a2+1)*70,x0+Math.cos(a2+1.6)*120,y0+Math.sin(a2+1.6)*90)}c.stroke()});
    L[3]=ebene(function(c,w,h){var r=LX.rng(58),FA=[LX.ROT,LX.GOLD,hell?[163,90,102]:[207,154,160],LX.ROT],i;
      for(i=0;i<6;i++){var x=w*(.08+r()*.84),y=h*(.1+r()*.8),a=(r()-.5)*2.4,l=w*(.28+r()*.4),b=4+r()*13;c.save();c.translate(x,y);c.rotate(a);c.fillStyle=LX.rgba(FA[i%4],.86);c.beginPath();c.moveTo(-l/2,0);c.lineTo(l/2,-b/2);c.lineTo(l/2,b/2);c.closePath();c.fill();c.restore()}
      c.lineWidth=1.3;for(i=0;i<5;i++){c.strokeStyle=LX.rgba(FA[(i+1)%3],.9);c.beginPath();var cx=w*(.2+r()*.6),cy=h*(.2+r()*.6);c.arc(cx,cy,w*(.12+r()*.3),r()*6,r()*6+1.2+r());c.stroke()}})},
   tippen:function(){},los:function(t,tipp){if(tipp)az=az?0:1},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;auf+=(az-auf)*Math.min(1,dt*2.2);
    var tt=LX.ruhig?20:Math.max(0,t-t0)%30,aus=tt>27?1-ease((tt-27)/3):1,oben=0;
    LX.raum(K,F);
    for(i=0;i<4;i++){var a=ease((tt+.6-i*3.6)/2.2)*aus;if(a<=0)continue;oben=i;var dx=Math.sin(t*.09+i*1.7)*i*2.2,dy=(i-1.5)*F.h*.085*auf+Math.cos(t*.07+i)*i*1.4,s=1-auf*.3;
      c.globalAlpha=a;c.drawImage(L[i],F.x0+dx+F.w*(1-s)/2,F.y0+dy+F.h*(1-s)/2,F.w*s,F.h*s)}
    c.globalAlpha=1;c.restore();LX.saum(K,F.x0,F.y0,F.w,F.h,F.m*.15);
    LX.etikett(K,'Schicht '+(oben+1)+' von 4 · '+NAME[oben],aus)}}}});
})();

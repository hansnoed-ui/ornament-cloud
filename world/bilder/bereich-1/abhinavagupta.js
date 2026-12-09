// Abhinavagupta: ein Gefühl gemeinsam schmecken. Öllampen im Halbkreis, jede Flamme im eigenen Takt; in der Mitte geht eine Farbe auf, und sie schwingen ein.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'abhinavagupta',wer:'Abhinavagupta',titel:'Ein Gefühl gemeinsam schmecken',
 fuss:'Neun Öllampen im Halbkreis, jede Flamme flackert im eigenen Takt. In der Mitte geht langsam eine Farbe auf, und die Flammen schwingen ein, ohne gleich zu werden. Halten lässt die Mitte verlöschen.',
 neu:function(K){var F,s=0,halt=false,tl=null,t0=null,r=LX.rng(3),L=[],i;for(i=0;i<9;i++)L.push({w:2.2+r()*2.6,p:r()*6.28,g:.85+r()*.3});
  function flamme(c,x,y,hh,nei,ton,a){c.save();c.translate(x,y);c.globalAlpha=a;var g=c.createLinearGradient(0,0,0,-hh);g.addColorStop(0,'rgba(120,150,255,.5)');g.addColorStop(.18,'rgba(255,252,240,1)');g.addColorStop(.6,'rgba('+ton+',.95)');g.addColorStop(1,'rgba('+ton+',0)');c.fillStyle=g;
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-hh*.3,-hh*.2,-hh*.2+nei*.4,-hh*.6,nei,-hh);c.bezierCurveTo(hh*.2+nei*.4,-hh*.6,hh*.3,-hh*.2,0,0);c.fill();c.restore()}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){halt=true},los:function(){halt=false},
   bild:function(t){var c=K.ctx,i;if(tl===null){tl=t;t0=t}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var zy=(t-t0)%60,zi=halt?0:(LX.ruhig||(zy>1.2&&zy<52))?1:0;s+=(zi-s)*Math.min(1,dt*(zi?.3:.9));if(LX.ruhig)s=1;
    var w=F.w,h=F.h,cx=F.cx,cy=F.y0+h*.6,rx=w*.4,ry=h*.13,e=ease(s),tt=LX.ruhig?1:t,gem=Math.sin(tt*1.1),hell=LX.thema==='hell',MI=hell?[190,70,120]:[214,130,160],FB=hell?[214,146,30]:[246,214,150];
    LX.raum(K,F);var bg=c.createLinearGradient(0,cy-ry*1.6,0,F.y0+h);bg.addColorStop(0,hell?'rgba(120,100,70,0)':'rgba(30,22,18,0)');bg.addColorStop(.25,hell?'rgba(120,100,70,0)':'rgba(34,25,20,.5)');bg.addColorStop(1,hell?'rgba(120,100,70,0)':'rgba(7,7,8,0)');c.fillStyle=bg;c.fillRect(F.x0,cy-ry*1.6,w,h);
    c.save();c.globalCompositeOperation=LX.add();
    // die Mitte: eine Farbe steigt auf
    var gm=LX.glut(MI),mr=h*.5*e;if(e>.01){c.globalAlpha=.75*e;c.drawImage(gm,cx-mr*1.5,cy+ry*.2-mr*.34,mr*3,mr*.68);c.globalAlpha=.4*e;c.drawImage(gm,cx-mr*.7,cy-mr*1.5,mr*1.4,mr*2.1)}
    var O=[];for(i=0;i<9;i++){var a=Math.PI*(.04+.92*i/8),q=L[i],eig=Math.sin(tt*q.w+q.p)*Math.sin(tt*q.w*.41+q.p*2),tk=LX.mix(eig,gem*.8+eig*.2,e),x=cx-Math.cos(a)*rx,y=cy-Math.sin(a)*ry,ms=.72+.28*(1-Math.sin(a));O.push({x:x,y:y,ms:ms,tk:tk,q:q})}
    O.sort(function(a,b){return a.y-b.y});c.restore();
    O.forEach(function(o){var R=w*.034*o.ms,hh=R*2.3*o.q.g*(1+.16*o.tk),nei=R*.5*o.tk,ton=[LX.mix(FB[0],MI[0],e*.4)|0,LX.mix(FB[1],MI[1],e*.4)|0,LX.mix(FB[2],MI[2],e*.4)|0],gl=LX.glut(ton),gr=R*(5.5+o.tk*.8);
      // Widerschein am Boden, Schale, Flamme, Hof
      c.drawImage(LX.schatten(),o.x-R*1.3,o.y-R*.1,R*2.8,R*.9);c.save();c.globalCompositeOperation=LX.add();c.globalAlpha=.42;c.drawImage(gl,o.x-gr*1.3,o.y+R*.2-gr*.3,gr*2.6,gr*.6);c.restore();
      var sg=c.createLinearGradient(o.x-R,0,o.x+R,0);sg.addColorStop(0,'#5a4326');sg.addColorStop(.35,'#c9a05a');sg.addColorStop(.6,'#8a6a36');sg.addColorStop(1,'#2e2214');c.fillStyle=sg;c.beginPath();c.ellipse(o.x,o.y,R,R*.34,0,0,Math.PI);c.ellipse(o.x,o.y,R,R*.2,0,Math.PI,0,true);c.fill();
      c.beginPath();c.ellipse(o.x,o.y,R,R*.2,0,0,6.3);c.fillStyle='#2a1f12';c.fill();c.strokeStyle='rgba(246,220,160,.8)';c.lineWidth=.7;c.stroke();
      c.save();c.globalCompositeOperation=LX.add();c.globalAlpha=.5+.12*o.tk;c.drawImage(gl,o.x-gr,o.y-hh*.6-gr,gr*2,gr*2);c.restore();
      flamme(c,o.x+R*.5,o.y-R*.05,hh,nei,ton.join(','),1)});
    // Schale der Mitte
    var mx=cx,my=cy+ry*.2,MR=w*.05;c.beginPath();c.ellipse(mx,my,MR,MR*.3,0,0,6.3);c.fillStyle=hell?'rgb('+(200-10*e|0)+','+(188-118*e|0)+','+(170-50*e|0)+')':'rgb('+(30+150*e|0)+','+(22+80*e|0)+','+(24+100*e|0)+')';c.fill();c.strokeStyle=hell?'rgba(110,84,40,.7)':'rgba(246,220,160,.6)';c.lineWidth=.7;c.stroke();
    LX.raumEnde(K,F,.55);LX.etikett(K,s>.5?'Im selben Takt':'Jedes für sich',Math.abs(s-.5)*2)}}}});
})();

// Jacques Rancière: neu verteilen, was sichtbar ist. Ein Lichtkegel in einem dunklen Raum fällt auf wenige; er lässt sich verschieben und öffnen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'ranciere',wer:'Jacques Rancière',titel:'Neu verteilen, was sichtbar ist',
 fuss:'Ein Raum voller Kugeln. Ein Lichtkegel fällt auf wenige, die anderen treten zurück und sind doch da. Antippen verschiebt den Kegel dorthin. Halten öffnet ihn, bis alle im selben Licht liegen.',
 neu:function(K){var F,px=null,py,zx,zy,o=0,halt=false,tl=null,naechste=null,r=LX.rng(44),P=[],i,j;
  for(j=0;j<5;j++)for(i=0;i<7;i++)P.push({i:i-3+(r()-.5)*.5,j:j+(r()-.5)*.4,g:.85+r()*.3});
  return{bauen:function(){F=LX.feld(K);px=null},
   tippen:function(x,y){halt=true;this.lp=[x,y]},los:function(t,tipp){halt=false;if(tipp&&this.lp){zx=Math.max(F.x0+F.w*.15,Math.min(F.x0+F.w*.85,this.lp[0]));zy=Math.max(F.y0+F.h*.5,Math.min(F.y0+F.h*.88,this.lp[1]));naechste=t+9.8}},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var w=F.w,h=F.h;if(px===null){px=zx=F.cx-w*.18;py=zy=F.y0+h*.66}if(naechste===null)naechste=t+2.5;
    if(!LX.ruhig&&t>naechste&&!halt){zx=F.x0+w*(.2+.6*LX.hash(t,1));zy=F.y0+h*(.55+.3*LX.hash(t,2));naechste=t+7}
    px+=(zx-px)*Math.min(1,dt*0.96);py+=(zy-py)*Math.min(1,dt*0.96);o+=((halt?1:0)-o)*Math.min(1,dt*(halt?.5:.35));var e=ease(o),R=LX.mix(w*.17,w*1.2,e),fl=.34,hell=LX.thema==='hell',LF=hell?'rgba(232,186,90,':'rgba(246,226,180,';
    LX.raum(K,F);var bg=c.createLinearGradient(0,F.y0+h*.4,0,F.y0+h);bg.addColorStop(0,hell?'rgba(120,100,70,0)':'rgba(26,22,22,0)');bg.addColorStop(.2,hell?'rgba(120,100,70,0)':'rgba(30,25,24,.5)');bg.addColorStop(1,hell?'rgba(120,100,70,0)':'rgba(7,7,8,0)');c.fillStyle=bg;c.fillRect(F.x0,F.y0+h*.4,w,h*.6);
    // Lichtsee am Boden
    c.save();c.globalCompositeOperation=LX.add();c.translate(px,py);c.scale(1,fl);var g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,LF+LX.mix(hell?.6:.4,.2,e).toFixed(3)+')');g.addColorStop(.75,LF+LX.mix(hell?.5:.3,.18,e).toFixed(3)+')');g.addColorStop(1,LF+'0)');c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,6.3);c.fill();c.restore();
    // Kugeln, hinten klein, vorn gross
    var S=P.map(function(q){var d=1/(1+(4-q.j)*.2),x=F.cx+q.i*w*.135*d,y=F.y0+h*(.5+.09*q.j+.012*q.j*q.j),dx=(x-px)/R,dy=(y-py)/(R*fl),di=Math.sqrt(dx*dx+dy*dy),l=LX.mix(1-ease((di-.6)/.5),1,e);return{x:x,y:y,r:w*.034*d*q.g,l:l}});
    S.forEach(function(s){var a=s.l;if(a>.05){c.save();c.globalAlpha=a*.5;var ddx=s.x-px,ddy=(s.y-py)/fl,dl=Math.sqrt(ddx*ddx+ddy*ddy)||1,sx=ddx/dl*s.r*1.3*(1-e*.7),sy=ddy/dl*s.r*.5*(1-e*.7);c.drawImage(LX.schatten(),s.x-s.r*1.2+sx,s.y+s.r*.3+sy,s.r*2.4,s.r*.9);c.restore()}
      c.drawImage(LX.kugel(hell?[246,242,234]:[62,56,54],0),s.x-s.r,s.y-s.r,s.r*2,s.r*2);if(a>.01){c.globalAlpha=Math.min(1,a);c.drawImage(LX.kugel(hell?[150,132,100]:[226,214,192],.5),s.x-s.r,s.y-s.r,s.r*2,s.r*2);c.globalAlpha=1}});
    // der Kegel: Licht in der Luft
    var ax=F.cx+(px-F.cx)*.3,ay=F.y0-h*.05;c.save();c.globalCompositeOperation=LX.add();var kg=c.createLinearGradient(0,ay,0,py);kg.addColorStop(0,LF+LX.mix(.34,.1,e).toFixed(3)+')');kg.addColorStop(1,LF+LX.mix(.05,.03,e).toFixed(3)+')');c.fillStyle=kg;
    c.shadowColor=LF+'.3)';c.shadowBlur=8*K.D;c.beginPath();c.moveTo(ax-3,ay);c.lineTo(px-R,py);c.ellipse(px,py,R,R*fl,0,Math.PI,0,true);c.lineTo(ax+3,ay);c.closePath();c.fill();c.restore();
    if(!LX.ruhig)for(n=0;n<16;n++){var u=((t*.02+n*.21)%1),sx2=LX.mix(ax,px+(LX.hash(n,5)-.5)*R*1.4,u),sy2=LX.mix(ay,py,u);c.beginPath();c.arc(sx2,sy2,.7,0,6.3);c.fillStyle=(hell?'rgba(150,110,40,':'rgba(255,240,200,')+(.5*Math.sin(Math.PI*u)).toFixed(3)+')';c.fill()}
    LX.raumEnde(K,F,.5);LX.etikett(K,o>.5?'Alle im Licht':'Wenige im Licht',Math.abs(o-.5)*2)}}}});
})();

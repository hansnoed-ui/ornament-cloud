// Susanne K. Langer: alles auf einmal zeigen. Zwölf Kiesel auf einem Tisch: einer nach dem anderen im Licht, oder alle zusammen als Figur.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'langer',wer:'Susanne K. Langer',titel:'Alles auf einmal zeigen',
 fuss:'Zwölf Kiesel liegen in einer Zeile, ein schmales Licht wandert von einem zum nächsten, wie beim Lesen. Antippen fügt dieselben zwölf zu einer Figur: Jetzt liegt das Licht auf allen zugleich.',
 neu:function(K){var F,u=0,ziel=0,tl=null,naechste=null,r=LX.rng(5),S=[],i,TON=[[196,188,172],[168,164,158],[214,204,184],[150,150,150],[186,172,150]];
  for(i=0;i<12;i++)S.push({g:.75+r()*.55,q:.72+r()*.22,col:TON[i%5],p:r()*6.28});
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp){ziel=1-ziel;naechste=t+12.6}},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;if(!LX.ruhig&&t>naechste){ziel=1-ziel;naechste=t+(ziel?13:16)}
    u+=(ziel-u)*Math.min(1,dt*0.88);if(LX.ruhig)u=ziel;var e=ease(u),m=F.m,hell=LX.thema==='hell',R=Math.min(m*.055,F.w/12*.43),tt=LX.ruhig?3:t,pos=((tt*.42)%14)-1,P=[];
    for(n=0;n<12;n++){var q=S[n],ax=F.x0+F.w*(.06+.88*n/11),ay=F.cy+m*.02,w=n/12*6.283-1.57,rr=m*(.33+.05*Math.sin(n*2.1)),bx=F.cx+Math.cos(w)*rr*1.08,by=F.cy+Math.sin(w)*rr*.5+m*.02,en=ease(u*1.5-n*.04);
      P.push({x:LX.mix(ax,bx,en),y:LX.mix(ay,by,en)-Math.sin(Math.PI*en)*m*.04,q:q,l:LX.mix(Math.exp(-Math.pow((pos-n)/.62,2)),.92+.08*Math.sin(tt*.3+q.p),e),n:n})}
    // Licht: ein schmaler Fleck, der wandert, oder ein weiter See
    var lx=LX.mix(F.x0+F.w*(.06+.88*Math.max(0,Math.min(11,pos))/11),F.cx,e),ly=F.cy+m*.05;LX.see(c,lx,ly,LX.mix(m*.2,m*.62,e),LX.mix(.4,.5,e),LX.mix(.9,1,e));
    if(!hell){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.5;var gl=LX.glut([222,178,104]),gr=LX.mix(m*.3,m*.8,e);c.drawImage(gl,lx-gr,ly-gr*.4,gr*2,gr*.8);c.restore()}
    // der Faden: Zeile oder Ring
    c.beginPath();for(n=0;n<12;n++){if(n)c.lineTo(P[n].x,P[n].y+R*.5);else c.moveTo(P[n].x,P[n].y+R*.5)}c.strokeStyle=LX.rgba(LX.ROT,.34*(1-e)+.0);c.lineWidth=1;c.stroke();
    if(e>.02){c.beginPath();for(n=0;n<=12;n++){var p=P[n%12];if(n)c.lineTo(p.x,p.y+R*.5);else c.moveTo(p.x,p.y+R*.5)}c.strokeStyle=LX.rgba(LX.ROT,.4*e);c.stroke()}
    P.slice().sort(function(a,b){return a.y-b.y}).forEach(function(p){var rx=R*p.q.g,ry=rx*p.q.q;LX.koerper(c,p.x,p.y-ry*.3,rx,ry,p.q.col,hell?.35+.65*p.l:p.l,.25)});
    LX.etikett(K,u<.5?'Nacheinander':'Zugleich',Math.abs(u-.5)*2)}}}});
})();

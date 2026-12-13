// Konrad Fiedler: mit der Hand weitersehen. Eine verschwommene Wolke aus Licht; wo die Hand die Linie zieht, wird sie zum Kristall mit Kanten.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'fiedler',wer:'Konrad Fiedler',titel:'Mit der Hand weitersehen',
 fuss:'Eine verschwommene Wolke, ohne Kanten. Eine Linie zieht sich langsam hindurch, wie von einer Hand geführt; Halten führt sie schneller. Wo die Linie war, wird die Wolke klar: Flächen, Kanten, ein Körper.',
 neu:function(K){var gebaut=null,F,klar=null,trueb=null,M=null,mc,T=null,tc,P=[],pi=1,halt=false,tl=null,ruhe=0,aus=0,saat=1,G=256;
  function baue(){var hl=LX.thema==='hell';gebaut=LX.thema;var r=LX.rng(90),Z=[],i;for(i=0;i<30;i++)Z.push([r()*G,r()*G,.3+r()*.7,r()]);
    klar=LX.tex(G,G,function(x,y,p){var u=(x/G-.5)*2,v=(y/G-.5)*2,w=Math.atan2(v,u),rr=Math.sqrt(u*u+v*v)/(.74+.1*Math.sin(w*3+.6)+.07*Math.sin(w*5+2)),d1=1e9,d2=1e9,k=0,i;if(rr>1.02){p[3]=0;return}
      for(i=0;i<Z.length;i++){var dx=x-Z[i][0],dy=y-Z[i][1],d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;k=i}else if(d<d2)d2=d}
      var kante=Math.sqrt(d2)-Math.sqrt(d1),b=Z[k][2]*(.82+.18*(1-rr))+(LX.hash(x,y)-.5)*.03,gl=kante<1.6?1.25:kante<3?1.08:1;b=Math.min(1.1,b*gl);
      if(hl){var d=Math.min(1,b*(kante<1.6?.55:1));p[0]=96+150*d;p[1]=82+158*d;p[2]=62+162*d}else{p[0]=40+215*b;p[1]=36+206*b*(.94+.06*Z[k][3]);p[2]=34+186*b*(.9+.1*Z[k][3])}p[3]=255*Math.min(1,(1.02-rr)/.03)});
    var k1=LX.lw(64,64),k2=LX.lw(20,20);k1.getContext('2d').drawImage(klar,0,0,64,64);k2.getContext('2d').drawImage(k1,2,2,16,16);trueb=LX.lw(120,120);var tc2=trueb.getContext('2d'),a,b;tc2.imageSmoothingEnabled=true;tc2.globalAlpha=.09;for(a=-3;a<=3;a++)for(b=-3;b<=3;b++)tc2.drawImage(k2,a*2.2,b*2.2,120,120);tc2.globalAlpha=1;M=LX.lw(G,G);mc=M.getContext('2d');T=LX.lw(G,G);tc=T.getContext('2d')}
  function weg(){var r=LX.rng(saat*13+2),a=r()*6.28,i;P=[];var k1=2+(r()*2|0),k2=3+(r()*2|0);for(i=0;i<=420;i++){var s=i/420,w=a+s*6.283;P.push([G/2+G*.31*Math.sin(w*k1+1)*(.55+.45*Math.cos(w*.5)),G/2+G*.31*Math.sin(w*k2)*(.6+.4*Math.sin(w*.5+1))])}pi=1;mc.clearRect(0,0,G,G)}
  function zieh(n){mc.strokeStyle='#fff';mc.lineCap='round';mc.lineWidth=G*.1;mc.shadowColor='#fff';mc.shadowBlur=G*.07;for(var i=0;i<n&&pi<P.length;i++,pi++){mc.beginPath();mc.moveTo(P[pi-1][0],P[pi-1][1]);mc.lineTo(P[pi][0],P[pi][1]);mc.stroke()}}
  return{bauen:function(){F=LX.feld(K);if(!klar||gebaut!==LX.thema)baue();weg();aus=0;ruhe=0;if(LX.ruhig)zieh(260)},
   tippen:function(){halt=true},los:function(t,tipp){halt=false;if(tipp)this.schub=t+3},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var schnell=halt||t<(this.schub||0);
    if(!LX.ruhig){if(aus){aus+=dt*.3;if(aus>=1){aus=0;saat++;weg();ruhe=0}}else if(pi<P.length){this.rest=(this.rest||0)+dt*(schnell?34:9);var n=this.rest|0;this.rest-=n;zieh(n)}else{ruhe+=dt;if(ruhe>12)aus=.001}}
    var m=F.m,S=m*.78,X=F.cx-S/2,Y=F.cy-S/2,tt=LX.ruhig?0:t,at=1+.02*Math.sin(tt*.4);
    var hell=LX.thema==='hell';LX.raum(K,F);if(!hell){var rg=c.createRadialGradient(F.cx,F.cy,0,F.cx,F.cy,m*.7);rg.addColorStop(0,'rgba(70,54,38,.5)');rg.addColorStop(1,'rgba(8,7,10,0)');c.fillStyle=rg;c.fillRect(F.x0,F.y0,F.w,F.h)}
    // die Wolke: weich, atmend
    c.imageSmoothingEnabled=true;try{c.imageSmoothingQuality='high'}catch(e){}c.save();c.globalCompositeOperation=hell?'source-over':'lighter';c.globalAlpha=hell?.5:.85;c.drawImage(trueb,X-S*.12*at,Y-S*.12*at,S*1.24*at,S*1.24*at);c.globalAlpha=hell?.22:.4;c.drawImage(trueb,X-S*.3,Y-S*.3,S*1.6,S*1.6);c.restore();
    // wo die Linie war: der klare Körper
    tc.globalCompositeOperation='source-over';tc.clearRect(0,0,G,G);tc.drawImage(M,0,0);tc.globalCompositeOperation='source-in';tc.drawImage(klar,0,0);c.globalAlpha=1-aus;c.drawImage(T,X,Y,S,S);
    // die Linie und ihre Spitze
    c.beginPath();for(i=0;i<pi;i+=2){var p=P[i];if(i)c.lineTo(X+p[0]/G*S,Y+p[1]/G*S);else c.moveTo(X+p[0]/G*S,Y+p[1]/G*S)}c.strokeStyle='rgba('+(hell?'28,26,23,':'241,232,214,')+(.85*(1-aus)).toFixed(3)+')';c.lineWidth=1.1;c.lineJoin='round';c.stroke();c.globalAlpha=1;
    if(pi<P.length&&!aus){var q=P[pi-1],qx=X+q[0]/G*S,qy=Y+q[1]/G*S;c.save();c.globalCompositeOperation=LX.add();var gl=LX.glut(hell?[196,138,44]:[222,178,104]);c.drawImage(gl,qx-14,qy-14,28,28);c.restore();c.beginPath();c.arc(qx,qy,1.8,0,6.3);c.fillStyle=hell?'#1c1a17':'#fff';c.fill()}
    LX.raumEnde(K,F);LX.etikett(K,pi/P.length>.5&&!aus?'Klar':'Verschwommen',1)}}}});
})();

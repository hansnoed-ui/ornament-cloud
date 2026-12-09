// Yayoi Kusama: sich beim Sehen sehen. Ein Licht in einem dunklen Raum; Spiegel machen daraus eine Reihe, dann ein Feld ohne Ende.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kusama',wer:'Yayoi Kusama',titel:'Sich beim Sehen sehen',
 fuss:'Ein einziges Licht in einem leeren Raum. Antippen stellt einen Spiegel dazu, dann weitere: Das Licht wird zur Reihe, die Reihe zum Feld, das sich in der Tiefe verliert. Halten nimmt die Spiegel weg.',
 neu:function(K){var F,a=0,b=0,za=0,zb=0,naechste=null,tl=null,gedr=null,NAME=['Ein Licht','Reihe','Feld'],SP=[],L=[],r=LX.rng(19);
  function sprite(col){var hl=LX.thema==='hell',s=document.createElement('canvas');s.width=s.height=128;var c=s.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,hl?'rgba('+col+',1)':'rgba(255,252,240,1)');g.addColorStop(.07,hl?'rgba('+col+',.95)':'rgba(255,248,226,.95)');g.addColorStop(.16,'rgba('+col+',.6)');g.addColorStop(.4,'rgba('+col+',.16)');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(0,0,128,128);return s}
  for(var k=0;k<9;k++)for(var j=-2;j<=2;j++)for(var i=-7;i<=7;i++){var q=r();L.push({i:i,j:j,k:k,f:q<.72?0:q<.88?1:2,p:r()*6.283,w:.12+r()*.2,g:.8+r()*.4,e:Math.max(Math.abs(i),k*1.4,Math.abs(j)*1.8)})}
  L.sort(function(x,y){return y.k-x.k});
  function weiter(t){if(za<1)za=1;else if(zb<1)zb=1;else{za=0;zb=0}naechste=t+(za&&zb?26:za?12:8)}
  return{bauen:function(){F=LX.feld(K);SP=LX.thema==='hell'?[sprite('196,138,44'),sprite('186,92,112'),sprite('70,100,196'),sprite('110,88,56')]:[sprite('236,186,104'),sprite('214,150,160'),sprite('150,172,240'),sprite('241,232,214')]},
   tippen:function(x,y,t){gedr=t},los:function(t,tipp){if(tipp)weiter(t);else{za=0;zb=0;naechste=t+5.6}gedr=null},
   bild:function(t){var c=K.ctx,n,hell=LX.thema==='hell';if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;if(!LX.ruhig&&gedr===null&&t>naechste)weiter(t);
    a+=(za-a)*Math.min(1,dt*(za?.22:1.2));b+=(zb-b)*Math.min(1,dt*(zb?.14:1.2));if(LX.ruhig){a=za;b=zb}
    var tt=LX.ruhig?0:t,w=F.w,h=F.h,x0=F.x0,y0=F.y0,cx=F.cx,cy=y0+h*.46,s=1,f=h*.95,Z0=2.6,kx=Math.sin(tt*.05)*.34,ky=Math.sin(tt*.037+1)*.1-.05,boden=.62;
    // der Raum
    
    c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();
    var rg=c.createRadialGradient(cx,cy,0,cx,cy,h*.7);rg.addColorStop(0,hell?'rgba(255,250,236,0)':'rgba(60,44,30,.55)');rg.addColorStop(1,hell?'rgba(255,250,236,0)':'rgba(8,7,10,0)');c.fillStyle=rg;c.fillRect(x0,y0,w,h);
    // Wasserspiegel am Boden: feiner Horizont
    var hy=cy+(boden-ky)*f/(Z0+9);c.fillStyle='rgba(20,16,14,0)';c.fillRect(x0,hy,w,y0+h-hy);
    c.globalCompositeOperation=LX.add();
    for(n=0;n<L.length;n++){var q=L[n],erst=!q.i&&!q.j&&!q.k,al=erst?1:(q.j||q.k?ease(b*13-q.e):1)*ease(a*8.5-Math.abs(q.i)*(q.j||q.k?0:1));if(q.j||q.k)al*=ease(b*13-q.e+.001);if(al<=.004)continue;
      var Z=Z0+q.k*s,X=q.i*s*.56-kx,Y=q.j*s*.62-ky,sx=cx+X*f/Z,sy=cy+Y*f/Z;if(sx<x0-60||sx>x0+w+60)continue;
      var fu=.72+.28*Math.sin(tt*q.w+q.p),tief=Math.pow(.8,q.k)*(1-.05*Math.abs(q.i)),gr=f/Z*.34*q.g*(erst?1.25:1),A=al*fu*tief,sp=SP[erst?3:q.f];
      // Schnur
      if(q.k<4){c.globalAlpha=A*.16;c.fillStyle=hell?'rgb(150,110,40)':'rgb(236,186,104)';c.fillRect(sx-.4,y0,.8,sy-y0)}
      c.globalAlpha=Math.min(1,A);c.drawImage(sp,sx-gr/2,sy-gr/2,gr,gr);if(erst)c.drawImage(sp,sx-gr*.7,sy-gr*.7,gr*1.4,gr*1.4);
      // Spiegelung im Wasser, vom leisen Wellengang gezogen
      var by=cy+(boden-ky)*f/Z,ry=2*by-sy,wl=Math.sin(tt*.5+q.p+q.i)*gr*.04;if(ry<y0+h+gr){c.globalAlpha=Math.min(1,A*.42);c.drawImage(sp,sx-gr*.42+wl,ry-gr*1.1,gr*.84,gr*2.2)}}
    // Unschärfe im Vordergrund
    if(b>.5){for(n=0;n<5;n++){var bxp=x0+w*((n*.23+.08+Math.sin(tt*.03+n)*.03)%1),byp=y0+h*(.2+((n*.37)%1)*.6),R=h*(.1+.05*(n%3));c.globalAlpha=(b-.5)*.13;c.drawImage(SP[n%3],bxp-R,byp-R,R*2,R*2)}}
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    // das erste Licht: ein feiner Ring hält es fest
    var e0x=cx-kx*f/Z0,e0y=cy-ky*f/Z0;c.beginPath();c.arc(e0x,e0y,f/Z0*.055,0,6.3);c.strokeStyle=hell?'rgba(40,34,26,.85)':'rgba(241,232,214,.9)';c.lineWidth=1.1;c.stroke();
    // Spiegelkanten und Randdunkel
    c.strokeStyle='rgba('+(hell?'150,110,40,':'236,186,104,')+((hell?.5:.25)*a).toFixed(3)+')';c.lineWidth=1;[.28,-.28].forEach(function(v){var xx=cx+(v-kx)*f/Z0;c.beginPath();c.moveTo(xx,y0);c.lineTo(xx,y0+h);c.stroke()});
    c.restore();LX.saum(K,x0,y0,w,h);
    LX.etikett(K,NAME[b>.3?2:a>.3?1:0],1)}}}});
})();

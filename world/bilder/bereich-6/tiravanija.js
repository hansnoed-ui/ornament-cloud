// Rirkrit Tiravanija: kochen statt ausstellen. Ein Topf, Gäste kommen, Teller gehen hinaus; was bleibt, sind die Verbindungen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'tiravanija',wer:'Rirkrit Tiravanija',titel:'Kochen statt ausstellen',
 fuss:'In der Mitte ein Topf, aus dem es dampft. Wer hereinkommt, bekommt einen Teller und setzt sich dazu. Zwischen denen, die miteinander essen, entstehen feine Fäden. Am Ende gehen alle wieder; das Werk war nicht das Essen, sondern das, was sich zwischen den Leuten ergeben hat. Antippen gibt einen weiteren Teller aus.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,G=[],geht=null,W=[];
  function gast(t){if(G.length<12)G.push(t)}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(68);W=[];for(var i=0;i<12;i++)W.push({a:((i*5)%12)/12*6.283+(z()-.5)*.25,d:.92+z()*.16})},tippen:function(){},
   los:function(t,tipp){if(tipp){if(geht!==null||G.length>=12){G=[];geht=null}gast(t);nz=t+2.6;hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(t0===null){t0=t;nz=t+1.2;if(LX.ruhig)for(i=0;i<9;i++)G.push(t-20)}var tt=LX.ruhig?5:Math.max(0,t-t0),n=G.length,ab=0,fa=1;
    if(!LX.ruhig){if(geht!==null){ab=ease((t-geht)/2.2);fa=1-ease((t-geht-4)/1.8);if(t-geht>6){G=[];geht=null;nz=t+1.4;n=0;ab=0;fa=1}}else if(n>=12){if(t>nz+3.5)geht=t}else if(t>nz){gast(t);nz=t+2.2}}
    var r=Math.min(S*.07,F.w*.07),R=Math.min(S*.31,F.w*.4),cx=F.cx,cy=F.cy+S*.03,P=[];
    for(i=0;i<n;i++){var p=ease((t-G[i])/1.6),d=LX.mix(R*1.75,R*W[i].d,p)+ab*R*.9;P.push([cx+Math.cos(W[i].a)*d,cy+Math.sin(W[i].a)*d*.82,p,ease((t-G[i]-1.5)/.9)])}
    // Fäden zwischen den Gästen
    for(i=0;i<n;i++)for(j=0;j<i;j++){var da=Math.abs(((W[i].a-W[j].a)%6.283+9.425)%6.283-3.1416);if(da>1.25&&(i+j)%5)continue;var q=ease((t-Math.max(G[i],G[j])-2.2)/1.6)*fa;if(q<=0)continue;var ax=cx+Math.cos(W[i].a)*R*W[i].d,ay=cy+Math.sin(W[i].a)*R*W[i].d*.82,bx=cx+Math.cos(W[j].a)*R*W[j].d,by=cy+Math.sin(W[j].a)*R*W[j].d*.82;
      c.strokeStyle=LX.rgba(LX.GOLD,(da>1.25?.3:.6)*q);c.lineWidth=1;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(LX.mix((ax+bx)/2,cx,.25),LX.mix((ay+by)/2,cy,.25),bx,by);c.stroke()}
    // Topf und Dampf
    LX.schein(c,cx,cy,r*2.6,LX.GOLD,.22);c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(cx,cy,r,0,6.3);c.fill();c.fillStyle=LX.rgba(LX.ROT,.28);c.beginPath();c.arc(cx,cy,r,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=1.8;c.beginPath();c.arc(cx,cy,r,0,6.3);c.stroke();
    c.lineWidth=1.3;c.beginPath();c.moveTo(cx-r-6,cy);c.lineTo(cx-r,cy);c.moveTo(cx+r,cy);c.lineTo(cx+r+6,cy);c.stroke();c.lineCap='round';
    for(j=0;j<3;j++){var px=cx+(j-1)*r*.5,py=cy-r*.4;for(i=1;i<=14;i++){var f=i/14,nx=cx+(j-1)*r*.5+Math.sin(f*5.5-tt*1.5+j*2.1)*r*.32*f,ny=cy-r*.4-f*R*.42;c.strokeStyle=LX.rgba(LX.ELF,.3*Math.sin(f*3.1416)*(1-f*.4));c.lineWidth=1+f*2.4;c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();px=nx;py=ny}}
    // Gäste und Teller
    for(i=0;i<n;i++){var g=P[i],al=g[2]*(1-ab);c.fillStyle=LX.rgba(LX.ELF,al);c.beginPath();c.arc(g[0],g[1],4,0,6.3);c.fill();var tp=g[3];if(tp>0){var zx=cx+Math.cos(W[i].a)*R*W[i].d*.74,zy=cy+Math.sin(W[i].a)*R*W[i].d*.82*.74,x=LX.mix(cx,zx,tp),y=LX.mix(cy,zy,tp);c.strokeStyle=LX.rgba(LX.GOLD,.95*(1-ab));c.lineWidth=1.3;c.beginPath();c.arc(x,y,4.2,0,6.3);c.stroke();if(tp<1)LX.schein(c,x,y,11,LX.GOLD,.5)}}
    LX.etikett(K,t-hin<2.2?'Ein Teller mehr':(geht!==null?'Was bleibt: die Verbindungen':(n===0?'Der Topf steht bereit':(n===1?'Ein Gast am Topf':n+' Gäste am Topf'))),1)}}}});
})();

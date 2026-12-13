// Mrinalini Mukherjee: Knoten um Knoten. Von einem Ring wachsen Stränge nach unten und verknoten sich zu einer stehenden Gestalt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'mukherjee',wer:'Mrinalini Mukherjee',titel:'Knoten um Knoten',
 fuss:'Von einem Ring wachsen Stränge aus gefärbtem Hanf nach unten. Wo zwei sich treffen, sitzt ein Knoten, und jeder Knoten verlangt den nächsten. Es gibt keine Zeichnung und kein Modell: Wölbungen, Falten und Öffnungen ergeben sich beim Knüpfen, bis eine Gestalt dasteht, halb Pflanze, halb Figur. Antippen lässt einen neuen Strang austreiben.',
 neu:function(K){var F,S,t0=null,hin=-9,Kn=[],E=[],Z=[],ROWS=15;
  function prof(v){return .2+.3*Math.sin(Math.min(1,v*1.25)*3.1416)*(1-.35*Math.exp(-Math.pow((v-.55)/.1,2)))+.16*Math.pow(v,3)}
  function bau(){var z=LX.rng(81),r,i;Kn=[];E=[];for(r=0;r<ROWS;r++){var v=r/(ROWS-1),w=prof(v),n=Math.max(3,Math.round(w*17)),row=[];for(i=0;i<n;i++){var u=n>1?i/(n-1):.5,loch=r>5&&r<9&&Math.abs(u-.5)<.14;row.push(loch?null:{x:(u-.5)*2*w+(z()-.5)*.03,y:v+(z()-.5)*.02,r:r,w:z()*6.3})}Kn.push(row)}
   for(r=0;r<ROWS-1;r++){var A=Kn[r],B=Kn[r+1];for(i=0;i<A.length;i++){if(!A[i])continue;var best=[],j;for(j=0;j<B.length;j++)if(B[j])best.push([Math.abs(B[j].x-A[i].x),j]);best.sort(function(a,b){return a[0]-b[0]});for(j=0;j<Math.min(2,best.length);j++)E.push({a:A[i],b:B[best[j][1]],r:r})}}}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!Kn.length)bau()},tippen:function(){},
   los:function(t,tipp){if(tipp){var all=[];Kn.forEach(function(r){r.forEach(function(k){if(k&&k.r>2)all.push(k)})});var k=all[Math.floor(Math.random()*all.length)];if(Z.length>9)Z.shift();Z.push({k:k,g:t,l:.12+Math.random()*.16,s:(k.x<0?-1:1)*(.3+Math.random()*.6)});hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?16:(t-t0)%34,p=tt/13*ROWS,aus=1-ease((tt-31.5)/2.5),Hh=F.h*.8,y0=F.y0+F.h*.1,W=Math.min(F.w*.8,Hh*.8),cx=F.cx;
    if(tt<.1&&!LX.ruhig)Z=[];
    function X(k){return cx+k.x*W*.5+Math.sin(t*.5+k.y*4)*3*k.y}function Y(k){return y0+k.y*Hh}
    c.strokeStyle=LX.rgba(LX.ELF,.9*aus);c.lineWidth=2;c.beginPath();c.ellipse(cx,y0-4,W*.1,5,0,0,6.3);c.stroke();
    c.lineCap='round';for(i=0;i<E.length;i++){var e=E[i],q=ease(p-e.r-.15);if(q<=0)continue;var ax=X(e.a),ay=Y(e.a),bx=X(e.b),by=Y(e.b);c.strokeStyle=LX.rgba(LX.ROT,(.55+.35*((i*7)%3)/2)*aus);c.lineWidth=1.7;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(ax+(bx-ax)*.2,ay+(by-ay)*.75,LX.mix(ax,bx,q),LX.mix(ay,by,q));c.stroke()}
    for(i=0;i<Z.length;i++){var s=Z[i],q2=ease((t-s.g)/2.4),kx=X(s.k),ky=Y(s.k),ex=kx+s.s*W*.16*q2+Math.sin(t*.9+i)*4*q2,ey=ky+s.l*Hh*q2;c.strokeStyle=LX.rgba(LX.GOLD,.9*aus);c.lineWidth=1.8;c.beginPath();c.moveTo(kx,ky);c.quadraticCurveTo(kx+s.s*W*.18*q2,ky+s.l*Hh*.3*q2,ex,ey);c.stroke();c.fillStyle=LX.rgba(LX.GOLD,aus);c.beginPath();c.arc(ex,ey,2.4,0,6.3);c.fill();if(t-s.g<1.5)LX.schein(c,kx,ky,16,LX.GOLD,(1-(t-s.g)/1.5)*.8)}
    for(var r=0;r<ROWS;r++){var a=ease(p-r+.4);if(a<=0)break;Kn[r].forEach(function(k){if(!k)return;var neu=Math.max(0,1-(p-r)/1.2);if(neu>0&&!LX.ruhig)LX.schein(c,X(k),Y(k),9,LX.GOLD,neu*.6*aus);c.fillStyle=LX.rgba(LX.ELF,.95*a*aus);c.beginPath();c.arc(X(k),Y(k),2.3,0,6.3);c.fill()})}
    LX.etikett(K,t-hin<2.2?'Ein neuer Strang treibt aus':(p<ROWS?'Knoten um Knoten':'Gewachsen, nicht entworfen'),1)}}}});
})();

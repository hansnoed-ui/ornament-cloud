// Yanagi: hundert Schalen, alle gleich und keine gleich
(function(){'use strict';var LX=window.LX,ease=LX.ease,rgba=LX.rgba;
var N=10,B=[];
(function(){var r=LX.rng(1889);
  for(var i=0;i<N*N;i++){var h=38+(r()-.5)*10,s=20+(r()-.5)*10,l=80+(r()-.5)*6;
    var sp=[],k=r()<.55?0:(r()<.6?1:2);for(var j=0;j<k;j++){var a=r()*6.283,d=.2+r()*.6;sp.push([Math.cos(a)*d,Math.sin(a)*d,.008+r()*.008])}
    B.push({s:.925+r()*.075,e:.006+r()*.044,p2:r()*3.1416,a3:r()*.018,p3:r()*6.283,a5:r()*.007,p5:r()*6.283,
      ton:'hsl('+h.toFixed(1)+','+s.toFixed(1)+'%,'+l.toFixed(1)+'%)',ox:(r()-.5)*.05,oy:(r()-.5)*.05,
      ringe:5+Math.floor(r()*3),see:.14+r()*.16,sp:sp,dx:(r()-.5)*.05,dy:(r()-.5)*.05})}})();
function rad(b,th){return b.s*(1+b.e*Math.cos(2*(th-b.p2))+b.a3*Math.cos(3*th+b.p3)+b.a5*Math.cos(5*th+b.p5))}
function pfad(b,r,k){var p=new Path2D(),n=96;k=k||1;for(var i=0;i<=n;i++){var th=i/n*6.2832,q=rad(b,th)*r*k,x=Math.cos(th)*q,y=Math.sin(th)*q;i?p.lineTo(x,y):p.moveTo(x,y)}p.closePath();return p}
function schale(c,b,r){var g,P=pfad(b,r);
  g=c.createRadialGradient(r*.17,r*.21,r*.55,r*.17,r*.21,r*1.32);g.addColorStop(0,LX.sch(.62));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(r*.17,r*.21,r*1.34,0,7);c.fill();
  c.fillStyle=b.ton;c.fill(P);c.save();c.clip(P);
  g=c.createLinearGradient(-r*.8,-r*.8,r*.8,r*.8);g.addColorStop(0,'rgba(18,12,6,.62)');g.addColorStop(.5,'rgba(18,12,6,.14)');g.addColorStop(1,'rgba(255,250,236,.3)');c.fillStyle=g;c.fillRect(-r*1.2,-r*1.2,r*2.4,r*2.4);
  g=c.createRadialGradient(b.ox*r,b.oy*r,0,b.ox*r,b.oy*r,r*.5);g.addColorStop(0,'rgba(96,116,100,'+b.see+')');g.addColorStop(1,'rgba(96,116,100,0)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
  c.lineWidth=Math.max(.35,r*.007);
  for(var i=0;i<b.ringe;i++){var q=r*(.4+.5*i/(b.ringe-1));c.strokeStyle='rgba(40,28,14,'+(.05+.03*(i%2))+')';c.beginPath();c.arc(b.ox*r*.6,b.oy*r*.6,q,0,7);c.stroke();
    c.strokeStyle='rgba(255,252,240,.05)';c.beginPath();c.arc(b.ox*r*.6+r*.006,b.oy*r*.6+r*.006,q,0,7);c.stroke()}
  g=c.createRadialGradient(r*.44,r*.47,0,r*.44,r*.47,r*.4);g.addColorStop(0,'rgba(255,253,244,.3)');g.addColorStop(1,'rgba(255,253,244,0)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
  for(i=0;i<b.sp.length;i++){c.fillStyle='rgba(70,46,24,.55)';c.beginPath();c.arc(b.sp[i][0]*r,b.sp[i][1]*r,Math.max(.4,b.sp[i][2]*r),0,7);c.fill()}
  c.strokeStyle='rgba(10,6,2,.3)';c.lineWidth=r*.07;c.stroke(pfad(b,r,.955));c.restore();
  g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'rgba(255,251,238,.98)');g.addColorStop(.55,'rgba(214,202,180,.95)');g.addColorStop(1,'rgba(128,112,90,.95)');
  c.strokeStyle=g;c.lineWidth=Math.max(.8,r*.05);c.stroke(pfad(b,r,.985))}
LX.szenen.push({id:'yanagi',wer:'Yanagi Sōetsu',titel:'Das Schöne in der Menge suchen',
 fuss:'Hundert Schalen, alle gleich und keine gleich. Eine Schale antippen: Sie legt sich über ihre Nachbarin.',
 neu:function(K){var gx,gy,zelle,R,SP,sprites=[],T=[2.8,2.0,5.5,1.4,2.6],wahl=null,naechste=performance.now()/1000+8,zufall=LX.rng(1961);
  function ort(i){var s=i%N,z=(i-s)/N,b=B[i];return[gx+(s+.5+b.dx)*zelle,gy+(z+.5+b.dy)*zelle]}
  function waehlen(i,t){var s=i%N;wahl={a:i,b:s<N-1?i+1:i-1,t0:t}}
  function phase(t){if(!wahl)return null;var u=t-wahl.t0;
    if(u<T[0])return[ease(u/T[0]),0];u-=T[0];if(u<T[1])return[1,ease(u/T[1])];u-=T[1];if(u<T[2])return[1,1];u-=T[2];
    if(u<T[3])return[1,1-ease(u/T[3])];u-=T[3];if(u<T[4])return[1-ease(u/T[4]),0];wahl=null;naechste=t+7;return null}
  return{
   bauen:function(){var feld=Math.min(K.W-2*K.seite,K.H-K.oben-K.unten);zelle=feld/N;R=zelle*.4;gx=(K.W-feld)/2;gy=K.oben+(K.H-K.oben-K.unten-feld)/2;
    SP=Math.ceil(zelle*1.5*K.D);sprites=B.map(function(b){var o=document.createElement('canvas');o.width=o.height=SP;var c=o.getContext('2d');c.translate(SP/2,SP/2);c.scale(K.D,K.D);schale(c,b,R);return o})},
   tippen:function(x,y,t){if(wahl){var u=t-wahl.t0,halt=T[0]+T[1];if(u>halt&&u<halt+T[2])wahl.t0=t-halt-T[2];return}
    var s=Math.floor((x-gx)/zelle),z=Math.floor((y-gy)/zelle);if(s<0||z<0||s>=N||z>=N){s=Math.floor(zufall()*N);z=Math.floor(zufall()*N)}waehlen(z*N+s,t)},
   bild:function(t){var ctx=K.ctx,D=K.D,W=K.W,H=K.H,ph=phase(t);
    if(!wahl&&!LX.ruhig&&t>naechste){waehlen(Math.floor(zufall()*N*N),t);ph=phase(t)}
    var weg=ph?ph[0]:0,zeig=ph?ph[1]:0;ctx.globalAlpha=1-.93*weg;
    for(var i=0;i<N*N;i++){if(wahl&&(i===wahl.a||i===wahl.b))continue;var o=ort(i),s=i%N,z=(i-s)/N,at=LX.ruhig?1:1+.014*Math.sin(t*.55-(s+z)*.42),g=SP/D*at;ctx.drawImage(sprites[i],o[0]-g/2,o[1]-g/2,g,g)}
    ctx.globalAlpha=1;if(!wahl)return;
    var cx=W/2,cy=gy+N*zelle/2,RG=Math.min(N*zelle*.36,H*.26),paar=[wahl.b,wahl.a];
    var dg=ctx.createRadialGradient(cx,cy,RG*.9,cx,cy,RG*1.7);dg.addColorStop(0,rgba(LX.T.gr,.96*weg));dg.addColorStop(1,rgba(LX.T.gr,0));ctx.fillStyle=dg;ctx.beginPath();ctx.arc(cx,cy,RG*1.7,0,7);ctx.fill();
    for(var k=0;k<2;k++){var b=B[paar[k]];o=ort(paar[k]);var x=o[0]+(cx-o[0])*weg,y=o[1]+(cy-o[1])*weg,r=R+(RG-R)*weg;
      ctx.save();ctx.translate(x,y);ctx.globalAlpha=(k===1?1-.45*weg:1)*(1-.72*zeig);schale(ctx,b,r);ctx.restore()}
    if(zeig>0){ctx.save();ctx.translate(cx,cy);var A=pfad(B[wahl.a],RG),Bp=pfad(B[wahl.b],RG),X=new Path2D();X.addPath(A);X.addPath(Bp);
      ctx.shadowColor=rgba(LX.ROT,.9*zeig);ctx.shadowBlur=22*D;ctx.fillStyle=rgba(LX.ROT,.92*zeig);ctx.fill(X,'evenodd');ctx.shadowBlur=8*D;ctx.fill(X,'evenodd');ctx.shadowBlur=0;
      ctx.lineWidth=.8;ctx.strokeStyle=rgba(LX.ELF,.75*zeig);ctx.stroke(A);ctx.strokeStyle=rgba(LX.GOLD,.75*zeig);ctx.stroke(Bp);
      ctx.fillStyle=rgba(LX.ELF,.6*zeig);ctx.font='300 11px "IBM Plex Mono",monospace';ctx.textAlign='center';try{ctx.letterSpacing='2.5px'}catch(e){}
      ctx.fillText('Nº '+(wahl.a+1)+'  ·  Nº '+(wahl.b+1),0,RG+34);try{ctx.letterSpacing='0px'}catch(e){}ctx.restore()}}}}});
})();

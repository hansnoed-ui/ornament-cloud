// Etel Adnan: denselben Berg neu sehen. Dick gespachtelte Flächen auf einer kleinen Leinwand, jedes Mal anders gesetzt; der Umriss bleibt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'adnan',wer:'Etel Adnan',titel:'Denselben Berg neu sehen',
 fuss:'Farbe, dick mit dem Spachtel gesetzt, so dass ihre Kanten Licht fangen. Antippen setzt denselben Berg neu, mit anderem Licht und anderen Flächen. Der Umriss bleibt stehen.',
 neu:function(K){var F,S,PX,A=null,B=null,u=1,nr=0,tl=null,naechste=null,zug=null,NAME=['Morgen','Mittag','Abend','Nacht'],
  PAL=[{h:[240,214,208],s:[214,84,96],b:[[118,130,190],[92,104,168],[150,156,206]],g:[[226,198,96],[126,168,122]]},
       {h:[132,180,216],s:[246,226,124],b:[[70,128,110],[98,152,120],[56,104,100]],g:[[232,210,134],[204,122,144]]},
       {h:[224,152,164],s:[248,234,186],b:[[92,74,132],[122,94,152],[70,60,112]],g:[[58,108,128],[188,170,92]]},
       {h:[38,48,88],s:[236,232,214],b:[[28,34,60],[46,54,88],[22,26,46]],g:[[70,84,112],[98,92,124]]}],
  GRAT=[[0,.6],[.14,.56],[.3,.4],[.44,.3],[.55,.24],[.66,.34],[.8,.5],[1,.57]];
  function gy(x){for(var i=1;i<GRAT.length;i++)if(x<=GRAT[i][0]){var a=GRAT[i-1],b=GRAT[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return .57}
  function flaeche(c,pts,col,w,r){c.save();c.beginPath();pts.forEach(function(p,i){if(i)c.lineTo(p[0]*PX,p[1]*PX);else c.moveTo(p[0]*PX,p[1]*PX)});c.closePath();c.fillStyle='rgb('+col.join(',')+')';c.fill();
    // etwas grösser füllen, damit keine Fugen bleiben; dann Spachtelspur und Wulst
    c.lineWidth=1.5;c.strokeStyle=c.fillStyle;c.stroke();c.clip();c.save();c.translate(PX/2,PX/2);c.rotate(w);c.globalCompositeOperation='overlay';c.globalAlpha=.4;c.drawImage(zug,-PX,-PX,PX*2,PX*2);c.restore();
    var d=PX*.007;c.lineWidth=d*1.6;c.lineJoin='round';c.save();c.translate(d,d);c.strokeStyle='rgba(255,252,240,.5)';c.beginPath();pts.forEach(function(p,i){if(i)c.lineTo(p[0]*PX,p[1]*PX);else c.moveTo(p[0]*PX,p[1]*PX)});c.closePath();c.stroke();c.restore();
    c.save();c.translate(-d,-d);c.strokeStyle='rgba(20,14,10,.4)';c.beginPath();pts.forEach(function(p,i){if(i)c.lineTo(p[0]*PX,p[1]*PX);else c.moveTo(p[0]*PX,p[1]*PX)});c.closePath();c.stroke();c.restore();c.restore()}
  function male(n){var o=LX.lw(PX,PX),c=o.getContext('2d'),p=PAL[n%4],r=LX.rng(31+n*17),hz=.3+r()*.2,i;
    flaeche(c,[[0,0],[1,0],[1,.7],[0,.7]],p.h,r()*.4-.2,r);
    if(r()<.7)flaeche(c,[[0,0],[1,0],[1,hz*.5],[0,hz*.35]],p.h.map(function(v){return Math.min(255,v*1.07+6)}),.1,r);
    var sx=.14+r()*.66,sy=.1+r()*.1,sg=.055+r()*.03;flaeche(c,[[sx-sg,sy-sg],[sx+sg,sy-sg*.9],[sx+sg*1.05,sy+sg],[sx-sg*.95,sy+sg*1.05]],p.s,.8,r);
    // Berg in zwei oder drei Flächen, die Teilung wandert
    var t1=.3+r()*.16,t2=.58+r()*.2,fu=.66,L=GRAT.filter(function(q){return q[0]<=t1}),M=GRAT.filter(function(q){return q[0]>t1&&q[0]<t2}),R=GRAT.filter(function(q){return q[0]>=t2});
    flaeche(c,L.concat([[t1,gy(t1)],[t1+.08,fu],[0,fu]]),p.b[0],-.9,r);flaeche(c,[[t1,gy(t1)]].concat(M,[[t2,gy(t2)],[t2-.06,fu],[t1+.08,fu]]),p.b[1],-.5+r()*.3,r);flaeche(c,[[t2,gy(t2)]].concat(R,[[1,fu],[t2-.06,fu]]),p.b[2],.7,r);
    var k1=.74+r()*.1;flaeche(c,[[0,fu-.01],[1,fu-.01],[1,k1+.03],[0,k1-.03]],p.g[0],.05,r);flaeche(c,[[0,k1-.03],[1,k1+.03],[1,1],[0,1]],p.g[1],-.08,r);
    if(r()<.6){var bx=r()*.5;flaeche(c,[[bx,k1+.06],[bx+.36,k1+.09],[bx+.34,1],[bx-.02,1]],p.b[1],.3,r)}
    return o}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w*.82,F.h*.86);PX=Math.round(S*Math.min(K.D,2));if(!zug)zug=LX.tex(256,256,function(x,y,q){var v=128+(LX.fbm(x*.012,y*.22,4)-.47)*210+(LX.hash(x,y)-.5)*14;q[0]=q[1]=q[2]=Math.max(0,Math.min(255,v))});A=male(nr);B=null;u=1},
   tippen:function(){},los:function(t,tipp){if(tipp&&u>=1){nr++;B=A;A=male(nr);u=0;naechste=t+10.5}},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;
    if(!LX.ruhig&&t>naechste&&u>=1){nr++;B=A;A=male(nr);u=0;naechste=t+10.5}
    if(u<1)u=Math.min(1,u+dt*0.45);var X=F.cx-S/2,Y=F.cy-S/2,hell=LX.thema==='hell',e=ease(u);
    
    c.save();c.beginPath();c.rect(X,Y,S,S);c.clip();if(B&&u<1){c.drawImage(B,X,Y,S,S);
      // die neue Farbe wird von links nach rechts aufgezogen
      c.save();c.beginPath();c.rect(X,Y,S*e*1.05,S);c.clip();c.drawImage(A,X,Y,S,S);c.restore();var kx=X+S*e*1.05;c.fillStyle='rgba(255,252,240,.3)';c.fillRect(kx-1.5,Y,1.5,S);c.fillStyle='rgba(20,14,10,.25)';c.fillRect(kx,Y,2,S)}else c.drawImage(A,X,Y,S,S);
    var g=c.createLinearGradient(X,Y,X+S,Y+S);g.addColorStop(0,'rgba(255,252,240,.14)');g.addColorStop(.5,'rgba(255,252,240,0)');g.addColorStop(1,hell?'rgba(40,30,20,.12)':'rgba(0,0,0,.4)');c.fillStyle=g;c.fillRect(X,Y,S,S);
    // der Umriss bleibt: ein feiner Faden über dem Grat
    c.beginPath();GRAT.forEach(function(p,i){if(i)c.lineTo(X+p[0]*S,Y+p[1]*S);else c.moveTo(X+p[0]*S,Y+p[1]*S)});c.strokeStyle='rgba(246,240,226,'+(.5+.45*Math.sin(Math.PI*e)*(u<1?1:0)).toFixed(3)+')';c.lineWidth=1.1;c.stroke();c.restore();LX.saum(K,X,Y,S,S,S*.045);
    LX.etikett(K,NAME[nr%4],u<1?Math.abs(u-.5)*2:1)}}}});
})();

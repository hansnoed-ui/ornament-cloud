// Cecilia Vicuña: Schrift aus Knoten. Von einer Schnur hängen Stränge; Knoten um Knoten entsteht, ein Faden liest von Knoten zu Knoten.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'vicuna',wer:'Cecilia Vicuña',titel:'Schrift aus Knoten',
 fuss:'Von einer waagrechten Schnur hängen Stränge aus Wolle. An ihnen entsteht Knoten um Knoten; Lage, Farbe und Abstand tragen die Mitteilung. So wurde in den Anden geschrieben, bevor diese Schrift verboten und fast vergessen wurde. Der helle Punkt liest von Knoten zu Knoten. Antippen knüpft einen Knoten.',
 neu:function(K){var F,S=[],KN=[],plan=[],t0=null,naechst=0,hin=-9,r=LX.rng(31),NS=9,WOL=[[226,214,190],[168,48,66],[111,163,184],[208,164,84],[150,120,96]];
  function wo(k,t){var s=S[k.s],sw=Math.sin(t*.6+s.ph)*5*k.f;return[s.x+sw,s.y0+s.l*k.f]}
  function knote(t){if(!plan.length)return false;var k=plan.shift();k.t=t;KN.push(k);return true}
  return{bauen:function(){F=LX.feld(K);r=LX.rng(31);S=[];plan=[];KN=[];t0=null;for(var i=0;i<NS;i++){var s={x:F.x0+F.w*(.08+.84*i/(NS-1)),y0:F.y0+F.h*.07,l:F.h*(.5+r()*.4),c:WOL[(i*2+(r()*2|0))%5],ph:r()*6,d:2.2+r()*2.2};S.push(s);var n=3+(r()*4|0),f=.14+r()*.1;for(var j=0;j<n&&f<.94;j++){plan.push({s:i,f:f,gr:r()<.25?1.7:1});f+=.09+r()*.2}}
    plan.sort(function(){return r()-.5});if(LX.ruhig)while(knote(-9));},
   tippen:function(){},los:function(t,tipp){if(tipp){if(!knote(t)){t0=null}hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null){if(!plan.length&&KN.length&&!LX.ruhig){this.bauen()}t0=t;naechst=t+.5}
    if(!LX.ruhig&&t>naechst){if(knote(t))naechst=t+.75;else if(t>naechst+8){t0=null}}
    // Hauptschnur
    c.lineCap='round';c.strokeStyle='rgb(206,190,160)';c.lineWidth=4.5;c.beginPath();c.moveTo(F.x0+F.w*.02,S[0].y0+3);for(i=0;i<=20;i++)c.lineTo(F.x0+F.w*(.02+.96*i/20),S[0].y0+Math.sin(i*.9)*1.5+Math.sin(i/20*Math.PI)*4);c.stroke();
    S.forEach(function(s){var sw=Math.sin(t*.6+s.ph)*5;c.strokeStyle=LX.rgba(s.c,.95);c.lineWidth=s.d;c.beginPath();c.moveTo(s.x,s.y0);c.quadraticCurveTo(s.x+sw*.3,s.y0+s.l*.5,s.x+sw,s.y0+s.l);c.stroke();c.strokeStyle=LX.schf(.18);c.lineWidth=.6;c.beginPath();c.moveTo(s.x+s.d*.5,s.y0);c.quadraticCurveTo(s.x+sw*.3+s.d*.5,s.y0+s.l*.5,s.x+sw+s.d*.5,s.y0+s.l);c.stroke()});
    KN.forEach(function(k){var p=wo(k,t),e=LX.feder(Math.min(1,(t-k.t)/.6)),s=S[k.s],R=(s.d*1.15+1.6)*k.gr*e;if(t-k.t<1.2)LX.schein(c,p[0],p[1],20*(1-(t-k.t)/1.2)+4,LX.GOLD,.6*(1-(t-k.t)/1.2));
      c.fillStyle=LX.rgba(s.c.map(function(v){return v*.78|0}),1);c.beginPath();c.ellipse(p[0],p[1],R,R*.8,0,0,6.3);c.fill();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.ellipse(p[0]-R*.25,p[1]-R*.25,R*.4,R*.3,0,0,6.3);c.fill()});
    // der lesende Punkt
    if(KN.length>1){var n=KN.length,u=(t*.7)%n,a=wo(KN[Math.floor(u)],t),b=wo(KN[(Math.floor(u)+1)%n],t),f=ease(u%1),x=LX.mix(a[0],b[0],f),y=LX.mix(a[1],b[1],f);c.strokeStyle=LX.rgba(LX.ROT,.5);c.lineWidth=1;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(x,y);c.stroke();LX.schein(c,x,y,13,LX.ROT,.55);c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(x,y,2.6,0,6.3);c.fill()}
    LX.etikett(K,t-hin<2.4?'Ein Knoten mehr':KN.length+' Knoten',1)}}}});
})();

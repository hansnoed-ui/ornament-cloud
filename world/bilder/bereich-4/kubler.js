// George Kubler: die Reihe. Gefäss um Gefäss, jedes eine Lösung, die auf die vorige antwortet; einmal setzt die Reihe neu an.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kubler',wer:'George Kubler',titel:'Die Reihe',
 fuss:'Zehn Gefässe, eines nach dem anderen. Jedes ist fast wie das vorige und doch ein wenig anders: eine Antwort auf dieselbe Aufgabe. An einer Stelle springt die Form, und von dort geht die Reihe anders weiter. Zeit zeigt sich am Abstand zwischen zwei Lösungen. Antippen beginnt eine neue Reihe.',
 neu:function(K){var F,t0=null,G=[],seed=5,SCH=1.25;
  function reihe(){var r=LX.rng(seed),h=.62,b=.5,n=.2,by=.42,i,spr=5+(r()*2|0);G=[];for(i=0;i<10;i++){if(i===spr){h=.95;b=.3+r()*.08;n=.1;by=.62}else{h+=(r()-.42)*.08;b+=(r()-.5)*.09;n+=(r()-.5)*.045;by+=(r()-.5)*.07}h=Math.max(.5,Math.min(1,h));b=Math.max(.26,Math.min(.62,b));n=Math.max(.08,Math.min(b*.7,n));by=Math.max(.3,Math.min(.7,by));G.push({h:h,b:b,n:n,by:by,neu:i===spr,ton:r()})}}
  function gefaess(c,x,y,H,q,a){var h=H*q.h,i,N=22;function rad(v){var bell=Math.exp(-Math.pow((v-q.by)/.3,2));return H*.5*(q.n+(q.b-q.n)*bell)*(.72+.28*Math.min(1,v/.1))*(v>.93?1+(v-.93)*2.2:1)}
    c.globalAlpha=a;var s=LX.schatten();c.drawImage(s,x-H*.34,y-H*.07,H*.8,H*.16);
    c.beginPath();for(i=0;i<=N;i++){var v=i/N;if(i)c.lineTo(x-rad(v),y-v*h);else c.moveTo(x-rad(0),y)}for(i=N;i>=0;i--){var v2=i/N;c.lineTo(x+rad(v2),y-v2*h)}c.closePath();
    var w=H*.5*q.b,T=[168+q.ton*22,142+q.ton*16,112+q.ton*10],g=c.createLinearGradient(x-w,0,x+w,0);function f(m){return'rgb('+T.map(function(z){return Math.max(0,Math.min(255,z*m))|0}).join(',')+')'}
    g.addColorStop(0,f(.5));g.addColorStop(.3,f(1.22));g.addColorStop(.55,f(.95));g.addColorStop(1,f(.42));c.fillStyle=g;c.fill();
    c.fillStyle=f(.3);c.beginPath();c.ellipse(x,y-h,rad(1),rad(1)*.22,0,0,6.3);c.fill();c.globalAlpha=1}
  return{bauen:function(){F=LX.feld(K);reihe()},tippen:function(){},los:function(t,tipp){if(tipp){seed+=11;reihe();t0=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var T=10*SCH+11,tt=LX.ruhig?18:Math.max(0,t-t0)%T,aus=tt>T-2.2?1-ease((tt-T+2.2)/2.2):1,sp=F.w/5,H=Math.min(sp*1.25,F.h*.36),jetzt=Math.min(9,Math.floor(tt/SCH)),O=[];
    for(i=0;i<10;i++)O.push([F.x0+sp*(i%5+.5),F.cy+(i<5?-F.h*.06:F.h*.4)]);
    // Faden durch die Reihe
    var f=Math.min(9,tt/SCH);c.strokeStyle=LX.rgba(LX.ROT,.9*aus);c.lineWidth=1.3;c.beginPath();for(i=0;i<=Math.floor(f);i++){var y=O[i][1]-H*.3;if(i===0||i===5)c.moveTo(O[i][0],y);else c.lineTo(O[i][0],y);if(i===Math.floor(f)&&i<9&&i!==4){var u=f-i;c.lineTo(O[i][0]+(O[i+1][0]-O[i][0])*u,y)}}c.stroke();
    for(i=0;i<10;i++){var e=ease((tt-i*SCH)/1);if(e<=0)continue;c.save();c.translate(O[i][0],O[i][1]);c.scale(1,.25+.75*e);gefaess(c,0,0,H,G[i],Math.min(1,e*1.4)*aus);c.restore();
      if(G[i].neu){c.fillStyle=LX.rgba(LX.GOLD,e*aus);c.beginPath();c.arc(O[i][0],O[i][1]+12,3,0,6.3);c.fill()}}
    LX.etikett(K,G[jetzt].neu&&tt<10*SCH?'Ein neuer Anfang':'Lösung '+(jetzt+1),aus)}}}});
})();

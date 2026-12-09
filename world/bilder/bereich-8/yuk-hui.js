// Yuk Hui: Technik in der Mehrzahl. Dieselben Punkte, nach wechselnden Regeln verbunden.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'yuk-hui',wer:'Yuk Hui',titel:'Technik in der Mehrzahl denken',
 fuss:'Dieselben zwölf Punkte, immer wieder neu verbunden: der Reihe nach, rund um die Mitte, jeder zum Nächsten. Jede Regel ergibt eine andere Gestalt. Der Philosoph sagt das von der Technik: Es gibt nicht eine, die sich überall gleich entwickelt. Jede Kultur verbindet ihre Werkzeuge anders mit ihrer Vorstellung von der Welt. Er fordert darum viele Techniken statt einer. Antippen wechselt die Regel.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,r=0,r0=0,P=[],RG=[],NAM=['Der Reihe nach, von links nach rechts','Rund um die Mitte','Jeder zum Nächsten','Alle zu einer Mitte','Nur die Äussersten'];
  function regeln(){var n=P.length,i,j,mx=0,my=0,I=[];for(i=0;i<n;i++){I.push(i);mx+=P[i][0]/n;my+=P[i][1]/n}RG=[[],[],[],[],[]];
   var a=I.slice().sort(function(p,q){return P[p][0]-P[q][0]});for(i=1;i<n;i++)RG[0].push([P[a[i-1]],P[a[i]]]);
   var b=I.slice().sort(function(p,q){return Math.atan2(P[p][1]-my,P[p][0]-mx)-Math.atan2(P[q][1]-my,P[q][0]-mx)});for(i=0;i<n;i++)RG[1].push([P[b[i]],P[b[(i+1)%n]]]);
   for(i=0;i<n;i++){var m=-1,md=1e9;for(j=0;j<n;j++){if(j===i)continue;var d=Math.pow(P[i][0]-P[j][0],2)+Math.pow(P[i][1]-P[j][1],2);if(d<md){md=d;m=j}}RG[2].push([P[i],P[m]])}
   for(i=0;i<n;i++)RG[3].push([[mx,my],P[i]]);
   var st=a[0],cu=st,g=0;do{var nx=(cu+1)%n;for(j=0;j<n;j++){var cr=(P[nx][0]-P[cu][0])*(P[j][1]-P[cu][1])-(P[nx][1]-P[cu][1])*(P[j][0]-P[cu][0]);if(cr<0)nx=j}RG[4].push([P[cu],P[nx]]);cu=nx}while(cu!==st&&g++<20)}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(23);P=[];var v=0;while(P.length<12&&v++<900){var a=z()*6.283,q=Math.sqrt(z()),p=[F.cx+Math.cos(a)*q*F.w*.42,F.cy+Math.sin(a)*q*F.h*.42],ok=true;for(var i=0;i<P.length;i++)if(Math.abs(P[i][0]-p[0])+Math.abs(P[i][1]-p[1])<S*.17)ok=false;if(ok)P.push(p)}regeln()},
   tippen:function(){},los:function(t,tipp){if(tipp){r=(r+1)%5;r0=tt;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=6;else tt+=dt;
    var z=tt-r0;if(z>10.2&&!LX.ruhig){r=(r+1)%5;r0=tt;z=0}
    var G=RG[r],p=Math.min(1,(z-.2)/4.6)*G.length,A=1-ease((z-9)/1.2),col=[LX.ROT,LX.GOLD,LX.ELF,LX.ROT,LX.GOLD][r],kx=0,ky=0;
    c.strokeStyle=LX.rgba(col,.9*A);c.lineWidth=1.7;c.lineCap='round';c.lineJoin='round';c.beginPath();
    for(i=0;i<G.length&&i<p;i++){var f=ease(Math.min(1,p-i)),s=G[i];kx=LX.mix(s[0][0],s[1][0],f);ky=LX.mix(s[0][1],s[1][1],f);c.moveTo(s[0][0],s[0][1]);c.lineTo(kx,ky)}c.stroke();
    if(p>0&&p<G.length)LX.schein(c,kx,ky,14,col,.9);
    if(r===3){c.strokeStyle=LX.rgba(LX.ELF,.7*A*ease(z/.6));c.lineWidth=1;c.beginPath();c.arc(G[0][0][0],G[0][0][1],5,0,6.3);c.stroke()}
    for(i=0;i<P.length;i++){c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(P[i][0],P[i][1],6,0,6.3);c.fill();c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(P[i][0],P[i][1],3.4,0,6.3);c.fill()}
    LX.etikett(K,'Regel '+(r+1)+': '+NAM[r],1)}}}});
})();

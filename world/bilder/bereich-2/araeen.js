// Rasheed Araeen: Gitter zum Umstellen. Sechzehn offene Würfel aus Latten: als Feld, Turm, Treppe, Mauer. Keine Anordnung ist die richtige.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'araeen',wer:'Rasheed Araeen',titel:'Gitter zum Umstellen',
 fuss:'Sechzehn offene Würfel aus farbigen Latten, jeder mit einer Strebe. Sie stehen als Feld, dann als Turm, als Treppe, als Mauer: Das Gitter bleibt dasselbe, die Ordnung ist jedes Mal eine andere, und keine ist die richtige. Antippen stellt um.',
 neu:function(K){var F,st=0,von=0,u=1,tl=null,naechste=null,AN=[],i,x,y,z,NAME=['Feld','Turm','Treppe','Mauer'],
   FD=[[222,178,104],[143,179,154],[111,163,184],[207,154,160]],FH=[[176,132,56],[79,125,99],[47,111,134],[163,90,102]];
  (function(){var a=[],b=[],d=[],e=[];for(x=0;x<4;x++)for(y=0;y<4;y++)a.push([x,y,0]);for(z=0;z<4;z++)for(x=0;x<2;x++)for(y=0;y<2;y++)b.push([x,y,z]);
    for(x=0;x<4;x++)for(z=0;z<=x;z++)d.push([x,0,z]);for(x=1;x<4;x++)for(z=0;z<x;z++)d.push([x,1,z]);for(x=0;x<8;x++)for(z=0;z<2;z++)e.push([x*.999,0,z]);
    [a,b,d,e].forEach(function(L){var m=[0,0,0];L.forEach(function(p){m[0]+=p[0]/16;m[1]+=p[1]/16});L.forEach(function(p){p[0]-=m[0];p[1]-=m[1]});AN.push(L)})})();
  var V=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],E=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],[1,6],[3,6]];
  function weiter(t){von=st;st=(st+1)%4;u=0;naechste=t+12}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp&&u>.7)weiter(t)},
   bild:function(t){var c=K.ctx,n,k;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+3.5;if(!LX.ruhig&&t>naechste)weiter(t);
    u=Math.min(1,u+dt*.18);if(LX.ruhig)u=1;var m=F.m,hell=LX.thema==='hell',s=Math.min(F.w/8.2,F.h/7.2),ox=F.cx,oy=F.cy+s*1.5,C=[],FA=hell?FH:FD;
    function pr(p){return[ox+(p[0]-p[1])*.866*s,oy+(p[0]+p[1])*.5*s-p[2]*s]}
    for(n=0;n<16;n++){var a=AN[von][n],b=AN[st][n],e=ease(u*1.8-n*.05),h=Math.sin(Math.PI*e)*1.3;C.push({p:[LX.mix(a[0],b[0],e)-.5,LX.mix(a[1],b[1],e)-.5,LX.mix(a[2],b[2],e)+h],n:n,h:h})}
    LX.see(c,ox,oy+s*.3,m*.8,.35,1);
    // Schatten der Würfel auf dem Grund
    c.fillStyle=LX.schf(.07);C.forEach(function(q){var z=q.p[2],d=[[0,0],[1,0],[1,1],[0,1]];c.beginPath();d.forEach(function(v,j){var w=pr([q.p[0]+v[0]+z*.55,q.p[1]+v[1]-z*.1,0]);if(j)c.lineTo(w[0],w[1]);else c.moveTo(w[0],w[1])});c.closePath();c.fill()});
    C.sort(function(a,b){return(a.p[0]+a.p[1]+a.p[2])-(b.p[0]+b.p[1]+b.p[2])});c.lineCap='round';c.lineJoin='round';var lw=Math.max(1.6,s*.085);
    C.forEach(function(q){var col=FA[q.n%4],P=V.map(function(v){return pr([q.p[0]+v[0]*.94,q.p[1]+v[1]*.94,q.p[2]+v[2]*.94])});
      function zug(dx,dy,w,f){c.beginPath();E.forEach(function(g){c.moveTo(P[g[0]][0]+dx,P[g[0]][1]+dy);c.lineTo(P[g[1]][0]+dx,P[g[1]][1]+dy)});c.lineWidth=w;c.strokeStyle=f;c.stroke()}
      zug(.8,1,lw,LX.rgba(col.map(function(v){return v*.52|0}),1));zug(0,0,lw*.72,LX.rgba(col,1));zug(-.5,-.6,lw*.18,'rgba(255,255,255,'+(hell?.5:.35)+')')});
    LX.etikett(K,NAME[u<.5?von:st],Math.abs(u-.5)*2)}}}});
})();

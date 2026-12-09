// Atsuko Tanaka: Kreise und Leitungen. Gemalte Scheiben, von Linien verbunden; ein Licht wandert durch die Leitungen und lässt die Scheiben aufleuchten.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'tanaka',wer:'Atsuko Tanaka',titel:'Kreise und Leitungen',
 fuss:'Farbige Scheiben, mit geschwungenen Leitungen verbunden wie ein Schaltplan. Ein Licht läuft durch eine Leitung, die Scheibe an ihrem Ende leuchtet auf und schickt es weiter. Antippen einer Scheibe schickt Licht in alle ihre Leitungen.',
 neu:function(K){var F,r=LX.rng(64),S=[],W=[],PU=[],tl=null,i,j,PAL=[[201,160,84],[110,160,130],[78,134,156],[200,140,150],[140,116,180],[226,214,188],[58,52,50]],letzte=0;
  (function(){var q=0,ok,x,y,rr;for(i=0;i<10;i++){do{x=.12+r()*.76;y=.12+r()*.76;rr=.055+r()*.075;ok=true;for(j=0;j<i;j++)if(Math.sqrt(Math.pow(x-S[j].x,2)+Math.pow(y-S[j].y,2))<rr+S[j].r+.035)ok=false}while(!ok&&q++<2000);
      S.push({x:x,y:y,r:rr,c:PAL[i%6],c2:PAL[(i+2+(r()*3|0))%7],c3:PAL[(i+4)%7],l:0,w:[]})}
    function draht(a,b){var A=S[a],B=S[b],mx=(A.x+B.x)/2,my=(A.y+B.y)/2,dx=B.y-A.y,dy=A.x-B.x,k=(r()-.5)*1.1;W.push({a:a,b:b,p1:[A.x+(mx-A.x)*.5+dx*k,A.y+(my-A.y)*.5+dy*k],p2:[B.x+(mx-B.x)*.5-dx*k*.6+(r()-.5)*.2,B.y+(my-B.y)*.5-dy*k*.6+(r()-.5)*.2],c:PAL[(r()*5)|0]});A.w.push(W.length-1);B.w.push(W.length-1)}
    for(i=0;i<10;i++){var d=[];for(j=0;j<10;j++)if(j!==i)d.push([Math.pow(S[i].x-S[j].x,2)+Math.pow(S[i].y-S[j].y,2),j]);d.sort(function(a,b){return a[0]-b[0]});draht(i,d[0][1]);if(r()<.75)draht(i,d[1+(r()*2|0)][1])}})();
  function pt(w,u,X,Y,bw,bh){var A=S[w.a],B=S[w.b],v=1-u,a=v*v*v,b=3*v*v*u,cc=3*v*u*u,d=u*u*u;return[X+bw*(a*A.x+b*w.p1[0]+cc*w.p2[0]+d*B.x),Y+bh*(a*A.y+b*w.p1[1]+cc*w.p2[1]+d*B.y)]}
  function sende(si,ausser){var s=S[si];s.w.forEach(function(wi){if(wi===ausser||PU.length>9)return;var w=W[wi];PU.push({w:wi,u:0,r:w.a===si?1:-1})})}
  var geo=function(){var bw=Math.min(F.w,F.h*1.0),bh=Math.min(F.h,bw*1.25);return{bw:bw,bh:bh,X:F.cx-bw/2,Y:F.cy-bh/2}};
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(x,y){this.tipp=[x,y]},los:function(){},
   bild:function(t){var c=K.ctx,n,G=geo(),m=Math.min(G.bw,G.bh),hell=LX.thema==='hell';if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;
    if(this.tipp){var bx=this.tipp,be=-1,bd=1e9;S.forEach(function(s,k){var d=Math.pow(G.X+G.bw*s.x-bx[0],2)+Math.pow(G.Y+G.bh*s.y-bx[1],2);if(d<bd){bd=d;be=k}});S[be].l=1;sende(be,-1);this.tipp=null;letzte=t}
    if(!LX.ruhig&&PU.length===0&&t-letzte>2.5){var k=(LX.hash(t,3)*10)|0;S[k].l=1;var ws=S[k].w,wi=ws[(LX.hash(t,7)*ws.length)|0],w=W[wi];PU.push({w:wi,u:0,r:w.a===k?1:-1});letzte=t}
    // Leitungen mit Schatten
    c.lineCap='round';W.forEach(function(w){var a=pt(w,0,G.X,G.Y,G.bw,G.bh),p1=[G.X+G.bw*w.p1[0],G.Y+G.bh*w.p1[1]],p2=[G.X+G.bw*w.p2[0],G.Y+G.bh*w.p2[1]],b=pt(w,1,G.X,G.Y,G.bw,G.bh);
      c.beginPath();c.moveTo(a[0]+1.5,a[1]+2.5);c.bezierCurveTo(p1[0]+1.5,p1[1]+2.5,p2[0]+1.5,p2[1]+2.5,b[0]+1.5,b[1]+2.5);c.strokeStyle=LX.schf(.14);c.lineWidth=2.2;c.stroke();
      c.beginPath();c.moveTo(a[0],a[1]);c.bezierCurveTo(p1[0],p1[1],p2[0],p2[1],b[0],b[1]);c.strokeStyle=LX.rgba(w.c.map(function(v){return hell?v*.78|0:v}),.9);c.lineWidth=1.5;c.stroke()});
    // Licht in den Leitungen
    for(n=PU.length-1;n>=0;n--){var p=PU[n];p.u+=dt*.16;var w2=W[p.w];if(p.u>=1){var ziel=p.r>0?w2.b:w2.a;S[ziel].l=1;PU.splice(n,1);if(LX.hash(t,n)<.85||PU.length===0){var ws2=S[ziel].w.filter(function(x){return x!==p.w});if(ws2.length&&PU.length<4){var wj=ws2[(LX.hash(t*3,n)*ws2.length)|0];PU.push({w:wj,u:0,r:W[wj].a===ziel?1:-1})}}letzte=t;continue}
      var q=pt(w2,p.r>0?p.u:1-p.u,G.X,G.Y,G.bw,G.bh),gs=m*.07;c.save();c.globalCompositeOperation=LX.add();c.drawImage(LX.glut(hell?[214,150,40]:[222,178,104]),q[0]-gs,q[1]-gs,gs*2,gs*2);c.restore();c.fillStyle=hell?'rgba(255,250,235,.95)':'rgba(255,250,235,1)';c.beginPath();c.arc(q[0],q[1],1.8,0,6.3);c.fill()}
    // Scheiben
    S.forEach(function(s){var x=G.X+G.bw*s.x,y=G.Y+G.bh*s.y,R=s.r*m;s.l=Math.max(0,s.l-dt*.22);var l=ease(s.l);
      if(l>.01){c.save();c.globalCompositeOperation=LX.add();c.globalAlpha=l*(hell?.55:.8);var gr=R*2.4;c.drawImage(LX.glut(s.c),x-gr,y-gr,gr*2,gr*2);c.restore()}
      c.drawImage(LX.schatten(),x-R*1.05,y-R*.8,R*2.4,R*2.3);
      function f(col,k){return 'rgb('+col.map(function(v){return Math.min(255,v*k+(255-v)*l*.35)|0}).join(',')+')'}
      var g=c.createRadialGradient(x-R*.3,y-R*.35,R*.1,x,y,R);g.addColorStop(0,f(s.c,1.08));g.addColorStop(1,f(s.c,.86));c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,6.3);c.fill();
      c.lineWidth=R*.16;c.strokeStyle=f(s.c2,.95);c.beginPath();c.arc(x,y,R*.68,0,6.3);c.stroke();c.fillStyle=f(s.c3,.95);c.beginPath();c.arc(x,y,R*.3,0,6.3);c.fill();
      c.strokeStyle='rgba(255,255,255,'+(.22+.3*l)+')';c.lineWidth=1;c.beginPath();c.arc(x,y,R*.93,3.5,4.9);c.stroke()});
    LX.etikett(K,'Strom',1)}}}});
})();

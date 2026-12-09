// Epeli Hauʻofa: das Meer als Verbindung sehen. Verstreute Punkte in der Leere; dann füllt sich das Feld mit Wellen und Fahrten.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'hauofa',wer:'Epeli Hauʻofa',titel:'Das Meer als Verbindung sehen',
 fuss:'Kleine Punkte, weit verstreut in einem leeren Feld: So sahen Fachleute von aussen die Inseln im Pazifik, winzig und abgelegen. Dann füllt sich das Feld mit Wellen und Fahrten. 1993 schlug der Schriftsteller aus Tonga vor, nicht mehr von Inseln in einem fernen Meer zu sprechen, sondern von einem Meer von Inseln. Für die Menschen dort war das Wasser nie Leere, es war der Weg. Antippen lässt ein Boot auslaufen.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,I=[],RT=[],X=[],z=LX.rng(70);
  function weg(a,b,bg){var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return{a:a,b:b,c:[mx-dy*bg,my+dx*bg]}}
  function pt(o,u){var v=1-u;return[v*v*o.a[0]+2*v*u*o.c[0]+u*u*o.b[0],v*v*o.a[1]+2*v*u*o.c[1]+u*u*o.b[1]]}
  function zieh(c,o,p){c.beginPath();c.moveTo(o.a[0],o.a[1]);for(var j=1;j<=20;j++){var q=pt(o,p*j/20);c.lineTo(q[0],q[1])}c.stroke()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var r=LX.rng(70),v=0,i,j;I=[];while(I.length<9&&v++<900){var p=[F.x0+F.w*(.07+r()*.86),F.y0+F.h*(.07+r()*.86),2.6+r()*3],ok=true;for(i=0;i<I.length;i++)if(Math.abs(I[i][0]-p[0])+Math.abs(I[i][1]-p[1])<S*.24)ok=false;if(ok)I.push(p)}
    RT=[];for(i=0;i<I.length;i++){j=(i+1+Math.floor(r()*3))%I.length;var o=weg(I[i],I[j],(r()-.5)*.5);o.g=2.6+RT.length*.9;o.v=.07+r()*.06;o.p=r();RT.push(o)}for(i=0;i<3;i++){var o2=weg(I[i*3],I[(i*3+4)%I.length],(r()-.5)*.6);o2.g=2.6+RT.length*.9;o2.v=.06+r()*.05;o2.p=r();RT.push(o2)}X=[]},
   tippen:function(){},los:function(t,tipp){if(tipp){var a=Math.floor(z()*I.length),b=(a+1+Math.floor(z()*(I.length-1)))%I.length,o=weg(I[a],I[b],(z()-.5)*.7);o.g=tt;X.push(o);if(X.length>6)X.shift();hin=t}},
   bild:function(t){var c=K.ctx,i,x;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=16;else tt+=dt;
    var p=ease((tt-1.8)/4);LX.raum(K,F);c.lineCap='round';c.lineJoin='round';
    if(p>0){c.strokeStyle=LX.rgba(LX.ROT,.3*p);c.lineWidth=1;c.beginPath();for(i=0;i<15;i++){var y=F.y0+F.h*(i+.5)/15;for(x=F.x0;x<=F.x0+F.w;x+=8){var yy=y+Math.sin(x*.035+tt*.6+i*1.3)*4.5*p+Math.sin(x*.012-tt*.3+i)*3*p;if(x===F.x0)c.moveTo(x,yy);else c.lineTo(x,yy)}}c.stroke()}
    for(i=0;i<RT.length;i++){var o=RT[i],q=ease((tt-o.g)/2.2);if(q<=0)continue;c.strokeStyle=LX.rgba(LX.ELF,.34);c.lineWidth=1;zieh(c,o,q);var f=(tt*o.v+o.p)%2,u=q<1?q:(f<1?f:2-f),m=pt(o,u);LX.schein(c,m[0],m[1],9,LX.ELF,.6);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(m[0],m[1],2,0,6.3);c.fill()}
    for(i=0;i<X.length;i++){var e=X[i],q2=ease((tt-e.g)/4);c.strokeStyle=LX.rgba(LX.GOLD,.8);c.lineWidth=1.3;zieh(c,e,q2);if(q2<1){var m2=pt(e,q2);LX.schein(c,m2[0],m2[1],14,LX.GOLD,.9);c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(m2[0],m2[1],2.6,0,6.3);c.fill()}}
    for(i=0;i<I.length;i++){c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(I[i][0],I[i][1],I[i][2]+3,0,6.3);c.fill();c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(I[i][0],I[i][1],I[i][2],0,6.3);c.fill()}
    LX.raumEnde(K,F);
    LX.etikett(K,t-hin<2.4?'Ein Boot läuft aus':(p<.4?'Inseln in einem fernen Meer':'Ein Meer von Inseln'),1)}}}});
})();

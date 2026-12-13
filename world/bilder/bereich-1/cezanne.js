// Paul Cézanne: sehen in kleinen Schritten. Pastose Züge auf roher Leinwand, Gruppe um Gruppe; manche Stellen bleiben offen.
(function(){'use strict';var LX=window.LX;
LX.szenen.push({id:'cezanne',wer:'Paul Cézanne',titel:'Sehen in kleinen Schritten',
 fuss:'Kurze, schräge Züge dicker Farbe legen sich in kleinen Gruppen nebeneinander. Langsam schliesst sich daraus ein Hang, ein Himmel; einige Stellen bleiben offen. Antippen beginnt von vorn, mit anderen Zügen.',
 neu:function(K){var F,bw,bh,DD,L,lc,P=[],pi=0,si=0,tl=null,takt=0,ruhe=0,aus=0,saat=3;
  function farbe(x,y,r){var berg=.4-.2*Math.exp(-Math.pow((x-.6)/.2,2))-.05*Math.exp(-Math.pow((x-.2)/.16,2)),v=r()-.5,q=r();
    if(y<berg-.02)return q<.7?[168+v*30,186+v*26,202+v*22]:q<.9?[206+v*20,210+v*20,206+v*20]:[176,170,196];
    if(y<berg+.17)return q<.5?[112+v*30,124+v*26,160+v*30]:q<.8?[140+v*24,132+v*20,168+v*24]:[150+v*20,168+v*20,150+v*20];
    if(y<.7)return q<.6?[84+v*30,124+v*34,96+v*24]:q<.85?[124+v*24,150+v*24,104+v*20]:[196+v*20,176+v*18,112+v*16];
    return q<.45?[204+v*22,182+v*20,116+v*18]:q<.8?[98+v*26,132+v*28,98+v*20]:[168+v*20,150+v*20,170+v*20]}
  function plane(){var r=LX.rng(saat),n,k;P=[];for(n=0;n<560;n++){var x=.04+r()*.92,y=.05+r()*.9;if(LX.fbm(x*3.1+saat,y*3.1,3)<.33)continue;
      var w=(y<.4?-.5:-.95)+(r()-.5)*.5+(r()<.15?1.2:0),m=4+(r()*4|0),Z=[],col=farbe(x,y,r);for(k=0;k<m;k++)Z.push({o:(k-(m-1)/2)*1.02+(r()-.5)*.2,v:(r()-.5)*.14,l:.8+r()*.4,f:r()});P.push({x:x,y:y,w:w,col:col,Z:Z})}
    P.sort(function(a,b){return LX.hash(a.x*9,a.y*7+saat)-LX.hash(b.x*9,b.y*7+saat)});pi=0;si=0}
  function zug(p,z){var c=lc,l=bw*DD*.066*z.l,d=bw*DD*.017,col=p.col.map(function(v){return Math.max(0,Math.min(255,v*(1+z.v)))|0}),k;
    c.save();c.translate(p.x*bw*DD,p.y*bh*DD);c.rotate(p.w);c.rotate((z.f-.5)*.22);c.translate((z.f-.5)*l*.25,z.o*d);
    c.fillStyle='rgba(40,30,20,.16)';c.fillRect(-l/2+1.5,-d/2+1.5,l,d);
    c.fillStyle='rgb('+col.join(',')+')';c.beginPath();if(c.roundRect)c.roundRect(-l/2,-d/2,l,d,d*.3);else c.rect(-l/2,-d/2,l,d);c.fill();c.save();c.clip();
    for(k=0;k<5;k++){var yy=-d/2+d*(k+.5)/5+(LX.hash(k,z.f*90)-.5)*d*.1,h=LX.hash(k*3.3,z.f*50);c.strokeStyle=h>.5?'rgba(255,250,235,'+(.05+.12*(h-.5)*2)+')':'rgba(30,22,16,'+(.04+.11*(.5-h)*2)+')';c.lineWidth=d*.13;c.beginPath();c.moveTo(-l/2,yy);c.lineTo(l/2*(.6+.4*LX.hash(k,z.f*7)),yy);c.stroke()}
    c.restore();c.strokeStyle='rgba(255,252,240,.2)';c.lineWidth=Math.max(1,d*.1);c.beginPath();c.moveTo(-l/2+d*.3,-d/2+.5);c.lineTo(l/2-d*.3,-d/2+.5);c.stroke();
    c.strokeStyle='rgba(30,20,12,.18)';c.beginPath();c.moveTo(-l/2+d*.3,d/2-.5);c.lineTo(l/2-d*.3,d/2-.5);c.stroke();
    // Farbwulst am Ende des Zugs
    var g=c.createLinearGradient(l/2-d*.5,0,l/2,0);g.addColorStop(0,'rgba(255,250,235,0)');g.addColorStop(.6,'rgba(255,250,235,.14)');g.addColorStop(1,'rgba(30,20,12,.12)');c.fillStyle=g;c.fillRect(l/2-d*.5,-d/2,d*.5,d);c.restore()}
  function schritt(){if(pi>=P.length)return false;zug(P[pi],P[pi].Z[si]);if(++si>=P[pi].Z.length){si=0;pi++}return true}
  return{bauen:function(){F=LX.feld(K);bw=Math.min(F.w*.96,F.h*1.12);bh=bw*.8;DD=Math.min(K.D,2);L=LX.lw(bw*DD,bh*DD);lc=L.getContext('2d');plane();aus=0;ruhe=0;if(LX.ruhig)while(schritt());},
   tippen:function(){},los:function(t,tipp){if(tipp&&!aus)aus=.001},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;
    if(aus){aus+=dt*.5;if(aus>=1){aus=0;saat+=7;lc.clearRect(0,0,L.width,L.height);plane();ruhe=0}}
    else if(!LX.ruhig){takt+=dt;var schnell=pi<6?.12:.045;while(takt>schnell){takt-=schnell;if(!schritt()){ruhe+=schnell;if(ruhe>22){aus=.001}break}}}
    var X=F.cx-bw/2,Y=F.cy-bh/2;c.globalAlpha=1-aus;c.drawImage(L,X,Y,bw,bh);c.globalAlpha=1
}}}});
})();

// Trisha Brown: weitergeben. Figuren auf Dächern; eine Geste läuft von Dach zu Dach und kommt leicht verändert an.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'brown',wer:'Trisha Brown',titel:'Weitergeben',
 fuss:'Auf jedem Dach steht eine Figur, jede sieht nur die nächste. Die erste macht eine Bewegung, die zweite macht sie nach, dann die dritte: Die Geste wandert über die Dächer und verändert sich unterwegs ein wenig. Von keinem Punkt aus sieht man das Ganze. Antippen schickt eine neue Geste los.',
 neu:function(K){var F,N=6,G=[],r=LX.rng(4),hin=-9,naechst=null,DT=.95,HOE=[.34,.5,.28,.44,.36,.52];
  function geste(t){var g=[],a=[r()*2.6-1.3,r()*2.6-1.3,(r()-.5)*.5,r()*.5],i;for(i=0;i<N;i++){g.push(a.slice());a=[a[0]+(r()-.5)*.42,a[1]+(r()-.5)*.42,a[2]+(r()-.5)*.14,Math.max(0,a[3]+(r()-.5)*.2)]}G.push({t:t,g:g});if(G.length>3)G.shift();naechst=t+N*DT+3.2}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp){geste(t);hin=t}},
   bild:function(t){var c=K.ctx,i,k;if(naechst===null){G.push({t:t-99,g:[0,1,2,3,4,5].map(function(){return[.2,-.2,0,0]})});geste(t+.5)}if(!LX.ruhig&&t>naechst)geste(t);
    var zw=F.w/N,grund=F.y0+F.h*.98,hell=LX.thema==='hell',gr=Math.min(zw*.5,F.h*.13);
    for(i=0;i<N;i++){var x=F.x0+zw*(i+.5),dh=F.h*HOE[i],dy=grund-dh;
      // Haus: weiche Fläche, die nach unten im Grund ausläuft
      var g=c.createLinearGradient(0,dy,0,grund);g.addColorStop(0,LX.rgba(LX.ELF,hell?.2:.17));g.addColorStop(1,LX.rgba(LX.ELF,0));c.fillStyle=g;c.fillRect(x-zw*.42,dy,zw*.84,dh);c.strokeStyle=LX.rgba(LX.ELF,.55);c.lineWidth=1;c.beginPath();c.moveTo(x-zw*.42,dy);c.lineTo(x+zw*.42,dy);c.stroke();
      // Haltung: Mischung aus letzter und neuer Geste
      var h=[0,0,0,0],an=0;for(k=0;k<G.length;k++){var e=ease((t-G[k].t-i*DT)/.8);if(e>0){h=h.map(function(v,j){return v+(G[k].g[i][j]-v)*e});var puls=(t-G[k].t-i*DT);if(puls>0&&puls<1.4)an=Math.max(an,1-puls/1.4)}}
      var fy=dy,hy=fy-gr*.95,sy=hy-gr*.75,nx=x+Math.sin(h[2])*gr*.5,ny=sy-gr*.0,arm=gr*.72;
      if(an>0)LX.schein(c,nx,sy,gr*1.5,LX.ROT,.4*an);
      c.strokeStyle=LX.rgba(an>.05?LX.ROT:LX.ELF,.95);c.lineWidth=2;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-gr*.2,fy);c.lineTo(x,hy);c.lineTo(x+gr*.2,fy);c.moveTo(x,hy);c.lineTo(nx,ny);
      c.moveTo(nx,ny+gr*.08);c.lineTo(nx-Math.cos(h[0])*arm,ny+gr*.08-Math.sin(h[0])*arm-h[3]*0);c.moveTo(nx,ny+gr*.08);c.lineTo(nx+Math.cos(h[1])*arm,ny+gr*.08-Math.sin(h[1])*arm);c.stroke();
      c.fillStyle=LX.rgba(an>.05?LX.ROT:LX.ELF,.95);c.beginPath();c.arc(nx+Math.sin(h[2])*gr*.1,ny-gr*.22,gr*.17,0,6.3);c.fill();
      // die Geste springt zum nächsten Dach
      if(i<N-1&&G.length){var u=(t-G[G.length-1].t-i*DT-.35)/.6;if(u>0&&u<1){var x2=F.x0+zw*(i+1.5),y2=grund-F.h*HOE[i+1]-gr*1.7,mx=(x+x2)/2,my=Math.min(sy,y2)-gr*.9;c.strokeStyle=LX.rgba(LX.ROT,.9*(1-u));c.lineWidth=1.2;c.beginPath();c.moveTo(x,sy);c.quadraticCurveTo(mx,my,LX.mix(x,x2,ease(u)),LX.mix(sy,y2,ease(u)));c.stroke()}}}
    LX.etikett(K,t-hin<2.6?'Eine neue Geste geht los':'Von Dach zu Dach',1)}}}});
})();

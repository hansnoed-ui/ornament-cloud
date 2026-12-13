// Oskar Schlemmer: den Körper in eine Figur kleiden. Drei geometrische Figuren bewegen sich so, wie ihre Form es zulässt, auf gelbem, rosa, schwarzem Grund.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'schlemmer',wer:'Oskar Schlemmer',titel:'Den Körper in eine Figur kleiden',
 fuss:'Drei Figuren aus Kugel, Kegel und Scheibe: Kostüme, die den Körper nicht schmücken, sondern umformen. Jede bewegt sich so, wie ihre Form es zulässt. Die eine dreht sich im Kreis, die andere schreitet eine Gerade ab, die dritte zieht eine Spirale. Der Grund wechselt von Gelb über Rosa zu Schwarz, wie die drei Teile des Balletts. Antippen tauscht die Bahnen.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,v=0,um=-9;
  function bahn(k,u){if(k===0){return[Math.cos(u*.7)*.62,Math.sin(u*.7)*.62]}if(k===1){return[Math.sin(u*.5)*.8,-.05+Math.sin(u*.5)*.12]}var r=.15+.55*(.5+.5*Math.sin(u*.23));return[Math.cos(u*.9+2)*r,Math.sin(u*.9+2)*r]}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){v++;um=t;hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig)tt+=dt;
    var cx=F.cx,cy=F.cy+S*.08,Rx=Math.min(F.w*.46,S*.5),Ry=Rx*.42,teil=Math.floor(tt/9)%3,tp=(tt%9),hell=LX.thema==='hell';
    function P(q){return[cx+q[0]*Rx*(1+q[1]*.12),cy+q[1]*Ry]}
    var G=[[226,196,84],[214,140,166],hell?[60,54,58]:[150,140,160]],ga=Math.sin(Math.min(1,tp/9)*3.1416);c.save();c.translate(cx,cy);c.scale(1,.42);LX.schein(c,0,0,Rx*1.25,G[teil],(hell?.42:.3)*(.35+.65*ga));c.restore();
    c.strokeStyle=LX.rgba(LX.ELF,.22);c.lineWidth=1;c.beginPath();var E=[[-1,-1],[1,-1],[1,1],[-1,1]];for(i=0;i<4;i++){var p=P(E[i]);if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.closePath();var a=P([-1,-1]),b=P([1,1]),d=P([1,-1]),e=P([-1,1]);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.moveTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.stroke();c.beginPath();c.ellipse(cx,cy,Rx*.62,Ry*.62,0,0,6.3);c.stroke();
    var Fg=[];for(i=0;i<3;i++){var k0=(i+v+2)%3,k1=(i+v)%3,w=um<0?1:ease((t-um)/2.2),q0=bahn(um<0?k1:(i+v-1+3)%3,tt+i*2.1),q1=bahn(k1,tt+i*2.1),q=[LX.mix(q0[0],q1[0],w),LX.mix(q0[1],q1[1],w)];Fg.push({i:i,q:q,p:P(q),k:k1})}
    for(i=0;i<3;i++){c.strokeStyle=LX.rgba(LX.ROT,.35);c.lineWidth=1;c.beginPath();for(j=0;j<=50;j++){var z=P(bahn(i,tt-j*.12+(Fg.filter(function(f){return f.k===i})[0]||{i:0}).i*2.1));if(j)c.lineTo(z[0],z[1]);else c.moveTo(z[0],z[1])}c.stroke()}
    Fg.sort(function(x,y){return x.q[1]-y.q[1]});
    Fg.forEach(function(f){var x=f.p[0],y=f.p[1],s=S*.075*(1+f.q[1]*.14),dr=tt*(f.i===0?2.2:.8);c.fillStyle=LX.sch(.4);c.beginPath();c.ellipse(x,y+2,s*.9,s*.26,0,0,6.3);c.fill();c.lineWidth=1.4;c.strokeStyle=LX.rgba(LX.ELF,.95);
     if(f.i===0){var g=c.createRadialGradient(x-s*.3,y-s*1.4,s*.1,x,y-s*1.1,s);g.addColorStop(0,LX.rgba(LX.ELF,.95));g.addColorStop(1,LX.rgba(LX.ROT,.9));c.fillStyle=g;c.beginPath();c.arc(x,y-s*1.1,s,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.T.gr,.6);c.beginPath();c.ellipse(x,y-s*1.1,s*Math.abs(Math.cos(dr)),s,0,0,6.3);c.stroke()}
     if(f.i===1){var g2=c.createLinearGradient(x-s,0,x+s,0);g2.addColorStop(0,LX.rgba(LX.GOLD,.55));g2.addColorStop(.4,LX.rgba(LX.GOLD,1));g2.addColorStop(1,LX.rgba(LX.GOLD,.4));c.fillStyle=g2;c.beginPath();c.moveTo(x,y-s*2.5);c.lineTo(x+s*.85,y);c.quadraticCurveTo(x,y+s*.3,x-s*.85,y);c.closePath();c.fill()}
     if(f.i===2){c.fillStyle=LX.rgba(LX.ELF,.9);c.beginPath();c.moveTo(x-s*.18,y);c.lineTo(x+s*.18,y);c.lineTo(x+s*.12,y-s*2);c.lineTo(x-s*.12,y-s*2);c.closePath();c.fill();c.fillStyle=LX.rgba(LX.ROT,.92);c.beginPath();c.ellipse(x,y-s*1.05,s*1.25,s*.3,Math.sin(dr)*.12,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.ELF,.9);c.stroke()}
     c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(x,y-s*(f.i===0?2.4:(f.i===1?2.75:2.3)),s*.3,0,6.3);c.fill()});
    LX.etikett(K,t-hin<2.2?'Die Bahnen getauscht':['Erster Teil: gelb','Zweiter Teil: rosa','Dritter Teil: schwarz'][teil],1)}}}});
})();

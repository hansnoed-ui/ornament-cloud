// Hiroshi Sugimoto: die lange Belichtung. Viele Bilder fallen nacheinander auf dieselbe Fläche; sie löschen sich nicht, sie summieren sich zu Weiss.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'sugimoto',wer:'Hiroshi Sugimoto',titel:'Die lange Belichtung',
 fuss:'Auf einer Fläche wechseln die Bilder eines Films. Der Verschluss bleibt offen, also löscht kein Bild das vorige: Alle legen sich übereinander. Nach zwei Stunden ist die Fläche weiss, und ihr Schein zeichnet den leeren Saal. Zu viel Zeit ergibt Licht. Antippen schliesst den Verschluss und beginnt eine neue Belichtung.',
 neu:function(K){var F,t0=null,T=15,zu=-9,Ev=0,El=0;
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp){zu=t;Ev=El;t0=t+1.2}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?T:Math.max(0,t-t0);if(tt>T+9){t0=t;tt=0}var hell=LX.thema==='hell',m=F.m,w=Math.min(F.w*.7,m*.8),h=w*.6,x=F.cx-w/2,y=F.cy-m*.3,
      E0=ease(Math.min(1,tt/T)),E=Math.max(E0,Ev*(1-ease((t-zu)/1.2))),aus=tt>T+6.5?1-ease((tt-T-6.5)/2.5):1,cx=F.cx,cy=y+h/2;
    // der Saal: im hellen Thema ein weicher Schatten, im dunklen der Schein der Fläche
    if(hell)LX.schein(c,cx,cy+h*.3,m*.95,[52,56,74],.3*aus);else LX.schein(c,cx,cy,m*.95,[226,230,255],.22*E*aus);
    // Sitzreihen, vom Schein gezeichnet
    c.lineWidth=1;for(i=0;i<5;i++){var ry=y+h+m*.12+i*m*.075,rw=w*(.62+i*.12);c.strokeStyle=hell?'rgba(28,26,23,'+(.1+.34*E)*(1-i*.14)*aus+')':'rgba(226,230,255,'+(.04+.5*E)*(1-i*.15)*aus+')';c.beginPath();for(var k=0;k<9+i*2;k++){var sx=cx-rw/2+rw*(k+.5)/(9+i*2);c.moveTo(sx-rw/(9+i*2)*.36,ry);c.arc(sx,ry,rw/(9+i*2)*.36,Math.PI,0)}c.stroke()}
    c.save();c.globalAlpha=aus;c.shadowColor=hell?'rgba(255,255,255,'+(.9*E)+')':'rgba(226,232,255,'+(.9*E)+')';c.shadowBlur=(8+26*E)*K.D;c.fillStyle=hell?'rgb(126,124,120)':'rgb(26,26,30)';c.fillRect(x,y,w,h);c.shadowBlur=0;c.shadowColor='transparent';
    c.beginPath();c.rect(x,y,w,h);c.clip();
    // die wechselnden Bilder
    var fi=Math.floor(t/.9),ff=ease(t/.9-fi);El=E;[[fi,1-ff],[fi+1,ff]].forEach(function(q){var r=LX.rng(q[0]*7+1);c.globalAlpha=aus*(1-E*.96)*q[1]*(t-zu<1.2?0:1);for(i=0;i<3;i++){var v=hell?110+r()*110:40+r()*120,bx=x+r()*w,by=y+r()*h,g=c.createRadialGradient(bx,by,0,bx,by,w*(.3+r()*.4));g.addColorStop(0,'rgba('+(v|0)+','+(v|0)+','+((v+8)|0)+',.75)');g.addColorStop(1,'rgba('+(v|0)+','+(v|0)+','+(v|0)+',0)');c.fillStyle=g;c.fillRect(x,y,w,h)}});
    c.globalAlpha=aus*E;c.fillStyle='#fff';c.fillRect(x,y,w,h);c.restore();
    var min=Math.round(120*Math.min(1,tt/T));LX.etikett(K,t-zu<2.4?'Verschluss zu · neue Belichtung':min<120?'Belichtung '+Math.floor(min/60)+' h '+('0'+min%60).slice(-2)+' min':'Zwei Stunden, ein Bild',aus)}}}});
})();

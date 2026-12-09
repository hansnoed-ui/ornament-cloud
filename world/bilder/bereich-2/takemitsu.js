// Tōru Takemitsu: den Zwischenraum komponieren. Tropfen auf stillem Wasser; die Zeit zwischen ihnen wird als Faden sichtbar.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'takemitsu',wer:'Tōru Takemitsu',titel:'Den Zwischenraum komponieren',
 fuss:'Ein Tropfen fällt, Ringe laufen aus und verklingen. Dann lange nichts. Oben spannt sich ein feiner Faden, solange die Stille dauert; jede Stille bekommt ihre eigene Länge. Antippen setzt einen Klang, und der Faden beginnt neu.',
 neu:function(K){var F,r=LX.rng(71),TR=[],ST=[],seit=null,naechster=null,tl=null;
  function tropf(t,x,y){if(seit!==null){ST.push({d:t-seit});if(ST.length>6)ST.shift()}seit=t;TR.push({t:t,x:x,y:y});if(TR.length>6)TR.shift();naechster=t+5+r()*9}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(x,y){this.tipp=[x,y]},los:function(){},
   bild:function(t){var c=K.ctx,n,k;if(tl===null){tl=t;seit=t;naechster=t+1.2}var m=F.m,hell=LX.thema==='hell',cx=F.cx,cy=F.cy+F.h*.1,RX=Math.min(F.w*.5,m*.62),fl=.42,RY=RX*fl;
    if(this.tipp){var dx=(this.tipp[0]-cx)/RX,dy=(this.tipp[1]-cy)/RY,l=Math.sqrt(dx*dx+dy*dy);if(l>.8){dx*=.8/l;dy*=.8/l}tropf(t+.5,cx+dx*RX,cy+dy*RY);this.tipp=null}
    if(!LX.ruhig&&t>naechster){var a=r()*6.28,d=Math.sqrt(r())*.7;tropf(t+.5,cx+Math.cos(a)*d*RX,cy+Math.sin(a)*d*RY)}
    // Wasser: ein heller See, am Rand weich, mit ruhigem Glanz
    LX.see(c,cx,cy,RX*1.25,fl,1);c.save();c.translate(cx,cy);c.scale(1,fl);var g=c.createRadialGradient(0,-RX*.3,0,0,0,RX*1.1);g.addColorStop(0,hell?'rgba(96,150,172,.34)':'rgba(111,163,184,.2)');g.addColorStop(.7,hell?'rgba(96,150,172,.2)':'rgba(111,163,184,.08)');g.addColorStop(1,'rgba(111,163,184,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,RX*1.1,0,6.3);c.fill();c.restore();
    for(n=0;n<5;n++){var yy=cy+(n-2)*RY*.3+Math.sin(t*.13+n)*3,w=RX*(.9-.12*Math.abs(n-2))*(.8+.2*Math.sin(t*.07+n*2));var lg=c.createLinearGradient(cx-w,0,cx+w,0);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(.5,'rgba(255,255,255,'+(hell?.5:.1)+')');lg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=lg;c.fillRect(cx-w,yy,w*2,1)}
    // Ringe
    c.save();c.beginPath();c.ellipse(cx,cy,RX*1.12,RY*1.12,0,0,6.3);c.clip();
    TR.forEach(function(q){var a=t-q.t;if(a<0||a>16)return;for(k=0;k<4;k++){var ak=a-k*.9;if(ak<=0)continue;var R=ak*RX*.085+2,al=Math.max(0,1-ak/13)*Math.min(1,ak*2)*(1-k*.18);
        c.lineWidth=1.5;c.strokeStyle=hell?'rgba(30,62,84,'+(.6*al)+')':'rgba(8,14,20,'+(.6*al)+')';c.beginPath();c.ellipse(q.x,q.y,R,R*fl,0,0,6.3);c.stroke();
        c.lineWidth=1.1;c.strokeStyle='rgba(255,255,255,'+((hell?.9:.5)*al)+')';c.beginPath();c.ellipse(q.x,q.y+1.4,R,R*fl,0,0,6.3);c.stroke()}
      if(a<1.2){LX.schein(c,q.x,q.y,10+a*14,LX.GOLD,.5*(1-a/1.2))}});c.restore();
    // der fallende Tropfen
    TR.forEach(function(q){var a=t-q.t;if(a>=0||a<-.5)return;var e=1+a/.5,y=q.y-(1-e*e)*m*.5;c.fillStyle=hell?'rgba(60,100,124,.8)':'rgba(200,226,236,.9)';c.beginPath();c.ellipse(q.x,y,1.6,3.2,0,0,6.3);c.fill()});
    // die Stillen als Fäden
    var X=F.x0+F.w*.04,bw=F.w*.92,sk=bw/15,y0=F.y0+10;c.font='300 9.5px "IBM Plex Mono",monospace';c.textAlign='left';c.textBaseline='middle';c.lineCap='round';
    ST.forEach(function(s,i){var y=y0+(ST.length-i)*11,w=Math.min(bw-26,s.d*sk),al=.22+.5*(i+1)/ST.length*.6;c.strokeStyle=LX.rgba(LX.ELF,al);c.lineWidth=.7;c.beginPath();c.moveTo(X,y);c.lineTo(X+w,y);c.stroke();c.fillStyle=LX.rgba(LX.ELF,al);c.fillText(Math.round(s.d)+'″',X+w+5,y)});
    var jetzt=Math.max(0,t-seit),wj=Math.min(bw-26,jetzt*sk);c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=1.3;c.beginPath();c.moveTo(X,y0);c.lineTo(X+wj,y0);c.stroke();LX.schein(c,X+wj,y0,9,LX.GOLD,.5);c.fillStyle=LX.rgba(LX.ROT,1);c.fillText(Math.floor(jetzt)+'″',X+wj+6,y0);
    LX.etikett(K,jetzt<2.5?'Klang':'Stille',1)}}}});
})();

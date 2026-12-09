// Okeke: die Uli-Linie auf dem Papier (wenige Linien, viel Leere, die älteste verblasst)
(function(){'use strict';var LX=window.LX;
LX.szenen.push({id:'okeke',wer:'Uche Okeke',titel:'Die Uli-Linie aufs Papier holen',
 fuss:'Eine Linie, viel Leere. Antippen setzt eine neue Linie; nach der fünften verblasst die älteste.',
 neu:function(K){var r=LX.rng(1933),L=[],bw,bh,bx,by,blatt,naechste=null,DAUER=4.6,HOCH=1.3;
  function linie(sx,sy){for(var v=0;v<60;v++){var x=sx!=null&&v<12?sx:.14+r()*.72,y=sy!=null&&v<12?sy:.14+r()*(HOCH-.28),w=r()*6.283,ds=.004,p=[x,y],ok=true,
      l1=.32+r()*.4,k=(r()<.5?-1:1)*(.5+r()*1.9),s=0,dreh=0,ph2=-1;
    while(true){if(s>l1){if(ph2<0){ph2=p.length/2;k=(k<0?-1:1)*Math.max(3.5,Math.abs(k)*2)}k*=1.0125;dreh+=Math.abs(k)*ds;if(dreh>13.2||Math.abs(k)>70)break}
      w+=k*ds;x+=Math.cos(w)*ds;y+=Math.sin(w)*ds;s+=ds;p.push(x,y);if(x<.07||x>.93||y<.07||y>HOCH-.07){ok=false;break}}
    if(!ok)continue;var far=true;for(var i=0;i<L.length&&far;i++){var q=L[i].p,e=q.length-2;if(Math.hypot(q[e]-x,q[e+1]-y)<.2||Math.hypot(q[0]-p[0],q[1]-p[1])<.12)far=false}
    if(far||v>45)return{p:p,ph2:ph2,t0:0,weg:null}}return null}
  function neu(t,sx,sy,fertig){var l=linie(sx,sy);if(!l)return;l.t0=fertig?t-60:t;L.push(l);var leb=L.filter(function(q){return q.weg===null});if(leb.length>5)leb[0].weg=t;naechste=t+8}
  return{
   bauen:function(){bh=Math.min(K.H-K.oben-K.unten-8,(K.W-2*K.seite-12)*HOCH);bw=bh/HOCH;bx=(K.W-bw)/2;by=K.oben+(K.H-K.oben-K.unten-bh)/2;
    var D=K.D,m=40;blatt=document.createElement('canvas');blatt.width=(bw+2*m)*D;blatt.height=(bh+2*m)*D;var c=blatt.getContext('2d');c.scale(D,D);
    c.shadowColor=LX.sch(.7);c.shadowBlur=26;c.shadowOffsetX=7;c.shadowOffsetY=10;c.fillStyle=LX.thema==='hell'?'#fcf8ee':'#ebe1cb';c.fillRect(m,m,bw,bh);c.shadowColor='transparent';
    var g=c.createLinearGradient(m,m,m+bw,m+bh);g.addColorStop(0,'rgba(255,252,240,.5)');g.addColorStop(.5,'rgba(255,252,240,0)');g.addColorStop(1,'rgba(90,70,40,.2)');c.fillStyle=g;c.fillRect(m,m,bw,bh);
    // Büttenstruktur: feine Fasern und Korn
    var f=LX.rng(5);c.save();c.beginPath();c.rect(m,m,bw,bh);c.clip();
    for(var i=0;i<900;i++){var x=m+f()*bw,y=m+f()*bh,a=f()*6.283,l=3+f()*9;c.strokeStyle=f()<.5?'rgba(255,255,250,.16)':'rgba(120,96,60,.07)';c.lineWidth=.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+f()*2,y+Math.sin(a)*l*.5+f()*2,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}
    c.globalCompositeOperation='multiply';c.fillStyle=c.createPattern(LX.korn(),'repeat');c.fillRect(m,m,bw,bh);c.fillRect(m+3,m+5,bw,bh);c.restore();blatt.m=m},
   tippen:function(x,y,t){var c=Math.cos(.02),s=Math.sin(.02),dx=x-K.W/2,dy=y-(by+bh/2),u=(dx*c-dy*s+bw/2)/bw,v=(dx*s+dy*c+bh/2)/bw;
    if(u<.1||u>.9||v<.1||v>HOCH-.1)neu(t);else neu(t,u,v)},
   bild:function(t){var c=K.ctx;if(naechste===null){for(var i=0;i<3;i++)neu(t,null,null,true);naechste=t+4}
    if(!LX.ruhig&&t>naechste)neu(t);
    c.save();c.translate(K.W/2,by+bh/2);c.rotate(-.02);
    c.translate(-bw/2,-bh/2);c.beginPath();c.rect(0,0,bw,bh);c.clip();c.lineCap='round';
    var W0=bw*.013;
    for(i=L.length-1;i>=0;i--)if(L[i].weg!==null&&t-L[i].weg>5)L.splice(i,1);
    for(i=0;i<L.length;i++){var l=L[i],n=l.p.length/2,fort=LX.ruhig?1:Math.min(1,(t-l.t0)/DAUER),bis=Math.floor(1+(n-2)*(1-Math.pow(1-fort,1.6))),
        alt=Math.min(1,(t-l.t0)/9),al=l.weg===null?1:1-LX.ease((t-l.weg)/5);
      for(var pass=0;pass<2;pass++){c.strokeStyle=pass?LX.rgba(LX.thema==='hell'?[22,20,30]:[236,228,210],.94*al):LX.rgba(LX.thema==='hell'?[40,38,60]:[236,228,210],.045*alt*al);
        for(var j=1;j<=bis;j++){var b=Math.min(1,j/14),e=l.ph2>0&&j>l.ph2?Math.max(.3,1-(j-l.ph2)/(n-l.ph2)*.7):1,nass=j>bis-10&&fort<1?1.25:1,
            w=W0*Math.pow(b,.7)*e*nass*(1+.12*Math.sin(j*.21+i));
          c.lineWidth=pass?w:w*1.9+1.1*alt;c.beginPath();c.moveTo(l.p[j*2-2]*bw,l.p[j*2-1]*bw);c.lineTo(l.p[j*2]*bw,l.p[j*2+1]*bw);c.stroke()}}
      // der Faden: ein Punkt im Auge der jüngsten Spirale
      if(fort>=1&&l.weg===null&&i===L.length-1){var pa=LX.ease((t-l.t0-DAUER)/1.6);c.fillStyle=LX.rgba(LX.ROT,.95*pa);c.beginPath();c.arc(l.p[n*2-2]*bw,l.p[n*2-1]*bw,W0*.95,0,7);c.fill()}}
    c.restore()}}}});
})();

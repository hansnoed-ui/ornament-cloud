// Susan Sontag: ansehen statt erklären. Eine Steinplatte mit Adern; beschriftete Zettel legen sich darüber, Halten bläst sie weg.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'sontag',wer:'Susan Sontag',titel:'Ansehen statt erklären',
 fuss:'Polierter Stein mit feinen Adern, das Licht wandert darüber. Beschriftete Zettel schieben sich einer nach dem anderen darauf, bis fast nichts mehr zu sehen ist. Halten bläst sie weg, loslassen lässt sie zurückkommen.',
 neu:function(K){var F,stein=null,Z=[],weg=0,halt=false,t0=null,tl=null,r=LX.rng(23),i;
  for(i=0;i<11;i++){var w=r()*6.28;Z.push({x:.16+((i*.37+r()*.2)%1)*.68,y:.14+((i*.29+r()*.16)%1)*.72,b:.36+r()*.2,h:.2+r()*.1,d:(r()-.5)*.5,wx:Math.cos(w),wy:Math.sin(w),n:3+(r()*3|0),s:r()*99})}
  function baue(){stein=LX.tex(320,320,function(x,y,p){var u=x/320,v=y/320,wx=LX.fbm(u*3+4,v*3,4),wy=LX.fbm(u*3,v*3+9,4),a=Math.abs(Math.sin((u*1.3+v*.8+wx*1.5)*7+wy*3)),ad=Math.pow(1-a,14),a2=Math.pow(1-Math.abs(Math.sin((u-v*.6+wy*1.8)*11)),30)*.5,
      wolke=LX.fbm(u*5+wx*2,v*5+wy*2,5),k=LX.hash(x,y)-.5,g=.74+.3*wolke-.44*ad-.3*a2+k*.03;p[0]=205*g+12*ad;p[1]=208*g+10*wolke;p[2]=200*g+16*wolke*wolke})}
  function ecken(cx,cy,w,h,d){var co=Math.cos(d),si=Math.sin(d);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(e){return[cx+e[0]*w/2*co-e[1]*h/2*si,cy+e[0]*w/2*si+e[1]*h/2*co]})}
  return{bauen:function(){F=LX.feld(K);if(!stein)baue()},
   tippen:function(){halt=true},los:function(){halt=false},
   bild:function(t){var c=K.ctx,n;if(tl===null){tl=t;t0=t}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var zy=((t-t0)*1.7)%52,selbst=!LX.ruhig&&zy>36&&zy<45;if(zy<dt*2&&t-t0>10){}
    weg+=((halt||selbst?1:0)-weg)*Math.min(1,dt*(halt||selbst?1.1:.5));var hell=LX.thema==='hell',S=Math.min(F.w*.86,F.h*.9),X=F.cx-S/2,Y=F.cy-S/2,tt=LX.ruhig?30:Math.min(zy,36)+(t-t0>52?36:0);
    // Platte: Schatten, Stein, wandernder Glanz, Fase
    c.drawImage(stein,X,Y,S,S);
    c.save();c.beginPath();c.rect(X,Y,S,S);c.clip();var gx=X+S*(.5+.9*Math.sin(t*.06)),gl=c.createLinearGradient(gx-S*.5,Y,gx+S*.3,Y+S);gl.addColorStop(0,'rgba(255,255,250,0)');gl.addColorStop(.5,'rgba(255,255,250,'+(hell?.34:.2)+')');gl.addColorStop(1,'rgba(255,255,250,0)');c.fillStyle=gl;c.fillRect(X,Y,S,S);
    if(!hell){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(X,Y,S,S)}c.restore();
    LX.saum(K,X,Y,S,S);
    // Zettel
    var pp=LX.papier(''),w3=ease(weg);c.save();c.beginPath();c.rect(0,F.y0-12,K.W,F.h+34);c.clip();
    for(n=0;n<Z.length;n++){var q=Z[n],an=LX.ruhig?1:ease((tt-1.5-n*2.6)/3.4);if(an<=0)continue;var aus=(1-an)*1.3+w3*(1.15+.3*(n%3)),cx=X+S*(q.x+q.wx*aus),cy=Y+S*(q.y+q.wy*aus),d=q.d+w3*q.wx*1.1+(1-an)*.4,bw=S*q.b,bh=S*q.h,hoch=3+w3*16+(1-an)*8;
      if(cx<-bw||cx>K.W+bw||cy<F.y0-bh*1.5||cy>F.y0+F.h+bh*1.5)continue;var E=ecken(cx,cy,bw,bh,d);
      LX.weich(c,K.D,function(){E.forEach(function(e,i){if(i)c.lineTo(e[0],e[1]);else c.moveTo(e[0],e[1])});c.closePath()},LX.schf(hell?.42:.6),4+hoch*.8,hoch*.5,hoch);
      c.save();c.translate(cx,cy);c.rotate(d);c.beginPath();c.rect(-bw/2,-bh/2,bw,bh);c.clip();c.drawImage(pp,(q.s*2.3)%200,(q.s*1.7)%200,170,170*bh/bw,-bw/2,-bh/2,bw,bh);
      var g=c.createLinearGradient(-bw/2,-bh/2,bw/2,bh/2);g.addColorStop(0,'rgba(255,253,246,.2)');g.addColorStop(1,hell?'rgba(90,70,40,.12)':'rgba(0,0,0,.34)');c.fillStyle=g;c.fillRect(-bw/2,-bh/2,bw,bh);
      // Schrift als feine Zeilen
      c.fillStyle='rgba(40,38,44,.62)';for(var z=0;z<q.n;z++){var zy2=-bh/2+bh*.2+z*bh*.62/q.n,zl=bw*(.5+.34*LX.hash(z,q.s)),xx=-bw/2+bw*.09;while(xx<-bw/2+bw*.09+zl){var wl=bw*(.03+.07*LX.hash(xx,q.s+z));c.fillRect(xx,zy2,wl,1.3);xx+=wl+bw*.018}}
      c.restore()}
    c.restore();LX.etikett(K,weg>.5?'Ansehen':'Erklären',Math.abs(weg-.5)*2)}}}});
})();

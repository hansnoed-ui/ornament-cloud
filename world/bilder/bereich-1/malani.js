// Nalini Malani: das Bild im Vorübergehen. Drei durchscheinende Zylinder drehen sich vor einer Lampe; ihre Schatten wandern über die Wand und decken sich.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'malani',wer:'Nalini Malani',titel:'Das Bild im Vorübergehen',
 fuss:'Ein Raum, eine Lampe am Boden. Drei durchscheinende Zylinder mit gemalten Zeichen drehen sich langsam davor. Ihre Schatten wandern gross über die Wand und decken sich für Augenblicke. Halten bringt den mittleren zum Stehen.',
 neu:function(K){var F,halt=false,bis=0,tl=null,lf=1,r=LX.rng(64),Z=[],i,j,TON=['24,18,40','74,22,36','14,36,48'];
  for(i=0;i<3;i++){var M=[];for(j=0;j<8;j++)M.push({a:j/8*6.283+r()*.5,y:.1+r()*.8,rx:.1+r()*.16,ry:.05+r()*.12,d:r()*3.1});Z.push({w:[.11,-.085,.07][i],p:r()*6,M:M,dr:0})}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){halt=true},los:function(t,tipp){halt=false;if(tipp)bis=t+5},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var an=halt||t<bis;lf+=((an?0:1)-lf)*Math.min(1,dt*1.5);
    var w=F.w,h=F.h,x0=F.x0,y0=F.y0,lx=F.cx,ly=y0+h*1.02,R=Math.min(w*.1,h*.12),ch=h*.3,cy0=y0+h*.52,MG=2.15,fl=LX.ruhig?1:.94+.06*Math.sin(t*2.3)*Math.sin(t*.7);
    var hell=LX.thema==='hell';LX.raum(K,F,'#0b090a');
    // Wand im Lampenlicht
    var g=c.createRadialGradient(lx,y0+h*.6,0,lx,y0+h*.6,h*(hell?.5:.6));g.addColorStop(0,'rgba(240,206,150,'+((hell?.5:.8)*fl).toFixed(3)+')');g.addColorStop(.5,hell?'rgba(240,206,150,.16)':'rgba(190,140,90,.3)');g.addColorStop(1,hell?'rgba(240,206,150,0)':'rgba(60,40,30,0)');c.fillStyle=g;c.fillRect(x0,y0,w,h);
    c.save();c.globalAlpha=0;c.globalCompositeOperation='multiply';c.drawImage(LX.papier('roh'),x0,y0,Math.max(w,h),Math.max(w,h));c.restore();
    // Schatten: von der Lampe aus vergrössert auf die Wand geworfen
    Z.forEach(function(z,k){if(!LX.ruhig)z.dr+=dt*z.w*(k===1?lf:1);var zx=F.cx+(k-1)*w*.3;c.save();c.shadowColor='rgba('+TON[k]+','+(hell?.5:.85)+')';c.shadowBlur=5*K.D;c.shadowOffsetX=6000*K.D;c.translate(-6000,0);c.fillStyle='#000';c.beginPath();
      z.M.forEach(function(m){var th=m.a+z.dr+z.p,si=Math.sin(th),co=Math.cos(th),px=zx+R*si,py=cy0+m.y*ch,X=lx+(px-lx)*MG,Y=ly+(py-ly)*MG,rx=Math.max(1,R*m.rx*Math.abs(co)*MG*2.6),ry=R*m.ry*MG*2.6;c.moveTo(X+rx,Y);c.ellipse(X,Y,rx,ry,m.d*.3,0,6.3)});c.fill();
      c.restore()});
    // Boden
    var bg=c.createLinearGradient(0,y0+h*.86,0,y0+h);bg.addColorStop(0,hell?'rgba(120,100,70,0)':'rgba(10,8,8,0)');bg.addColorStop(.3,'rgba(10,8,8,0)');bg.addColorStop(1,'rgba(6,5,6,0)');c.fillStyle=bg;c.fillRect(x0,y0+h*.84,w,h*.16);
    // Zylinder: Glas mit Zeichen, hinten blass, vorn satt
    Z.forEach(function(z,k){var zx=F.cx+(k-1)*w*.3,ey=R*.2;c.strokeStyle=hell?'rgba(60,50,40,.4)':'rgba(236,220,190,.3)';c.lineWidth=.6;c.beginPath();c.moveTo(zx-R*.7,cy0);c.lineTo(zx,y0);c.lineTo(zx+R*.7,cy0);c.stroke();
      function zeichen(vorn){z.M.forEach(function(m){var th=m.a+z.dr+z.p,si=Math.sin(th),co=Math.cos(th);if((co>0)!==vorn)return;c.beginPath();c.ellipse(zx+R*si,cy0+m.y*ch,Math.max(.6,R*m.rx*Math.abs(co)*2.2),R*m.ry*2.2,m.d*.3,0,6.3);c.fillStyle='rgba('+TON[k]+','+(vorn?.82:.34)+')';c.fill()})}
      zeichen(false);var gg=c.createLinearGradient(zx-R,0,zx+R,0);var gt=hell?'rgba(96,104,112,':'rgba(236,224,200,';gg.addColorStop(0,gt+'.36)');gg.addColorStop(.12,gt+'.1)');gg.addColorStop(.3,hell?'rgba(255,255,255,.6)':'rgba(255,250,236,.26)');gg.addColorStop(.42,gt+'.06)');gg.addColorStop(.88,gt+'.1)');gg.addColorStop(1,gt+'.34)');
      c.fillStyle=gg;c.beginPath();c.moveTo(zx-R,cy0);c.lineTo(zx-R,cy0+ch);c.ellipse(zx,cy0+ch,R,ey,0,Math.PI,0,true);c.lineTo(zx+R,cy0);c.ellipse(zx,cy0,R,ey,0,0,Math.PI,true);c.fill();zeichen(true);
      c.strokeStyle=hell?'rgba(70,62,54,.6)':'rgba(255,246,226,.55)';c.lineWidth=.8;c.beginPath();c.ellipse(zx,cy0,R,ey,0,0,6.3);c.stroke();c.beginPath();c.ellipse(zx,cy0+ch,R,ey,0,0,Math.PI);c.stroke()});
    // die Lampe
    c.save();c.globalCompositeOperation=LX.add();var gl=LX.glut(hell?[214,150,40]:[236,186,104]),gr=h*.2*fl;c.drawImage(gl,lx-gr,y0+h*.95-gr,gr*2,gr*2);c.restore();
    LX.raumEnde(K,F,.5);LX.etikett(K,lf<.5?'Angehalten':'Im Lauf',Math.abs(lf-.5)*2)}}}});
})();

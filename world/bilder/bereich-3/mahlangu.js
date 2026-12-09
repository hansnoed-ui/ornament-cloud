// Esther Mahlangu: die Hauswand weitertragen. Die Wand füllt sich Feld um Feld, dann fährt das Muster davon.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'mahlangu',wer:'Esther Mahlangu',titel:'Die Hauswand weitertragen',
 fuss:'Die Wand füllt sich Feld um Feld. Dann löst sich das Muster, legt sich über einen Wagen und fährt aus dem Bild. Antippen malt schneller.',
 neu:function(K){var NX=10,NY=8,fw,fh,x0,y0,z,F=[],t0=null,schub=0;
  var FARB=['#f1e8d6','#deb268','#8fb39a','#6f7f9a','#2a2826'];
  (function(){for(var j=0;j<NY;j++)for(var i=0;i<NX;i++){var a=Math.abs(i-4.5),b=Math.abs(j-3.5),d=Math.floor(a+b),k=(j===0||j===NY-1)?(i%2?4:1):(d%5===0?2:d%5===1?0:d%5===2?3:d%5===3?1:0);if(a<1&&b<1)k=4;F.push({i:i,j:j,k:k,o:a+b*1.3+(i<5?0:.15)})}
    var s=F.slice().sort(function(p,q){return p.o-q.o});s.forEach(function(q,n){q.n=n})})();
  function muster(c,x,y,w,h,bis){var cw=w/NX,ch=h/NY;for(var n=0;n<F.length;n++){var q=F[n],a=Math.max(0,Math.min(1,bis-q.n));if(a<=0)continue;c.globalAlpha=a;c.fillStyle=FARB[q.k];c.fillRect(x+q.i*cw,y+q.j*ch,cw+.5,ch+.5);c.strokeStyle='#1b1917';c.lineWidth=Math.max(1,cw*.07);c.strokeRect(x+q.i*cw,y+q.j*ch,cw,ch)}c.globalAlpha=1}
  function wagen(c,L){var H=L*.3,p=new Path2D();p.moveTo(0,H*.86);p.lineTo(L*.015,H*.56);p.quadraticCurveTo(L*.1,H*.46,L*.22,H*.42);p.lineTo(L*.34,H*.1);p.quadraticCurveTo(L*.37,0,L*.44,0);p.lineTo(L*.68,0);p.quadraticCurveTo(L*.74,0,L*.78,H*.1);p.lineTo(L*.87,H*.42);p.quadraticCurveTo(L*.97,H*.48,L*.99,H*.6);p.lineTo(L,H*.86);p.closePath();return p}
  return{
   bauen:function(){fw=K.W-2*K.seite-8;fh=Math.min(fw*.8,(K.H-K.oben-K.unten)*.62);x0=(K.W-fw)/2;y0=K.oben+(K.H-K.oben-K.unten-fh)/2-fh*.06},
   tippen:function(){schub+=10},
   bild:function(t){var c=K.ctx,hell=LX.thema==='hell';if(t0===null)t0=t;var T=LX.ruhig?30:((t-t0)+schub*.22)%34,g;
    // Phasen: malen 0–16, halten –20, lösen –23, Wagen –26, fahren –31, leere Wand –34
    var bis=Math.min(F.length,T*5.2),loes=ease((T-20)/3),wag=ease((T-22.5)/2.5),fahrt=ease((T-26)/5),leer=T>31;
    // Haus: Wand, Sockel, Boden
    var by=y0+fh;c.strokeStyle=LX.rgba(LX.ELF,.3);c.lineWidth=.8;c.beginPath();c.moveTo(K.seite,by+.5);c.lineTo(K.W-K.seite,by+.5);c.stroke();
    if(leer)return;
    // das Muster: erst auf der Wand, dann als Haut, dann auf dem Wagen
    var L=fw*.86,H=L*.3,wx=x0+(fw-L)/2+fahrt*fahrt*(K.W+L),wy=by-H-L*.055+4;
    if(wag<1){var s=1-.04*loes,hebe=loes*8;c.save();c.globalAlpha=1-wag;if(loes>0){c.fillStyle=LX.sch(.45*loes);c.fillRect(x0+fw*(1-s)/2+hebe,y0+fh*(1-s)/2+hebe*1.4,fw*s,fh*s)}
      c.translate(x0+fw/2,y0+fh/2-hebe);c.scale(s,s);muster(c,-fw/2,-fh/2,fw,fh,bis);c.restore();c.globalAlpha=1}
    if(wag>0){c.save();c.globalAlpha=wag;c.translate(wx,wy);c.fillStyle=LX.sch(.55);c.beginPath();c.ellipse(L*.5,H+L*.055,L*.52,L*.03,0,0,7);c.fill();
      var p=wagen(c,L);c.save();c.clip(p);muster(c,0,-H*.25,L,H*1.3,F.length);g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=g;c.fillRect(0,0,L,H);
      c.fillStyle='rgba(18,20,24,.82)';c.beginPath();c.moveTo(L*.26,H*.4);c.lineTo(L*.36,H*.12);c.lineTo(L*.52,H*.12);c.lineTo(L*.52,H*.4);c.closePath();c.fill();c.beginPath();c.moveTo(L*.55,H*.4);c.lineTo(L*.55,H*.12);c.lineTo(L*.69,H*.12);c.lineTo(L*.8,H*.4);c.closePath();c.fill();c.restore();
      c.strokeStyle='#1b1917';c.lineWidth=1.4;c.stroke(p);
      [.2,.79].forEach(function(q){var rx=L*q,ry=H*.88,rr=L*.075,w=-fahrt*fahrt*(K.W+L)/rr;c.fillStyle='#141312';c.beginPath();c.arc(rx,ry,rr,0,7);c.fill();c.fillStyle='#b9b2a4';c.beginPath();c.arc(rx,ry,rr*.5,0,7);c.fill();c.strokeStyle='#141312';c.lineWidth=1.2;for(var k=0;k<5;k++){c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+Math.cos(w+k*1.2566)*rr*.5,ry+Math.sin(w+k*1.2566)*rr*.5);c.stroke()}});
      c.restore();c.globalAlpha=1}}}}});
})();

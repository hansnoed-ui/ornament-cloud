// Adrian Piper: die Karte übergeben. Ein Gespräch am Tisch; eine Bemerkung fällt, ein kleines Rechteck wandert hinüber.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'piper',wer:'Adrian Piper',titel:'Die Karte übergeben',
 fuss:'Punkte um einen Tisch, ein Gespräch aus feinen Bögen. Dann fällt eine Bemerkung, hart und gezackt. Von einem Punkt geht wortlos ein kleines Rechteck hinüber: eine gedruckte Karte. Sie sagt höflich, wen die Bemerkung getroffen hat. Danach ist das Gespräch ein anderes. Antippen lässt wieder eine Bemerkung fallen.',
 neu:function(K){var F,N=8,t0=null,hin=-9,wer=3,r=LX.rng(23),B=[],nb=0,ZY=13;
  function pos(i){var a=-Math.PI/2+i/N*6.2832;return[F.cx+Math.cos(a)*F.m*.36,F.cy+Math.sin(a)*F.m*.27]}
  function neu(t){t0=t-2.6;wer=1+Math.floor(r()*(N-1))}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp){neu(t);hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?6.4:t-t0;if(tt>ZY){t0=t;tt=0;wer=1+Math.floor(r()*(N-1))}
    var zack=tt>2.6&&tt<4.6?1-Math.abs((tt-3.2)/1.4):0,weg=ease((tt-4.2)/1.7),nach=ease((tt-5.9)/1.2)*(1-ease((tt-11.4)/1.4));zack=Math.max(0,zack);
    // Tisch
    c.strokeStyle=LX.rgba(LX.ELF,.16);c.lineWidth=1;c.beginPath();c.ellipse(F.cx,F.cy,F.m*.25,F.m*.17,0,0,6.3);c.stroke();
    // Gespräch: Bögen zwischen wechselnden Paaren
    if(t>nb&&!LX.ruhig){var a=Math.floor(r()*N),b=(a+1+Math.floor(r()*(N-1)))%N;B.push({a:a,b:b,t:t});nb=t+.55;if(B.length>9)B.shift()}
    c.lineWidth=1;B.forEach(function(o){var al=Math.max(0,1-(t-o.t)/4.5),pa=pos(o.a),pb=pos(o.b);if(nach>0&&(o.a===wer||o.b===wer))al*=1-nach;c.strokeStyle=LX.rgba(LX.ELF,.4*al);c.beginPath();c.moveTo(pa[0],pa[1]);c.quadraticCurveTo(F.cx,F.cy,pb[0],pb[1]);c.stroke()});
    // die Bemerkung: Zacken
    var pw=pos(wer),p0=pos(0);
    if(zack>0){c.strokeStyle=LX.rgba(LX.ELF,.9*zack);c.lineWidth=1.5;c.lineJoin='miter';c.beginPath();for(i=0;i<9;i++){var an=i/9*6.2832,l1=F.m*.045,l2=F.m*(.085+.03*((i*7)%3));c.moveTo(pw[0]+Math.cos(an)*l1,pw[1]+Math.sin(an)*l1);c.lineTo(pw[0]+Math.cos(an+.18)*l2*.6,pw[1]+Math.sin(an+.18)*l2*.6);c.lineTo(pw[0]+Math.cos(an-.08)*l2,pw[1]+Math.sin(an-.08)*l2)}c.stroke()}
    // die Karte
    if(tt>4.2&&tt<11.6){var kx=LX.mix(p0[0],pw[0],weg),ky=LX.mix(p0[1],pw[1],weg)-Math.sin(weg*Math.PI)*F.m*.06,kw=F.m*.075,kh=kw*.6,al2=1-ease((tt-10.4)/1.2);if(weg<1){c.strokeStyle=LX.rgba(LX.GOLD,.35);c.lineWidth=1;c.setLineDash([2,4]);c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(kx,ky);c.stroke();c.setLineDash([])}
      LX.schein(c,kx,ky,kw*1.5,LX.GOLD,.4*al2);c.fillStyle=LX.rgba(LX.ELF,.95*al2);c.fillRect(kx-kw/2,ky-kh/2,kw,kh);c.fillStyle=LX.rgba(LX.T.gr,.8*al2);for(i=0;i<3;i++)c.fillRect(kx-kw*.36,ky-kh*.26+i*kh*.24,kw*(i===2?.4:.72),1)}
    if(nach>0){c.strokeStyle=LX.rgba(LX.GOLD,.7*nach*(1-((tt-5.9)%2.2)/2.2));c.lineWidth=1.3;c.beginPath();c.arc(pw[0],pw[1],8+((tt-5.9)%2.2)*14,0,6.3);c.stroke()}
    // die Punkte
    for(i=0;i<N;i++){var p=pos(i),ist=i===0,rr=ist?5.5:4.2;if(ist)LX.schein(c,p[0],p[1],16,LX.GOLD,.35);c.fillStyle=ist?LX.rgba(LX.GOLD,1):LX.rgba(i===wer&&nach>0?LX.ROT:LX.ELF,i===wer&&nach>0?.6:.85);c.beginPath();c.arc(p[0],p[1],rr,0,6.3);c.fill()}
    LX.etikett(K,tt<2.6?'Ein Gespräch':tt<4.2?'Eine Bemerkung fällt':tt<5.9?'Die Karte geht hinüber':tt<11.4?'Jemand ist gemeint':'Das Gespräch geht anders weiter',1)}}}});
})();

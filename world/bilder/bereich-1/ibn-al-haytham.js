// Ibn al-Haytham: sehen als urteilen. Dunkelkammer im Schnitt: Licht einer Kerze fällt durch ein kleines Loch und zeichnet ein blasses Bild kopfüber; das Urteil richtet es auf.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'ibn-al-haytham',wer:'Ibn al-Haytham',titel:'Sehen als Urteilen',
 fuss:'Eine dunkle Kammer im Schnitt, davor eine Kerze. Durch ein kleines Loch fällt ihr Licht und zeichnet auf die Rückwand ein blasses Bild, das auf dem Kopf steht. Antippen richtet es auf und macht es scharf: Das ist nicht mehr Licht, das ist Urteil.',
 neu:function(K){var F,u=0,ziel=0,tl=null,naechste=null;
  // Kerze: Fuss bei (0,0), wächst nach oben (negative y), Höhe H
  function kerze(c,H,fl,nei){var b=H*.17,kh=H*.6,g=c.createLinearGradient(-b/2,0,b/2,0);g.addColorStop(0,'#cfc4a8');g.addColorStop(.4,'#fbf4e2');g.addColorStop(1,'#8f8468');c.fillStyle=g;c.fillRect(-b/2,-kh,b,kh);c.beginPath();c.ellipse(0,-kh,b/2,b*.16,0,0,6.3);c.fillStyle='#fff8e6';c.fill();
    c.strokeStyle='#2a2018';c.lineWidth=Math.max(.6,H*.012);c.beginPath();c.moveTo(0,-kh);c.lineTo(0,-kh-H*.05);c.stroke();var fh=H*.36*fl,y0=-kh-H*.03,fg=c.createLinearGradient(0,y0,0,y0-fh);fg.addColorStop(0,'rgba(120,150,255,.6)');fg.addColorStop(.2,'#fffdf2');fg.addColorStop(.65,'#f6d896');fg.addColorStop(1,'rgba(246,216,150,0)');c.fillStyle=fg;
    c.beginPath();c.moveTo(0,y0);c.bezierCurveTo(-fh*.3,y0-fh*.2,-fh*.2+nei*.4,y0-fh*.6,nei,y0-fh);c.bezierCurveTo(fh*.2+nei*.4,y0-fh*.6,fh*.3,y0-fh*.2,0,y0);c.fill()}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp){ziel=1-ziel;naechste=t+11.2}},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;if(!LX.ruhig&&t>naechste){ziel=1-ziel;naechste=t+(ziel?12:10)}
    u+=(ziel-u)*Math.min(1,dt*0.72);if(LX.ruhig)u=ziel;var e=ease(u),w=F.w,h=F.h,x0=F.x0,y0=F.y0,tt=LX.ruhig?0:t,fl=.92+.08*Math.sin(tt*2.1)*Math.sin(tt*.83),nei=Math.sin(tt*.9)*2,
      wx=x0+w*.36,ly=F.cy-h*.02,kx=x0+w*.16,H=h*.24,ky=ly+H*.52,sx=x0+w*.74,sb=w*.15,BH=H*(sx-wx)/(wx-kx)*.95;
    var hell=LX.thema==='hell',LF=hell?'rgba(226,176,70,':'rgba(246,220,160,';LX.raum(K,F);
    // draussen: Kerzenlicht auf dem Boden und in der Luft
    c.save();c.globalCompositeOperation=LX.add();var gl=LX.glut(hell?[226,170,60]:[236,190,110]),gr=h*.42*fl;c.globalAlpha=.8;c.drawImage(gl,kx-gr,ky-H*.75-gr,gr*2,gr*2);c.globalAlpha=.5;c.drawImage(gl,kx-gr*1.2,ky-gr*.2,gr*2.4,gr*.4);c.restore();
    c.fillStyle=hell?'rgba(120,100,70,0)':'rgba(20,16,14,.9)';c.fillRect(x0,ky+1,wx-x0,h);
    // die Kammer: Wand mit Loch, Decke, Boden
    c.fillStyle=hell?'rgba(120,100,70,.1)':'#050406';c.fillRect(wx,y0+h*.1,w,h*.8);if(!hell)c.fillRect(wx,y0,w,h);var mw=w*.03;c.fillStyle=hell?'#6a5a46':'#2a2420';c.fillRect(wx,y0+h*.1,mw,ly-3-(y0+h*.1));c.fillRect(wx,ly+3,mw,y0+h*.9-ly-3);c.fillRect(wx,y0+h*.1,x0+w-wx-w*.03,mw*.8);c.fillRect(wx,y0+h*.9-mw*.8,x0+w-wx-w*.03,mw*.8);
    var kg=c.createLinearGradient(wx,0,wx+mw,0);kg.addColorStop(0,'rgba(246,216,150,.4)');kg.addColorStop(1,'rgba(246,216,150,0)');c.fillStyle=kg;c.fillRect(wx,y0+h*.1,mw,h*.8);
    // Lichtfäden: von Flamme und Fuss durch das Loch, sie kreuzen sich
    var obY=ky-H*.95,unY=ky,bo=ly+(ly-obY)*(sx-wx)/(wx-kx),bu=ly+(ly-unY)*(sx-wx)/(wx-kx);
    c.save();c.globalCompositeOperation=LX.add();var lg=c.createLinearGradient(wx,0,sx,0);lg.addColorStop(0,LF+'.6)');lg.addColorStop(1,LF+'.1)');c.fillStyle=lg;c.beginPath();c.moveTo(wx+mw*.5,ly-2);c.lineTo(sx,bu);c.lineTo(sx,bo);c.lineTo(wx+mw*.5,ly+2);c.closePath();c.fill();
    c.strokeStyle=hell?'rgba(140,100,30,.75)':'rgba(246,226,180,.55)';c.lineWidth=.8;c.beginPath();c.moveTo(kx+nei,obY);c.lineTo(sx,bo);c.moveTo(kx,unY);c.lineTo(sx,bu);c.stroke();
    if(!LX.ruhig)for(n=0;n<18;n++){var a=((t*.03+n*.177)%1),yy=LX.mix(ly,LX.mix(bu,bo,LX.hash(n,2)),a);c.beginPath();c.arc(LX.mix(wx,sx,a),yy,.7,0,6.3);c.fillStyle=(hell?'rgba(150,110,40,':'rgba(255,240,200,')+(.55*Math.sin(Math.PI*a)).toFixed(3)+')';c.fill()}
    c.drawImage(gl,wx+mw*.5-9,ly-9,18,18);c.restore();
    // Rückwand, leicht schräg gesehen, mit dem Bild
    c.save();c.transform(1,-.16,0,1,sx,F.cy);c.fillStyle=hell?'#fbf7ee':'#1d1a18';c.fillRect(0,-h*.34,sb,h*.68);if(hell){c.strokeStyle='rgba(90,76,58,.6)';c.lineWidth=.8;c.strokeRect(0,-h*.34,sb,h*.68)}var rg=c.createLinearGradient(0,0,sb,0);rg.addColorStop(0,'rgba(246,226,180,.12)');rg.addColorStop(1,'rgba(246,226,180,.03)');c.fillStyle=rg;c.fillRect(0,-h*.34,sb,h*.68);
    c.beginPath();c.rect(0,-h*.34,sb,h*.68);c.clip();var dreh=LX.mix(-1,1,e),my=(bo+bu)/2-F.cy+sb*.5*.16;c.translate(sb*.5,my);
    // blass und weich, solange es nur Licht ist
    if(e<.98){c.save();c.scale(1,dreh);c.translate(0,BH*.48);c.globalAlpha=(1-e)*(hell?.2:.16);for(n=0;n<5;n++){c.save();c.translate([0,-2,2,0,0][n],[0,0,0,-2,2][n]);kerze(c,BH,fl,nei*.5);c.restore()}c.restore()}
    if(e>.02){c.save();c.scale(1,dreh);c.translate(0,BH*.48);c.globalAlpha=e;kerze(c,BH,fl,nei*.5);c.restore();
      c.strokeStyle=(hell?'rgba(28,26,23,':'rgba(241,232,214,')+(.8*e).toFixed(3)+')';c.lineWidth=1;c.strokeRect(-BH*.28,-BH*.6,BH*.56,BH*1.2)}
    c.restore();
    // die Kerze draussen
    c.save();c.translate(kx,ky);kerze(c,H,fl,nei);c.restore();
    LX.raumEnde(K,F,.45);LX.etikett(K,u<.5?'Licht':'Urteil',Math.abs(u-.5)*2)}}}});
})();

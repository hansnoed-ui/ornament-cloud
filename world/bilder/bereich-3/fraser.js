// Andrea Fraser: die Führung. Der Rahmen wandert, und was er fasst, wird Ausstellungsstück.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'fraser',wer:'Andrea Fraser',titel:'Die Führung',
 fuss:'Ein leerer Saal, nur angedeutet. Mit jedem Antippen wandert der goldene Rahmen weiter: um ein Bild, um den Feuerlöscher, um die Besucherin, zuletzt um alles.',
 neu:function(K){var x0,y0,fw,fh,Z=[],nr=0,von=0,t0=null,naechste=null;
  function re(a,b,w,h){return[x0+a*fw,y0+b*fh,w*fw,h*fh]}
  function weiter(t){von=nr;nr=(nr+1)%Z.length;t0=t;naechste=t+6.5}
  function rahmen(c,r){var d=Math.max(5,fw*.022),x=r[0]-d,y=r[1]-d,w=r[2]+2*d,h=r[3]+2*d,g;
    c.save();c.shadowColor=LX.sch(.7);c.shadowBlur=14;c.shadowOffsetX=4;c.shadowOffsetY=6;c.strokeStyle='#8a6a2c';c.lineWidth=d;c.strokeRect(x+d/2,y+d/2,w-d,h-d);c.restore();
    function seite(p,a,b){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.lineTo(p[6],p[7]);c.closePath();g=c.createLinearGradient(p[0],p[1],p[6],p[7]);g.addColorStop(0,a);g.addColorStop(.5,'#f3dca0');g.addColorStop(1,b);c.fillStyle=g;c.fill()}
    seite([x,y,x+w,y,x+w-d,y+d,x+d,y+d],'#e9c880','#b8924a');seite([x,y,x,y+h,x+d,y+h-d,x+d,y+d],'#dfbc72','#a8823e');
    seite([x+w,y,x+w,y+h,x+w-d,y+h-d,x+w-d,y+d],'#8f6f30','#c29c52');seite([x,y+h,x+w,y+h,x+w-d,y+h-d,x+d,y+h-d],'#7c5f28','#b08a44');
    c.strokeStyle='rgba(60,40,10,.5)';c.lineWidth=.7;c.strokeRect(x+d,y+d,w-2*d,h-2*d);c.strokeStyle='rgba(255,246,214,.7)';c.strokeRect(x+.5,y+.5,w-1,h-1)}
  return{
   bauen:function(){fw=K.W-2*K.seite-8;fh=Math.min(K.H-K.oben-K.unten-8,fw*1.3);x0=(K.W-fw)/2;y0=K.oben+(K.H-K.oben-K.unten-fh)/2;
    Z=[re(.12,.2,.38,.3),re(.78,.5,.1,.17),re(.54,.42,.17,.46),re(.02,.02,.96,.96)]},
   tippen:function(x,y,t){if(t0===null||t-t0>1.2)weiter(t)},
   bild:function(t){var c=K.ctx,hell=LX.thema==='hell',g;if(naechste===null)naechste=t+2.2;if(!LX.ruhig&&t>naechste)weiter(t);
    // Saal: Rückwand, Boden, Sockelleiste, ein Licht von oben links
    var bw=.7,by=y0+fh*.7;c.save();c.beginPath();c.rect(x0,y0,fw,fh);c.clip();
    
    
    c.strokeStyle=hell?'rgba(90,76,52,.25)':'rgba(241,232,214,.1)';c.lineWidth=.7;for(var i=-6;i<=6;i++){c.beginPath();c.moveTo(x0+fw*(.5+i*.09),by);c.lineTo(x0+fw*(.5+i*.3),y0+fh);c.stroke()}
    c.beginPath();c.moveTo(x0,by);c.lineTo(x0+fw,by);c.stroke();
    // das Bild an der Wand
    var b=Z[0];c.shadowColor=LX.sch(.6);c.shadowBlur=10;c.shadowOffsetX=3;c.shadowOffsetY=5;c.fillStyle=hell?'#d8cfbc':'#b9ae98';c.fillRect(b[0],b[1],b[2],b[3]);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;
    g=c.createLinearGradient(b[0],b[1],b[0]+b[2],b[1]+b[3]);g.addColorStop(0,'rgba(255,252,240,.35)');g.addColorStop(1,'rgba(60,44,24,.25)');c.fillStyle=g;c.fillRect(b[0],b[1],b[2],b[3]);
    // der Feuerlöscher: der eine farbige Gegenstand
    b=Z[1];var ex=b[0]+b[2]*.5,ew=b[2]*.5,et=b[1]+b[3]*.22,eh=b[3]*.72;c.fillStyle=LX.sch(.5);c.fillRect(ex-ew/2+3,et+4,ew,eh);
    g=c.createLinearGradient(ex-ew/2,0,ex+ew/2,0);g.addColorStop(0,LX.rgba(LX.ROT,1));g.addColorStop(.35,'rgba(215,236,222,1)');g.addColorStop(.6,LX.rgba(LX.ROT,1));g.addColorStop(1,'rgba(40,66,52,1)');c.fillStyle=g;
    c.beginPath();c.moveTo(ex-ew/2,et+ew*.4);c.quadraticCurveTo(ex-ew/2,et,ex,et);c.quadraticCurveTo(ex+ew/2,et,ex+ew/2,et+ew*.4);c.lineTo(ex+ew/2,et+eh);c.lineTo(ex-ew/2,et+eh);c.closePath();c.fill();
    c.fillStyle=hell?'#3a3631':'#0e0d0c';c.fillRect(ex-ew*.14,et-b[3]*.1,ew*.28,b[3]*.1);c.fillRect(ex-ew*.14,et-b[3]*.1,ew*.7,b[3]*.03);
    // die Besucherin: nur ein Umriss mit Schatten
    b=Z[2];var px=b[0]+b[2]*.5,pt=b[1]+b[3]*.06,ph=b[3]*.9,pw=b[2]*.62;c.fillStyle=LX.sch(.45);c.beginPath();c.ellipse(px+pw*.5,pt+ph,pw*1.1,ph*.035,0,0,7);c.fill();
    g=c.createLinearGradient(px-pw/2,0,px+pw/2,0);g.addColorStop(0,hell?'#7a7266':'#5a544b');g.addColorStop(1,hell?'#3f3a33':'#1b1917');c.fillStyle=g;
    c.beginPath();c.arc(px,pt+ph*.07,ph*.065,0,7);c.fill();c.beginPath();c.moveTo(px-pw*.5,pt+ph*.24);c.quadraticCurveTo(px,pt+ph*.1,px+pw*.5,pt+ph*.24);c.lineTo(px+pw*.42,pt+ph*.62);c.lineTo(px+pw*.3,pt+ph);c.lineTo(px-pw*.3,pt+ph);c.lineTo(px-pw*.42,pt+ph*.62);c.closePath();c.fill();
    c.restore();LX.saum(K,x0,y0,fw,fh);
    // der Rahmen und sein Schild
    var u=t0===null?1:ease((t-t0)/2.6),A=Z[von],B=Z[nr],r=[0,1,2,3].map(function(k){return A[k]+(B[k]-A[k])*u});rahmen(c,r);
    var sa=nr===3?0:(t0===null?1:ease((t-t0-2.2)/.8));if(sa>0){var sx=r[0]+r[2]+fw*.035,sy=r[1]+r[3]-18;if(sx+34>x0+fw)sx=r[0]-fw*.035-34;c.globalAlpha=sa;c.fillStyle=hell?'#fffdf6':'#e9e1d0';c.shadowColor=LX.sch(.5);c.shadowBlur=5;c.shadowOffsetY=2;c.fillRect(sx,sy,34,18);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
      c.fillStyle='#1c1a17';c.font='300 9px "IBM Plex Mono",monospace';c.textAlign='center';c.fillText('Nº '+(nr+1),sx+17,sy+12);c.globalAlpha=1}}}}});
})();

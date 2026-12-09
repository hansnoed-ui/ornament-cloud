// Sonia Delaunay: den Träger wechseln. Die Kreise bleiben, der Grund wechselt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'delaunay',wer:'Sonia Delaunay',titel:'Den Träger wechseln',
 fuss:'Eine Scheibe aus Ringen rollt von der Leinwand auf den Stoff, auf den Lack eines Wagens, auf einen Buchdeckel. Die Ringe bleiben, der Grund wechselt. Antippen rollt sie weiter.',
 neu:function(K){var p,gx,gy,lu,nr=0,von=0,t0=null,naechste=null,NAME=['Leinwand','Stoff','Lack','Buch'];
  function mitte(k){return[gx+(k%2)*(p+lu)+p/2,gy+Math.floor(k/2)*(p+lu)+p/2]}
  function grund(c,k,x,y,w,h,a){c.save();c.globalAlpha=a;c.beginPath();c.rect(x,y,w,h);c.clip();var g,i;
    if(k===0){c.fillStyle='#d6ccb5';c.fillRect(x,y,w,h);c.lineWidth=.6;for(i=0;i<w+h;i+=3.2){c.strokeStyle='rgba(90,74,48,.2)';c.beginPath();c.moveTo(x+i,y);c.lineTo(x+i,y+h);c.stroke();c.strokeStyle='rgba(255,252,240,.22)';c.beginPath();c.moveTo(x,y+i);c.lineTo(x+w,y+i);c.stroke()}}
    else if(k===1){c.fillStyle='#b8b3a6';c.fillRect(x,y,w,h);for(i=0;i<7;i++){var fx=x+w*(i+.5)/7;g=c.createLinearGradient(fx-w/14,0,fx+w/14,0);g.addColorStop(0,'rgba(30,26,20,.32)');g.addColorStop(.45,'rgba(255,253,244,.3)');g.addColorStop(1,'rgba(30,26,20,.32)');c.fillStyle=g;c.beginPath();c.moveTo(fx-w/14,y);c.bezierCurveTo(fx-w/14+w*.03,y+h*.4,fx-w/14-w*.03,y+h*.7,fx-w/14,y+h);c.lineTo(fx+w/14,y+h);c.bezierCurveTo(fx+w/14-w*.03,y+h*.7,fx+w/14+w*.03,y+h*.4,fx+w/14,y);c.closePath();c.fill()}}
    else if(k===2){g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#3b4046');g.addColorStop(.45,'#15171a');g.addColorStop(1,'#07080a');c.fillStyle=g;c.fillRect(x,y,w,h);
      g=c.createLinearGradient(x,y+h*.1,x+w,y+h*.5);g.addColorStop(.2,'rgba(255,255,255,0)');g.addColorStop(.36,'rgba(255,255,255,.42)');g.addColorStop(.42,'rgba(255,255,255,.06)');g.addColorStop(.55,'rgba(255,255,255,.2)');g.addColorStop(.7,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x,y,w,h)}
    else{c.fillStyle='#a79c86';c.fillRect(x,y,w,h);g=c.createLinearGradient(x,0,x+w*.16,0);g.addColorStop(0,'rgba(40,30,16,.5)');g.addColorStop(.6,'rgba(40,30,16,.12)');g.addColorStop(.75,'rgba(255,250,235,.25)');g.addColorStop(1,'rgba(255,250,235,0)');c.fillStyle=g;c.fillRect(x,y,w*.16,h);
      c.globalCompositeOperation='multiply';c.fillStyle=c.createPattern(LX.korn(),'repeat');c.fillRect(x,y,w,h)}
    c.restore()}
  return{
   bauen:function(){var fw=K.W-2*K.seite,fh=K.H-K.oben-K.unten-26;lu=10;p=Math.min((fw-lu)/2,(fh-lu)/2);gx=(K.W-2*p-lu)/2;gy=K.oben+(fh-2*p-lu)/2},
   tippen:function(x,y,t){if(t0===null||t-t0>2.4){von=nr;nr=(nr+1)%4;t0=t;naechste=t+7.5}},
   bild:function(t){var c=K.ctx,k;if(naechste===null)naechste=t+2.2;if(!LX.ruhig&&t>naechste){von=nr;nr=(nr+1)%4;t0=t;naechste=t+7.5}
    for(k=0;k<4;k++){var m=mitte(k);grund(c,k,m[0]-p/2,m[1]-p/2,p,p,1);LX.saum(K,m[0]-p/2,m[1]-p/2,p,p,p*.1)}
    var u=t0===null?1:ease((t-t0)/3.2),A=mitte(von),B=mitte(nr),x=A[0]+(B[0]-A[0])*u,y=A[1]+(B[1]-A[1])*u-Math.sin(Math.PI*u)*p*.06,r=p*.36,weg=Math.hypot(B[0]-A[0],B[1]-A[1]),dreh=(t0===null?0:u*weg/r)+nr*.8;
    c.save();c.translate(x,y);c.fillStyle=LX.sch(.5);c.beginPath();c.arc(3,5,r*1.02,0,7);c.fill();c.rotate(dreh);
    var RG=['#f1e8d6','#2b2a2c','#deb268','#8f8a80','#f1e8d6','#2b2a2c'];for(k=0;k<6;k++){c.fillStyle=RG[k];c.beginPath();c.arc(0,0,r*(1-k/6.4),0,7);c.fill()}
    c.fillStyle=LX.rgba(LX.themen.dunkel.rot,1);c.beginPath();c.arc(0,0,r*.13,0,7);c.fill();c.beginPath();c.arc(r*.92,0,r*.05,0,7);c.fill();c.restore();
    // der Grund schlägt durch die Scheibe: Gewebe, Falten, Glanz, Papier
    for(k=0;k<4;k++){m=mitte(k);var w=Math.max(0,1-Math.hypot(x-m[0],y-m[1])/(p*.8));if(w<=0)continue;c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.globalCompositeOperation=k===2?'screen':'multiply';
      if(k===2){var g=c.createLinearGradient(x-r,y-r,x+r,y+r*.4);g.addColorStop(.25,'rgba(255,255,255,0)');g.addColorStop(.4,'rgba(255,255,255,'+(.5*w)+')');g.addColorStop(.48,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}else grund(c,k,x-r,y-r,2*r,2*r,.55*w);c.restore()}
    var na=t0===null?1:Math.abs(u-.5)*2;c.fillStyle=LX.rgba(LX.ELF,.6*na);c.font='500 11px "Barlow Condensed",sans-serif';c.textAlign='center';try{c.letterSpacing='3px'}catch(e){}c.fillText(NAME[u<.5?von:nr].toUpperCase(),K.W/2,gy+2*p+lu+24);try{c.letterSpacing='0px'}catch(e){}}}}});
})();

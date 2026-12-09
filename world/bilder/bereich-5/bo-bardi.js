// Lina Bo Bardi: Bilder frei in den Raum stellen. Farbtafeln auf Glasscheiben, in der Tiefe gestaffelt; der Blick wandert, die Tafeln verschieben sich.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'bo-bardi',wer:'Lina Bo Bardi',titel:'Bilder frei in den Raum stellen',
 fuss:'Jede Tafel steht für sich auf einer Scheibe aus Glas, die in einem Würfel aus Beton steckt. Es gibt keine Wände und keinen Rundgang: Man sieht durch die Scheiben alle Bilder zugleich, und sie verschieben sich mit jedem Schritt. Die Angaben stehen auf der Rückseite. Antippen dreht die Tafeln um.',
 neu:function(K){var F,T=[],um=-9,r=LX.rng(15),FA=[[111,163,184],[222,178,104],[207,154,160],[168,150,120],[143,179,154],[90,96,120],[168,84,104],[236,226,204]];
  return{bauen:function(){F=LX.feld(K);r=LX.rng(15);T=[];for(var z=0;z<3;z++)for(var i=0;i<4-(z===2?1:0);i++)T.push({x:(i-(z===2?1:1.5))*.52+(z%2)*.2+(r()-.5)*.1,z:z,w:.17+r()*.07,h:.15+r()*.09,c:FA[(z*4+i)%8],c2:FA[(z*4+i+3)%8],art:(r()*3)|0})},
   tippen:function(){},los:function(t,tipp){if(tipp)um=t},
   bild:function(t){var c=K.ctx,m=F.m,cam=Math.sin(t*.23)*.34,u=t-um,dreh=u<5.2?ease(u/.8)*(1-ease((u-4.2)/.9)):0;
    T.slice().sort(function(a,b){return b.z-a.z}).forEach(function(q){var s=[1,.74,.55][q.z],a=[1,.86,.68][q.z],x=F.cx+(q.x-cam*(1.3-q.z*.42))*Math.min(m,F.w)*.4*s,boden=F.cy+F.h*.44-q.z*F.h*.15,w=q.w*m*s,h=q.h*m*s*1.25,gh=m*.46*s,gw=w*1.14,by=boden-gh*.66;
      // Schatten, Betonwürfel, Glas
      c.drawImage(LX.schatten(),x-gw*.7,boden-4*s,gw*1.5,12*s);
      c.fillStyle=LX.rgba(LX.thema==='hell'?[150,146,138]:[120,116,110],a);c.fillRect(x-9*s,boden-15*s,18*s,15*s);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x-9*s,boden-15*s,18*s,3*s);
      c.fillStyle=LX.rgba(LX.ROT,.07*a);c.fillRect(x-gw/2,boden-gh,gw,gh-15*s);c.strokeStyle=LX.rgba(LX.ELF,.3*a);c.lineWidth=.7;c.strokeRect(x-gw/2,boden-gh,gw,gh-15*s);c.strokeStyle='rgba(255,255,255,'+(.28*a)+')';c.beginPath();c.moveTo(x-gw/2+3,boden-gh+3);c.lineTo(x-gw/2+3,boden-gh*.45);c.stroke();
      // die Tafel: vorn Farbe, hinten die Angaben
      var k=Math.cos(dreh*Math.PI),br=Math.max(.04,Math.abs(k));c.save();c.translate(x,by);c.scale(br,1);c.globalAlpha=a;
      if(k>=0){var g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'rgb('+q.c.map(function(v){return Math.min(255,v*1.06)|0}).join(',')+')');g.addColorStop(1,'rgb('+q.c.map(function(v){return v*.9|0}).join(',')+')');c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);c.fillStyle=LX.rgba(q.c2,.9);if(q.art===0)c.fillRect(-w/2,h*.1,w,h*.4);else if(q.art===1){c.beginPath();c.arc(0,0,Math.min(w,h)*.26,0,6.3);c.fill()}else c.fillRect(-w*.18,-h/2,w*.36,h)}
      else{c.fillStyle=LX.thema==='hell'?'rgb(236,228,212)':'rgb(204,194,174)';c.fillRect(-w/2,-h/2,w,h);c.strokeStyle='rgba(40,34,28,.6)';c.lineWidth=.8;c.beginPath();for(var i=0;i<4;i++){c.moveTo(-w*.36,-h*.25+i*h*.13);c.lineTo(w*(.3-i*.12),-h*.25+i*h*.13)}c.stroke()}
      c.restore();c.globalAlpha=1});
    LX.etikett(K,dreh>.5?'Rückseite: Name, Jahr, Angaben':'Alle Zeiten in einem Raum',1)}}}});
})();

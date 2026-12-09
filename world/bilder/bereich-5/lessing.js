// Gotthold Ephraim Lessing: die Künste nach ihren Mitteln trennen. Links Formen nebeneinander, rechts dieselben nacheinander; dazwischen die Grenze.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'lessing',wer:'Gotthold Ephraim Lessing',titel:'Nebeneinander, nacheinander',
 fuss:'Links stehen fünf Formen zugleich im Feld: So zeigt ein Bild. Rechts erscheinen dieselben Formen einzeln, eine nach der anderen: So erzählt ein Text. Dazwischen zog er eine Grenze. Sie ist nützlich und hält doch nicht ganz dicht. Antippen lässt die beiden Seiten ihre Rollen tauschen.',
 neu:function(K){var F,tausch=-99,tl=null,e=0,hin=-9,ORT=[[-.5,-.5],[.45,-.55],[-.05,.0],[-.55,.5],[.5,.45]];
  function form(c,i,x,y,g,a){c.fillStyle=LX.rgba(i===2?LX.ROT:i===4?LX.GOLD:LX.ELF,a*(i===2||i===4?1:.85));c.strokeStyle=c.fillStyle;c.lineWidth=g*.22;c.beginPath();
    if(i===0)c.arc(x,y,g*.55,0,6.3);else if(i===1){c.moveTo(x,y-g*.6);c.lineTo(x+g*.6,y+g*.5);c.lineTo(x-g*.6,y+g*.5);c.closePath()}else if(i===2)c.rect(x-g*.5,y-g*.5,g,g);else if(i===3){c.arc(x,y,g*.5,Math.PI*.9,Math.PI*2.1);c.stroke();return}else c.rect(x-g*.75,y-g*.16,g*1.5,g*.32);c.fill()}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp){tausch=tausch>t-6?-99:t;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var zi=t-tausch<6?1:0;e+=(zi-e)*Math.min(1,dt*2.4);var E=ease(e),m=F.m,gx=F.cx,lx=F.x0+F.w*.25,rx=F.x0+F.w*.75,hw=F.w*.2,hh=Math.min(F.h*.3,hw*1.5),g=Math.min(hw*.36,22),dran=Math.floor(t/.85)%5,ph=(t/.85)%1;
    // die Grenze
    c.strokeStyle=LX.rgba(LX.ROT,.9*(1-E*.75));c.lineWidth=1.2;c.setLineDash(E>.3?[3,7]:[]);c.beginPath();c.moveTo(gx,F.cy-hh*1.5);c.lineTo(gx,F.cy+hh*1.5);c.stroke();c.setLineDash([]);
    [[lx,1-E],[rx,E]].forEach(function(s){ // Anteil «zugleich» je Seite
      for(i=0;i<5;i++){var zug=s[1],einz=1-s[1],xa=s[0]+ORT[i][0]*hw,ya=F.cy+ORT[i][1]*hh,xb=s[0]+(i-2)*hw*.42,yb=F.cy,x=LX.mix(xb,xa,zug),y=LX.mix(yb,ya,zug),a=zug+einz*(i===dran?Math.sin(Math.PI*Math.min(1,ph*1.15)):.07);
        if(einz>.5&&i===dran)LX.schein(c,x,y,g*1.8,LX.ROT,.25*Math.sin(Math.PI*ph));form(c,i,x,y,g,Math.max(0,Math.min(1,a)))}
      if(s[1]<.5){c.strokeStyle=LX.rgba(LX.ELF,.3*(1-s[1]*2));c.lineWidth=.7;c.beginPath();c.moveTo(s[0]-hw*1.05,F.cy+g*1.3);c.lineTo(s[0]+hw*1.05,F.cy+g*1.3);c.stroke()}});
    c.save();c.font='500 11px "Barlow Condensed",sans-serif';c.fillStyle=LX.rgba(LX.ELF,.65);try{c.letterSpacing='2.5px'}catch(q){}c.textAlign='center';var lo=F.cy+hh*1.5+18;c.fillText(E<.5?'ZUGLEICH':'NACH UND NACH',lx,lo);c.fillText(E<.5?'NACH UND NACH':'ZUGLEICH',rx,lo);c.fillText('BILD',lx,F.cy-hh*1.5-10);c.fillText('TEXT',rx,F.cy-hh*1.5-10);c.restore();
    LX.etikett(K,E>.5?'Die Grenze hält nicht ganz':'Die Grenze',t-hin<2.6?1:Math.abs(E-.5)*2)}}}});
})();

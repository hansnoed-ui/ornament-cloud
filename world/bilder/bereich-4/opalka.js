// Roman Opalka: zählen. Zahl um Zahl, Zeile um Zeile; mit jeder Zeile nähert sich die Schrift dem Grund, bis sie kaum mehr zu lesen ist.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'opalka',wer:'Roman Opalka',titel:'Zählen',
 fuss:'Eins, zwei, drei: Zahl um Zahl, Zeile um Zeile, ohne Ende. Mit jeder Zeile wird die Schrift dem Grund ähnlicher, bis sie fast in ihm verschwindet. Gezählt wird trotzdem weiter. Die Regel wurde einmal gesetzt und dann ein Leben lang nur noch ausgeführt. Antippen zeigt gross, bei welcher Zahl gerade gezählt wird.',
 neu:function(K){var F,L,lc,n=0,x=0,z=0,ZE,tl=null,rest=0,voll=null,hin=-9,ZH=10.5,RATE=30;
  return{bauen:function(){F=LX.feld(K);L=LX.lw(F.w*K.D,F.h*K.D);lc=L.getContext('2d');lc.scale(K.D,K.D);lc.font='300 8.5px "IBM Plex Mono",monospace';lc.textBaseline='top';ZE=Math.floor(F.h/ZH);x=0;z=0;voll=null},
   tippen:function(){},los:function(t,tipp){if(tipp)hin=t},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var aus=1;
    if(voll!==null){var u=t-voll;aus=1-ease((u-2)/2.2);if(u>4.3){lc.clearRect(0,0,F.w,F.h);x=0;z=0;voll=null;aus=1}}
    else{rest+=dt*RATE*(LX.ruhig&&n>400?0:1)+(LX.ruhig&&n<400?40:0);while(rest>=1&&voll===null){rest-=1;n++;var s=String(n),w=lc.measureText(s).width;if(x+w>F.w){x=0;z++;if(z>=ZE){voll=t;n--;break}}
      lc.fillStyle=LX.rgba(LX.ELF,(1-.9*Math.pow(z/(ZE-1),.8)).toFixed(3));lc.fillText(s,x,z*ZH);x+=w+4.5}}
    c.globalAlpha=aus;c.drawImage(L,F.x0,F.y0,F.w,F.h);c.globalAlpha=1;
    var px=F.x0+x,py=F.y0+Math.min(z,ZE-1)*ZH+4,uh=t-hin,g=uh<3.2?1-ease((uh-1.8)/1.4):0;if(voll===null||g>0){LX.schein(c,px,py,9+30*g,LX.ROT,.45+.15*g);c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(px,py,1.8+2.5*g,0,6.3);c.fill()}
    if(g>0){var rr=10+70*ease(uh/1.4);c.strokeStyle=LX.rgba(LX.ROT,g*(1-ease(uh/1.6))+.0);c.lineWidth=1.6;c.beginPath();c.arc(px,py,rr,0,6.3);c.stroke();c.strokeStyle=LX.rgba(LX.ROT,g);c.beginPath();c.arc(px,py,14,0,6.3);c.stroke();
      var txt=String(n).replace(/\B(?=(\d{3})+$)/g,' '),gy=py<F.y0+F.h*.5?py+62:py-40;c.save();c.font='300 40px "Hanken Grotesk",system-ui,sans-serif';c.textAlign='center';var tw=c.measureText(txt).width,gx=Math.max(F.x0+tw/2+6,Math.min(F.x0+F.w-tw/2-6,px));LX.schein(c,gx,gy-13,tw*.9+30,LX.T.gr,.95*g);LX.schein(c,gx,gy-13,tw*.7+24,LX.T.gr,.9*g);c.fillStyle=LX.rgba(LX.ROT,g);c.fillText(txt,gx,gy);c.restore()}
    LX.etikett(K,String(n).replace(/\B(?=(\d{3})+$)/g,' '),1)}}}});
})();

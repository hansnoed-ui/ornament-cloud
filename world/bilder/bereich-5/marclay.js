// Christian Marclay: die Uhr aus Filmen. Sechzig Felder für die Minuten einer Stunde; in der Mitte wechseln die Zifferblätter, alle zeigen die wirkliche Zeit.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'marclay',wer:'Christian Marclay',titel:'Die Uhr aus Filmen',
 fuss:'In der Mitte wechseln die Uhren wie Ausschnitte aus lauter verschiedenen Filmen: rund, eckig, mit Zeigern, mit Ziffern. Alle zeigen dieselbe Zeit, und es ist die wirkliche, die jetzt auf deinem Gerät gilt. Der Ring zählt die Minuten dieser Stunde. Antippen zeigt die Uhrzeit gross.',
 neu:function(K){var F,hin=-9,D=1.5;
  function zwei(n){return('0'+n).slice(-2)}
  function uhr(c,art,x,y,R,d,a){var h=d.getHours()%12+d.getMinutes()/60,mi=d.getMinutes()+d.getSeconds()/60,se=d.getSeconds()+d.getMilliseconds()/1000,i;c.globalAlpha=a;c.strokeStyle=LX.rgba(LX.ELF,.95);c.fillStyle=LX.rgba(LX.ELF,.95);c.lineCap='round';
    function zeiger(w,l,b,col){c.strokeStyle=col||LX.rgba(LX.ELF,.95);c.lineWidth=b;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(w)*l,y-Math.cos(w)*l);c.stroke()}
    if(art===3){c.font='300 '+R*.62+'px "IBM Plex Mono",monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(zwei(d.getHours())+':'+zwei(d.getMinutes()),x,y);c.font='300 '+R*.26+'px "IBM Plex Mono",monospace';c.fillStyle=LX.rgba(LX.ROT,1);c.fillText(zwei(d.getSeconds()),x,y+R*.5);c.textBaseline='alphabetic';c.globalAlpha=1;return}
    c.lineWidth=art===1?2.4:1.3;c.beginPath();if(art===1){var q=R*.86;c.rect(x-q,y-q,q*2,q*2)}else c.arc(x,y,R,0,6.3);c.stroke();
    c.lineWidth=art===2?2.2:1;c.beginPath();for(i=0;i<(art===2?4:12);i++){var w=i/(art===2?4:12)*6.2832,r1=R*(art===1?.62:.84),r2=R*(art===1?.74:.95);c.moveTo(x+Math.sin(w)*r1,y-Math.cos(w)*r1);c.lineTo(x+Math.sin(w)*r2,y-Math.cos(w)*r2)}c.stroke();
    if(art===4){c.beginPath();for(i=0;i<60;i++){var w2=i/60*6.2832;c.moveTo(x+Math.sin(w2)*R*.9+1,y-Math.cos(w2)*R*.9);c.arc(x+Math.sin(w2)*R*.9,y-Math.cos(w2)*R*.9,i%5?.6:1.6,0,6.3)}c.fill()}
    zeiger(h/12*6.2832,R*.5,art===1?4:2.6);zeiger(mi/60*6.2832,R*.76,art===1?2.6:1.7);zeiger(se/60*6.2832,R*.82,1,LX.rgba(LX.ROT,1));c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(x,y,2.4,0,6.3);c.fill();c.globalAlpha=1}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp)hin=t},
   bild:function(t){var c=K.ctx,d=new Date(),i,m=F.m,R=m*.47,cx=F.cx,cy=F.cy,mi=d.getMinutes(),k=Math.floor(t/D),f=(t/D)%1,ue=ease((f-.8)/.2);
    for(i=0;i<60;i++){var w=i/60*6.2832,x=cx+Math.sin(w)*R,y=cy-Math.cos(w)*R,s=Math.max(2.5,m*.017);c.save();c.translate(x,y);c.rotate(w);
      if(i===mi){LX.schein(c,0,0,s*5,LX.ROT,.6);c.fillStyle=LX.rgba(LX.ROT,1);c.fillRect(-s*1.2,-s*1.6,s*2.4,s*3.2)}else{c.fillStyle=LX.rgba(LX.ELF,i<mi?.55:.16);c.fillRect(-s*.8,-s*1.1,s*1.6,s*2.2)}c.restore()}
    var g=t-hin<3.4?ease((t-hin)/.3)*(1-ease((t-hin-2.6)/.8)):0;
    if(g<1){uhr(c,k%5,cx,cy,R*.6,d,(1-ue)*(1-g));if(ue>0)uhr(c,(k+1)%5,cx,cy,R*.6,d,ue*(1-g))}
    if(g>0){c.fillStyle=LX.rgba(LX.ROT,g);c.textAlign='center';c.textBaseline='middle';c.font='300 '+Math.min(R*.42,F.w*.17)+'px "Hanken Grotesk",system-ui,sans-serif';c.fillText(zwei(d.getHours())+':'+zwei(d.getMinutes())+':'+zwei(d.getSeconds()),cx,cy);c.textBaseline='alphabetic'}
    LX.etikett(K,g>0?'Die wirkliche Zeit, jetzt':'Minute '+mi+' dieser Stunde',1)}}}});
})();

// Magdalene Odundo: von Hand aufbauen, zweimal brennen. Ein Gefäss wächst Wulst um Wulst, wird poliert, im ersten Brand warm, im zweiten schwarz.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'odundo',wer:'Magdalene Odundo',titel:'Von Hand aufbauen, zweimal brennen',
 fuss:'Ein Gefäss wächst ohne Töpferscheibe, Wulst um Wulst, mit Bauch, Hals und Lippe wie ein Körper. Dann wird die Wand poliert, bis sie von selbst glänzt. Farbe wird keine aufgetragen: Im ersten Brand, mit viel Luft, wird der Ton warm; im zweiten, ohne Luft, schwarz. Das Feuer entscheidet mit. Antippen schickt das Gefäss noch einmal ins Feuer.',
 neu:function(K){var F,S,t0=null,hin=-9,ext=0;
  function rad(v){return(.15+.37*Math.exp(-Math.pow((v-.36)/.25,2))+.1*Math.pow(Math.max(0,(v-.8)/.2),1.5))*Math.min(1,.5+v*5)}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp&&t0!==null){var z=(t-t0)%30;t0=t-(z>=11.5&&z<17.5?17.5:11.5);hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?16:(t-t0)%30,hell=LX.thema==='hell',bau=ease(tt/8.5),pol=ease((tt-8.5)/2.5),f1=ease((tt-11.5)/3),f2=ease((tt-17.5)/3.5),aus=1-ease((tt-28)/2);
    var bod=F.y0+F.h*.88,Hh=F.h*.74,R=Math.min(F.w*.6,Hh*.75),cx=F.cx,N=70,top=bod-Hh*bau;
    var roh=hell?[168,150,128]:[196,182,160],warm=hell?[176,128,58]:[214,164,92],schw=hell?[34,30,30]:[46,42,48],col=[0,0,0];for(i=0;i<3;i++)col[i]=Math.round(LX.mix(LX.mix(roh[i],warm[i],f1),schw[i],f2));
    // Glut
    var gl=Math.max(Math.sin(Math.min(1,Math.max(0,(tt-11.5)/3))*3.1416),Math.sin(Math.min(1,Math.max(0,(tt-17.5)/3.5))*3.1416));if(gl>0.01)LX.schein(c,cx,bod-Hh*.35,R*1.25,tt>17?[150,40,60]:LX.GOLD,.3*gl);
    c.save();c.globalAlpha=aus;c.beginPath();c.rect(F.x0,top,F.w,bod-top+2);c.clip();
    c.beginPath();for(i=0;i<=N;i++){var v=i/N;c.lineTo(cx-rad(v)*R,bod-v*Hh)}for(i=N;i>=0;i--){var v2=i/N;c.lineTo(cx+rad(v2)*R,bod-v2*Hh)}c.closePath();
    var g=c.createLinearGradient(cx-R*.55,0,cx+R*.55,0),dk=function(f){return 'rgb('+col.map(function(x){return Math.round(x*f)}).join(',')+')'};g.addColorStop(0,dk(.5));g.addColorStop(.3,dk(1.12));g.addColorStop(.62,dk(.88));g.addColorStop(1,dk(.42));c.fillStyle=g;c.fill();
    c.save();c.clip();// Wülste und Glanz
    for(i=1;i<26;i++){var v3=i/26,y=bod-v3*Hh,rr=rad(v3)*R;c.strokeStyle='rgba(0,0,0,'+(.22*(1-pol))+')';c.lineWidth=1;c.beginPath();c.ellipse(cx,y,rr,rr*.13,0,0,3.1416);c.stroke()}
    if(pol>0){var hx=cx-R*.2+Math.sin(t*.35)*R*.16,hg=c.createLinearGradient(hx-R*.12,0,hx+R*.12,0);hg.addColorStop(0,'rgba(255,255,255,0)');hg.addColorStop(.5,'rgba(255,255,255,'+(.34*pol*(f2>0?1+.5*f2:1))+')');hg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=hg;c.fillRect(F.x0,F.y0,F.w,F.h)}
    c.restore();c.strokeStyle=LX.rgba(f2>.5&&!hell?LX.ROT:LX.ELF,.5);c.lineWidth=1;c.stroke();c.restore();
    if(bau<1){var yv=bod-bau*Hh,rv=rad(bau)*R;c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=2.2;c.beginPath();c.ellipse(cx,yv,rv,rv*.13,0,0,6.3);c.stroke();var a=t*2.2;LX.schein(c,cx+Math.cos(a)*rv,yv+Math.sin(a)*rv*.13,9,LX.GOLD,.8)}
    c.strokeStyle=LX.rgba(LX.ELF,.25);c.lineWidth=1;c.beginPath();c.moveTo(F.x0+F.w*.12,bod+1);c.lineTo(F.x0+F.w*.88,bod+1);c.stroke();
    LX.etikett(K,t-hin<2.4?'Noch einmal ins Feuer':(tt<8.5?'Wulst um Wulst':(tt<11.5?'Poliert, ohne Glasur':(tt<17.5?'Erster Brand: warm':'Zweiter Brand: schwarz'))),1)}}}});
})();

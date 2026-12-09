// Claude Shannon: durch das Rauschen bringen. Zeichen reisen durch Rauschen; dreifach gesendet, kommen sie heil an.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'shannon',wer:'Claude Shannon',titel:'Durch das Rauschen bringen',
 fuss:'Links die Nachricht, rechts das, was ankommt, dazwischen Rauschen. Einfach gesendet, kommen manche Zeichen verfälscht an. Dreifach gesendet, setzt sich das Muster wieder richtig zusammen. 1948 zeigte der Mathematiker, dass sich Mitteilung messen lässt und dass geschickte Wiederholung sie gegen Störung schützt. Nach der Bedeutung fragte er dabei nicht. Antippen schaltet die Wiederholung ein und aus.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,w0=0,wn=0,drei=false,seit=0,MSG=[1,0,1,1,0,1,0,0],FL=null,ALT=null,NZ=[],TR=3.2;
  function welle(){var z=LX.rng(31+wn*5),i;FL=[];if(!drei){var a=Math.floor(z()*8),b=(a+2+Math.floor(z()*5))%8;for(i=0;i<8;i++)FL.push(i===a||i===b?[1]:[0])}else for(i=0;i<8;i++){var f=[0,0,0];if(z()<.6)f[Math.floor(z()*3)]=1;FL.push(f)}}
  function erg(){return MSG.map(function(m,i){return drei?m:(FL[i][0]?1-m:m)})}
  function neu(um){ALT=erg();if(um){drei=!drei;seit=0}else if(++seit>=2){drei=!drei;seit=0}wn++;w0=tt;welle()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!FL)welle();var z=LX.rng(77);NZ=[];for(var i=0;i<170;i++)NZ.push([(z()+z()+z())/3,z(),z()*6.283,.8+z()])},
   tippen:function(){},los:function(t,tipp){if(tipp){neu(true);hin=t}},
   bild:function(t){var c=K.ctx,i,k;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=6;else tt+=dt;
    if(tt-w0>7.2&&!LX.ruhig)neu(false);
    var z=tt-w0,xs=F.x0+F.w*.07,xr=F.x0+F.w*.93,xa=F.x0+F.w*.24,xb=F.x0+F.w*.76,nf=0,da=0;
    function Y(i){return F.y0+F.h*(.1+.82*i/7)}
    function punkt(x,y,b,r,al,falsch){if(b){c.fillStyle=LX.rgba(LX.ROT,al);c.beginPath();c.arc(x,y,r,0,6.3);c.fill()}else{c.fillStyle=LX.rgba(LX.T.gr,al);c.strokeStyle=LX.rgba(LX.ELF,.9*al);c.lineWidth=1.3;c.beginPath();c.arc(x,y,r-.6,0,6.3);c.fill();c.stroke()}
      if(falsch){c.strokeStyle=LX.rgba(LX.GOLD,al);c.lineWidth=1.4;c.beginPath();c.arc(x,y,r+4,0,6.3);c.stroke()}}
    // Rauschen: langsames Schimmern, kein Flackern
    for(i=0;i<NZ.length;i++){var q=NZ[i],al=.1+.3*(.5+.5*Math.sin(tt*1.1*q[3]+q[2]));c.fillStyle=LX.rgba(LX.ELF,al);c.fillRect(LX.mix(xa,xb,q[0])+Math.sin(tt*.4+q[2])*5,F.y0+q[1]*F.h,q[3]*1.3,q[3]*1.3)}
    var E=erg();
    for(i=0;i<8;i++){var y=Y(i),u=(z-.4-i*.28)/TR,m=MSG[i];punkt(xs,y,m,6,1,false);
      if(u>=1){da++;var f=E[i]!==m;if(f)nf++;var gl=Math.max(0,1-(u-1)*TR/.8);if(gl>0)LX.schein(c,xr,y,18,f?LX.GOLD:LX.ROT,.7*gl);punkt(xr,y,E[i],6,1,f)}
      else{if(ALT)punkt(xr,y,ALT[i],6,.3,false);if(u>0){var n=drei?3:1;for(k=0;k<n;k++){var um=u>.5&&FL[i][k],yy=y+(drei?(k-1)*8:0),x=LX.mix(xs,xr,u),sp=um?Math.max(0,1-(u-.5)/.12):0;if(sp>0)LX.schein(c,x,yy,14,LX.GOLD,sp);punkt(x,yy,um?1-m:m,drei?3.4:4.6,1,um)}}}}
    c.fillStyle=LX.rgba(LX.ELF,.55);c.font='500 10px "Barlow Condensed",sans-serif';c.textAlign='center';try{c.letterSpacing='2px'}catch(e){}c.fillText('GESENDET',xs+12,F.y0+F.h*.02);c.fillText('ANGEKOMMEN',xr-18,F.y0+F.h*.02);try{c.letterSpacing='0px'}catch(e){}c.textAlign='start';
    LX.etikett(K,t-hin<2.2?(drei?'Jetzt dreifach: mit Wiederholung':'Jetzt einfach: ohne Wiederholung'):(da===8?(drei?'Dreifach gesendet: alles richtig':'Einfach gesendet: '+nf+' von 8 falsch'):(drei?'Dreifach unterwegs':'Einfach unterwegs')),1)}}}});
})();

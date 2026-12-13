// Morehshin Allahyari: nachdrucken und die Daten mitgeben. Eine Figur wächst Schicht um Schicht, in ihr glimmt ein Kern.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'allahyari',wer:'Morehshin Allahyari',titel:'Nachdrucken und die Daten mitgeben',
 fuss:'Eine kleine Figur wächst Schicht um Schicht, wie in einem 3D-Drucker. 2015 wurden im Museum von Mossul im Irak sehr alte Figuren zerschlagen. Die Künstlerin baute zwölf davon am Rechner nach und druckte sie in durchsichtigem Kunstharz. In jede legte sie einen Datenträger mit allem, was sie über die Figur gefunden hatte. Antippen druckt dieselbe Datei an einem anderen Ort.',
 neu:function(K){var F,S,Hh,Wd,by,tl=null,tt=0,hin=-9,Z=[null,null],seite=0,N=70;
  function w(v){if(v<.1)return .95;if(v<.6){var q=(v-.1)/.5;return .62-.1*q+.06*Math.sin(q*3.1416)}if(v<.7)return LX.mix(.52,.2,ease((v-.6)/.1));if(v<.76)return .2;var d=(v-.88)/.12;return .36*Math.sqrt(Math.max(0,1-d*d))}
  function figur(c,cx,sc,fort,al){var lh=Hh*sc/N,k,n=Math.max(0,Math.min(N,Math.floor(fort))),par;c.lineCap='butt';
   var ky=by-.4*Hh*sc;if(fort>N*.36){var pu=.75+.25*Math.sin(tt*1.6);LX.schein(c,cx,ky,Wd*sc*.9,LX.GOLD,.55*pu*al);c.fillStyle=LX.rgba(LX.GOLD,.95*al);c.fillRect(cx-Wd*sc*.16,ky-Hh*sc*.028,Wd*sc*.32,Hh*sc*.056)}
   for(par=0;par<2;par++){c.strokeStyle=LX.rgba(LX.ROT,(par?.5:.36)*al);c.lineWidth=lh*.8;c.beginPath();for(k=par;k<n;k+=2){var hw=w((k+.5)/N)*Wd*sc,y=by-(k+.5)*lh;c.moveTo(cx-hw,y);c.lineTo(cx+hw,y)}c.stroke()}
   c.strokeStyle=LX.rgba(LX.ELF,.34*al);c.lineWidth=lh*.8;c.beginPath();for(k=0;k<n;k++){var h2=w((k+.5)/N)*Wd*sc,y2=by-(k+.5)*lh;c.moveTo(cx-h2,y2);c.lineTo(cx-h2*.74,y2)}c.stroke();
   if(fort>0&&fort<N){var h3=w((n+.5)/N)*Wd*sc,y3=by-(n+.5)*lh,x3=cx+h3*Math.sin(tt*5);LX.schein(c,x3,y3,11,LX.GOLD,.9*al);c.fillStyle=LX.rgba(LX.ELF,al);c.beginPath();c.arc(x3,y3,1.8,0,6.3);c.fill()}
   return n}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);Hh=F.h*.76;Wd=Math.min(F.w*.19,Hh*.3);by=F.y0+F.h*.93},
   tippen:function(){},los:function(t,tipp){if(tipp){Z[seite]={g:tt};seite=1-seite;hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=22;else tt+=dt;
    var fort=(tt-.3)/.19,kx=F.cx,ky=by-.4*Hh;
    c.strokeStyle=LX.rgba(LX.ELF,.16);c.lineWidth=1;c.beginPath();c.moveTo(F.x0+F.w*.04,by+1);c.lineTo(F.x0+F.w*.96,by+1);c.stroke();
    // Daten wandern nach aussen
    if(fort>N*.36){var da=ease((fort-N*.36)/12);for(i=0;i<40;i++){var u=((tt/6)+i*.183)%1,a=i*2.399,r=u*S*.62;c.fillStyle=LX.rgba(i%4?LX.ROT:LX.GOLD,.75*Math.sin(u*3.1416)*da);c.beginPath();c.arc(kx+Math.cos(a)*r,ky+Math.sin(a)*r*.8,1.5,0,6.3);c.fill()}}
    var n=figur(c,kx,1,fort,1);
    for(j=0;j<2;j++)if(Z[j]){var ag=tt-Z[j].g,x2=F.cx+(j?1:-1)*F.w*.36,f2=ag/4.5*N;if(ag<5)for(i=0;i<22;i++){var u2=(ag*.8+i*.137)%1,ty=by-Hh*.5*((i*.37)%1);c.fillStyle=LX.rgba(LX.GOLD,.8*Math.sin(u2*3.1416));c.beginPath();c.arc(LX.mix(kx,x2,u2),LX.mix(ky,ty,u2)-Math.sin(u2*3.1416)*S*.06,1.5,0,6.3);c.fill()}figur(c,x2,.5,f2,1)}
    LX.etikett(K,t-hin<2.6?'Dieselbe Datei, ein zweiter Druck':(fort<N?'Schicht '+Math.max(1,n)+' von '+N:'Im Innern: alles, was sie zusammentrug'),1)}}}});
})();

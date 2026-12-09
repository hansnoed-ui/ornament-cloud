// Cildo Meireles: in den Umlauf einschleusen. Ein Kreislauf von Scheinen und Flaschen; einzelne werden markiert und laufen mit.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'meireles',wer:'Cildo Meireles',titel:'In den Umlauf einschleusen',
 fuss:'Dinge, die ohnehin von Hand zu Hand gehen: Geldscheine, Pfandflaschen. Einzelne bekommen eine kleine Botschaft aufgedruckt und gehen zurück in den Umlauf. Niemand stellt sie aus, der Kreislauf selbst trägt sie weiter, bis dorthin, wo keine Ausstellung hinkommt. Antippen schleust eine weitere Botschaft ein.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,nz=0,N=28,M=[],W=[],aus=null;
  function rein(t){W.push(t)}
  function zahl(){var m=0;for(var i=0;i<N;i++)if(M[i]>0)m++;return m}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!M.length)for(var i=0;i<N;i++)M.push(-1)},tippen:function(){},
   los:function(t,tipp){if(tipp){rein(t);nz=t+3.6;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null){tl=t;nz=t+1.4;if(LX.ruhig)for(i=0;i<N;i+=4)M[i]=t-9}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig)tt+=dt;
    var rx=F.w*.34,ry=Math.min(S*.25,F.h*.3),cx=F.cx+F.w*.04,cy=F.cy,hx=F.x0+F.w*.05,hy=cy,m=zahl(),fade=1;
    if(!LX.ruhig){if(aus!==null){fade=1-ease((t-aus)/1.6);if(t-aus>1.6){for(i=0;i<N;i++)M[i]=-1;aus=null;nz=t+1.5;fade=1}}else if(m>=12){if(t>nz+3)aus=t}else if(t>nz){rein(t);nz=t+3.4}}
    c.strokeStyle=LX.rgba(LX.ELF,.2);c.lineWidth=1;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,6.3);c.stroke();
    for(i=W.length-1;i>=0;i--){var p=(t-W[i])/.9,zx=cx-rx,zy=cy;if(p>=1){var b=-1,bd=9;for(var j=0;j<N;j++){var a=((j/N*6.283+tt*.2)%6.283+6.283)%6.283,d=Math.abs(a-3.1416);if(M[j]<0&&d<bd){bd=d;b=j}}if(b>=0)M[b]=t;W.splice(i,1);continue}
     var e=ease(p);LX.schein(c,LX.mix(hx,zx,e),LX.mix(hy,zy,e),12,LX.GOLD,.7);c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(LX.mix(hx,zx,e),LX.mix(hy,zy,e),2.6,0,6.3);c.fill()}
    c.strokeStyle=LX.rgba(LX.GOLD,.8);c.lineWidth=1.3;c.beginPath();c.arc(hx,hy,6,0,6.3);c.stroke();c.fillStyle=LX.rgba(LX.GOLD,.9);c.beginPath();c.arc(hx,hy,2,0,6.3);c.fill();
    for(i=0;i<N;i++){var an=i/N*6.283+tt*.2,x=cx+Math.cos(an)*rx,y=cy+Math.sin(an)*ry,ro=Math.atan2(Math.cos(an)*ry,-Math.sin(an)*rx),mk=M[i]>0,neu=mk?Math.max(0,1-(t-M[i])/1.8):0,fl=i%3===0,w=fl?4:8,h=fl?9:4.6;
     if(mk)LX.schein(c,x,y,12+neu*16,LX.GOLD,(.35+neu*.5)*fade);c.save();c.translate(x,y);c.rotate(ro);c.fillStyle=LX.rgba(LX.T.gr,1);c.fillRect(-w,-h,2*w,2*h);c.fillStyle=LX.rgba(LX.ELF,.1);c.fillRect(-w,-h,2*w,2*h);c.strokeStyle=LX.rgba(LX.ELF,.75);c.lineWidth=1;c.strokeRect(-w,-h,2*w,2*h);
     if(fl){c.strokeRect(-1.6,-h-3.5,3.2,3.5)}if(mk){c.strokeStyle=LX.rgba(LX.GOLD,fade);c.lineWidth=1.5;c.beginPath();if(fl){c.moveTo(-2.4,-2);c.lineTo(2.4,-2);c.moveTo(-2.4,1.5);c.lineTo(2.4,1.5)}else{c.moveTo(-5,-1.2);c.lineTo(5,-1.2);c.moveTo(-5,1.6);c.lineTo(2,1.6)}c.stroke()}c.restore()}
    LX.etikett(K,t-hin<2.2?'Eine Botschaft eingeschleust':(m===0?'Der Umlauf, noch ohne Botschaft':'Botschaften im Umlauf: '+m),1)}}}});
})();

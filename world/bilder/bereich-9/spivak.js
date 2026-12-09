// Gayatri Chakravorty Spivak: fragen, wer gehört wird. Eine Welle steigt durch zwei Schichten; oben kommt eine andere an.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'spivak',wer:'Gayatri Chakravorty Spivak',titel:'Fragen, wer gehört wird',
 fuss:'Unten beginnt eine Welle, reich an Einzelheiten. Auf dem Weg nach oben geht sie durch zwei Schichten: Jemand übersetzt sie, jemand ordnet sie ein. Oben kommt eine andere, glattere Welle an. Die Literaturwissenschaftlerin aus Kalkutta fragte 1988: Können die Menschen ganz unten sprechen? Sie reden, aber gehört wird nur, was andere aus ihren Worten machen. Antippen schickt die Welle noch einmal los.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,z0=0,A=[1,.7,.6,.5,.4],B=[1,.3,.08,0,0],C=[.7,0,0,0,0],PH=[0,1.3,2.1,.4,3.3],war=false;
  function welle(c,y,am,col,al,lw,sh){var a=F.h*.035,x0=F.x0+F.w*.1,x1=F.x0+F.w*.9,x;c.strokeStyle=LX.rgba(col,al);c.lineWidth=lw;c.beginPath();for(x=x0;x<=x1;x+=3){var u=(x-x0)/(x1-x0),e=Math.sin(u*3.1416),s=0;for(var k=0;k<5;k++)s+=am[k]*Math.sin((k+1)*u*9+PH[k]+sh*(k+1));var yy=y+a*s*e;if(x===x0)c.moveTo(x,yy);else c.lineTo(x,yy)}c.stroke()}
  function mi(a,b,u){return a.map(function(v,i){return LX.mix(v,b[i],u)})}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){z0=tt;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=8;else tt+=dt;
    var z=tt-z0;if(z>10.5&&!LX.ruhig){z0=tt;z=0;war=true}var u=ease((z-.8)/6),fy=LX.mix(.86,.12,u),L=[.62,.37],NAM=['ÜBERSETZT','EINGEORDNET'];c.lineCap='round';c.lineJoin='round';
    for(i=0;i<2;i++){var ly=F.y0+F.h*L[i],nah=Math.max(0,1-Math.abs(fy-L[i])/.07)*(u>0&&u<1?1:0);if(nah>0)LX.schein(c,F.cx,ly,F.w*.4,LX.GOLD,.3*nah);c.strokeStyle=LX.rgba(nah>0?LX.GOLD:LX.ELF,.35+.5*nah);c.lineWidth=1;c.setLineDash([3,5]);c.beginPath();c.moveTo(F.x0+F.w*.04,ly);c.lineTo(F.x0+F.w*.96,ly);c.stroke();c.setLineDash([]);
      c.fillStyle=LX.rgba(LX.ELF,.55);c.font='500 10px "Barlow Condensed",sans-serif';c.textAlign='right';try{c.letterSpacing='2px'}catch(e){}c.fillText(NAM[i],F.x0+F.w*.96,ly-6);try{c.letterSpacing='0px'}catch(e){}c.textAlign='start'}
    welle(c,F.y0+F.h*.86,A,LX.ROT,z<.8?1:.4,z<.8?2.2:1.4,tt*.25);
    var am=fy>.67?A:(fy>.57?mi(A,B,(.67-fy)/.1):(fy>.42?B:(fy>.32?mi(B,C,(.42-fy)/.1):C)));
    if(u>0&&u<1){welle(c,F.y0+F.h*fy,am,LX.ROT,.95,2.2,tt*.25);if(war)welle(c,F.y0+F.h*.12,C,LX.ELF,.3,1.4,tt*.25)}
    else if(u>=1||war)welle(c,F.y0+F.h*.12,C,LX.ELF,u>=1?1:.3,u>=1?2.2:1.4,tt*.25);
    LX.etikett(K,t-hin<2?'Noch einmal gesagt':(z<.8?'Unten gesagt':(u<1?'Unterwegs nach oben':'Oben angekommen: etwas anderes')),1)}}}});
})();

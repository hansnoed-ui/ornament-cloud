// George Spencer-Brown: eine Unterscheidung treffen. Ein Kreis teilt den leeren Raum in innen und aussen; dann tritt die Form in sich selbst wieder ein.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'spencer-brown',wer:'George Spencer-Brown',titel:'Eine Unterscheidung treffen',
 fuss:'Zuerst ist nichts unterschieden. Dann zieht eine Linie einen Kreis, und mit einem Mal gibt es innen und aussen. Im Innern wiederholt sich dieselbe Geste, kleiner, und noch einmal: Die Form tritt in sich selbst ein. Antippen beginnt von vorn.',
 neu:function(K){var F,t0=null,seed=2,wash=null,gb=null,P=null;
  function plan(s){var r=LX.rng(s*13+1);return{a:r()*6.28,d:r()<.5?1:-1,w:r()*6.28,k:.5+r()*.5}}
  function baue(){gb=LX.thema;var hell=LX.thema==='hell',col=hell?[170,128,54]:[222,178,104];wash=LX.tex(256,256,function(x,y,p){var u=(x-128)/124,v=(y-128)/124,w=Math.atan2(v,u),rr=Math.sqrt(u*u+v*v)*(1+.012*Math.sin(w*5)),e=Math.max(0,Math.min(1,(1-rr)/.03)),rand=Math.exp(-Math.pow((1-rr)/.05,2)),f=LX.fbm(x*.03,y*.03,5),kn=LX.rausch(x*.7,y*.7);
      p[0]=col[0];p[1]=col[1];p[2]=col[2];p[3]=255*e*Math.min(1,(.34+.34*(f-.5)+.3*rand+.1*(kn-.5)))})}
  return{bauen:function(){F=LX.feld(K);if(!wash||gb!==LX.thema)baue();if(!P)P=plan(seed)},
   tippen:function(){},los:function(t,tipp){if(tipp){seed++;P=plan(seed);t0=t-2}},
   bild:function(t){var c=K.ctx,k,j;if(t0===null)t0=t;var tt=LX.ruhig?60:t-t0,aus=1;if(!LX.ruhig&&tt>62){aus=1-(tt-62)/5;if(aus<=0){seed++;P=plan(seed);t0=t;tt=0;aus=1}}
    var m=F.m,R=Math.min(m*.4,F.h*.42),cx=F.cx,cy=F.cy,hell=LX.thema==='hell',E=5,stufe=0;
    c.lineCap='round';
    for(k=0;k<E;k++){var ta=1.5+k*7,e=ease((tt-ta)/4.5),wa=ease((tt-ta-3.5)/3.5);if(e<=0)break;stufe=k+1;
      if(wa>0){c.globalAlpha=wa*aus*(hell?.6:.5);c.drawImage(wash,cx-R,cy-R,R*2,R*2);c.globalAlpha=1}
      var M=80,bis=Math.ceil(M*e),kopf=null;c.beginPath();for(j=0;j<=bis;j++){var th=P.a+k*1.3+P.d*(j/M)*6.283,rr=R*(1+.006*Math.sin(th*7+k));var x=cx+Math.cos(th)*rr,y=cy+Math.sin(th)*rr;if(j)c.lineTo(x,y);else c.moveTo(x,y);kopf=[x,y]}
      c.strokeStyle=LX.rgba(LX.ELF,.9*aus);c.lineWidth=Math.max(.7,1.5-k*.2);c.stroke();
      if(e<1&&kopf){LX.schein(c,kopf[0],kopf[1],11,LX.GOLD,.4);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(kopf[0],kopf[1],1.7,0,6.3);c.fill()}
      if(k===0&&wa>0&&tt<1.5+7+4){var la=wa*(1-ease((tt-9)/3))*aus;c.fillStyle=LX.rgba(LX.ELF,.7*la);c.font='300 11px "IBM Plex Mono",monospace';c.textAlign='center';c.fillText('innen',cx,cy+4);c.fillText('aussen',cx,cy-R-10)}
      // nächste Ebene: kleiner, im Innern versetzt
      var w=P.w+k*(1.9+P.k*.6);cx+=Math.cos(w)*R*.27;cy+=Math.sin(w)*R*.27;R*=.6}
    LX.etikett(K,stufe===0?'Leerer Raum':stufe===1?'Eine Unterscheidung':'Wiedereintritt',1)}}}});
})();

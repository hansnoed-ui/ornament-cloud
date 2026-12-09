// William Kentridge: zeichnen, wischen, weiterzeichnen. Auf einem einzigen Blatt wandert eine Kohlezeichnung; was gewischt wurde, bleibt als Schleier.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kentridge',wer:'William Kentridge',titel:'Zeichnen, wischen, weiterzeichnen',
 fuss:'Ein einziges Blatt und ein Stück Kohle. Eine Form wird gezeichnet, aufgenommen, ausgewischt und ein Stück weiter neu gezeichnet. Kohle lässt sich nie ganz entfernen: Wo die Form war, bleibt ein grauer Schleier. So zieht die Bewegung ihre eigene Vergangenheit hinter sich her, und das Blatt erinnert sich an alles. Antippen wischt.',
 neu:function(K){var F,S,L,lc,tl=null,hin=-9,rest=0,n=0,vor=null,z=LX.rng(91),wi=null;
  function ort(k){var u=k*.045;return[.5+.4*Math.sin(u*1.0+.4),.5+.34*Math.sin(u*1.7+1.2),u]}
  function kohle(){return LX.thema==='hell'?[36,32,30]:[226,220,206]}
  function form(x,y,u,al){var s=S*.11,j,col=kohle(),fl=Math.sin(u*7),ri=Math.cos(u*1.0+.4)>0?1:-1;lc.lineCap='round';lc.lineJoin='round';for(j=0;j<4;j++){lc.strokeStyle=LX.rgba(col,al*(.4+z()*.35));lc.lineWidth=1.2+z()*2;var jx=(z()-.5)*2.4,jy=(z()-.5)*2.4;lc.beginPath();
     lc.moveTo(x-s*1.25+jx,y-s*(.15+fl*.75)+jy);lc.quadraticCurveTo(x-s*.6+jx,y-s*(.55+fl*.25)+jy,x+jx,y+jy);lc.quadraticCurveTo(x+s*.6+jx,y-s*(.55+fl*.25)+jy,x+s*1.25+jx,y-s*(.15+fl*.75)+jy);lc.stroke();
     lc.beginPath();lc.moveTo(x-ri*s*.28+jx,y+s*.06+jy);lc.lineTo(x+ri*s*.42+jx,y-s*.05+jy);lc.stroke()}}
  function wisch(x,y,r,st){var g=lc.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,'+st+')');g.addColorStop(.6,'rgba(0,0,0,'+st*.8+')');g.addColorStop(1,'rgba(0,0,0,0)');lc.globalCompositeOperation='destination-out';lc.fillStyle=g;lc.beginPath();lc.arc(x,y,r,0,6.3);lc.fill();lc.globalCompositeOperation='source-over'}
  function schritt(){var o=ort(n),x=o[0]*F.w,y=o[1]*F.h;if(vor){wisch(vor[0],vor[1],S*.2,.7);wi=[vor[0],vor[1],tl]}form(x,y,o[2],1);vor=[x,y];n++}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);L=LX.lw(F.w*K.D,F.h*K.D);lc=L.getContext('2d');lc.scale(K.D,K.D);vor=null;if(LX.ruhig){tl=0;for(var i=0;i<26;i++)schritt()}},tippen:function(){},
   los:function(t,tipp){if(tipp){for(var i=0;i<7;i++)wisch(F.w*(.1+i*.133),F.h*(.5+Math.sin(i*1.3+t)*.2),S*.28,.5);vor=null;hin=t}},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){rest+=dt;while(rest>=.5){rest-=.5;schritt()}lc.globalCompositeOperation='destination-out';lc.fillStyle='rgba(0,0,0,'+(dt*.02)+')';lc.fillRect(0,0,F.w,F.h);lc.globalCompositeOperation='source-over'}
    c.drawImage(L,F.x0,F.y0,F.w,F.h);
    if(wi&&t-wi[2]<.4){var a=1-(t-wi[2])/.4;c.strokeStyle=LX.rgba(LX.ROT,a*.7);c.lineWidth=1.2;c.beginPath();c.arc(F.x0+wi[0],F.y0+wi[1],S*.12,0,6.3);c.stroke()}
    LX.etikett(K,t-hin<2.4?'Gewischt: ein Schleier bleibt':'Bild '+n+' auf demselben Blatt',1)}}}});
})();

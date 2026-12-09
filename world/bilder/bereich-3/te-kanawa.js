// Diggeress Te Kanawa: den Faden bereiten und weitergeben. Blatt, Faser, Faden, Umhang: dieselben Stränge.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'te-kanawa',wer:'Diggeress Te Kanawa',titel:'Den Faden bereiten und weitergeben',
 fuss:'Ein Blatt teilt sich in Fasern, die Fasern drehen sich zum Faden, die Fäden reihen sich zum Umhang. Antippen führt zum nächsten Schritt.',
 neu:function(K){var N=40,M=30,fw,fh,cx,y0,st=0,von=0,t0=null,naechste=null,NAME=['Blatt','Faser','Faden','Umhang'];
  function ort(k,i,s,t){var a=i/(N-1)-.5,g=Math.floor(i/4),ga=g/9-.5,ph=(i%4)*1.5708,y=y0+s*fh;
    if(k===0)return[cx+a*fw*.2*Math.pow(Math.sin(Math.PI*(s*.94+.03)),.55)+fw*.06*Math.sin(s*2.2-.6),y];
    if(k===1)return[cx+a*fw*.84+fw*.022*Math.sin(s*5.5+i*1.9+t*.5)*(.3+s),y];
    if(k===2)return[cx+ga*fw*.74+fw*.016*Math.sin(s*24+ph+g),y];
    return[cx+ga*fw*(.5+.38*s)+fw*.007*Math.sin(s*30+ph+g),y0+fh*.06+s*fh*.86]}
  function weiter(t){von=st;st=(st+1)%4;t0=t;naechste=t+7}
  return{
   bauen:function(){fw=Math.min(K.W-2*K.seite,(K.H-K.oben-K.unten)*.9);fh=K.H-K.oben-K.unten-48;cx=K.W/2;y0=K.oben+14},
   tippen:function(x,y,t){if(t0===null||t-t0>2)weiter(t)},
   bild:function(t){var c=K.ctx,hell=LX.thema==='hell',i,j,pass;if(naechste===null)naechste=t+2.2;if(!LX.ruhig&&t>naechste)weiter(t);
    var u=t0===null?1:ease((t-t0)/3.6),gruen=st===0?u:von===0?1-u:0,um=st===3?u:von===3?1-u:0;
    c.lineCap='round';c.lineJoin='round';
    // Zwirnreihen des Umhangs
    if(um>0){c.strokeStyle=LX.rgba(LX.GOLD,.55*um);c.lineWidth=1;for(j=1;j<9;j++){var s=j/9,yy=y0+fh*.06+s*fh*.86,hw=fw*(.5+.38*s)/2+6;c.beginPath();c.moveTo(cx-hw,yy);c.lineTo(cx+hw,yy);c.stroke()}
      c.strokeStyle=LX.rgba(LX.ELF,.8*um);c.lineWidth=2.4;c.beginPath();c.moveTo(cx-fw*.27,y0+fh*.06);c.lineTo(cx+fw*.27,y0+fh*.06);c.stroke()}
    for(pass=0;pass<3;pass++)for(i=0;i<N;i++){var uu=t0===null?1:ease((t-t0-i*.012)/3.2);c.beginPath();
      for(j=0;j<=M;j++){var s2=j/M,A=ort(von,i,s2,t),B=ort(st,i,s2,t),x=A[0]+(B[0]-A[0])*uu+(pass===0?2.5:pass===2?-.55:0),y=A[1]+(B[1]-A[1])*uu+(pass===0?4:pass===2?-.5:0);j?c.lineTo(x,y):c.moveTo(x,y)}
      if(!pass){c.strokeStyle=LX.schf(.16);c.lineWidth=3.4}else if(pass===2){c.strokeStyle='rgba(255,252,238,'+(hell?.5:.3)+')';c.lineWidth=.55}else if(i===19){c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=2.2}
      else{var e=hell?[120,108,84]:[236,226,204],gn=hell?[70,110,84]:[120,160,132],sh=.82+.18*Math.sin(i*2.4);c.strokeStyle='rgb('+Math.round((e[0]+(gn[0]-e[0])*gruen)*sh)+','+Math.round((e[1]+(gn[1]-e[1])*gruen)*sh)+','+Math.round((e[2]+(gn[2]-e[2])*gruen)*sh)+')';c.lineWidth=1.5+1.6*gruen}
      c.stroke()}
    var na=t0===null?1:Math.abs(u-.5)*2;c.fillStyle=LX.rgba(LX.ELF,.6*na);c.font='500 11px "Barlow Condensed",sans-serif';c.textAlign='center';try{c.letterSpacing='3px'}catch(e){}c.fillText(NAME[u<.5?von:st].toUpperCase(),cx,y0+fh+26);try{c.letterSpacing='0px'}catch(e){}}}}});
})();

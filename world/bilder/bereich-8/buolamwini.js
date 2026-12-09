// Joy Buolamwini: die Maschine prüfen. Ein Lichtstreifen fährt über Gesichter in vielen Tönen; die Fehler werden gezählt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'buolamwini',wer:'Joy Buolamwini',titel:'Die Maschine prüfen',
 fuss:'Ein Lichtstreifen fährt über Gesichter in vielen Hauttönen. Wo die Maschine eines erkennt, setzt sie eine goldene Marke. Bei den dunklen bleibt sie oft aus. Die Informatikerin legte 2018 mit einer Kollegin drei verkauften Programmen dieselben Porträts vor und zählte: fast keine Fehler bei hellen Männern, bis zu einem Drittel bei dunklen Frauen. Antippen startet einen weiteren Durchgang.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,run=0,r0=0,M=null,TOT=[0,0],NX=6,NY=5,DAU=8.5;
  function lauf(r){for(var s=r*7+3;;s++){var z=LX.rng(s),P=[0,0,.03,.12,.27,.38],a=0,b=0,m=[];for(var j=0;j<NY;j++)for(var i=0;i<NX;i++){var f=z()<P[i];m.push(f);if(f){if(i<3)a++;else b++}}if(a<=(r?1:0)&&b>=3&&b<=6)return m}}
  function zaehl(bis){var a=0,b=0,na=0,nb=0;for(var j=0;j<NY;j++)for(var i=0;i<NX;i++){if((i+.5)/NX>bis)continue;if(i<3){na++;if(M[j*NX+i])a++}else{nb++;if(M[j*NX+i])b++}}return[a,b,na,nb]}
  function weiter(){var q=zaehl(2);TOT[0]+=q[0];TOT[1]+=q[1];run++;r0=tt;M=lauf(run)}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!M)M=lauf(0)},
   tippen:function(){},los:function(t,tipp){if(tipp){weiter();hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=DAU+1;else tt+=dt;
    if(tt-r0>DAU+5&&!LX.ruhig)weiter();
    var sx=(tt-r0-.4)/DAU,gh=F.h*.7,cw=F.w/NX,ch=gh/NY,rx=Math.min(cw,ch)*.29,ry=rx*1.3,xs=F.x0+sx*F.w;
    for(j=0;j<NY;j++)for(i=0;i<NX;i++){var x=F.x0+(i+.5)*cw,y=F.y0+(j+.5)*ch,tn=Math.max(0,Math.min(1,i/5+(LX.hash(i,j)-.5)*.1)),col=[LX.mix(233,74,tn)|0,LX.mix(208,50,tn)|0,LX.mix(184,40,tn)|0];
      var g=c.createRadialGradient(x-rx*.3,y-ry*.35,rx*.1,x,y,ry*1.1);g.addColorStop(0,LX.rgba(col.map(function(v){return Math.min(255,v*1.16)|0}),1));g.addColorStop(1,LX.rgba(col.map(function(v){return v*.8|0}),1));
      c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.ELF,.22);c.lineWidth=1;c.stroke();
      var ag=(sx-(i+.5)/NX)*DAU;if(ag>0){var p=ease(ag/.35),bx=rx*1.28,byy=ry*1.2,e=rx*.5*p+.01;
       if(!M[j*NX+i]){c.strokeStyle=LX.rgba(LX.GOLD,p);c.lineWidth=1.6;c.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){c.moveTo(x+q[0]*bx,y+q[1]*byy-q[1]*e);c.lineTo(x+q[0]*bx,y+q[1]*byy);c.lineTo(x+q[0]*bx-q[0]*e,y+q[1]*byy)});c.stroke()}
       else{c.strokeStyle=LX.rgba(LX.ELF,.5*p);c.lineWidth=1;c.setLineDash([2,4]);c.beginPath();c.ellipse(x,y,rx*1.3,ry*1.24,0,0,6.3);c.stroke();c.setLineDash([])}}}
    if(sx>0&&sx<1){var gr=c.createLinearGradient(xs-46,0,xs,0);gr.addColorStop(0,LX.rgba(LX.GOLD,0));gr.addColorStop(1,LX.rgba(LX.GOLD,.22));c.fillStyle=gr;c.fillRect(xs-46,F.y0,46,gh);c.strokeStyle=LX.rgba(LX.GOLD,.9);c.lineWidth=1.2;c.beginPath();c.moveTo(xs,F.y0);c.lineTo(xs,F.y0+gh);c.stroke()}
    // Balken
    var q=zaehl(Math.max(0,sx)),Z=[[TOT[0]+q[0],run*15+q[2],'Helle'],[TOT[1]+q[1],run*15+q[3],'Dunkle']],bx0=F.x0+F.w*.2,bw=F.w*.58;
    for(i=0;i<2;i++){var yb=F.y0+F.h*(.8+.115*i),rate=Z[i][1]?Z[i][0]/Z[i][1]:0;c.fillStyle=LX.rgba(LX.ELF,.75);c.font='500 11px "Barlow Condensed",sans-serif';c.textBaseline='middle';c.textAlign='left';c.fillText(Z[i][2].toUpperCase(),F.x0+2,yb);
      c.fillStyle=LX.rgba(LX.ELF,.13);c.fillRect(bx0,yb-3,bw,6);c.fillStyle=LX.rgba(i?LX.ROT:LX.ELF,.95);c.fillRect(bx0,yb-3,Math.max(rate>0?3:0,bw*Math.min(1,rate*2)),6);
      c.fillStyle=LX.rgba(LX.ELF,.8);c.font='300 11px "IBM Plex Mono",monospace';c.textAlign='right';c.fillText(Z[i][0]+' / '+Z[i][1],F.x0+F.w-2,yb)}
    c.textAlign='start';c.textBaseline='alphabetic';
    LX.etikett(K,t-hin<2.4?'Noch ein Durchgang, es wird weitergezählt':'Nicht erkannt: hell '+Z[0][0]+', dunkel '+Z[1][0],1)}}}});
})();

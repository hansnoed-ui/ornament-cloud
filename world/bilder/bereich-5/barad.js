// Karen Barad: der Apparat gehört dazu. Ein Wellenfeld hinter zwei Spalten: ohne Messgerät überlagern sich die Wellen zu Streifen, mit Messgerät bleiben zwei Bahnen und zwei Haufen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'barad',wer:'Karen Barad',titel:'Der Apparat gehört dazu',
 fuss:'Punkte fliegen durch eine Wand mit zwei Spalten. Dahinter sammeln sie sich zu Streifen, wie bei Wellen. Steht ein Messgerät an einem Spalt und sieht nach, verschwinden die Streifen: Es bleiben zwei Haufen. Was sich zeigt, hängt davon ab, womit man hinsieht. Antippen stellt das Messgerät hin oder nimmt es weg.',
 neu:function(K){var F,L,lc,G,gc,gw,gh,bildD,P=[],N=96,B=new Float32Array(N),mess=false,mm=0,tl=null,tt=0,rest=0,um=null,hin=-9,auto=null,blitz=-9;
  function wo(){var y,p,q=0;do{y=Math.random()*2-1;p=mess?Math.exp(-Math.pow(y-.36,2)*38)+Math.exp(-Math.pow(y+.36,2)*38):Math.pow(Math.cos(y*8.2),2)*Math.exp(-y*y*2.4)}while(Math.random()>p&&q++<60);return y}
  function wechsel(t){mess=!mess;um=t;hin=t;auto=t+14}
  return{bauen:function(){F=LX.feld(K);L=LX.lw(F.w*K.D,F.h*K.D);lc=L.getContext('2d');lc.scale(K.D,K.D);P=[];B=new Float32Array(N);
    gw=Math.max(60,Math.min(150,Math.round(F.w/3)));gh=Math.max(50,Math.round(gw*(F.h*.88)/F.w));G=LX.lw(gw,gh);gc=G.getContext('2d');bildD=gc.createImageData(gw,gh)},
   tippen:function(){},los:function(t,tipp){if(tipp)wechsel(t)},
   bild:function(t){var c=K.ctx;if(tl===null){tl=t;auto=t+11}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){tt+=dt;if(t>auto)wechsel(t)}
    mm+=((mess?1:0)-mm)*Math.min(1,dt*1.6);if(LX.ruhig)mm=mess?1:0;
    var qx=F.x0+F.w*.05,wx=F.x0+F.w*.34,sx=F.x0+F.w*.86,bw=F.w*.11,cy=F.cy,H=F.h*.44,sp=F.h*.09,i,j;
    // das Wellenfeld, je Bildpunkt gerechnet
    var lam=.383*H*2*sp/(sx-wx),k=6.2832/lam,ph=k*F.w*.1*tt,d=bildD.data,R=LX.ROT,r0=R[0],g0=R[1],b0=R[2],dunkel=LX.thema!=='hell';
    var th=LX.mix(1.15,.2,mm),ziel=.36*H,st=(ziel-sp)/(sx-wx),lg=sx-wx,fx=F.w/gw,fy=2*H/gh,o=0;
    for(j=0;j<gh;j++){var y=(j+.5)*fy-H,ry=1-Math.pow(Math.abs(y)/H,4);for(i=0;i<gw;i++,o+=4){var x=F.x0+(i+.5)*fx,I=0;
      if(x<wx-2){var dx=x-qx,d0=Math.sqrt(dx*dx+y*y),c0=Math.cos(k*d0-ph),w0=Math.exp(-Math.pow(y/(dx*.75+6),2));I=.55*c0*c0*w0/(1+d0/(F.h*.5))*Math.min(1,d0/14)}
      else if(x>wx+2&&x<sx+2){var ex=x-wx,y1=y+sp,y2=y-sp,d1=Math.sqrt(ex*ex+y1*y1),d2=Math.sqrt(ex*ex+y2*y2),v1=(y1/ex+st)/th,v2=(y2/ex-st)/th;
        var a1=Math.exp(-v1*v1)/Math.sqrt(1+d1/(F.h*.2)),a2=Math.exp(-v2*v2)/Math.sqrt(1+d2/(F.h*.2)),c1=Math.cos(k*d1-ph),c2=Math.cos(k*d2-ph);
        var q1=LX.mix(c1*c1,.5,mm*.75),q2=LX.mix(c2*c2,.5,mm*.75);I=(a1*a1*q1+a2*a2*q2+(1-mm)*2*a1*a2*c1*c2)*(1+mm*.9)*Math.min(1,ex/10)*Math.min(1,(sx+2-x)/8+.35);if(I<0)I=0}
      var al=Math.min(1,I*.62)*ry*(dunkel?.62:.5);d[o]=r0;d[o+1]=g0;d[o+2]=b0;d[o+3]=al*255}}
    gc.putImageData(bildD,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(G,F.x0,cy-H,F.w,2*H);
    // Körner auf dem Schirm
    if(um!==null){lc.globalCompositeOperation='destination-out';lc.fillStyle='rgba(0,0,0,'+Math.min(1,dt*2.4)+')';lc.fillRect(0,0,F.w,F.h);lc.globalCompositeOperation='source-over';var ab=Math.exp(-dt*2.4);for(i=0;i<N;i++)B[i]*=ab;if(t-um>1.8)um=null}
    rest+=dt*(LX.ruhig?0:46);while(rest>=1){rest--;P.push({s:Math.random()<.5?-1:1,y:wo(),u:0,v:.85+Math.random()*.3})}
    // Quelle, Wand
    LX.schein(c,qx,cy,20+2*Math.sin(tt*1.3),LX.GOLD,.55);c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(qx,cy,3,0,6.3);c.fill();
    c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(wx,cy-H*.96);c.lineTo(wx,cy-sp-5);c.moveTo(wx,cy-sp+5);c.lineTo(wx,cy+sp-5);c.moveTo(wx,cy+sp+5);c.lineTo(wx,cy+H*.96);c.stroke();
    // das Messgerät am oberen Spalt
    var m=mess?ease((t-hin)/.6):1-ease((t-hin)/.6);if(hin<0)m=0;
    if(hin>0&&t-hin<1){var rr=(t-hin);c.strokeStyle=LX.rgba(LX.GOLD,(1-rr)*.8);c.lineWidth=1.2;c.beginPath();c.arc(wx,cy-sp,6+rr*F.h*.16,0,6.3);c.stroke()}
    if(m>0){var gx=wx+F.w*.07,gy=cy-sp-F.h*.1,bl=Math.exp(-Math.max(0,t-blitz)*5);c.globalAlpha=m;
      c.strokeStyle=LX.rgba(LX.GOLD,.55);c.lineWidth=1;c.beginPath();c.moveTo(gx-4,gy+7);c.lineTo(wx+2,cy-sp-3);c.stroke();
      c.strokeStyle=LX.rgba(LX.GOLD,1);c.lineWidth=1.5;c.beginPath();c.arc(gx,gy,9,0,6.3);c.stroke();c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(gx,gy,2.6+bl*1.6,0,6.3);c.fill();
      LX.schein(c,gx,gy,18,LX.GOLD,.25+bl*.4);LX.schein(c,wx+1,cy-sp,10+bl*8,LX.GOLD,.35+bl*.5);c.globalAlpha=1}
    // fliegende Punkte
    c.fillStyle=LX.rgba(LX.ELF,.9);c.beginPath();P=P.filter(function(p){var u0=p.u;p.u+=dt/1.5*p.v;var x,y,sy=cy+p.s*sp,zy=cy+p.y*H;if(u0<.34&&p.u>=.34&&p.s<0&&mess)blitz=t;
      if(p.u<.34){var f=p.u/.34;x=LX.mix(qx,wx,f);y=LX.mix(cy,sy,f)}else{var g=(p.u-.34)/.66;x=LX.mix(wx,sx,g);y=LX.mix(sy,zy,g)}
      if(p.u>=1){var bi=Math.max(0,Math.min(N-1,Math.floor((p.y+1)/2*N)));B[bi]+=1;lc.fillStyle=LX.rgba(LX.ELF,.7);lc.beginPath();lc.arc(sx-F.x0+3+Math.random()*(bw-6),zy-F.y0,1.1,0,6.3);lc.fill();return false}c.moveTo(x+1.3,y);c.arc(x,y,1.3,0,6.3);return true});c.fill();
    c.drawImage(L,F.x0,F.y0,F.w,F.h);
    // Schirm und Verteilung als feine Linie
    c.strokeStyle=LX.rgba(LX.ELF,.3);c.lineWidth=1;c.beginPath();c.moveTo(sx,cy-H*.96);c.lineTo(sx,cy+H*.96);c.stroke();
    var mx=14;for(i=0;i<N;i++)if(B[i]>mx)mx=B[i];c.strokeStyle=LX.rgba(LX.GOLD,.9);c.lineWidth=1.4;c.lineJoin='round';c.beginPath();
    for(i=0;i<N;i++){var v=(B[Math.max(0,i-2)]+2*B[Math.max(0,i-1)]+3*B[i]+2*B[Math.min(N-1,i+1)]+B[Math.min(N-1,i+2)])/9,px=sx+1+v/mx*(bw-4),py=cy+((i+.5)/N*2-1)*H*.96;if(i)c.lineTo(px,py);else c.moveTo(px,py)}c.stroke();
    LX.etikett(K,t-hin<2.4&&hin>0?(mess?'Messgerät steht am Spalt':'Messgerät ist weg'):(mess?'Mit Messgerät: zwei Haufen':'Ohne Messgerät: Streifen'),1)}}}});
})();

// Katsushika Hokusai: ein Berg, viele Ansichten. Kein Nachbild seiner Blätter: Ein einfacher Kegel bleibt, Vordergrund und Wetter wechseln.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'hokusai',wer:'Katsushika Hokusai',titel:'Ein Berg, viele Ansichten',
 fuss:'Ein Berg, immer derselbe. Was wechselt, ist alles andere: Wasser im Vordergrund, ein Reifen, durch den man schaut, Dächer, Regen, das Licht am Morgen. Einmal ist der Berg gross, einmal winzig. Unten reihen sich die Ansichten auf. Das Bild zeigt nur diesen Gedanken, keines seiner Blätter. Antippen wechselt die Ansicht.',
 neu:function(K){var F,nr=0,von=0,um=null,auto=null,hin=-9,gesehen={0:1},NV=5,NAME=['Hinter dem Wasser','Durch den Reifen','Über den Dächern','Im Regen','Am Morgen'],
   V=[[.0,-.1,.3],[.0,.02,.14],[.2,-.14,.24],[-.1,-.05,.34],[.0,.02,.5]];
  function weiter(t){von=nr;nr=(nr+1)%NV;gesehen[nr]=1;um=t;auto=t+4.6}
  function berg(c,x,y,g,rot,a){c.beginPath();c.moveTo(x-g*1.35,y+g*.6);c.quadraticCurveTo(x-g*.4,y+g*.1,x-g*.16,y-g*.6);c.quadraticCurveTo(x,y-g*.68,x+g*.16,y-g*.6);c.quadraticCurveTo(x+g*.4,y+g*.1,x+g*1.35,y+g*.6);c.closePath();
    var col=rot>0?[LX.mix(LX.ROT[0],182,rot),LX.mix(LX.ROT[1],60,rot),LX.mix(LX.ROT[2],76,rot)].map(function(v){return v|0}):LX.ROT,gr=c.createLinearGradient(0,y-g*.68,0,y+g*.6);gr.addColorStop(0,LX.rgba(col,a));gr.addColorStop(1,LX.rgba(col,a*.25));c.fillStyle=gr;c.fill();
    c.fillStyle=LX.rgba(LX.thema==='hell'?[255,252,244]:[241,232,214],a*.95);c.beginPath();c.moveTo(x-g*.3,y-g*.26);c.quadraticCurveTo(x-g*.2,y-g*.5,x-g*.16,y-g*.6);c.quadraticCurveTo(x,y-g*.68,x+g*.16,y-g*.6);c.quadraticCurveTo(x+g*.2,y-g*.5,x+g*.3,y-g*.26);c.lineTo(x+g*.14,y-g*.36);c.lineTo(x,y-g*.24);c.lineTo(x-g*.14,y-g*.36);c.closePath();c.fill()}
  function vorn(c,i,a,t){var m=F.m,cx=F.cx,cy=F.cy,k;c.strokeStyle=LX.rgba(LX.ELF,.85*a);c.fillStyle=LX.rgba(LX.ELF,.85*a);c.lineWidth=1.4;c.lineCap='round';c.beginPath();
    if(i===0){for(k=0;k<4;k++){var y=cy+m*(.16+k*.07),ph=t*.5+k;c.moveTo(F.x0+F.w*.04,y);for(var x=.04;x<=.96;x+=.04)c.lineTo(F.x0+F.w*x,y+Math.sin(x*14+ph)*m*.014*(k+1))}c.stroke()}
    else if(i===1){c.lineWidth=7;c.strokeStyle=LX.rgba(LX.thema==='hell'?[150,112,70]:[196,160,112],a);c.arc(cx,cy,m*.4,0,6.3);c.stroke();c.lineWidth=1;c.strokeStyle=LX.schf(.3*a);c.beginPath();c.arc(cx,cy,m*.4-3.5,0,6.3);c.stroke()}
    else if(i===2){var by=cy+m*.3;c.moveTo(F.x0+F.w*.02,by);for(k=0;k<6;k++){var bx=F.x0+F.w*(.02+k*.16);c.lineTo(bx+F.w*.08,by-m*(.07+(k%3)*.035));c.lineTo(bx+F.w*.16,by)}c.lineTo(F.x0+F.w*.98,by+m*.12);c.lineTo(F.x0+F.w*.02,by+m*.12);c.closePath();c.fillStyle=LX.rgba(LX.ELF,.2*a);c.fill();c.stroke()}
    else if(i===3){c.lineWidth=.8;for(k=0;k<46;k++){var rx=F.x0+((k*53.7+t*60)%(F.w+60))-30,ry=F.y0+((k*97.3+t*150)%F.h);c.moveTo(rx,ry);c.lineTo(rx-7,ry+22)}c.stroke()}
    else{LX.schein(c,cx+m*.34,cy-m*.3,m*.3,LX.GOLD,.5*a);c.fillStyle=LX.rgba(LX.GOLD,a);c.beginPath();c.arc(cx+m*.34,cy-m*.3,m*.035,0,6.3);c.fill()}}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp){weiter(t);hin=t}},
   bild:function(t){var c=K.ctx,i;if(auto===null){auto=t+3.2;um=t-9}if(!LX.ruhig&&t>auto)weiter(t);var e=ease((t-um)/1.3),m=F.m,a=V[von],b=V[nr],x=F.cx+LX.mix(a[0],b[0],e)*m,y=F.cy+LX.mix(a[1],b[1],e)*m,g=LX.mix(a[2],b[2],e)*m;
    LX.raum(K,F);berg(c,x,y,g,nr===4?e:von===4?1-e:0,1);if(e<1)vorn(c,von,1-e,t);vorn(c,nr,e,t);LX.raumEnde(K,F);
    // die Reihe der Ansichten
    var bw=Math.min(30,F.w/8),x0=F.cx-(NV*bw+(NV-1)*8)/2,by=F.y0+F.h-2;for(i=0;i<NV;i++){var bx=x0+i*(bw+8);c.strokeStyle=LX.rgba(i===nr?LX.ROT:LX.ELF,i===nr?1:.35);c.lineWidth=i===nr?1.4:.8;c.strokeRect(bx,by-bw*.7,bw,bw*.7);if(gesehen[i]){c.save();c.beginPath();c.rect(bx,by-bw*.7,bw,bw*.7);c.clip();berg(c,bx+bw/2+V[i][0]*bw,by-bw*.3+V[i][1]*bw,V[i][2]*bw*1.1,i===4?1:0,i===nr?1:.5);c.restore()}}
    LX.etikett(K,'Ansicht '+(nr+1)+' · '+NAME[nr],1)}}}});
})();

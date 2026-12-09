// al-Chwarizmi: das Quadrat ergänzen. Ein Quadrat, zwei Streifen, eine Lücke; ein kleines Quadrat schliesst das Ganze.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'al-chwarizmi',wer:'al-Chwarizmi',titel:'Das Quadrat ergänzen',
 fuss:'Gesucht ist die Seite eines Quadrats. Bekannt ist nur: Das Quadrat und zehn seiner Seiten ergeben zusammen 39. Um 820 löste der Gelehrte in Bagdad solche Aufgaben Schritt für Schritt und zeigte jeden Schritt an einer Figur: zwei Streifen anlegen, die fehlende Ecke mit 25 füllen, und ein grosses Quadrat von 64 steht da. Seine Seite ist 8, die gesuchte 3. Von seinem Namen kommt das Wort Algorithmus. Antippen zeigt den nächsten Schritt.',
 neu:function(K){var F,S,u,tl=null,tt=0,off=0,hin=-9,ZT=[0,3,6.5,9.5,13],TX=['Ein Quadrat und zehn Seiten: zusammen 39','Die zehn Seiten als zwei Streifen','In der Ecke fehlt etwas','Ein Quadrat von 25 füllt die Lücke','64: die Seite ist 8, die gesuchte 3'];
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);u=Math.min(F.w,F.h*.92)*.105},
   tippen:function(){},los:function(t,tipp){if(!tipp)return;var z=(tt+off)%22,i;hin=t;for(i=1;i<5;i++)if(z<ZT[i]){off+=ZT[i]-z;return}off+=22-z},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=15;else tt+=dt;
    var z=(tt+off)%22,A=ease(z/.7)*(1-ease((z-20)/1.5)),p=ZT.map(function(q){return ease((z-q)/1)}),ox=F.cx-4*u,oy=F.cy-4*u+u*.3,st=0;for(i=0;i<5;i++)if(z>=ZT[i])st=i;
    function txt(s,x,y,al,gr){c.fillStyle=LX.rgba(LX.ELF,al);c.font='300 '+(gr||13)+'px "IBM Plex Mono",monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
    c.lineJoin='miter';
    // Streifen
    if(p[1]>0){var d=(1-p[1])*u*1.6;c.fillStyle=LX.rgba(LX.ELF,.1*p[1]*A);c.strokeStyle=LX.rgba(LX.ELF,.7*p[1]*A);c.lineWidth=1.2;c.fillRect(ox+3*u+d,oy,5*u,3*u);c.strokeRect(ox+3*u+d,oy,5*u,3*u);c.fillRect(ox,oy+3*u+d,3*u,5*u);c.strokeRect(ox,oy+3*u+d,3*u,5*u);
      txt(p[4]>.5?'15':'5 Seiten',ox+5.5*u+d,oy+1.5*u,.85*p[1]*A);txt(p[4]>.5?'15':'5 Seiten',ox+1.5*u,oy+5.5*u+d,.85*p[1]*A,p[4]>.5?13:11)}
    // Quadrat
    c.fillStyle=LX.rgba(LX.ROT,.32*A);c.strokeStyle=LX.rgba(LX.ROT,A);c.lineWidth=1.8;c.fillRect(ox,oy,3*u,3*u);c.strokeRect(ox,oy,3*u,3*u);txt(p[4]>.5?'9':'?',ox+1.5*u,oy+1.5*u,A,16);
    // Lücke und Ergänzung
    if(p[2]>0&&p[3]<1){c.strokeStyle=LX.rgba(LX.ELF,.6*p[2]*(1-p[3])*A);c.lineWidth=1;c.setLineDash([3,5]);c.strokeRect(ox+3*u,oy+3*u,5*u,5*u);c.setLineDash([])}
    if(p[3]>0){var s=5*u*p[3],mx=ox+5.5*u,my=oy+5.5*u;LX.schein(c,mx,my,u*4,LX.GOLD,.3*p[3]*A*(1-.5*p[4]));c.fillStyle=LX.rgba(LX.GOLD,.5*A);c.strokeStyle=LX.rgba(LX.GOLD,A);c.lineWidth=1.6;c.fillRect(mx-s/2,my-s/2,s,s);c.strokeRect(mx-s/2,my-s/2,s,s);txt('25',mx,my,p[3]*A,16)}
    if(p[4]>0){c.strokeStyle=LX.rgba(LX.ELF,.95*p[4]*A);c.lineWidth=2.2;c.strokeRect(ox-3,oy-3,8*u+6,8*u+6);var ym=oy-u*.55;c.lineWidth=1;c.strokeStyle=LX.rgba(LX.ELF,.6*p[4]*A);c.beginPath();c.moveTo(ox,ym);c.lineTo(ox+8*u,ym);[0,3,8].forEach(function(k){c.moveTo(ox+k*u,ym-4);c.lineTo(ox+k*u,ym+4)});c.stroke();txt('3',ox+1.5*u,ym-11,p[4]*A);txt('5',ox+5.5*u,ym-11,p[4]*A)}
    c.textAlign='start';c.textBaseline='alphabetic';
    LX.etikett(K,TX[st],1)}}}});
})();

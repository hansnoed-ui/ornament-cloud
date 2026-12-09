// Kracauer: die Oberfläche lesen. Von oben eine Figur, von nahem ein Körper, von weitem eine Kachel im Strom.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kracauer',wer:'Siegfried Kracauer',titel:'Die Oberfläche lesen',
 fuss:'Von oben ein Stern, der sich öffnet und schliesst. Antippen wechselt den Abstand: nah eine Figur, fern eine Kachel im Strom.',
 neu:function(K){var N=120,ICH=17,f,cx,cy,perle,z=0,von=0,nach=0,tw=null,naechste=null,folge=[1,0,-1,0],fi=0;
  function ort(i,t,k,ph){var th=i/N*6.28318+t*.05,op=.5+.5*Math.sin(t*.42+ph),r=.62*(.2+.27*(1+Math.cos(k*th)*(.25+.75*op)))+.012*Math.sin(t*1.9+i);return[Math.cos(th)*r,Math.sin(th)*r]}
  function gehe(n,t){von=z;nach=n;tw=t;naechste=t+(n===0?7:9.5)}
  return{
   bauen:function(){f=Math.min(K.W-2*K.seite,K.H-K.oben-K.unten);cx=K.W/2;cy=K.oben+(K.H-K.oben-K.unten)/2;var s=64;perle=document.createElement('canvas');perle.width=perle.height=s;var c=perle.getContext('2d'),h=s/2;
    var g=c.createRadialGradient(h+3,h+5,h*.2,h+3,h+5,h);g.addColorStop(0,LX.sch(.6));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,s,s);
    g=c.createRadialGradient(h-6,h-7,1,h,h,h*.62);g.addColorStop(0,'#fffdf4');g.addColorStop(.45,'#e2d8c2');g.addColorStop(1,'#7d705c');c.fillStyle=g;c.beginPath();c.arc(h,h,h*.62,0,7);c.fill()},
   tippen:function(x,y,t){fi=(fi+1)%4;gehe(folge[fi===0?3:fi-1],t)},
   bild:function(t){var c=K.ctx,i;if(naechste===null)naechste=t+2.2;if(!LX.ruhig&&t>naechste){gehe(folge[fi],t);fi=(fi+1)%4}
    if(tw!==null){var u=ease((t-tw)/4.2);z=von+(nach-von)*u;if(u>=1)tw=null}
    var nah=Math.max(0,z),fern=Math.max(0,-z),sc=Math.pow(8.5,nah)*Math.pow(.27,fern),ich=ort(ICH,t,6,0),F=f*sc;
    var ox=cx-ich[0]*F*nah,oy=cy-ich[1]*F*nah;
    // der Strom: Kacheln mit anderen Figuren, die nach oben weglaufen
    c.save();c.beginPath();c.rect(0,K.oben-8,K.W,K.H-K.oben-K.unten+16);c.clip();
    if(fern>0){var kw=f*.27*1.16,lauf=(t*14)%kw,sp,ze;c.globalAlpha=fern;
      for(ze=-4;ze<=5;ze++)for(sp=-1;sp<=1;sp++){var mx=cx+sp*kw,my=cy+ze*kw-lauf*fern,id=((ze*3+sp+Math.floor(t*14/kw)*3)%11+11)%11,selbst=(sp===0&&ze===0);
        c.strokeStyle=LX.rgba(LX.ELF,.16);c.lineWidth=.6;c.strokeRect(mx-kw*.46,my-kw*.46,kw*.92,kw*.92);if(selbst)continue;
        c.fillStyle=LX.rgba(LX.ELF,.7);for(i=0;i<N;i+=2){var q=ort(i,t+id*7,3+id%6,id*1.3);c.beginPath();c.arc(mx+q[0]*f*.27,my+q[1]*f*.27,1.05,0,7);c.fill()}}
      c.globalAlpha=1;oy-=lauf*fern}
    // die Figur aus Perlen; die eine in Patina ist der Faden
    var pr=Math.max(2.2,f*.0135*Math.pow(sc,.9)),koerper=ease((nah-.45)/.5);
    for(i=0;i<N;i++){var p=ort(i,t,6,0),x=ox+p[0]*F,y=oy+p[1]*F;if(x<-80||x>K.W+80||y<-80||y>K.H+80)continue;
      if(koerper<1){c.globalAlpha=1-koerper;c.drawImage(perle,x-pr*1.6,y-pr*1.6,pr*3.2,pr*3.2)}
      if(koerper>0){var th=i/N*6.28318+t*.05,arm=.5+.5*Math.sin(t*.42*2+i*.0),g=pr;c.save();c.globalAlpha=koerper;c.translate(x,y);c.rotate(th);
        var gr=c.createRadialGradient(g*.25,g*.3,g*.6,g*.25,g*.3,g*1.9);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.beginPath();c.arc(g*.25,g*.3,g*1.9,0,7);c.fill();
        // Rock von oben: eine Scheibe mit Falten
        gr=c.createRadialGradient(0,0,g*.3,0,0,g*1.45);gr.addColorStop(0,'#bdb19b');gr.addColorStop(.7,'#ece2cd');gr.addColorStop(1,'#cabfa9');c.fillStyle=gr;c.beginPath();
        for(var q=0;q<=72;q++){var qa=q/72*6.28318,qr=g*1.42*(1+.035*Math.sin(qa*18+t*1.3+i));c[q?'lineTo':'moveTo'](Math.cos(qa)*qr,Math.sin(qa)*qr)}c.closePath();c.fill();
        c.strokeStyle='rgba(90,74,52,.22)';c.lineWidth=Math.max(.5,g*.02);c.beginPath();for(q=0;q<18;q++){qa=q/18*6.28318;c.moveTo(Math.cos(qa)*g*.55,Math.sin(qa)*g*.55);c.lineTo(Math.cos(qa)*g*1.38,Math.sin(qa)*g*1.38)}c.stroke();
        // Arme, Schultern, Kopf
        c.strokeStyle='#e9dcc6';c.lineWidth=g*.17;c.lineCap='round';c.beginPath();c.moveTo(0,-g*.5);c.lineTo(g*(.2+1.1*arm),-g*(1.5-.4*arm));c.moveTo(0,g*.5);c.lineTo(g*(.2+1.1*arm),g*(1.5-.4*arm));c.stroke();
        c.fillStyle='#f1e6d0';c.beginPath();c.ellipse(0,0,g*.3,g*.6,0,0,7);c.fill();
        gr=c.createRadialGradient(-g*.1,-g*.1,0,0,0,g*.34);gr.addColorStop(0,'#6a5846');gr.addColorStop(1,'#241c15');c.fillStyle=gr;c.beginPath();c.arc(0,0,g*.3,0,7);c.fill();c.restore()}
      if(i===ICH){c.globalAlpha=1;c.strokeStyle=LX.rgba(LX.ROT,.95);c.lineWidth=Math.min(2.4,Math.max(1,pr*.14));c.shadowColor=LX.rgba(LX.ROT,.9);c.shadowBlur=10*K.D;c.beginPath();c.arc(x,y,pr*(1.05+.95*koerper),0,7);c.stroke();c.shadowBlur=0}}
    c.globalAlpha=1;c.restore()}}}});
})();

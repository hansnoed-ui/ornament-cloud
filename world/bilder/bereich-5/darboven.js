// Hanne Darboven: die Zeit aufschreiben. Zeile um Zeile gleichmässige Bögen; Blatt um Blatt rückt in ein Raster, das die Fläche füllt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'darboven',wer:'Hanne Darboven',titel:'Die Zeit aufschreiben',
 fuss:'Zeile um Zeile entstehen gleichmässige Bögen: die Bewegung des Schreibens, ohne Wörter. Jedes Blatt steht für einen Tag. Ist es voll, beginnt daneben das nächste, bis die Blätter die Fläche füllen. Was nacheinander geschrieben wurde, steht nebeneinander da. Antippen zeigt, welcher Tag gerade geschrieben wird.',
 neu:function(K){var F,t0=null,SP=5,ZE=4,D=1.25,hin=-9,heute=new Date();
  function tag(n){var d=new Date(heute.getFullYear(),heute.getMonth(),heute.getDate()+n);return d}
  function blatt(c,x,y,w,h,f,a){var Z=6,B=7,z,b,ges=Z*B*f,bw=w/B,zh=h/Z;c.strokeStyle=LX.rgba(LX.ELF,a);c.lineWidth=.9;c.lineCap='round';c.beginPath();for(z=0;z<Z;z++)for(b=0;b<B;b++){var k=z*B+b;if(k>=ges)break;var u=Math.min(1,ges-k),bx=x+b*bw,by=y+z*zh+zh*.25;c.moveTo(bx,by);c.arc(bx+bw/2,by,bw/2,Math.PI,Math.PI-Math.PI*u,true)}c.stroke()}
  return{bauen:function(){F=LX.feld(K)},tippen:function(){},los:function(t,tipp){if(tipp)hin=t},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var N=SP*ZE,T=N*D+7,tt=LX.ruhig?N*D:Math.max(0,t-t0)%T,aus=tt>T-2?1-ease((tt-T+2)/2):1,nr=Math.min(N-1,Math.floor(tt/D)),zw=F.w/SP,zh=F.h/ZE,w=zw*.74,h=zh*.6;
    for(i=0;i<=nr;i++){var x=F.x0+(i%SP)*zw+(zw-w)/2,y=F.y0+Math.floor(i/SP)*zh+zh*.22,f=i<nr?1:Math.min(1,(tt-nr*D)/(D*.9)),d=tag(i);
      c.fillStyle=LX.rgba(i===nr&&tt<N*D?LX.ROT:LX.ELF,(i===nr&&tt<N*D?1:.5)*aus);c.font='300 8px "IBM Plex Mono",monospace';c.textAlign='left';c.fillText(d.getDate()+'.'+(d.getMonth()+1)+'.',x,y-5);blatt(c,x,y,w,h,f,(i===nr?.95:.62)*aus);
      if(i===nr&&f<1){var Z=6,B=7,k=Math.floor(Z*B*f),px=x+(k%B+.5)*w/B,py=y+Math.floor(k/B)*h/Z+h/Z*.25;LX.schein(c,px,py,10,LX.ROT,.5)}}
    var g=t-hin<3.4?ease((t-hin)/.3)*(1-ease((t-hin-2.6)/.8)):0;if(g>0){var dd=tag(nr),jj=String(dd.getFullYear()).slice(-2),teile=[dd.getDate(),dd.getMonth()+1,+jj[0],+jj[1]],sum=teile.reduce(function(a,b){return a+b},0),gr=LX.T.gr;
      LX.schein(c,F.cx,F.cy,F.m*.62,gr,.97*g);LX.schein(c,F.cx,F.cy,F.m*.5,gr,.95*g);c.textAlign='center';c.fillStyle=LX.rgba(LX.ROT,g);c.font='300 '+Math.min(40,F.w*.12)+'px "Hanken Grotesk",system-ui,sans-serif';c.fillText(dd.getDate()+'.'+(dd.getMonth()+1)+'.'+dd.getFullYear(),F.cx,F.cy-6);
      c.fillStyle=LX.rgba(LX.ELF,.85*g);c.font='300 14px "IBM Plex Mono",monospace';c.fillText(teile.join(' + ')+' = '+sum,F.cx,F.cy+24)}
    LX.etikett(K,g>0?'Ein Tag, nach ihrer Regel gerechnet':'Blatt '+(nr+1)+' von '+N,aus)}}}});
})();

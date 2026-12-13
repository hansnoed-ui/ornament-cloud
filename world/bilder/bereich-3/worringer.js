// Worringer: die Linie, die nicht zur Ruhe kommt (eingelegtes Goldband, das nie schliesst)
(function(){'use strict';var LX=window.LX;
LX.szenen.push({id:'worringer',wer:'Wilhelm Worringer',titel:'Die Linie, die nicht zur Ruhe kommt',
 fuss:'Eine Linie ohne Mitte und ohne Ende. Sie weicht jedem Schliessen aus. Antippen oder halten: Sie zieht dorthin.',
 neu:function(K){var P=[],x,y,kopf,knick,MAX=3400,SCHR=2.2,r=LX.rng(1911),finger=null,frei=null,rest=0,t1=null,x0,y0,fx,fy,fw,fh,zeit=0;
  function ziel(){if(finger)return finger;return[fx+fw/2+fw*.4*Math.sin(zeit*.23),fy+fh/2+fh*.42*Math.sin(zeit*.31+1.1)]}
  function schritt(){var z=ziel(),w=Math.atan2(z[1]-y,z[0]-x),d=w-kopf;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;
    kopf+=Math.max(-.045,Math.min(.045,d*.06))+(r()-.5)*.012;
    if(--knick<=0){kopf+=(r()<.5?-1:1)*(1.75+r()*.7);knick=55+Math.floor(r()*120)}
    // nie schliessen: kurz vor dem eigenen Anfang knickt die Linie ab
    var ax=x-x0,ay=y-y0;if(P.length>150&&ax*ax+ay*ay<52*52){kopf=Math.atan2(ay,ax)+(r()-.5)*.9;knick=40}
    var m=14;if(x<fx+m||x>fx+fw-m||y<fy+m||y>fy+fh-m){var wi=Math.atan2(fy+fh/2-y,fx+fw/2-x),e=wi-kopf;while(e>Math.PI)e-=6.2832;while(e<-Math.PI)e+=6.2832;kopf+=e*.25}
    x+=Math.cos(kopf)*SCHR;y+=Math.sin(kopf)*SCHR;P.push(x,y);if(P.length>MAX*2)P.splice(0,2);zeit+=SCHR/64}
  function zug(c,a,b,br,stil){c.beginPath();c.moveTo(P[a*2],P[a*2+1]);for(var i=a+1;i<=b;i++)c.lineTo(P[i*2],P[i*2+1]);c.lineWidth=br;c.strokeStyle=stil;c.stroke()}
  return{
   bauen:function(){fx=K.seite+4;fw=K.W-2*fx;fy=K.oben;fh=K.H-K.oben-K.unten;P=[];x0=x=fx+fw*.3;y0=y=fy+fh*.35;kopf=.4;knick=60;zeit=0;r=LX.rng(1911);P.push(x,y);for(var i=0;i<1500;i++)schritt()},
   tippen:function(px,py){finger=[px,py];frei=null},ziehen:function(px,py){finger=[px,py]},los:function(t,tipp){if(tipp)frei=t+4.5;else finger=null},
   bild:function(t){var c=K.ctx;if(frei!==null&&t>frei){finger=null;frei=null}if(t1===null)t1=t;var dt=Math.max(0,Math.min(.05,t-t1));t1=t;
    if(!LX.ruhig||finger){rest+=dt*(finger?120:62)/SCHR;while(rest>=1){schritt();rest--}}
    var n=P.length/2,B=36;c.lineCap='round';c.lineJoin='round';
    for(var a=0;a<n-1;a+=B){var b=Math.min(n-1,a+B),al=Math.min(1,(a+B)/700);
      c.globalAlpha=al;zug(c,Math.min(b,a+3),b,9.5,LX.T.g);zug(c,a,b,4.6,'rgb(140,104,56)');
      c.save();c.translate(-.7,-.7);zug(c,a,b,2.2,'rgb(222,178,104)');c.translate(-.35,-.35);zug(c,a,b,.8,'rgba(255,244,214,.9)');c.restore()}
    c.globalAlpha=1;
    // der Faden: die Spitze der Linie
    c.shadowColor=LX.rgba(LX.ROT,.9);c.shadowBlur=16*K.D;c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(x,y,3.4,0,7);c.fill();c.shadowBlur=0;
    // der Anfang, den sie meidet
    c.strokeStyle=LX.rgba(LX.ELF,.45);c.lineWidth=.8;c.beginPath();c.arc(x0,y0,6,0,7);c.stroke()}}}});
})();

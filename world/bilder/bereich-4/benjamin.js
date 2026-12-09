// Walter Benjamin: die Konstellation. Verstreute Bruchstücke; für einen Augenblick verbinden sich einige zu einem Sternbild und werden lesbar.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'benjamin',wer:'Walter Benjamin',titel:'Die Konstellation',
 fuss:'Bruchstücke liegen verstreut, jedes für sich. Dann verbinden sich einige durch feine Linien zu einem Sternbild und leuchten kurz auf. Das Vergangene liegt nicht einfach bereit. Es wird in einem bestimmten Augenblick lesbar, und der geht vorüber. Antippen lässt eine andere Verbindung aufscheinen.',
 neu:function(K){var F,t0=null,B=[],kette=[],ks=null,tipp=null,N=34;
  function neu(t,x,y){var i,start=0,d,best=1e9;if(x!==undefined){for(i=0;i<N;i++){d=Math.pow(B[i].x-x,2)+Math.pow(B[i].y-y,2);if(d<best){best=d;start=i}}}else start=(Math.random()*N)|0;
    kette=[start];var n=5+((Math.random()*3)|0);while(kette.length<n){var l=B[kette[kette.length-1]],bi=-1;best=1e9;for(i=0;i<N;i++){if(kette.indexOf(i)>=0)continue;d=Math.pow(B[i].x-l.x,2)+Math.pow(B[i].y-l.y,2);if(d<F.m*F.m*.012)continue;d*=.6+Math.random();if(d<best){best=d;bi=i}}if(bi<0)break;kette.push(bi)}ks=t}
  return{bauen:function(){F=LX.feld(K);var r=LX.rng(12),i,j,q=0;B=[];while(B.length<N&&q++<4000){var x=F.x0+F.w*(.05+r()*.9),y=F.y0+F.h*(.05+r()*.9),ok=true;for(j=0;j<B.length;j++)if(Math.pow(x-B[j].x,2)+Math.pow(y-B[j].y,2)<F.m*F.m*.011)ok=false;if(!ok)continue;var P=[],n=3+(r()*3|0),g=5+r()*8;for(i=0;i<n;i++){var a=i/n*6.283+r()*.8;P.push([Math.cos(a)*g*(.6+r()*.5),Math.sin(a)*g*(.6+r()*.5)])}B.push({x:x,y:y,P:P,ton:r(),ph:r()*6,rot:r()*6})}N=B.length;kette=[];ks=null},
   tippen:function(x,y){tipp=[x,y]},los:function(){},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;if(tipp){neu(t,tipp[0],tipp[1]);tipp=null}else if(ks===null?t-t0>.4:t-ks>5.6)neu(t);
    var u=ks===null?9:t-ks,zug=LX.ruhig?1:Math.min(1,u/1.7),hell=ks===null?0:(LX.ruhig?1:ease(u/1.2)*(1-ease((u-3.9)/1.4)));
    // Linien des Sternbilds
    if(kette.length>1&&hell>0){c.strokeStyle=LX.rgba(LX.ROT,.95*hell);c.lineWidth=1;c.beginPath();var L=(kette.length-1)*zug;for(i=0;i<kette.length-1&&i<L;i++){var a=B[kette[i]],b=B[kette[i+1]],f=Math.min(1,L-i);c.moveTo(a.x,a.y);c.lineTo(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f)}c.stroke()}
    B.forEach(function(b,n){var k=kette.indexOf(n),an=k>=0&&k<=(kette.length-1)*zug+.01?hell:0,x=b.x+Math.sin(t*.13+b.ph)*2,y=b.y+Math.cos(t*.11+b.ph)*2;
      if(an>0)LX.schein(c,x,y,22,LX.ROT,.3*an);
      c.save();c.translate(x,y);c.rotate(b.rot+Math.sin(t*.07+b.ph)*.15);c.beginPath();b.P.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.closePath();
      c.fillStyle=LX.rgba(b.ton<.2?LX.GOLD:LX.ELF,(b.ton<.2?.5:.16+b.ton*.22)*(1-an)+an*.0);c.fill();if(an>0){c.fillStyle=LX.rgba(LX.ROT,an);c.fill()}c.restore()});
    LX.etikett(K,hell>.5?'Jetzt lesbar':'Bruchstücke',Math.abs(hell-.5)*2)}}}});
})();

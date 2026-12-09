// Donna Haraway: vom eigenen Ort aus sehen. Ein Feld aus Stäben auf einer Platte; von oben ein Raster, von einem Standort aus eine Ansicht mit Tiefe.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'haraway',wer:'Donna Haraway',titel:'Vom eigenen Ort aus sehen',
 fuss:'Ein Feld aus Stäben, von oben gesehen ein gleichmässiges Raster. Antippen setzt einen Standort: Der Blick senkt sich dorthin, die Stäbe bekommen Höhe, werfen Schatten und verdecken einander. Jeder Standort gibt eine andere Ansicht.',
 neu:function(K){var F,az=0,el=1.5708,zaz=0,zel=1.5708,tl=null,naechste=null,zur=null,sx0=0,sy0=-1,N=6,r=LX.rng(12),HO=[],i;
  for(i=0;i<N*N;i++)HO.push(.55+r()*.75);
  function stand(dx,dy,t){var l=Math.sqrt(dx*dx+dy*dy)||1;sx0=dx/l;sy0=dy/l;zaz=Math.atan2(sx0,-sy0)+.3;var d=zaz-az;while(d>Math.PI){zaz-=6.2832;d=zaz-az}while(d<-Math.PI){zaz+=6.2832;d=zaz-az}zel=.62;zur=t+13;naechste=t+14.7}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(x,y){this.lp=[x,y]},los:function(t,tipp){if(tipp&&this.lp)this.tp=this.lp},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;
    if(this.tp){var q=this.tp;this.tp=null;stand(q[0]-F.cx,-(q[1]-F.cy),t)}
    if(!LX.ruhig&&t>naechste){var w=LX.hash(t,3)*6.28;stand(Math.cos(w),Math.sin(w),t)}
    if(zur!==null&&t>zur){zur=null;zel=1.5708;zaz=Math.round(az/1.5708)*1.5708}
    if(LX.ruhig){zel=.5;zaz=.6}var k=Math.min(1,dt*1.12);az+=(zaz-az)*k;el+=(zel-el)*k;
    var hell=LX.thema==='hell',sc=F.m/9.6,ca=Math.cos(az),sa=Math.sin(az),se=Math.sin(el),ce=Math.cos(el),cx=F.cx,cy=F.cy+ce*sc*.6,tief=ease(1-(el-.62)/.95);
    function pr(x,y,z){return[cx+sc*(x*ca+y*sa),cy-sc*((-x*sa+y*ca)*se+z*ce)]}
    // Platte
    var E=[[-3.6,-3.6],[3.6,-3.6],[3.6,3.6],[-3.6,3.6]].map(function(p){return pr(p[0],p[1],0)}),pf=function(){E.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.closePath()};
    
    // Standort: Marke am Rand der Platte, Faden zur Mitte
    var st=pr(sx0*3.25,sy0*3.25,0),mi=pr(0,0,0);if(zur!==null||tief>.02){var fa=Math.max(tief,zur!==null?1:0);c.beginPath();c.moveTo(st[0],st[1]);c.lineTo(mi[0],mi[1]);c.strokeStyle=LX.rgba(LX.ROT,.5*fa);c.lineWidth=1;c.setLineDash([2,4]);c.stroke();c.setLineDash([]);
      c.beginPath();c.ellipse(st[0],st[1],5,5*Math.max(.3,se),0,0,6.3);c.strokeStyle=LX.rgba(LX.ROT,.95*fa);c.lineWidth=1.3;c.stroke();c.beginPath();c.ellipse(st[0],st[1],1.6,1.6*Math.max(.3,se),0,0,6.3);c.fillStyle=LX.rgba(LX.ROT,fa);c.fill()}
    // Stäbe: von hinten nach vorn
    var S=[],i,j;for(j=0;j<N;j++)for(i=0;i<N;i++){var x=(i-(N-1)/2)*1.06,y=(j-(N-1)/2)*1.06;S.push({x:x,y:y,h:HO[j*N+i]*1.15,d:-x*sa+y*ca})}S.sort(function(a,b){return b.d-a.d});
    var LXd=-.62,LYd=.5,rr=.17,rx=sc*rr,ry=rx*se,lr=(LXd*ca+LYd*sa);
    c.save();c.shadowColor=LX.schf(hell?.5:.3);c.shadowBlur=3*K.D;c.shadowOffsetX=6000*K.D;c.translate(-6000,0);c.lineCap='round';c.lineWidth=rx*1.7;c.strokeStyle='#000';c.beginPath();
    S.forEach(function(s){var a=pr(s.x,s.y,0),b=pr(s.x-LXd*s.h*.8,s.y-LYd*s.h*.8,0);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])});c.stroke();c.restore();
    S.forEach(function(s){var b=pr(s.x,s.y,0),o=pr(s.x,s.y,s.h),g=c.createLinearGradient(b[0]-rx,0,b[0]+rx,0),li=.62-.3*lr,re=.62+.3*lr,f=function(v){v=Math.max(0,Math.min(1.1,v))*(hell?1:.86);return 'rgb('+(236*v|0)+','+(228*v|0)+','+(210*v|0)+')'};
      g.addColorStop(0,f(li));g.addColorStop(.5,f(.86));g.addColorStop(1,f(re));c.fillStyle=g;c.beginPath();c.moveTo(b[0]-rx,o[1]);c.lineTo(b[0]-rx,b[1]);c.ellipse(b[0],b[1],rx,ry,0,Math.PI,0,true);c.lineTo(b[0]+rx,o[1]);c.closePath();c.fill();
      c.beginPath();c.ellipse(o[0],o[1],rx,ry,0,0,6.3);c.fillStyle=f(1.06);c.fill();c.strokeStyle='rgba(60,46,30,.22)';c.lineWidth=.5;c.stroke()});
    LX.etikett(K,tief>.5?'Von hier':'Von oben',Math.abs(tief-.5)*2)}}}});
})();

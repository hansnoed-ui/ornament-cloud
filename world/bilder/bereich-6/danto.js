// Arthur Danto: zwei gleiche Dinge. Zwei gleiche Würfel; um einen liegt ein Geflecht aus Wissen und Geschichte.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'danto',wer:'Arthur Danto',titel:'Zwei gleiche Dinge vergleichen',
 fuss:'Zwei Würfel, fürs Auge gleich. Um den einen liegt ein feines Geflecht: was man über ihn weiss, wo er steht, was vor ihm gemacht wurde. Dieses Geflecht sieht man dem Ding nicht an, und doch macht es den Unterschied zwischen einem Kunstwerk und einem blossen Gegenstand. Antippen legt das Geflecht um den anderen Würfel.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,re=false,um=-9,N=[];
  function wuerfel(c,x,y,s){var h=s*.5,P=[[x,y-s],[x+s*.87,y-h],[x+s*.87,y+h],[x,y+s],[x-s*.87,y+h],[x-s*.87,y-h]];
   function fl(a,al){c.fillStyle=LX.rgba(LX.ELF,al);c.beginPath();c.moveTo(a[0][0],a[0][1]);for(var i=1;i<a.length;i++)c.lineTo(a[i][0],a[i][1]);c.closePath();c.fill()}
   fl([P[0],P[1],[x,y],P[5]],.3);fl([P[5],[x,y],P[3],P[4]],.16);fl([[x,y],P[1],P[2],P[3]],.07);
   c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=1.3;c.lineJoin='round';c.beginPath();c.moveTo(P[0][0],P[0][1]);for(var i=1;i<6;i++)c.lineTo(P[i][0],P[i][1]);c.closePath();c.moveTo(P[5][0],P[5][1]);c.lineTo(x,y);c.lineTo(P[1][0],P[1][1]);c.moveTo(x,y);c.lineTo(P[3][0],P[3][1]);c.stroke()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(64);N=[];for(var i=0;i<11;i++)N.push({a:i/11*6.283+z()*.3,d:1.75+z()*.9,w:z()*6.3})},tippen:function(){},
   los:function(t,tipp){if(tipp){re=!re;um=t;hin=t;nz=t+10}},
   bild:function(t){var c=K.ctx,i;if(t0===null){t0=t;nz=t+7}var tt=LX.ruhig?3:Math.max(0,t-t0);if(!LX.ruhig&&t>nz){re=!re;um=t;nz=t+9}
    var s=Math.min(S*.1,F.w*.085),xl=F.x0+F.w*.27,xr=F.x0+F.w*.73,cy=F.cy,u=ease((t-um)/1.8);if(!re)u=1-u;if(um<0)u=re?1:0;var ein=LX.ruhig?1:ease(tt/2.4);
    var Q=[];for(i=0;i<N.length;i++){var n=N[i],lag=ease(Math.max(0,Math.min(1,(re?u:1-u)*1.5-i/N.length*.5))),uu=re?lag:1-lag,x0=LX.mix(xl,xr,uu),d=s*n.d*(1+.05*Math.sin(tt*.6+n.w));Q.push([x0+Math.cos(n.a+tt*.05)*d,cy+Math.sin(n.a+tt*.05)*d*.95,x0])}
    var wx=LX.mix(xl,xr,u);LX.schein(c,wx,cy,s*2.6,LX.GOLD,.16*ein);
    c.lineWidth=.9;for(i=0;i<Q.length;i++){var a=Q[i],b=Q[(i+1)%Q.length],d2=Q[(i+4)%Q.length],p=ease(ein*1.6-i/Q.length*.6);
     c.strokeStyle=LX.rgba(LX.GOLD,.5*p);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.strokeStyle=LX.rgba(LX.GOLD,.22*p);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(d2[0],d2[1]);c.stroke();
     c.strokeStyle=LX.rgba(LX.GOLD,.35*p);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(LX.mix(a[0],a[2],.55),LX.mix(a[1],cy,.55));c.stroke();c.fillStyle=LX.rgba(LX.GOLD,p);c.beginPath();c.arc(a[0],a[1],2.2,0,6.3);c.fill()}
    wuerfel(c,xl,cy,s);wuerfel(c,xr,cy,s);
    LX.etikett(K,t-hin<2.2?'Das Geflecht wechselt die Seite':(re?'Links ein Ding, rechts ein Kunstwerk':'Links ein Kunstwerk, rechts ein Ding'),1)}}}});
})();

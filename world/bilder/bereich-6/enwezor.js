// Okwui Enwezor: fünf Plattformen. Ein Punkt in der Mitte, vier weitere kommen dazu; das Netz rückt, die Mitte wandert an den Rand.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'enwezor',wer:'Okwui Enwezor',titel:'Die Ausstellung verteilen',
 fuss:'Am Anfang steht ein Punkt in der Mitte: die grosse Ausstellung an ihrem angestammten Ort. Dann leuchten weitere Orte auf, weit voneinander entfernt, und Linien verbinden sie. Das Bild rückt nach, bis das ganze Netz Platz hat. Der erste Punkt ist nun einer von fünf und steht am Rand. Antippen öffnet die nächste Plattform.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,n=1,ox=0,oy=0,G=[0,0,0,0,0],R=[[0,0],[.55,-.25],[.75,.38],[.22,.6],[.95,-.55]];
  function mehr(t){if(n>=5){n=1;G=[t,0,0,0,0]}else{G[n]=t;n++}}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},
   los:function(t,tipp){if(tipp){mehr(t);nz=t+(n>=5?8:3.4);hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(t0===null){t0=t;G[0]=t;nz=t+2.2;if(LX.ruhig){n=5;G=[t-9,t-9,t-9,t-9,t-9]}}
    var aus=1;if(!LX.ruhig){if(n<5&&t>nz){mehr(t);nz=t+(n>=5?8:3.2)}else if(n>=5){aus=1-ease((t-(nz-1.2))/1.2);if(t>nz){mehr(t);nz=t+2.6}}}
    var mx=0,my=0;for(i=0;i<n;i++){mx+=R[i][0];my+=R[i][1]}mx/=n;my/=n;if(LX.ruhig){ox=mx;oy=my}else{ox+=(mx-ox)*.03;oy+=(my-oy)*.03}
    var m=Math.min(S*.5,F.w*.46),P=[];for(i=0;i<5;i++)P.push([F.cx+(R[i][0]-ox)*m,F.cy+(R[i][1]-oy)*m*.8]);
    c.strokeStyle=LX.rgba(LX.ELF,.12);c.lineWidth=1;c.beginPath();c.arc(F.cx,F.cy,5,0,6.3);c.moveTo(F.cx-11,F.cy);c.lineTo(F.cx+11,F.cy);c.moveTo(F.cx,F.cy-11);c.lineTo(F.cx,F.cy+11);c.stroke();
    for(i=1;i<n;i++)for(j=0;j<i;j++){var p=ease((t-G[i]-.3-j*.15)/1.2)*aus;if(p<=0)continue;c.strokeStyle=LX.rgba(LX.GOLD,.5*aus);c.lineWidth=1;c.beginPath();c.moveTo(P[i][0],P[i][1]);c.lineTo(LX.mix(P[i][0],P[j][0],p),LX.mix(P[i][1],P[j][1],p));c.stroke()}
    for(i=0;i<n;i++){var a=(i?aus:1)*ease((t-G[i])/.6),neu=Math.max(0,1-(t-G[i])/2.5),x=P[i][0],y=P[i][1];LX.schein(c,x,y,16+neu*22,i===n-1?LX.GOLD:LX.ELF,(.3+neu*.5)*a);
     c.fillStyle=LX.rgba(i===0?LX.ELF:LX.GOLD,a);c.beginPath();c.arc(x,y,i===0?4.5:3.6,0,6.3);c.fill();if(neu>0){c.strokeStyle=LX.rgba(LX.GOLD,neu*a);c.lineWidth=1.2;c.beginPath();c.arc(x,y,6+(1-neu)*20,0,6.3);c.stroke()}
     c.font='300 11px "IBM Plex Mono",monospace';c.textAlign='left';c.fillStyle=LX.rgba(LX.ELF,.7*a);c.fillText(String(i+1),x+9,y-8)}
    LX.etikett(K,t-hin<2.2?(n===1?'Wieder ein Punkt in der Mitte':'Plattform '+n+' ist offen'):(n<5?'Plattform '+n+' von 5':'Fünf Plattformen, keine Mitte'),1)}}}});
})();

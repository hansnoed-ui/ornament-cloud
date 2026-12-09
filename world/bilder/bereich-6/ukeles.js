// Mierle Laderman Ukeles: jedem die Hand geben. Ein Faden geht von Punkt zu Punkt; jeder berührte Punkt leuchtet, eine Zahl zählt mit.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'ukeles',wer:'Mierle Laderman Ukeles',titel:'Jedem die Hand geben',
 fuss:'Jeder Punkt steht für hundert Menschen, die eine Stadt sauber halten. Ein Faden geht von einem zum nächsten, fast ein Jahr lang, durch alle Bezirke. Bei jedem bleibt er kurz: ein Handschlag, ein Dank. Am Ende sind es über 8500. Es entsteht kein Ding; das Werk ist, dass jemand gemeint ist. Antippen gibt die nächste Hand.',
 neu:function(K){var F,P=[],t0=null,hin=-9,extra=0,N=85,DT=.27;
  function bau(){var r=LX.rng(61),Z=[],i,k;P=[];for(k=0;k<9;k++)Z.push([.14+.72*((k%3)+.5+(r()-.5)*.5)/3,.1+.8*((Math.floor(k/3))+.5+(r()-.5)*.5)/3]);
   for(i=0;i<N;i++){k=Math.floor(i/N*9);var a=r()*6.28,d=Math.sqrt(r())*.1;P.push([F.x0+F.w*(Z[k][0]+Math.cos(a)*d),F.y0+F.h*(Z[k][1]+Math.sin(a)*d*F.w/F.h)])}
   // innerhalb jedes Bezirks nach Nähe ordnen
   for(k=0;k<9;k++){var a0=Math.floor(k*N/9),a1=Math.floor((k+1)*N/9);for(i=a0;i<a1-1;i++){var b=i+1,bd=1e9;for(var j=i+1;j<a1;j++){var dd=Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]);if(dd<bd){bd=dd;b=j}}var s=P[i+1];P[i+1]=P[b];P[b]=s}}}
  return{bauen:function(){F=LX.feld(K);bau()},tippen:function(){},los:function(t,tipp){if(tipp){extra+=1;hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=Math.max(0,t-t0),u=LX.ruhig?N*.7:tt/DT+extra;if(u>N+14){t0=t;extra=0;u=0}var n=Math.min(N,Math.floor(u)),f=Math.min(1,u-n);
    // alle Punkte, still
    c.fillStyle=LX.rgba(LX.ELF,.34);c.beginPath();for(i=n;i<N;i++){c.moveTo(P[i][0]+2,P[i][1]);c.arc(P[i][0],P[i][1],2,0,6.3)}c.fill();
    // der Faden
    if(n>0){c.strokeStyle=LX.rgba(LX.ROT,.75);c.lineWidth=1.1;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(P[0][0],P[0][1]);for(i=1;i<n;i++)c.lineTo(P[i][0],P[i][1]);if(n<N){var e=ease(f);c.lineTo(LX.mix(P[n-1][0],P[n][0],e),LX.mix(P[n-1][1],P[n][1],e))}c.stroke()}
    // berührte Punkte leuchten
    for(i=0;i<n;i++){var alt=u-i,gl=Math.max(.0,1-alt/6);if(gl>0)LX.schein(c,P[i][0],P[i][1],9+8*gl,LX.GOLD,.5*gl)}
    c.fillStyle=LX.rgba(LX.GOLD,.95);c.beginPath();for(i=0;i<n;i++){c.moveTo(P[i][0]+2.6,P[i][1]);c.arc(P[i][0],P[i][1],2.6,0,6.3)}c.fill();
    if(n>0&&n<=N){var q=P[n-1],ha=t-hin;if(ha<1.6){c.strokeStyle=LX.rgba(LX.GOLD,.9*(1-ha/1.6));c.lineWidth=1.6;c.beginPath();c.arc(q[0],q[1],6+ha*22,0,6.3);c.stroke()}}
    LX.etikett(K,t-hin<2.2?'«Danke» · '+Math.min(8500,n*100)+' Hände':n>=N?'Über 8500 Hände':n*100+' von 8500 Händen',1)}}}});
})();

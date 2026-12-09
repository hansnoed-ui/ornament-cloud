// Tehching Hsieh: jede Stunde stempeln. Ein Zeiger läuft; zu jeder vollen Stunde fällt ein Stempel ins Raster.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'hsieh',wer:'Tehching Hsieh',titel:'Jede Stunde stempeln',
 fuss:'Der Zeiger läuft, und zu jeder vollen Stunde fällt ein Stempel ins Raster, vierundzwanzig je Zeile. Vom April 1980 bis April 1981 stempelte der Künstler in seinem Atelier jede Stunde eine Stechkarte, Tag und Nacht, ein Jahr lang: 8760 Mal. Er konnte nie länger als eine Stunde schlafen. Einige Male verpasste er die Uhr; die Felder blieben leer. Antippen stempelt von Hand.',
 neu:function(K){var F,S,u,MR,tl=null,tt=0,hin=-9,ex=0,HA={},ln=0,gb=-9,P=1.15;
  function fehlt(k){return !HA[k]&&LX.hash(k,7)<.018}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);u=F.w/24;MR=Math.max(2,Math.floor(F.h*.42/(u*1.3)))},
   tippen:function(){},los:function(t,tipp){if(tipp){ex++;HA[Math.floor(tt/P)+ex-1]=true;hin=t}},
   bild:function(t){var c=K.ctx,i,k;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=P*52.5;else tt+=dt;
    var n=Math.floor(tt/P)+ex,fr=(tt/P)%1;if(n!==ln){ln=n;gb=tt}
    var ux=F.cx,uy=F.y0+F.h*.21,r=Math.min(F.h*.16,F.w*.2),an=-1.5708+fr*6.2832;
    c.strokeStyle=LX.rgba(LX.ELF,.5);c.lineWidth=1.2;c.beginPath();c.arc(ux,uy,r,0,6.3);c.stroke();c.lineCap='round';
    c.strokeStyle=LX.rgba(LX.ELF,.6);c.lineWidth=1;c.beginPath();for(i=0;i<12;i++){var ta=i*.5236,r1=i%3?r*.9:r*.84;c.moveTo(ux+Math.cos(ta)*r1,uy+Math.sin(ta)*r1);c.lineTo(ux+Math.cos(ta)*r*.97,uy+Math.sin(ta)*r*.97)}c.stroke();
    for(i=1;i<9;i++){c.strokeStyle=LX.rgba(LX.ROT,.05*(9-i)/4);c.lineWidth=r*.5;c.lineCap='butt';c.beginPath();c.arc(ux,uy,r*.52,an-i*.09,an);c.stroke()}c.lineCap='round';
    c.strokeStyle=LX.rgba(LX.ROT,1);c.lineWidth=2.2;c.beginPath();c.moveTo(ux,uy);c.lineTo(ux+Math.cos(an)*r*.8,uy+Math.sin(an)*r*.8);c.stroke();c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(ux,uy,3,0,6.3);c.fill();
    var bl=Math.max(0,1-(tt-gb)/.5);if(bl>0)LX.schein(c,ux,uy-r,r*.5,LX.GOLD,.8*bl);
    c.fillStyle=LX.rgba(LX.ELF,.85);c.font='300 12px "IBM Plex Mono",monospace';c.textAlign='center';c.textBaseline='middle';var nn=n%8760;c.fillText('STUNDE '+('000'+nn).slice(-4)+' / 8760',ux,uy+r+18);c.textAlign='start';c.textBaseline='alphabetic';
    // Raster
    var yG=F.y0+F.h*.56,z0=Math.max(0,Math.floor((n-1)/24)-MR+1),pit=u*1.3;
    function ort(k){return[F.x0+(k%24+.5)*u,yG+(Math.floor(k/24)-z0+.5)*pit]}
    c.fillStyle=LX.rgba(LX.ROT,.85);c.beginPath();for(k=z0*24;k<n-1;k++){if(fehlt(k))continue;var o=ort(k),jy=(LX.hash(k,3)-.5)*2;c.rect(o[0]-u*.28,o[1]-u*.42+jy,u*.56,u*.84)}c.fill();
    c.fillStyle=LX.rgba(LX.ELF,.3);c.beginPath();for(k=z0*24;k<n-1;k++)if(fehlt(k)){var o2=ort(k);c.moveTo(o2[0]+1.4,o2[1]);c.arc(o2[0],o2[1],1.4,0,6.3)}c.fill();
    if(n>0&&!fehlt(n-1)){var p=ease((tt-gb)/.35),z=ort(n-1),x=LX.mix(ux,z[0],p),y=LX.mix(uy+r,z[1],p),gl=Math.max(0,1-(tt-gb)/1.4);c.fillStyle=LX.rgba(LX.ROT,.85);c.fillRect(x-u*.28,y-u*.42,u*.56,u*.84);if(gl>0){c.fillStyle=LX.rgba(LX.GOLD,gl);c.fillRect(x-u*.28,y-u*.42,u*.56,u*.84);LX.schein(c,x,y,u*1.6,LX.GOLD,.7*gl)}}
    LX.etikett(K,t-hin<2.2?'Von Hand gestempelt':'Tag '+(Math.floor(nn/24)+1)+' von 365',1)}}}});
})();

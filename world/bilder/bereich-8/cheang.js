// Shu Lea Cheang: ein Jahr lang im Netz erzählen. Fenster öffnen sich und verknüpfen sich, ein Zeiger geht durch zwölf Monate.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'cheang',wer:'Shu Lea Cheang',titel:'Ein Jahr lang im Netz erzählen',
 fuss:'Ein Fenster öffnet sich, dann das nächste, und jedes ist mit den anderen verknüpft. 1998 und 1999 baute die Künstlerin für ein Museum in New York eine Arbeit, die nur im Netz stattfand und ein Jahr lang wuchs. Sie umkreiste einen wahren Fall von Gewalt gegen einen jungen trans Mann. Niemand sah je alles auf einmal. Antippen öffnet das nächste Fenster.',
 neu:function(K){var F,S,tl=null,tt=0,off=0,hin=-9,W=[],ZT=[],i;for(i=0;i<12;i++)ZT.push(.5+i*1.8);
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(8);W=[];for(var i=0;i<12;i++){var w=F.w*(.26+.1*z()),h=F.h*(.12+.05*z()),sx=(i%3)/3+z()*.2,sy=(Math.floor(i*5/3)%4)/4+z()*.14;W.push({x:F.x0+Math.min(1,sx)*(F.w-w),y:F.y0+Math.min(1,sy)*(F.h-h),w:w,h:h,l:[.5+z()*.4,.3+z()*.5,.4+z()*.4]})}},
   tippen:function(){},
   los:function(t,tipp){if(!tipp)return;var z=(tt+off)%29,i;hin=t;for(i=0;i<12;i++)if(z<ZT[i]){off+=ZT[i]-z;return}off+=29-z},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=23;else tt+=dt;
    var z=(tt+off)%29,A=1-ease((z-26)/2),k=0;
    for(i=0;i<12;i++){var w=W[i],p=ease((z-ZT[i])/.5);if(p<=0)continue;k=i+1;var mx=w.x+w.w/2,my=w.y+w.h/2,neu=Math.max(0,1-(z-ZT[i])/1.6);
      c.save();c.translate(mx,my);c.scale(p,p);c.translate(-w.w/2,-w.h/2);c.fillStyle=LX.rgba(LX.T.gr,.84*A);c.fillRect(0,0,w.w,w.h);
      c.strokeStyle=LX.rgba(LX.ELF,.5*A);c.lineWidth=1;c.strokeRect(.5,.5,w.w-1,w.h-1);if(neu>0){c.strokeStyle=LX.rgba(LX.GOLD,neu*A);c.lineWidth=1.6;c.strokeRect(.5,.5,w.w-1,w.h-1)}
      c.strokeStyle=LX.rgba(LX.ELF,.3*A);c.lineWidth=1;c.beginPath();c.moveTo(0,13);c.lineTo(w.w,13);c.stroke();for(j=0;j<3;j++){c.fillStyle=LX.rgba(LX.ELF,.45*A);c.beginPath();c.arc(8+j*7,6.5,1.6,0,6.3);c.fill()}
      var g=ease((z-ZT[i]-.4)/1.3);c.strokeStyle=LX.rgba(LX.ROT,.75*A);c.lineWidth=2;c.lineCap='round';for(j=0;j<3;j++){var ly=13+(w.h-13)*(j+1)/4;c.beginPath();c.moveTo(9,ly);c.lineTo(9+(w.w-18)*w.l[j]*g,ly);c.stroke()}c.restore()}
    function mitte(i){return[W[i].x+W[i].w/2,W[i].y+W[i].h/2]}
    for(i=1;i<k;i++){var a=mitte(i-1),b=mitte(i),p2=ease((z-ZT[i])/.6);c.strokeStyle=LX.rgba(LX.ROT,.4*A);c.lineWidth=1.1;c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(a[0],b[1],LX.mix(a[0],b[0],p2),LX.mix(a[1],b[1],p2));c.stroke();c.fillStyle=LX.rgba(LX.ROT,.9*A);c.beginPath();c.arc(a[0],a[1],2.2,0,6.3);c.fill()}
    // Zeiger
    var ziel=Math.min(11,k),von=Math.max(0,ziel-1),u=k>=12?1:ease((z-(k?ZT[k-1]:-1.3)-.5)/1.2),A1=mitte(von),B1=mitte(ziel),px=LX.mix(A1[0],B1[0],u),py=LX.mix(A1[1],B1[1],u);
    if(k>0&&z-ZT[k-1]<.6)LX.schein(c,mitte(k-1)[0],mitte(k-1)[1],22,LX.GOLD,.8*(1-(z-ZT[k-1])/.6)*A);
    c.save();c.translate(px,py);c.fillStyle=LX.rgba(LX.ELF,A);c.strokeStyle=LX.rgba(LX.T.gr,A);c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.lineTo(0,15);c.lineTo(4,11.5);c.lineTo(7,17.5);c.lineTo(9.4,16.3);c.lineTo(6.5,10.5);c.lineTo(11,10.5);c.closePath();c.fill();c.stroke();c.restore();
    LX.etikett(K,t-hin<2.2?'Ein Fenster mehr: Monat '+Math.max(1,k):(k?'Monat '+k+' von 12':'Ein Jahr beginnt'),1)}}}});
})();

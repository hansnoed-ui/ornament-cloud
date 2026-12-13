// Vilém Flusser: gegen das Programm spielen. Der Apparat füllt sein Raster; ein Punkt fällt daneben, eine Linie beginnt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'flusser',wer:'Vilém Flusser',titel:'Gegen das Programm spielen',
 fuss:'Aus einem Kasten fallen Punkte in ein festes Raster: Der Apparat arbeitet sein Programm ab. Der Philosoph beschrieb so die Kamera. In ihr steckt schon, welche Bilder möglich sind, und wer nur abdrückt, erfüllt das Programm. Neu wird ein Bild erst, wenn jemand gegen das Programm spielt. Dann fällt ein Punkt daneben, und eine Linie beginnt, die das Raster nicht kennt. Antippen setzt einen Punkt daneben.',
 neu:function(K){var F,S,u,gy,tl=null,tt=0,z0=0,hin=-9,D=[],saat=3,au=[false,false],NX=7,NY=5;
  function daneben(t){var z=LX.rng(saat++),li=saat%2===0,x=F.cx+(li?-1:1)*(NX/2*u+u*(.5+z()*.5)),y=gy+(.1+z()*.8)*NY*u,P=[[x,y]],a=(li?3.14:0)+(z()-.5)*1.4,sx=x,sy=y;
   for(var i=0;i<120;i++){a+=(z()-.5)*.42;var nx=sx+Math.cos(a)*3.2,ny=sy+Math.sin(a)*3.2;if(nx<F.x0+8||nx>F.x0+F.w-8||ny<F.y0+F.h*.3||ny>F.y0+F.h-8){a=Math.atan2(F.y0+F.h*.86-sy,F.cx-sx)+(z()-.5)*.9;nx=sx+Math.cos(a)*3.2;ny=sy+Math.sin(a)*3.2}
     var dx=nx-F.cx,dy=ny-(gy+NY*u/2);if(Math.abs(dx)<NX*u/2+9&&Math.abs(dy)<NY*u/2+9){a=Math.atan2(sy-(gy+NY*u/2),sx-F.cx)+(z()-.5)*1.6;nx=sx+Math.cos(a)*3.2;ny=sy+Math.sin(a)*3.2}sx=nx;sy=ny;P.push([sx,sy])}
   for(var r=0;r<4;r++)for(i=1;i<P.length-1;i++){P[i]=[(P[i-1][0]+2*P[i][0]+P[i+1][0])/4,(P[i-1][1]+2*P[i][1]+P[i+1][1])/4]}D.push({P:P,g:tt});if(D.length>6)D.shift();hin=t}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);u=Math.min(F.w*.086,F.h*.1);gy=F.y0+F.h*.34;D=[]},
   tippen:function(){},los:function(t,tipp){if(tipp)daneben(t)},
   bild:function(t){var c=K.ctx,i,k;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=16;else tt+=dt;
    var z=tt-z0;if(z>21.5){z0=tt;z=0;au=[false,false]}if(!LX.ruhig){if(z>4.5&&!au[0]){au[0]=true;daneben(t)}if(z>11.5&&!au[1]){au[1]=true;daneben(t)}}
    var A=1-ease((z-19)/2),bw=u*3.3,bh=u*1.7,bx=F.cx-bw/2,by=F.y0+F.h*.04,n=0;
    // Apparat
    c.fillStyle=LX.rgba(LX.ELF,.92);c.beginPath();if(c.roundRect)c.roundRect(bx,by,bw,bh,5);else c.rect(bx,by,bw,bh);c.fill();c.fillRect(F.cx-u*.3,by+bh-1,u*.6,u*.3);
    c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(F.cx,by+bh*.5,bh*.3,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.ROT,.9);c.lineWidth=1.5;c.beginPath();c.arc(F.cx,by+bh*.5,bh*.19,0,6.3);c.stroke();
    c.fillStyle=LX.rgba(LX.GOLD,.6+.4*Math.sin(tt*2.4));c.beginPath();c.arc(bx+bw-u*.38,by+u*.36,2.2,0,6.3);c.fill();
    var ay=by+bh+u*.3;
    for(k=0;k<NX*NY;k++){var p=ease((z-.5-k*.42)/.5);if(p<=0)break;n=k+1;var x=F.cx+(k%NX-(NX-1)/2)*u,y=gy+(Math.floor(k/NX)+.5)*u;c.fillStyle=LX.rgba(LX.ELF,.85*A*Math.min(1,p*2));c.beginPath();c.arc(LX.mix(F.cx,x,p),LX.mix(ay,y,p),u*.17,0,6.3);c.fill()}
    c.lineCap='round';c.lineJoin='round';
    for(i=0;i<D.length;i++){var d=D[i],ag=tt-d.g,p2=ease(ag/.5),m=Math.max(1,Math.min(d.P.length,Math.floor((ag-.5)*15))),al=i===D.length-1?1:.55,o=d.P[0];
      if(m>1){c.strokeStyle=LX.rgba(LX.ROT,.95*al);c.lineWidth=1.9;c.beginPath();c.moveTo(o[0],o[1]);for(k=1;k<m;k++)c.lineTo(d.P[k][0],d.P[k][1]);c.stroke();if(m<d.P.length)LX.schein(c,d.P[m-1][0],d.P[m-1][1],12,LX.ROT,.9)}
      var gx=LX.mix(F.cx,o[0],p2),gyy=LX.mix(ay,o[1],p2);LX.schein(c,gx,gyy,16,LX.GOLD,.7*al);c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(gx,gyy,u*.19,0,6.3);c.fill()}
    LX.etikett(K,t-hin<2.4?'Daneben: nicht vorgesehen':(n<NX*NY?'Programm: Punkt '+Math.max(1,n)+' von '+NX*NY:'Programm erfüllt'),1)}}}});
})();

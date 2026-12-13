// Gotthard Günther: mehrere Zusammenhänge zugleich. Dieselbe Figur unter drei Feldern; in jedem gilt anderes.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'guenther',wer:'Gotthard Günther',titel:'Mehrere Zusammenhänge zugleich denken',
 fuss:'Sieben Punkte, immer dieselben. Darüber liegen drei durchscheinende Felder, jedes ein eigener Zusammenhang. Tritt eines nach vorn, sind andere Punkte gefüllt und andere leer: Was hier gilt, gilt dort nicht. Keines der Felder hat das letzte Wort, und die Figur bleibt, was sie ist. Antippen holt den nächsten Zusammenhang nach vorn.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,k=0,um=-9,M=[[1,0,1,0,1,0,1],[0,1,1,0,0,1,1],[1,1,0,1,0,0,0]];
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},
   los:function(t,tipp){if(tipp){k++;um=t;hin=t;nz=t+6.5}},
   bild:function(t){var c=K.ctx,i,j;if(t0===null){t0=t;nz=t+3.5}var tt=LX.ruhig?2:Math.max(0,t-t0);if(!LX.ruhig&&t>nz){k++;um=t;nz=t+5.5}
    var hell=LX.thema==='hell',FA=[LX.ROT,LX.GOLD,hell?[59,85,184]:[159,180,255]],u=LX.ruhig?1:ease((t-um)/1.3),a=k%3,v=(k+2)%3,R=Math.min(S*.3,F.w*.34),r=R*.55,cx=F.cx,cy=F.cy;
    for(j=0;j<3;j++){var w=j===a?u:(j===v?1-u:0),an=j*2.094-1.571+tt*.04,fx=cx+Math.cos(an)*R*.36,fy=cy+Math.sin(an)*R*.36,rr=R*(1+.04*w);
     c.fillStyle=LX.rgba(FA[j],.05+.13*w);c.beginPath();c.arc(fx,fy,rr,0,6.3);c.fill();c.strokeStyle=LX.rgba(FA[j],.3+.6*w);c.lineWidth=1+w*.8;c.beginPath();c.arc(fx,fy,rr,0,6.3);c.stroke();
     c.font='300 11px "IBM Plex Mono",monospace';c.textAlign='center';c.fillStyle=LX.rgba(FA[j],.5+.5*w);c.fillText(String(j+1),cx+Math.cos(an)*R*1.22,cy+Math.sin(an)*R*1.22+4)}
    for(i=0;i<7;i++){var x=i<6?cx+Math.cos(i/6*6.283)*r:cx,y=i<6?cy+Math.sin(i/6*6.283)*r:cy,f=LX.mix(M[v][i],M[a][i],u);
     c.strokeStyle=LX.rgba(LX.ELF,.2);c.lineWidth=1;if(i<6){c.beginPath();c.moveTo(x,y);c.lineTo(cx+Math.cos((i+1)/6*6.283)*r,cy+Math.sin((i+1)/6*6.283)*r);c.moveTo(x,y);c.lineTo(cx,cy);c.stroke()}}
    for(i=0;i<7;i++){var x2=i<6?cx+Math.cos(i/6*6.283)*r:cx,y2=i<6?cy+Math.sin(i/6*6.283)*r:cy,f2=LX.mix(M[v][i],M[a][i],u);
     c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(x2,y2,7,0,6.3);c.fill();if(f2>0){LX.schein(c,x2,y2,16,FA[a],.4*f2);c.fillStyle=LX.rgba(FA[a],f2);c.beginPath();c.arc(x2,y2,7*f2,0,6.3);c.fill()}c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=1.4;c.beginPath();c.arc(x2,y2,7,0,6.3);c.stroke()}
    LX.etikett(K,t-hin<2.2?'Anderer Zusammenhang, andere Werte':'Zusammenhang '+(a+1)+' von 3',1)}}}});
})();

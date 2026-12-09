// El Anatsui: ein Tuch ohne feste Form. Eine Fläche aus kleinen Metallplättchen wirft Falten; bei jeder Hängung fällt sie anders.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'anatsui',wer:'El Anatsui',titel:'Ein Tuch ohne feste Form',
 fuss:'Tausende flachgedrückte Flaschenverschlüsse, mit Kupferdraht aneinandergeheftet: hart im Einzelnen, weich im Ganzen. Das Tuch hat keine festgelegte Gestalt. Bei jeder Ausstellung wird es neu gerafft und gefaltet, und das Licht fällt anders auf die Kanten. Dieselben Plättchen, jedes Mal ein anderes Werk. Antippen hängt das Tuch neu.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,nz=0,um=-9,A=null,B=null,saat=12,NX=24,NY=18,C=[];
  function falten(){var z=LX.rng(saat++),W=[];for(var i=0;i<4;i++)W.push({kx:(z()-.5)*9,ky:(z()-.5)*7,p:z()*6.3,a:.5+z()*.7});return W}
  function hoehe(W,u,v,t){var h=0;for(var i=0;i<W.length;i++)h+=W[i].a*Math.sin(W[i].kx*u+W[i].ky*v+W[i].p+t*.12*(i%2?1:-1));return h}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!A){A=falten();B=A}var z=LX.rng(95),hell=LX.thema==='hell',PA=[LX.GOLD,LX.GOLD,hell?[150,34,52]:[176,44,64],LX.ROT,hell?[70,64,58]:[232,224,208],hell?[120,96,50]:[150,128,84]];C=[];for(var j=0;j<NY;j++)for(var i=0;i<NX;i++){var band=Math.floor((i+Math.sin(j*.7)*2.2)/4+j*.13)%3,k=z()<.62?(band===0?0:(band===1?2:5)):Math.floor(z()*PA.length);C.push(PA[k])}},tippen:function(){},
   los:function(t,tipp){if(tipp){A=B;B=falten();um=t;hin=t;nz=t+12}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null){tl=t;nz=t+9}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){tt+=dt;if(t>nz){A=B;B=falten();um=t;nz=t+11}}
    var w=um<0?1:ease((t-um)/3),W=F.w*.84,Hh=Math.min(F.h*.78,W*.9),x0=F.cx-W/2,y0=F.cy-Hh/2,cw=W/NX,ch=Hh/NY,e=.03;
    for(j=0;j<NY;j++)for(i=0;i<NX;i++){var u=i/(NX-1),v=j/(NY-1),h=LX.mix(hoehe(A,u,v,tt),hoehe(B,u,v,tt),w),hx=LX.mix(hoehe(A,u+e,v,tt),hoehe(B,u+e,v,tt),w)-h,hy=LX.mix(hoehe(A,u,v+e,tt),hoehe(B,u,v+e,tt),w)-h;
      var dx=hx/e,dy=hy/e,li=Math.max(.28,Math.min(1.5,.85+dx*.13-dy*.1)),x=x0+i*cw+h*cw*.55+dx*cw*.12,y=y0+j*ch+v*h*ch*.5+Math.abs(dx)*ch*.08+v*v*Math.sin(u*5+h)*ch*.6,col=C[j*NX+i],sx=Math.max(.35,1-Math.abs(dx)*.09);
      c.fillStyle='rgba('+Math.min(255,Math.round(col[0]*li))+','+Math.min(255,Math.round(col[1]*li))+','+Math.min(255,Math.round(col[2]*li))+',.95)';c.fillRect(x+cw*(1-sx)*.5,y,cw*.86*sx,ch*.84);
      if(li>1.22){c.fillStyle='rgba(255,255,255,'+((li-1.22)*1.3)+')';c.fillRect(x+cw*(1-sx)*.5,y,cw*.86*sx,ch*.84)}}
    LX.etikett(K,t-hin<2.4?'Neu gehängt':'Dieselben Plättchen, andere Falten',1)}}}});
})();

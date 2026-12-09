// Gilbert Simondon: dem Ziegel beim Werden zusehen. Vorbereiteter Lehm wird in eine Form gedrückt, drängt an die Wände und ordnet sich; die Form war nur die Grenze.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'simondon',wer:'Gilbert Simondon',titel:'Dem Ziegel beim Werden zusehen',
 fuss:'Ein offener Kasten und eine weiche Masse aus feinen Teilchen: Lehm, der gegraben, gewässert und geknetet wurde. Unter Druck drängt er bis an die Wände und ordnet sich von dort her. Der Kasten formt nicht, er setzt nur eine Grenze; die Form entsteht aus den Kräften im Lehm selbst. Wird der Kasten abgehoben, steht der Ziegel. Antippen drückt eine neue Portion hinein.',
 neu:function(K){var F,S,t0=null,hin=-9,P=[];
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(88),nx=26,ny=11,i,j;P=[];for(j=0;j<ny;j++)for(i=0;i<nx;i++){var u=(i+.5)/nx,v=(j+.5)/ny,rand=Math.min(u,1-u,1-v)*2;P.push({u:u,v:v,hx:.5+(u-.5)*.5+(z()-.5)*.06,hy:1-(1-v)*1.75*(1-Math.abs(u-.5)*1.2)+(z()-.5)*.05,sx:.5+(z()-.5)*.2,d:z(),rand:rand,w:z()*6.3})}},tippen:function(){},
   los:function(t,tipp){if(tipp){t0=t;hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null)t0=t;var tt=LX.ruhig?13:(t-t0)%20,W=Math.min(F.w*.66,S*.72),Hh=W*.42,x0=F.cx-W/2,yb=F.cy+S*.2,y0=yb-Hh;
    var druck=ease((tt-5)/4.5),heb=ease((tt-10.5)/2),aus=1-ease((tt-18.2)/1.8),r=Math.max(1.6,W/26*.36);
    for(i=0;i<P.length;i++){var p=P[i],fa=ease((tt-p.d*3.6)/1.3),k=ease((druck*1.6-p.rand*.6)/1),zx=x0+p.u*W,zy=y0+p.v*Hh,hx=x0+p.hx*W,hy=y0+p.hy*Hh,x=LX.mix(hx,zx,k),y=LX.mix(hy,zy,k);
     if(fa<1){x=LX.mix(x0+p.sx*W,x,fa);y=LX.mix(y0-S*.34,y,fa)}if(tt<p.d*3.6)continue;var zit=(1-k)*fa>.99?Math.sin(t*3+p.w)*.6:0,gren=k>.2&&k<.95;
     c.fillStyle=LX.rgba(gren?LX.GOLD:LX.ROT,(.5+.45*k)*aus);c.beginPath();c.arc(x+zit,y,r*(1+.15*k),0,6.3);c.fill()}
    // Stempel
    if(tt>4.2&&tt<10.5){var sy=LX.mix(y0-S*.3,y0-3,ease((tt-4.4)/4));c.strokeStyle=LX.rgba(LX.ELF,.8);c.lineWidth=2;c.beginPath();c.moveTo(x0+6,sy);c.lineTo(x0+W-6,sy);c.moveTo(F.cx,sy);c.lineTo(F.cx,sy-S*.12);c.stroke()}
    // Kasten
    var ky=-heb*S*.34,ka=(1-heb)*aus;if(ka>0){c.strokeStyle=LX.rgba(LX.ELF,.95*ka);c.lineWidth=2.4;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(x0-5,y0-8+ky);c.lineTo(x0-5,yb+5+ky*.0+ky);c.lineTo(x0+W+5,yb+5+ky);c.lineTo(x0+W+5,y0-8+ky);c.stroke()}
    if(heb>0){c.strokeStyle=LX.rgba(LX.ROT,heb*aus);c.lineWidth=1.4;c.strokeRect(x0-2,y0-2,W+4,Hh+4)}
    c.strokeStyle=LX.rgba(LX.ELF,.25);c.lineWidth=1;c.beginPath();c.moveTo(F.x0+F.w*.06,yb+8);c.lineTo(F.x0+F.w*.94,yb+8);c.stroke();
    LX.etikett(K,t-hin<2.2?'Eine neue Portion Lehm':(tt<5?'Der Lehm kommt, schon vorbereitet':(tt<10.5?'Er drängt an die Wände':'Die Form war nur die Grenze')),1)}}}});
})();

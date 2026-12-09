// Vera Molnár: ein Prozent Unordnung. Ein strenges Raster, in das langsam Abweichung kommt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'molnar',wer:'Vera Molnár',titel:'Ein Prozent Unordnung',
 fuss:'Ein Raster aus Quadraten, streng geordnet. Dann kommt ein wenig Unordnung dazu: Jedes Quadrat dreht und verschiebt sich um einen kleinen, zufälligen Betrag. Die Malerin arbeitete ab 1968 am Rechner, um genau das zu prüfen: Wie viel Abweichung braucht eine Ordnung, damit sie lebendig wird, und wann kippt sie? Antippen gibt ein Prozent dazu.',
 neu:function(K){var F,S,u,nx=6,ny=6,tl=null,tt=0,hin=-9,bon=0,Z=[];
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);u=Math.min(F.w/nx,F.h/6);ny=Math.max(4,Math.min(8,Math.floor(F.h/u)));var z=LX.rng(19);Z=[];for(var i=0;i<nx*8;i++)Z.push([z()*2-1,z()*2-1,z()*2-1,z()*2-1,z()*2-1])},
   tippen:function(){},los:function(t,tipp){if(tipp){bon+=1;var x=(tt%40)/40;if((x<.5?2*x:2-2*x)*26+bon>40)bon=0;hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=9;else tt+=dt;
    var x=(tt%40)/40,d=(x<.5?2*x:2-2*x)*26+bon,k=d/100,gl=Math.max(0,1-(t-hin)/1.3),x0=F.cx-nx*u/2,y0=F.cy-ny*u/2;c.lineJoin='miter';
    for(j=0;j<ny;j++)for(i=0;i<nx;i++){var z=Z[j*nx+i],mx=x0+(i+.5)*u+z[1]*k*u*.9,my=y0+(j+.5)*u+z[2]*k*u*.9,s=u*.37;
      c.save();c.translate(mx,my);c.rotate(z[0]*k*1.7);c.strokeStyle=LX.rgba(LX.ELF,.85);c.lineWidth=1.3;c.strokeRect(-s,-s,2*s,2*s);
      c.rotate(z[3]*k*2.4);c.translate(z[4]*k*u*.8,0);var gold=(j*nx+i)===15;c.strokeStyle=LX.rgba(gold?LX.GOLD:LX.ROT,.95);c.lineWidth=1.5;c.strokeRect(-s*.55,-s*.55,s*1.1,s*1.1);
      if(gl>0){c.strokeStyle=LX.rgba(LX.GOLD,.7*gl);c.strokeRect(-s*.55,-s*.55,s*1.1,s*1.1)}c.restore()}
    LX.etikett(K,t-hin<2.2?'Ein Prozent mehr: '+Math.round(d)+' %':'Unordnung '+Math.round(d)+' %',1)}}}});
})();

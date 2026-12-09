// Achille Mbembe: einen Ort von seinen Bewegungen her denken. Ein fester Block löst sich in Bahnen auf, die hindurchziehen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'mbembe',wer:'Achille Mbembe',titel:'Einen Ort von seinen Bewegungen her denken',
 fuss:'Erst steht ein fester Block im Feld. Dann löst er sich auf in Bahnen, die hindurchziehen, sich kreuzen und über den Rand hinausgehen. Der Historiker aus Kamerun beschreibt Afrika so: nicht als abgeschlossenen Kontinent, dem etwas fehlt, sondern von allem her, was hindurchgeht, Menschen, Waren, Sprachen, Bilder. Ein Ort ist dann eine Kreuzung. Antippen schickt eine neue Bahn hindurch.',
 neu:function(K){var F,S,R,tl=null,tt=0,hin=-9,B=[],HB=[],zz=LX.rng(50);
  function rand(z){var s=Math.floor(z()*4),u=z();return s===0?[F.x0,F.y0+u*F.h]:s===1?[F.x0+F.w,F.y0+u*F.h]:s===2?[F.x0+u*F.w,F.y0]:[F.x0+u*F.w,F.y0+F.h]}
  function bahn(z,g,gold){var a=rand(z),b=rand(z),n=0;while(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<S*.8&&n++<12)b=rand(z);var h=HB[Math.floor(z()*HB.length)],hx=h[0]+(z()-.5)*R*.2,hy=h[1]+(z()-.5)*R*.2;return{a:a,b:b,c:[2*hx-(a[0]+b[0])/2,2*hy-(a[1]+b[1])/2],g:g,v:.07+z()*.07,p:z(),gold:gold}}
  function pt(o,u){var v=1-u;return[v*v*o.a[0]+2*v*u*o.c[0]+u*u*o.b[0],v*v*o.a[1]+2*v*u*o.c[1]+u*u*o.b[1]]}
  function block(c){c.beginPath();for(var i=0;i<=72;i++){var a=i/72*6.2832,r=R*(1+.1*Math.sin(2*a+1)+.07*Math.sin(3*a+2));if(i)c.lineTo(F.cx+Math.cos(a)*r,F.cy+Math.sin(a)*r*1.12);else c.moveTo(F.cx+Math.cos(a)*r,F.cy+Math.sin(a)*r*1.12)}c.closePath()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);R=Math.min(F.w*.3,F.h*.27);HB=[[F.cx-R*.4,F.cy-R*.45],[F.cx+R*.35,F.cy-R*.2],[F.cx-R*.15,F.cy+R*.4],[F.cx+R*.3,F.cy+R*.55]];var z=LX.rng(50);B=[];for(var i=0;i<15;i++)B.push(bahn(z,1.3+i*.45,false))},
   tippen:function(){},los:function(t,tipp){if(tipp){B.push(bahn(zz,tt,true));if(B.length>23)B.splice(15,1);hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=14;else tt+=dt;
    var fest=1-ease((tt-1.2)/4),n=0;LX.raum(K,F);
    if(fest>0){block(c);c.fillStyle=LX.rgba(LX.ELF,.86*fest);c.fill()}block(c);c.strokeStyle=LX.rgba(LX.ELF,.22);c.lineWidth=1;c.setLineDash([2,5]);c.stroke();c.setLineDash([]);
    for(i=0;i<4;i++)LX.schein(c,HB[i][0],HB[i][1],R*.5,LX.GOLD,.2*(1-fest)*(.7+.3*Math.sin(tt*.8+i)));
    c.lineCap='round';c.lineJoin='round';
    for(i=0;i<B.length;i++){var o=B[i],p=ease((tt-o.g)/3);if(p<=0)continue;n++;var col=o.gold?LX.GOLD:LX.ROT;c.strokeStyle=LX.rgba(col,o.gold?.9:.6);c.lineWidth=o.gold?1.6:1.3;c.beginPath();c.moveTo(o.a[0],o.a[1]);for(j=1;j<=26;j++){var q=pt(o,p*j/26);c.lineTo(q[0],q[1])}c.stroke();
      var u=p<1?p:(tt*o.v+o.p)%1,m=pt(o,u);LX.schein(c,m[0],m[1],10,col,.8);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(m[0],m[1],1.9,0,6.3);c.fill()}
    LX.raumEnde(K,F);
    LX.etikett(K,t-hin<2.4?'Eine Bahn mehr, quer hindurch':(tt<2.4?'Ein fester Block':'Was hindurchgeht: '+n+' Bahnen'),1)}}}});
})();

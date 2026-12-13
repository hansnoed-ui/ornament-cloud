// Lygia Clark: das Band entlangschneiden. Ein Band mit einer halben Drehung; ein Schnitt läuft seine Länge ab.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'clark',wer:'Lygia Clark',titel:'Das Band entlangschneiden',
 fuss:'Ein Papierband mit einer halben Drehung hat nur eine Seite. 1963 schlug die Künstlerin vor, mit der Schere hineinzustechen und der Länge nach zu schneiden. Kommt man an den Anfang zurück, muss man wählen: links oder rechts am alten Schnitt vorbei. Das Band wird schmaler und länger, bis es nicht mehr geht. Das Werk ist das Schneiden selbst. Antippen wählt die andere Seite.',
 neu:function(K){var F,S,Rr,tl=null,tt=0,hin=-9,W=.36,VS=[.12,.26,.05,.19,.31],C=[],nr=0,g=.4,ende=-99;
  function P(u,v,rot){var th=u+rot,hw=v*Math.cos(u/2),z=v*Math.sin(u/2),x=(1+hw)*Math.cos(th),y=(1+hw)*Math.sin(th);return[F.cx+x*Rr,F.cy+(y*.52-z*.85)*Rr,y*.85+z*.52]}
  function schnitt(c,v,U,rot,al){var n=Math.max(2,Math.ceil(U/.09)),i,pass;for(pass=0;pass<2;pass++){c.strokeStyle=LX.rgba(LX.GOLD,(pass?.95:.3)*al);c.lineWidth=pass?1.7:1.1;c.beginPath();var auf=false;for(i=0;i<=n;i++){var p=P(U*i/n,v,rot),vorn=p[2]>-.1;if((pass===1)===vorn){if(auf)c.lineTo(p[0],p[1]);else{c.moveTo(p[0],p[1]);auf=true}}else auf=false}c.stroke()}}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);Rr=Math.min(F.w*.33,F.h*.36)},tippen:function(){},
   los:function(t,tipp){if(tipp&&ende<0){C.push({v:VS[nr%5],U:Math.max(.3,(tt-g)*.9)});nr++;g=tt;hin=t;if(C.length>=5)ende=tt+2}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=9;else tt+=dt;
    var rot=tt*.13,U=Math.max(0,(tt-g)*.9);if(U>=12.566&&ende<0){C.push({v:VS[nr%5],U:12.566});nr++;g=tt;U=0;if(C.length>=5)ende=tt+2}
    if(ende>0&&tt>ende+1.6){C=[];ende=-99;g=tt;U=0}var A=ende>0?1-ease((tt-ende)/1.4):1;
    var Q=[],N=80;for(i=0;i<N;i++){var u0=i/N*6.2832,u1=(i+1)/N*6.2832,a=P(u0,-W,rot),b=P(u0,W,rot),d=P(u1,W,rot),e=P(u1,-W,rot),um=u0+.04,hl=Math.abs(Math.cos(um/2)*.52+Math.sin(um/2)*Math.sin(um+rot)*.6);Q.push([a,b,d,e,(a[2]+b[2]+d[2]+e[2])/4,.42+.6*hl])}
    Q.sort(function(p,q){return p[4]-q[4]});c.lineJoin='round';
    for(i=0;i<N;i++){var q=Q[i],s=Math.min(1.15,q[5]),col='rgb('+(Math.min(255,LX.ROT[0]*s)|0)+','+(Math.min(255,LX.ROT[1]*s)|0)+','+(Math.min(255,LX.ROT[2]*s)|0)+')';c.fillStyle=col;c.strokeStyle=col;c.lineWidth=.8;c.beginPath();c.moveTo(q[0][0],q[0][1]);c.lineTo(q[1][0],q[1][1]);c.lineTo(q[2][0],q[2][1]);c.lineTo(q[3][0],q[3][1]);c.closePath();c.fill();c.stroke()}
    for(i=0;i<C.length;i++)schnitt(c,C[i].v,C[i].U,rot,.55*A);
    if(ende<0&&U>0){schnitt(c,VS[nr%5],U,rot,1);var sp=P(U,VS[nr%5],rot);LX.schein(c,sp[0],sp[1],15,LX.GOLD,.95);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(sp[0],sp[1],2.3,0,6.3);c.fill()}
    LX.etikett(K,t-hin<2.4?'An der Schnittstelle: die andere Seite gewählt':(ende>0?'Es geht nicht mehr schmaler':'Schnitt '+(C.length+1)+': der Länge nach'),1)}}}});
})();

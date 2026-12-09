// Max Imdahl: sehen, was das Bild selbst baut. Drei Körper auf einer Bühne; dann nur ihre Richtungen; dann beides zusammen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'imdahl',wer:'Max Imdahl',titel:'Sehen, was das Bild selbst baut',
 fuss:'Drei Körper im Licht, die man sofort als Figuren liest: zwei stehen, einer neigt sich. Antippen nimmt sie zurück und lässt nur stehen, was das Bild baut: zwei Senkrechte, eine Schräge, ein Abstand. Nochmals antippen zeigt beides zusammen.',
 neu:function(K){var F,st=0,ka=1,la=0,tl=null,naechste=null,NAME=['Figuren','Richtungen','Beides'],KA=[1,.07,.78],LA=[0,1,1];
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp){st=(st+1)%3;naechste=t+9.8}},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;if(!LX.ruhig&&t>naechste){st=(st+1)%3;naechste=t+7.7}
    var k=Math.min(1,dt*1.12);ka+=(KA[st]-ka)*k;la+=(LA[st]-la)*k;if(LX.ruhig){ka=KA[st];la=LA[st]}
    var m=F.m,hell=LX.thema==='hell',gy=F.cy+m*.3,tt=LX.ruhig?0:t,lw=Math.sin(tt*.06)*.25,pp=LX.papier(''),
      B=[{x:F.cx-m*.3,w:m*.1,h:m*.56,n:0},{x:F.cx+m*.02,w:m*.085,h:m*.5,n:.52},{x:F.cx+m*.3,w:m*.11,h:m*.4,n:0}];
    LX.see(c,F.cx+lw*m*.3,gy+m*.04,m*.8,.26,1);
    function ecken(b,dx,dy){var co=Math.cos(b.n),si=Math.sin(b.n);return[[-b.w/2,0],[b.w/2,0],[b.w/2,-b.h],[-b.w/2,-b.h]].map(function(p){return[b.x+p[0]*co-p[1]*si+(dx||0),gy+p[0]*si+p[1]*co+(dy||0)]})}
    // Schlagschatten auf dem Boden
    B.forEach(function(b){var E=ecken(b),wu=b.h*(.62-lw),sx=wu+Math.sin(b.n)*b.h*.2;LX.weich(c,K.D,function(){c.moveTo(E[0][0],gy);c.lineTo(E[1][0]+b.w*.4,gy-b.w*.1);c.lineTo(E[1][0]+b.w*.4+sx,gy+b.h*.13);c.lineTo(E[0][0]+sx,gy+b.h*.17);c.closePath()},LX.schf((hell?.34:.6)*Math.max(.25,ka)),12);
      LX.weich(c,K.D,function(){c.rect(E[0][0]-1,gy-1,b.w+b.w*.4,3)},LX.schf(.5*ka),3)});
    // Körper: Front, Seite, Deckfläche
    c.save();c.globalAlpha=ka;B.forEach(function(b){var E=ecken(b),dx=b.w*.42,dy=-b.w*.2,S=ecken(b,dx,dy),f=function(v){v*=hell?1:.84;return 'rgb('+(238*v|0)+','+(231*v|0)+','+(216*v|0)+')'};
      function poly(P,fs){c.beginPath();P.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.closePath();c.fillStyle=fs;c.fill()}
      var g=c.createLinearGradient(E[1][0],E[1][1],S[2][0],S[2][1]);g.addColorStop(0,f(.5+lw*.2));g.addColorStop(1,f(.62+lw*.2));poly([E[1],S[1],S[2],E[2]],g);
      poly([E[3],E[2],S[2],S[3]],f(1.04));
      g=c.createLinearGradient(E[3][0],E[3][1],E[1][0],E[1][1]);g.addColorStop(0,f(.98-lw*.12));g.addColorStop(1,f(.8-lw*.12));poly([E[0],E[1],E[2],E[3]],g);
      c.save();c.clip();c.globalAlpha=ka*.55;c.globalCompositeOperation='multiply';c.drawImage(pp,b.x-b.h*.6,gy-b.h-b.w,b.h*1.2,b.h*1.2);c.restore();
      c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=.7;c.beginPath();c.moveTo(E[3][0],E[3][1]);c.lineTo(E[2][0],E[2][1]);c.moveTo(E[3][0],E[3][1]);c.lineTo(E[0][0],E[0][1]);c.stroke()});c.restore();
    // Richtungen: feine Fäden
    if(la>.01){var e=ease(la),v=m*.07;c.strokeStyle=LX.rgba(LX.ROT,.95*la);c.fillStyle=c.strokeStyle;c.lineWidth=1.3;c.lineCap='round';
      B.forEach(function(b){var co=Math.cos(b.n),si=Math.sin(b.n),ax=b.x,ay=gy+v*.6,l=(b.h+v*1.9)*e;if(b.n){ax=b.x-si*-v*.6;}c.beginPath();c.moveTo(b.x-si*v*.6,gy+co*v*.6);c.lineTo(b.x-si*v*.6+si*l,gy+co*v*.6-co*l);c.stroke()});
      var x0=B[0].x,x1=B[2].x,yy=gy+m*.12;c.lineWidth=1;c.beginPath();c.moveTo(x0,yy);c.lineTo(x0+(x1-x0)*e,yy);c.moveTo(x0,yy-4);c.lineTo(x0,yy+4);if(e>.98){c.moveTo(x1,yy-4);c.lineTo(x1,yy+4)}c.stroke();
      // der Winkel der Schrägen
      c.beginPath();c.arc(B[1].x,gy,m*.1,-Math.PI/2,-Math.PI/2+B[1].n*e);c.strokeStyle=LX.rgba(LX.GOLD,.9*la);c.stroke()}
    LX.etikett(K,NAME[st],1)}}}});
})();

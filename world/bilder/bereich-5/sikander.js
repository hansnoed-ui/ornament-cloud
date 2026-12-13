// Shahzia Sikander: die Miniatur in Bewegung setzen. Aus einem fein gerahmten Blatt löst sich eine Form, vervielfacht sich und zieht als Schwarm über den Rand.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'sikander',wer:'Shahzia Sikander',titel:'Die Miniatur in Bewegung setzen',
 fuss:'Ein kleines, fein gerahmtes Blatt, in dem alles stillhält. Dann löst sich eine einzelne Form, vervielfacht sich und zieht als Schwarm über den Rahmen hinaus. Was nebeneinander auf dem Blatt lag, bekommt eine Zeit und einen Weg. Antippen ruft den Schwarm zurück ins Blatt oder lässt ihn wieder frei.',
 neu:function(K){var F,P=[],N=130,frei=0,ziel=null,tl=null,auto=null,hin=-9,r=LX.rng(6);
  return{bauen:function(){F=LX.feld(K);r=LX.rng(6);P=[];for(var i=0;i<N;i++)P.push({x:0,y:0,vx:0,vy:0,s:r()*99,g:.7+r()*.6})},
   tippen:function(){},los:function(t,tipp){if(tipp){ziel=ziel?0:1;hin=t;auto=t+12}},
   bild:function(t){var c=K.ctx,i;if(tl===null){tl=t;auto=t+1.2;ziel=0}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig&&t>auto){ziel=ziel?0:1;auto=t+(ziel?13:5)}if(LX.ruhig)ziel=1;
    frei+=(ziel-frei)*Math.min(1,dt*1.1);var m=F.m,bw=Math.min(F.w*.56,m*.6),bh=bw*1.3,bx=F.cx-bw/2,by=F.cy-bh/2,hx=F.cx+bw*.1,hy=F.cy-bh*.12,E=ease(frei);
    // Rahmen: doppelte Linie, öffnet sich
    c.strokeStyle=LX.rgba(LX.GOLD,.95);c.lineWidth=1.6;var lu=bw*.5*(1-E*.55);c.beginPath();[[bx,by,1,0],[bx+bw,by,0,1],[bx+bw,by+bh,-1,0],[bx,by+bh,0,-1]].forEach(function(e,k){var L=k%2?bh:bw,d=E*10*(k%2?1:-1);c.moveTo(e[0]+e[3]*d,e[1]-e[2]*d);c.lineTo(e[0]+e[2]*L*(.5-E*.14)+e[3]*d,e[1]+e[3]*L*(.5-E*.14)-e[2]*d);c.moveTo(e[0]+e[2]*L*(.5+E*.14)+e[3]*d,e[1]+e[3]*L*(.5+E*.14)-e[2]*d);c.lineTo(e[0]+e[2]*L+e[3]*d,e[1]+e[3]*L-e[2]*d)});c.stroke();
    c.strokeStyle=LX.rgba(LX.ELF,.4*(1-E*.6));c.lineWidth=.6;c.strokeRect(bx+6,by+6,bw-12,bh-12);
    // stille Formen im Blatt
    c.fillStyle=LX.rgba(LX.ROT,.85);c.beginPath();c.arc(F.cx-bw*.18,F.cy+bh*.2,bw*.13,Math.PI,0);c.fill();c.strokeStyle=LX.rgba(LX.ELF,.7);c.lineWidth=1.1;c.beginPath();c.moveTo(bx+bw*.16,F.cy+bh*.2);c.lineTo(bx+bw*.84,F.cy+bh*.2);for(i=0;i<5;i++){c.moveTo(bx+bw*(.24+i*.13),F.cy+bh*.32);c.arc(bx+bw*(.24+i*.13),F.cy+bh*.32,2.5,0,6.3)}c.stroke();
    c.fillStyle=LX.rgba(LX.thema==='hell'?[163,90,102]:[207,154,160],.9);c.beginPath();c.ellipse(F.cx+bw*.1,F.cy,bw*.07,bw*.11,0,0,6.3);c.fill();
    // die Form, die sich löst
    c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineCap='round';c.lineWidth=1.5;c.beginPath();
    for(i=0;i<N;i++){var p=P[i],a=LX.fbm(p.x*.006+p.s,p.y*.006+t*.06,2)*12.6,tx=hx+(F.cx-hx)*.0,zx=hx+Math.cos(a+p.s)*0,fx,fy;
      if(ziel){p.vx+=(Math.cos(a)*36*p.g-p.vx)*dt*1.4;p.vy+=(Math.sin(a)*36*p.g-p.vy)*dt*1.4;p.vx+=(F.cx-(hx+p.x))*dt*.05;p.vy+=(F.cy-(hy+p.y))*dt*.05}else{p.vx+=(-p.x*1.6-p.vx)*dt*2.2;p.vy+=(-p.y*1.6-p.vy)*dt*2.2}
      p.x+=p.vx*dt;p.y+=p.vy*dt;fx=hx+p.x+(i%7-3)*1.1*(1-E);fy=hy+p.y+((i*3)%5-2)*1.1*(1-E);var w=Math.atan2(p.vy,p.vx)+(E<.1?i:0),gr=3.2*p.g;
      c.moveTo(fx-Math.cos(w)*gr,fy-Math.sin(w)*gr);c.quadraticCurveTo(fx+Math.cos(w+1.2)*gr*.9,fy+Math.sin(w+1.2)*gr*.9,fx+Math.cos(w)*gr,fy+Math.sin(w)*gr)}c.stroke();
    LX.etikett(K,t-hin<2.6?(ziel?'Die Form löst sich':'Zurück ins Blatt'):E>.5?'Schwarm':'Blatt',t-hin<2.6?1:Math.abs(E-.5)*2)}}}});
})();

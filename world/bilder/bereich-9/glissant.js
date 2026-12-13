// Édouard Glissant: das Recht auf Undurchsichtigkeit. Ein Lichtband geht über dichte Formen; sie bleiben dicht und sind doch verbunden.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'glissant',wer:'Édouard Glissant',titel:'Das Recht auf Undurchsichtigkeit',
 fuss:'Sechs dichte Formen, zwischen ihnen feine Fäden. Ein Lichtband zieht darüber und will hineinsehen. Die Formen bleiben dicht, die Fäden bleiben. Der Dichter aus Martinique forderte 1990 für alle das Recht, nicht durchschaut zu werden. Wer den anderen ganz verstehen will, misst ihn am eigenen Massstab und macht ihn kleiner. Man kann zusammenleben und zusammen etwas bauen, ohne einander zu durchleuchten. Beziehung braucht keine Durchsicht. Antippen schickt noch ein Licht darüber.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,off=0,T=9.5,B=[],L=[];
  function pfad(c,o,k){c.beginPath();for(var i=0;i<=48;i++){var a=i/48*6.2832,r=o.s*k*(1+o.l*Math.cos(o.n*a+o.p+Math.sin(tt*.25+o.p)*.25)+.08*Math.cos((o.n+3)*a-o.p));if(i)c.lineTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r*.86);else c.moveTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r*.86)}c.closePath()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var r=LX.rng(64),i,j;B=[];for(i=0;i<6;i++)B.push({x:F.x0+F.w*(.27+(i%2)*.46+(r()-.5)*.12),y:F.y0+F.h*(.23+Math.floor(i/2)*.28+(r()-.5)*.08),s:S*(.105+r()*.04),n:2+Math.floor(r()*3),l:.14+r()*.14,p:r()*6.28});
    L=[[0,1],[0,2],[1,3],[2,3],[2,4],[3,5],[4,5],[0,3],[2,5]]},tippen:function(){},
   los:function(t,tipp){if(tipp){var zz=(tt+off)%T;off+=(zz<1.2||zz>6?1.2:zz<3?0:T+1.2)-zz;if(zz>=3&&zz<=6)off=1.2-tt;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=4.2;else tt+=dt;
    var zz=((tt+off)%T+T)%T,bp=(zz-1.2)/5.6,an=bp>0&&bp<1,bx=F.x0+F.w*(.05+.9*bp),bs=an?Math.sin(bp*3.1416):0,bw=F.w*.3,hell=LX.thema==='hell';LX.raum(K,F);c.lineCap='round';
    if(an){var rr=F.h*.62;c.save();c.translate(bx,F.cy);c.rotate(.2);c.scale(bw/rr,1);var g=c.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,LX.rgba(LX.GOLD,(hell?.42:.3)*bs));g.addColorStop(1,LX.rgba(LX.GOLD,0));c.fillStyle=g;c.beginPath();c.arc(0,0,rr,0,6.3);c.fill();c.restore()}
    for(i=0;i<L.length;i++){var a=B[L[i][0]],b=B[L[i][1]],mx=(a.x+b.x)/2+(b.y-a.y)*.12,my=(a.y+b.y)/2-(b.x-a.x)*.12;c.strokeStyle=LX.rgba(LX.ROT,.55);c.lineWidth=1;c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(mx,my,b.x,b.y);c.stroke();
      var f=(tt*.11+i*.29)%2,u=f<1?f:2-f,v=1-u,px=v*v*a.x+2*v*u*mx+u*u*b.x,py=v*v*a.y+2*v*u*my+u*u*b.y;LX.schein(c,px,py,8,LX.ELF,.6);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(px,py,1.9,0,6.3);c.fill()}
    for(i=0;i<B.length;i++){var o=B[i],nah=an?Math.max(0,1-Math.abs(o.x-(bx+(F.cy-o.y)*.22))/(bw*.9))*bs:0;
      pfad(c,o,1.09);c.fillStyle=LX.rgba(LX.T.gr,.55);c.fill();
      pfad(c,o,1);var d=c.createRadialGradient(o.x-o.s*.3,o.y-o.s*.3,o.s*.1,o.x,o.y,o.s*1.3),k1=hell?[62,60,30]:[70,69,48],k2=hell?[40,39,20]:[30,30,22];d.addColorStop(0,LX.rgba(k1,1));d.addColorStop(1,LX.rgba(k2,1));c.fillStyle=d;c.fill();
      c.strokeStyle=LX.rgba(LX.ROT,.55+.4*nah);c.lineWidth=1.2;c.stroke();if(nah>0){c.strokeStyle=LX.rgba(LX.GOLD,.9*nah);c.lineWidth=1.6;c.stroke()}}
    LX.raumEnde(K,F);
    LX.etikett(K,t-hin<2?'Noch ein Licht: sie bleiben dicht':(an?'Das Licht geht darüber, nicht hindurch':'Undurchsichtig und doch verbunden'),1)}}}});
})();

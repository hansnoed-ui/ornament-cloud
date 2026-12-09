// Shitao: der eine Pinselstrich. Tusche auf Papier, Borste für Borste gezogen; aus dem ersten Strich werden Fels, Ast und Ufer.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'shitao',wer:'Shitao',titel:'Der eine Pinselstrich',
 fuss:'Ein einzelner Strich Tusche, mit an- und abschwellendem Druck gezogen, am Ende trocken, so dass der Grund durchscheint. Antippen lässt aus ihm mehr werden: Fels, Ast, Ufer. Halten nimmt alles zurück bis auf den ersten Strich.',
 neu:function(K){var F,bw,bh,DD,L1,L2,c1,c2,a2=1,weg=false,halt=false,tl=null,ph=0,lauf=null,warte=0,r=LX.rng(8),NAME=['Ein Strich','Fels','Ast','Ufer'];
  function glatt(P){var Q=[],i,j,n=P.length;for(i=0;i<n-1;i++){var p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(n-1,i+2)];for(j=0;j<30;j++){var u=j/30,u2=u*u,u3=u2*u;
      Q.push([.5*(2*p1[0]+(-p0[0]+p2[0])*u+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*u2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*u3),.5*(2*p1[1]+(-p0[1]+p2[1])*u+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*u2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*u3)])}}Q.push(P[n-1]);return Q}
  function S(P,W,dau,d,tr,v){return{P:P,W:W,dau:dau,d:d||[.25,1,.85,.4],tr:tr===undefined?.75:tr,v:v||1}}
  var PH=[[S([[.13,.72],[.22,.5],[.36,.31],[.5,.27],[.6,.4],[.66,.58],[.74,.69]],.062,6.5,[.3,.8,1,.9,.7,.45],1.02)],
   [S([[.3,.44],[.34,.56],[.33,.68]],.022,1.6,null,.9),S([[.41,.36],[.45,.5],[.46,.66]],.026,1.8,null,1),S([[.52,.36],[.55,.5],[.6,.66]],.02,1.6,null,1.1),S([[.22,.62],[.25,.7]],.03,.8,[.35,1,.8,.3],.5),S([[.38,.72],[.44,.74]],.034,.8,[.35,1,.8,.3],.5),S([[.53,.7],[.58,.73]],.03,.8,[.35,1,.8,.3],.5),S([[.27,.52],[.29,.56]],.026,.6,[.35,1,.8,.3],.5),S([[.48,.56],[.5,.6]],.024,.6,[.35,1,.8,.3],.5)],
   [S([[.47,.29],[.6,.2],[.74,.19],[.9,.13]],.014,3,[.9,1,.6,.3],.8),S([[.62,.2],[.68,.11],[.72,.07]],.008,1.2,[1,.4],.6),S([[.74,.19],[.8,.25],[.87,.27]],.008,1.2,[1,.4],.7),S([[.83,.16],[.87,.09]],.006,.8,[1,.3],.5),S([[.68,.12],[.66,.07]],.005,.6,[1,.3],.5)],
   [S([[.05,.83],[.3,.81],[.56,.84],[.95,.8]],.05,4.5,[.6,1,.8,.5],.5,.2),S([[.5,.9],[.72,.88],[.96,.9]],.035,3,[.5,1,.5],.6,.16),S([[.66,.5],[.8,.47],[.97,.49]],.02,2.6,[.4,1,.4],.5,.2)]];
  function start(s,ctx){var Q=glatt(s.P.map(function(p){return[p[0]*bw*DD,p[1]*bh*DD]})),W=s.W*bw*DD,B=Math.max(5,Math.min(44,Math.round(W/1.5))),b=[],i;for(i=0;i<B;i++)b.push({o:(i/(B-1))*2-1+(r()-.5)*.08,l:.5+.5*r(),s:r()*90,x:0,y:0,da:false});
    return{s:s,Q:Q,W:W,b:b,i:1,ctx:ctx}}
  function zieh(L,dt){var Q=L.Q,n=Q.length,bis=Math.min(n-1,L.i+Math.max(1,(n/L.s.dau*dt)|0)),c=L.ctx,s=L.s,k,j;c.lineCap=s.v<1?'butt':'round';c.strokeStyle=LX.thema==='hell'?'rgb(24,22,27)':'rgb(236,228,210)';
    for(;L.i<=bis;L.i++){var u=L.i/(n-1),p=Q[L.i],q=Q[L.i-1],dx=p[0]-q[0],dy=p[1]-q[1],l=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/l,ny=dx/l,di=u*(s.d.length-1),d0=Math.floor(di),dr=LX.mix(s.d[d0],s.d[Math.min(s.d.length-1,d0+1)],di-d0),w=L.W*dr/2;c.lineWidth=Math.max(1,L.W*dr/L.b.length*1.7);
      for(j=0;j<L.b.length;j++){k=L.b[j];var x=p[0]+nx*k.o*w,y=p[1]+ny*k.o*w,ink=k.l+.35-s.tr*u*(.5+1.3*LX.rausch(k.s,u*11))-.25*Math.abs(k.o)*u;
        if(ink>.14&&k.da){c.globalAlpha=Math.min(.62,ink*.7)*s.v;c.beginPath();c.moveTo(k.x,k.y);c.lineTo(x,y);c.stroke()}k.x=x;k.y=y;k.da=ink>.14}}
    c.globalAlpha=1;return L.i>=n-1}
  function neuL(){var o=LX.lw(bw*DD,bh*DD);return o}
  return{bauen:function(){F=LX.feld(K);bw=Math.min(F.w*.96,F.h*1.12);bh=bw*.8;DD=Math.min(K.D,2);L1=neuL();L2=neuL();c1=L1.getContext('2d');c2=L2.getContext('2d');ph=0;lauf=null;warte=.8;a2=1;weg=false;this.schlange=[];
     if(LX.ruhig){var me=this;PH.forEach(function(g,gi){g.forEach(function(s){var L=start(s,gi?c2:c1);while(!zieh(L,1));})});ph=4}},
   tippen:function(){halt=true},
   los:function(t,tipp){halt=false;if(tipp){if(ph<4)warte=0;else weg=true}else weg=true},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;
    if(!LX.ruhig){if(weg){a2-=dt*.45;if(a2<=0){c2.clearRect(0,0,L2.width,L2.height);a2=1;weg=false;ph=Math.min(ph,1);lauf=null;this.schlange=[];warte=9}}
     else if(lauf){if(zieh(lauf,dt)){lauf=null;warte=this.schlange.length?.35:(ph>=4?26:7)}}
     else{warte-=dt;if(warte<=0){if(!this.schlange.length){if(ph>=4){weg=true}else{this.schlange=PH[ph].slice();ph++}}if(!weg&&this.schlange.length){var s=this.schlange.shift();lauf=start(s,ph>1?c2:c1)}}}}
    var X=F.cx-bw/2,Y=F.cy-bh/2;
    c.save();c.beginPath();c.rect(X,Y,bw,bh);c.clip();
    // Hof der nassen Tusche, dann die Tusche selbst
    c.save();c.shadowColor=LX.thema==='hell'?'rgba(40,38,46,.55)':'rgba(236,228,210,.5)';c.shadowBlur=3.2*K.D;c.shadowOffsetX=6000*K.D;c.globalAlpha=.55;c.drawImage(L1,X-6000,Y,bw,bh);c.globalAlpha=.55*a2;c.drawImage(L2,X-6000,Y,bw,bh);c.restore();
    c.drawImage(L1,X,Y,bw,bh);c.globalAlpha=Math.max(0,a2);c.drawImage(L2,X,Y,bw,bh);c.globalAlpha=1;
    // nasser Glanz an der Pinselspitze
    if(lauf&&lauf.i<lauf.Q.length){var p=lauf.Q[Math.min(lauf.Q.length-1,lauf.i)];LX.schein(c,X+p[0]/DD,Y+p[1]/DD,Math.max(5,lauf.W/DD*.9),[255,255,255],.35)}
    c.restore();LX.etikett(K,NAME[Math.max(0,Math.min(3,ph-1))],1)}}}});
})();

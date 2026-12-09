// Hito Steyerl: das arme Bild. Jede Kopie ist gröber als die vorige und an mehr Orten.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'steyerl',wer:'Hito Steyerl',titel:'Dem armen Bild folgen',
 fuss:'Oben ein klares Bild. Jede Kopie ist gröber als die vorige, dafür gibt es sie an mehr Orten. Die Filmemacherin nennt das ein armes Bild: schlecht aufgelöst, oft geteilt, schnell unterwegs. Es verliert an Schärfe und gewinnt an Reichweite. Sie fragt, was ein Bild noch ist, wenn es nur so überlebt. Antippen macht die nächste Kopie.',
 neu:function(K){var F,S,tl=null,tt=0,off=0,hin=-9,src=null,G=[],RES=[96,26,13,7,4],N=[1,2,4,8,16],ZT=[0,1,4.2,7.4,10.6],was='';
  function quelle(){return LX.tex(96,96,function(x,y,p){var u=x/96,v=y/96,h=.6+.1*Math.sin(u*5+1)+.1*LX.fbm(u*4,3,3),h2=.76+.07*Math.sin(u*7+2),d=Math.sqrt((u-.66)*(u-.66)+(v-.33)*(v-.33)),sun=d<.12?1:Math.max(0,1-(d-.12)*7)*.55,s=Math.min(1,v/h);
    var r=LX.mix(52,207,s*s),g=LX.mix(36,154,s*s),b=LX.mix(58,160,s*s);r=r+(236-r)*sun;g=g+(196-g)*sun;b=b+(120-b)*sun;
    if(v>h){r=58;g=42;b=60}if(v>h2){r=27;g=21;b=30}p[0]=r;p[1]=g;p[2]=b})}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!src)src=quelle();G=RES.map(function(r){var o=LX.lw(r,r),c=o.getContext('2d');c.drawImage(src,0,0,r,r);return o})},
   tippen:function(){},
   los:function(t,tipp){if(!tipp)return;var z=(tt+off)%24,i;hin=t;for(i=1;i<5;i++)if(z<ZT[i]){off+=ZT[i]-z;was='Kopiert: gröber, aber an mehr Orten';return}off+=24-z;was='Von vorn: ein klares Bild'},
   bild:function(t){var c=K.ctx,g,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=16;else tt+=dt;
    var z=(tt+off)%24,aus=1-ease((z-21.5)/2),ein=ease(z/.8),gr=[.27,.185,.125,.085,.055],y=F.y0+F.h*.04,P=[],letzte=0;
    for(g=0;g<5;g++){var s=Math.min(F.h*gr[g],F.w/N[g]*.8);P[g]=[];for(i=0;i<N[g];i++)P[g].push([F.x0+F.w*(i+.5)/N[g],y+s/2,s]);y+=s+F.h*.045}
    c.imageSmoothingEnabled=false;
    for(g=0;g<5;g++){var p=g?ease((z-ZT[g])/1.3):1;if(p<=0)continue;letzte=g;for(i=0;i<N[g];i++){var q=P[g][i],e=g?P[g-1][i>>1]:q,x=LX.mix(e[0],q[0],p),yy=LX.mix(e[1],q[1],p),s2=LX.mix(e[2],q[2],p);
      if(g){c.strokeStyle=LX.rgba(LX.ELF,.2*p*aus);c.lineWidth=1;c.beginPath();c.moveTo(e[0],e[1]+e[2]/2+2);c.lineTo(x,yy-s2/2-2);c.stroke()}
      c.globalAlpha=(g?Math.min(1,p*1.5):ein)*aus;c.drawImage(G[g],x-s2/2,yy-s2/2,s2,s2)}}
    c.globalAlpha=1;c.imageSmoothingEnabled=true;
    LX.etikett(K,t-hin<2.4?was:(letzte?'Kopie '+letzte+': '+RES[letzte]+' Bildpunkte breit, '+N[letzte]+' Stück':'Ein klares Bild'),1)}}}});
})();

// Saloua Raouda Choucair: Teile, die sich umstellen lassen. Fünf Steine mit derselben Wölbung, jeder passt auf jeden; die Reihenfolge wechselt, die Form hält.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'choucair',wer:'Saloua Raouda Choucair',titel:'Teile, die sich umstellen lassen',
 fuss:'Fünf Steine, jeder oben gewölbt und unten gehöhlt, so dass jeder auf jeden passt wie Vers auf Vers. Langsam tauschen sie die Plätze: eine neue Reihenfolge, dieselbe Fügung. Antippen stellt sie um.',
 neu:function(K){var F,r=LX.rng(12),B=[],gb=null,ord=[0,1,2,3,4],alt=[0,1,2,3,4],u=1,tl=null,naechste=null,zahl=1,i,
   ROH=[{w:1,h:.3,c:[206,196,176]},{w:.8,h:.36,c:[186,170,146]},{w:.92,h:.24,c:[158,156,152]},{w:.66,h:.34,c:[222,212,190]},{w:.74,h:.22,c:[120,112,106]}],WB=300,A=30,sockel=null;
  function stein(q,k,flach){var w=Math.round(WB*q.w),h=Math.round(WB*q.h),cu=function(x){var d=(x-w/2)/(WB/2);return A*d*d},H=h+Math.ceil(cu(0))+2,dk=LX.thema!=='hell';
    return LX.tex(w,H,function(x,y,p){var yt=cu(x),yb=flach?H-1:h+cu(x),dl=x,dr=w-1-x,dt=y-yt,db=yb-y;if(dt<0||db<0){p[3]=0;return}
      var ec=Math.min(dl,dr),al=Math.min(1,dt,db,ec+.5),ko=9;if(dl<ko&&dt<ko){var e=Math.sqrt(Math.pow(ko-dl,2)+Math.pow(ko-dt,2));al=Math.min(al,ko-e+.5)}if(dr<ko&&dt<ko){e=Math.sqrt(Math.pow(ko-dr,2)+Math.pow(ko-dt,2));al=Math.min(al,ko-e+.5)}if(al<=0){p[3]=0;return}
      var f=.86+.3*(LX.fbm(x*.02+k*9,y*.02+k*3,5)-.5)+.12*(LX.fbm(x*.11,y*.11+k,3)-.5)-(LX.rausch(x*.9+k,y*.9)>.9?.07:0),
        li=1+.2*Math.max(0,1-dt/7)+.1*Math.max(0,1-dl/9)-.26*Math.max(0,1-dr/12)-.3*Math.max(0,1-db/10)-.1*(x/w-.4)+(dk?-.12:0);
      f*=li;p[0]=Math.min(255,q.c[0]*f);p[1]=Math.min(255,q.c[1]*f);p[2]=Math.min(255,q.c[2]*f);p[3]=Math.min(255,al*255)})}
  function baue(){gb=LX.thema;B=ROH.map(function(q,k){return{q:q,o:stein(q,k,false)}});sockel=stein({w:1.1,h:.14,c:[98,92,88]},7,true)}
  function misch(t){alt=ord.slice();var n;do{ord=alt.slice();for(n=4;n>0;n--){var j=(r()*(n+1))|0,x=ord[n];ord[n]=ord[j];ord[j]=x}}while(ord.join()===alt.join());u=0;zahl++;naechste=t+12}
  function hoch(o,idx,s){var y=0,n;for(n=0;n<idx;n++)y+=ROH[o[n]].h*s;return y}
  return{bauen:function(){F=LX.feld(K);if(!B.length||gb!==LX.thema)baue()},
   tippen:function(){},los:function(t,tipp){if(tipp&&u>=1)misch(t)},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;if(!LX.ruhig&&t>naechste&&u>=1)misch(t);
    u=Math.min(1,u+dt*.17);if(LX.ruhig)u=1;var m=F.m,hell=LX.thema==='hell',ges=1.46+.14,s=Math.min(F.h*.86/ges,F.w*.5),k=s/WB,by=F.cy+ges*s/2-s*.14,cx=F.cx,L=[];
    LX.see(c,cx,by+s*.12,m*.8,.2,1);
    LX.weich(c,K.D,function(){c.ellipse(cx+s*.12,by+s*.13,s*.72,s*.06,0,0,6.3)},LX.schf(hell?.4:.7),14);
    c.drawImage(sockel,cx-sockel.width*k/2,by-A*0*k,sockel.width*k,sockel.height*k);
    for(n=0;n<5;n++){var ia=alt.indexOf(n),ib=ord.indexOf(n),bew=ia!==ib,e=bew?ease(u*2.2-ib*.3):1,ya=hoch(alt,ia,s),yb=hoch(ord,ib,s),o=B[n].o,q=ROH[n],seite=(n%2?1:-1),
        x=cx+(bew?Math.sin(Math.PI*e)*seite*s*(.62+.1*n):0),y=by-LX.mix(ya,yb,e)-q.h*s-(bew?Math.sin(Math.PI*e)*s*.06:0);L.push({x:x,y:y,o:o,z:bew?1:0,yy:LX.mix(ya,yb,e),b:bew&&e>0&&e<1,sx:Math.abs(x-cx)})}
    L.sort(function(a,b){return a.yy-b.yy});
    L.forEach(function(p){var w=p.o.width*k,h=p.o.height*k;if(p.b){c.globalAlpha=Math.min(1,p.sx/(s*.3));c.drawImage(LX.schatten(),p.x-w*.5,by+s*.08,w*1.1,s*.12);c.globalAlpha=1}
      c.drawImage(p.o,p.x-w/2,p.y,w,h)});
    LX.etikett(K,'Reihenfolge '+zahl,u<1?Math.abs(u-.5)*2:1)}}}});
})();

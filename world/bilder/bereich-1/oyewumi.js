// Oyèrónkẹ́ Oyěwùmí: die Welt nicht nur mit den Augen ordnen. Helle und dunkle Perlen: nach dem Aussehen getrennt, oder nach dem Alter auf einen Faden gereiht.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'oyewumi',wer:'Oyèrónkẹ́ Oyěwùmí',titel:'Die Welt nicht nur mit den Augen ordnen',
 fuss:'Helle und dunkle Perlen liegen verstreut auf einem Tisch. Antippen ordnet sie nach dem, was man sieht: hell hier, dunkel dort. Nochmals antippen reiht sie nach dem Alter auf einen Faden, vom ältesten zum jüngsten, und hell und dunkel liegen wieder nebeneinander.',
 neu:function(K){var F,st=0,von=0,u=1,tl=null,naechste=null,r=LX.rng(77),B=[],i,NAME=['Verstreut','Nach dem Aussehen','Nach dem Alter'],N=12,hi=0,di=0;
  for(i=0;i<N;i++){var h=[1,0,0,1,1,0,1,0,0,1,0,1][i];B.push({h:h,k:h?hi++:di++,sx:.1+r()*.8,sy:.12+r()*.76,v:r()*.3})}
  function ort(b,n,s,R){if(s===0)return[F.x0+F.w*b.sx,F.cy+(b.sy-.5)*F.m*.62];
    if(s===1){var sp=b.k%3,ze=(b.k/3)|0,ox=F.cx+(b.h?-1:1)*F.m*.27;return[ox+(sp-1+(ze%2)*.5-.25)*R*2.1,F.cy+(ze-.5)*R*1.6]}
    var a=3.6-n/(N-1)*5.2,rx=Math.min(F.m*.4,F.w*.42);return[F.cx+Math.cos(a)*rx,F.cy-Math.sin(a)*F.m*.22]}
  function weiter(t){von=st;st=(st+1)%3;u=0;naechste=t+10.5}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp&&u>.6)weiter(t)},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;if(!LX.ruhig&&t>naechste)weiter(t);
    u=Math.min(1,u+dt*0.3);if(LX.ruhig)u=1;var m=F.m,R=m*.052,hell=LX.thema==='hell',P=[];
    LX.see(c,F.cx,F.cy+m*.04,m*.72,.5,1);
    for(n=0;n<N;n++){var b=B[n],e=ease(u*1.35-b.v),a=ort(b,n,von,R),z=ort(b,n,st,R);P.push({x:LX.mix(a[0],z[0],e),y:LX.mix(a[1],z[1],e),b:b})}
    // der Faden: liegt lose, zieht sich durch die Perlen, sobald das Alter ordnet
    var fa=st===2?ease(u*1.6-.5):von===2?1-ease(u*3):0;if(fa>.01){c.beginPath();c.moveTo(P[0].x-R*2.6,P[0].y+R*1.1);for(n=0;n<N;n++)c.lineTo(P[n].x,P[n].y);c.lineTo(P[N-1].x+R*2.4,P[N-1].y-R*1.4);c.lineJoin='round';
      c.strokeStyle=LX.schf(.3*fa);c.lineWidth=1.6;c.save();c.translate(1.5,R*.9);c.stroke();c.restore();c.strokeStyle=LX.rgba(LX.ROT,.95*fa);c.lineWidth=1.3;c.stroke()}
    P.slice().sort(function(p,q){return p.y-q.y}).forEach(function(p){LX.koerper(c,p.x,p.y,R,R,p.b.h?[232,222,200]:[74,58,50],1,p.b.h?.7:.5);
      // Bohrung
      c.beginPath();c.ellipse(p.x,p.y-R*.62,R*.2,R*.1,0,0,6.3);c.fillStyle='rgba(20,14,10,.55)';c.fill()});
    if(fa>.5){c.fillStyle=LX.rgba(LX.ELF,.6*fa);c.font='300 10px "IBM Plex Mono",monospace';c.textAlign='center';c.fillText('alt',P[0].x,P[0].y+R*2.6);c.fillText('jung',P[N-1].x,P[N-1].y+R*2.6)}
    LX.etikett(K,NAME[u<.5?von:st],Math.abs(u-.5)*2)}}}});
})();

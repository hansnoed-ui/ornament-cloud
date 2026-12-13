// Anni Albers: die Bindung als Bild. Erst wo Kette und Schuss sich kreuzen, erscheint das Muster.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'albers',wer:'Anni Albers',titel:'Die Bindung als Bild',
 fuss:'Kette und Schuss schieben sich ineinander. Erst wo sie sich kreuzen, erscheint das Muster. Antippen löst das Gewebe und webt es neu.',
 neu:function(K){var n=14,m=18,s,ox,oy,prog=0,richt=1,halt=null,t1=null,gk=[],gs,gf;
  function oben(i,j){var a=j%10<5?j%10:10-j%10,b=i%10<5?i%10:10-i%10;return(a+b)%4<2}
  function verlauf(c,x0,y0,x1,y1,rand,mitte){var g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,rand);g.addColorStop(.3,mitte);g.addColorStop(.55,mitte);g.addColorStop(1,rand);return g}
  return{
   bauen:function(){var fw=K.W-2*K.seite,fh=K.H-K.oben-K.unten;s=Math.min(fw/(n+1.6),fh/(m+1.6));ox=(K.W-n*s)/2;oy=K.oben+(fh-m*s)/2;var c=K.ctx;gk=[];
    for(var i=0;i<n;i++){var x=ox+i*s+s*.13;gk.push(verlauf(c,x,0,x+s*.74,0,'#8f846f','#f3ead6'))}
    gs=function(y){return verlauf(c,0,y,0,y+s*.74,'#6a5022','#e4bb6e')};gf=function(y){return verlauf(c,0,y,0,y+s*.74,'#35574a','#a9cdb6')}},
   tippen:function(){richt=prog>m*.5?-1:1;halt=null},
   bild:function(t){var c=K.ctx,i,j;if(t1===null)t1=t;var dt=Math.max(0,Math.min(.05,t-t1));t1=t;
    if(halt!==null){if(t>halt){halt=null;if(!LX.ruhig)richt=prog>m*.5?-1:1}}
    else{prog+=richt*dt*(richt>0?1.35:3.4);if(prog>=m+1){prog=m+1;halt=t+8}if(prog<=0){prog=0;halt=t+1.6}}
    if(LX.ruhig&&halt===null&&prog===0)prog=m+1;
    // Schatten des Gewebes
    c.fillStyle=LX.sch(.5);c.shadowColor=LX.sch(.7);c.shadowBlur=22;c.shadowOffsetX=5;c.shadowOffsetY=8;
    for(i=0;i<n;i++){c.fillRect(ox+i*s+s*.13,oy-s*.7,s*.74,m*s+s*1.4)}c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetX=c.shadowOffsetY=0;
    for(i=0;i<n;i++){c.fillStyle=gk[i];c.fillRect(ox+i*s+s*.13,oy-s*.7,s*.74,m*s+s*1.4)}
    for(j=0;j<m;j++){var p=ease(prog-j);if(p<=0)continue;var y=oy+j*s+s*.13,xa=ox-s*.7,xb=xa+p*(n*s+s*1.4);
      c.fillStyle=j===9?gf(y):gs(y);c.fillRect(xa,y,xb-xa,s*.74);
      for(i=0;i<n;i++){var x=ox+i*s;if(x>xb)break;if(!oben(i,j)){c.fillStyle='rgba(30,20,8,.22)';c.fillRect(x-.6,y,1.2,s*.74);continue}
        c.fillStyle=gk[i];c.fillRect(x+s*.13,y-s*.15,s*.74,s*1.04);c.fillStyle='rgba(30,20,8,.3)';c.fillRect(x+s*.13,y-s*.15,s*.74,1);c.fillRect(x+s*.13,y+s*.89-1,s*.74,1)}}}}}});
})();

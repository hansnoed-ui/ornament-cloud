// Alison Knowles: einen Salat zubereiten. Eine Schüssel von oben, Blatt um Blatt fällt hinein; die Partitur ist ein Satz, die Aufführung jedes Mal anders.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'knowles',wer:'Alison Knowles',titel:'Einen Salat zubereiten',
 fuss:'Eine Schüssel, von oben gesehen. Blatt um Blatt fällt hinein, dann wird gemischt. Die ganze Partitur ist ein einziger Satz; was daraus wird, hängt von den Händen, den Blättern und dem Tag ab. Antippen mischt.',
 neu:function(K){var F,r=LX.rng(33),SP=[],L=[],t0=null,tl=null,letztes=0,misch=0,gb=null,aus=1,
   TON=[[[120,160,110],[62,108,74]],[[160,186,120],[96,140,84]],[[143,179,154],[79,125,99]],[[188,200,136],[128,150,84]],[[150,92,116],[96,52,78]],[[104,146,96],[52,92,60]]];
  function blatt(k){var S=128,o=LX.lw(S,S),c=o.getContext('2d'),q=LX.rng(k*7+2),n=14,i,P=[],T=TON[k%6];for(i=0;i<n;i++){var a=i/n*6.283,rr=(.3+.13*Math.cos(a)*1+.05*Math.sin(a*3+q()*6))*(1+.16*(q()-.5));P.push([S/2+Math.cos(a)*rr*S*1.05,S/2+Math.sin(a)*rr*S*.72])}
    c.beginPath();for(i=0;i<=n;i++){var p=P[i%n],p2=P[(i+1)%n],mx=(p[0]+p2[0])/2,my=(p[1]+p2[1])/2;if(i===0)c.moveTo(mx,my);else c.quadraticCurveTo(p[0],p[1],mx,my)}c.closePath();
    var g=c.createLinearGradient(S*.2,S*.2,S*.8,S*.8);g.addColorStop(0,'rgb('+T[0].join(',')+')');g.addColorStop(1,'rgb('+T[1].join(',')+')');c.fillStyle=g;c.fill();c.save();c.clip();
    // Wölbung und Adern
    var w=c.createRadialGradient(S*.4,S*.38,2,S*.5,S*.5,S*.5);w.addColorStop(0,'rgba(255,255,235,.3)');w.addColorStop(.6,'rgba(255,255,235,0)');w.addColorStop(1,'rgba(20,40,20,.28)');c.fillStyle=w;c.fillRect(0,0,S,S);
    c.strokeStyle='rgba(240,246,220,.55)';c.lineWidth=1.6;c.beginPath();c.moveTo(S*.12,S*.5);c.quadraticCurveTo(S*.5,S*.46,S*.9,S*.5);c.stroke();c.lineWidth=.7;c.strokeStyle='rgba(240,246,220,.35)';for(i=0;i<6;i++){var x=S*(.24+i*.1),d=(i%2?1:-1);c.beginPath();c.moveTo(x,S*.49);c.quadraticCurveTo(x+S*.06,S*.5+d*S*.1,x+S*.13,S*.5+d*S*.2);c.stroke()}
    c.restore();return o}
  function ziel(){var a=r()*6.283,d=Math.sqrt(r())*.66;return[Math.cos(a)*d,Math.sin(a)*d,r()*6.283]}
  return{bauen:function(){F=LX.feld(K);if(!SP.length)for(var i=0;i<6;i++)SP.push(blatt(i))},
   tippen:function(){},los:function(t,tipp){if(tipp&&L.length>3&&t-misch>3)this.mischen(t)},
   mischen:function(t){misch=t;L.forEach(function(b){var z=ziel();b.ax=b.x;b.ay=b.y;b.aw=b.w;b.zx=z[0];b.zy=z[1];b.zw=b.w+(r()-.5)*3;b.tm=t+r()*.8});L.sort(function(){return r()-.5})},
   bild:function(t){var c=K.ctx,n;if(t0===null){t0=t;letztes=t}if(tl===null)tl=t;tl=t;var m=F.m,hell=LX.thema==='hell',R=Math.min(m*.4,F.h*.42),cx=F.cx,cy=F.cy,tt=t-t0;
    if(LX.ruhig&&L.length<24){while(L.length<24){var z0=ziel();L.push({k:L.length%6,x:z0[0],y:z0[1],w:z0[2],t:-9,g:.34+r()*.14})}}
    if(!LX.ruhig){if(L.length<26&&t-letztes>.75&&aus>=1){var z=ziel();L.push({k:(r()*6)|0,x:z[0],y:z[1],w:z[2],t:t,g:.34+r()*.14});letztes=t;if(L.length===26)misch=t-6}
      if(L.length>=26&&t-misch>13&&tt<80)this.mischen(t);if(tt>80){aus=Math.max(0,1-(tt-80)/5);if(aus<=0){L=[];t0=t;letztes=t+1;aus=1}}}
    // Schüssel: Schatten, Körper, Höhlung, Rand
    LX.weich(c,K.D,function(){c.arc(cx,cy,R*1.02,0,6.3)},LX.schf(hell?.42:.8),22,R*.1,R*.13);
    var ke=hell?[246,242,232]:[214,206,190],g=c.createRadialGradient(cx-R*.4,cy-R*.45,R*.1,cx,cy,R*1.05);g.addColorStop(0,'rgb('+ke.join(',')+')');g.addColorStop(1,'rgb('+ke.map(function(v){return v*.8|0}).join(',')+')');c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,6.3);c.fill();
    var ri=R*.9,h=c.createRadialGradient(cx+R*.22,cy+R*.26,R*.05,cx,cy,ri);h.addColorStop(0,'rgb('+ke.map(function(v){return Math.min(255,v*1.02)|0}).join(',')+')');h.addColorStop(.7,'rgb('+ke.map(function(v){return v*.84|0}).join(',')+')');h.addColorStop(1,'rgb('+ke.map(function(v){return v*.6|0}).join(',')+')');c.fillStyle=h;c.beginPath();c.arc(cx,cy,ri,0,6.3);c.fill();
    var sg=c.createRadialGradient(cx-R*.3,cy-R*.34,ri*.5,cx-R*.14,cy-R*.16,ri*1.1);sg.addColorStop(0,'rgba(60,44,24,0)');sg.addColorStop(1,'rgba(60,44,24,.3)');c.save();c.beginPath();c.arc(cx,cy,ri,0,6.3);c.clip();c.fillStyle=sg;c.fillRect(cx-R,cy-R,2*R,2*R);
    // Blätter
    L.forEach(function(b){var e=LX.ruhig?1:ease((t-b.t)/1.1),x=b.x,y=b.y,w=b.w,hoch=1-e;if(b.tm!==undefined){var em=ease((t-b.tm)/2.4);if(em<1&&em>0){x=LX.mix(b.ax,b.zx,em);y=LX.mix(b.ay,b.zy,em);w=LX.mix(b.aw,b.zw,em);hoch=Math.sin(Math.PI*em)*.5}else if(em>=1){b.x=b.zx;b.y=b.zy;b.w=b.zw;x=b.x;y=b.y;w=b.w;b.tm=undefined}}
      if(e<=0)return;var s=b.g*R*2*(1+hoch*.5),px=cx+x*ri,py=cy+y*ri;c.globalAlpha=.3*aus*Math.min(1,e*2);c.drawImage(LX.schatten(),px-s*.42+hoch*R*.2+3,py-s*.3+hoch*R*.24+4,s*.9,s*.66);
      c.globalAlpha=Math.min(1,e*2.5)*aus;c.save();c.translate(px-hoch*R*.05,py-hoch*R*.12);c.rotate(w);c.drawImage(SP[b.k],-s/2,-s/2,s,s);c.restore()});
    c.globalAlpha=1;c.restore();
    c.strokeStyle='rgba(255,255,255,'+(hell?.9:.5)+')';c.lineWidth=1.4;c.beginPath();c.arc(cx,cy,R*.955,2.9,5.2);c.stroke();c.strokeStyle=LX.schf(.25);c.lineWidth=1;c.beginPath();c.arc(cx,cy,R*.995,-.4,2);c.stroke();
    LX.etikett(K,t-misch<4&&L.length>3?'Mischen':L.length<26?'Blatt '+L.length:'Jedes Mal anders',1)}}}});
})();

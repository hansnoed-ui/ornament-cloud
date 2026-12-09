// María Lugones: zwischen Welten reisen. Vier Kreise mit eigenen Mustern; ein Punkt reist und ist in jedem ein anderer.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'lugones',wer:'María Lugones',titel:'Zwischen Welten reisen',
 fuss:'Vier Kreise, jeder mit eigenem Muster, jeder eine Welt mit eigenen Regeln. Ein Punkt reist von einer zur nächsten und ist in jeder ein anderer: hier verspielt, dort ernst, hier unbeholfen, dort sicher. Die Philosophin aus Argentinien beschrieb so das Leben zwischen mehreren Welten. Die Welten verschmelzen nicht, und doch lernt man einander nur kennen, wenn man reist. Antippen schickt den Punkt weiter.',
 neu:function(K){var F,S,R,tl=null,tt=0,hin=-9,k=0,k0=0,W=[],NAM=['verspielt','ernst','unbeholfen','sicher'];
  function rad(i,a){if(i===0)return 1;if(i===1)return .82/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));if(i===2){var q=((a+1.5708)%2.0944+2.0944)%2.0944-1.0472;return .62/Math.cos(q)}return .82*(1+.34*Math.cos(5*a))}
  function muster(c,i,w){c.save();c.beginPath();c.arc(w[0],w[1],R,0,6.3);c.clip();c.strokeStyle=LX.rgba(LX.ELF,.24);c.fillStyle=LX.rgba(LX.ELF,.3);c.lineWidth=1;c.beginPath();var x,y;
   if(i===0){for(x=-R;x<R;x+=10)for(y=-R;y<R;y+=10){c.moveTo(w[0]+x+1.3,w[1]+y);c.arc(w[0]+x,w[1]+y,1.3,0,6.3)}c.fill()}
   else if(i===1){for(x=R*.2;x<R;x+=R*.2){c.moveTo(w[0]+x,w[1]);c.arc(w[0],w[1],x,0,6.3)}c.stroke()}
   else if(i===2){for(x=-R;x<R;x+=8){c.moveTo(w[0]+x,w[1]-R);c.lineTo(w[0]+x,w[1]+R)}c.stroke()}
   else{for(x=-2*R;x<2*R;x+=11){c.moveTo(w[0]+x,w[1]-R);c.lineTo(w[0]+x+R,w[1]+R);c.moveTo(w[0]+x+R,w[1]-R);c.lineTo(w[0]+x,w[1]+R)}c.stroke()}c.restore();
   c.strokeStyle=LX.rgba(LX.ELF,.5);c.lineWidth=1.1;c.beginPath();c.arc(w[0],w[1],R,0,6.3);c.stroke()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);R=Math.min(F.w*.2,F.h*.2);W=[[F.cx-F.w*.26,F.cy-F.h*.27],[F.cx+F.w*.26,F.cy-F.h*.2],[F.cx+F.w*.23,F.cy+F.h*.28],[F.cx-F.w*.25,F.cy+F.h*.21]]},
   tippen:function(){},los:function(t,tipp){if(tipp){if(tt-k0<2.6)k0=tt-2.6;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=1;else tt+=dt;
    var z=tt-k0;if(z>4.7&&!LX.ruhig){k=(k+1)%4;k0=tt;z=0}var n=(k+1)%4,m=ease((z-2.6)/2.1),a=W[k],b=W[n];
    for(i=0;i<4;i++){var p1=W[i],p2=W[(i+1)%4];c.strokeStyle=LX.rgba(LX.ELF,.16);c.lineWidth=1;c.setLineDash([2,5]);c.beginPath();c.moveTo(p1[0],p1[1]);c.quadraticCurveTo(F.cx,F.cy,p2[0],p2[1]);c.stroke();c.setLineDash([])}
    for(i=0;i<4;i++)muster(c,i,W[i]);
    var v=1-m,x=v*v*a[0]+2*v*m*F.cx+m*m*b[0]+(m>0?0:Math.cos(tt*1.1)*R*.3),y=v*v*a[1]+2*v*m*F.cy+m*m*b[1]+(m>0?0:Math.sin(tt*1.4)*R*.3),r=R*.3;
    LX.schein(c,x,y,r*2.4,LX.ROT,.5);c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();for(i=0;i<=60;i++){var w=i/60*6.2832,rr=r*LX.mix(rad(k,w),rad(n,w),m);if(i)c.lineTo(x+Math.cos(w+tt*.3)*rr,y+Math.sin(w+tt*.3)*rr);else c.moveTo(x+Math.cos(w+tt*.3)*rr,y+Math.sin(w+tt*.3)*rr)}c.closePath();c.fill();
    LX.etikett(K,m>0&&m<1?'Unterwegs zwischen zwei Welten':'In dieser Welt: '+NAM[m>=1?n:k],1)}}}});
})();

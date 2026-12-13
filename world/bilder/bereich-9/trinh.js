// Trinh T. Minh-ha: daneben sprechen. Eine Linie begleitet eine Form und schliesst sie nie ein.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'trinh',wer:'Trinh T. Minh-ha',titel:'Daneben sprechen',
 fuss:'Eine Form zieht langsam ihren Weg. Eine Linie begleitet sie in kleinem Abstand, folgt ihren Wendungen und schliesst sie nie ein. 1982 drehte die Filmemacherin in Dörfern im Senegal und verzichtete auf die übliche Stimme, die erklärt, wer diese Menschen sind. Sie wolle nicht über sie sprechen, sagt sie im Film, nur in ihrer Nähe. Antippen lässt die Linie näher rücken; sie berührt nicht.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,tap=-99;
  function pos(z){return[F.cx+F.w*.3*Math.sin(.31*z+1),F.cy+F.h*.32*Math.sin(.23*z)]}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){tap=tt;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=7;else tt+=dt;
    var m=pos(tt),v=pos(tt+.05),h=Math.atan2(v[1]-m[1],v[0]-m[0]),r=S*.075,ag=tt-tap,nah=ag>0&&ag<2.6?Math.sin(ag/2.6*3.1416):0,gap=22-14*nah;c.lineCap='round';c.lineJoin='round';
    // Spur der Begleitung
    c.strokeStyle=LX.rgba(LX.ELF,.2);c.lineWidth=1;c.setLineDash([2,6]);c.beginPath();for(i=44;i>=1;i--){var a=pos(tt-i*.16),b=pos(tt-i*.16+.05),w=Math.atan2(b[1]-a[1],b[0]-a[0])+1.5708,x=a[0]+Math.cos(w)*(r+22),y=a[1]+Math.sin(w)*(r+22);if(i===44)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke();c.setLineDash([]);
    for(i=1;i<24;i++){var q=pos(tt-i*.14);c.fillStyle=LX.rgba(LX.ROT,.22*(1-i/24));c.beginPath();c.arc(q[0],q[1],r*.5*(1-i/24),0,6.3);c.fill()}
    LX.schein(c,m[0],m[1],r*2.6,LX.ROT,.4);c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();for(i=0;i<=48;i++){var an=i/48*6.2832,rr=r*(1+.1*Math.sin(3*an+tt*.9)+.06*Math.sin(5*an-tt*.6));if(i)c.lineTo(m[0]+Math.cos(an)*rr,m[1]+Math.sin(an)*rr);else c.moveTo(m[0]+Math.cos(an)*rr,m[1]+Math.sin(an)*rr)}c.closePath();c.fill();
    var a0=h+.7+Math.sin(tt*.3)*.3,sp=3.2+1.7*nah;c.strokeStyle=LX.rgba(nah>.05?LX.GOLD:LX.ELF,.95);c.lineWidth=1.9;c.beginPath();c.arc(m[0],m[1],r*1.12+gap,a0,a0+sp);c.stroke();
    var ex=m[0]+Math.cos(a0+sp)*(r*1.12+gap),ey=m[1]+Math.sin(a0+sp)*(r*1.12+gap);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(ex,ey,2.4,0,6.3);c.fill();
    LX.etikett(K,t-hin<2.8?'Näher gerückt: sie schliesst nicht ein':'Daneben, nicht darüber',1)}}}});
})();

// Maurice Merleau-Ponty: die Hand, die berührt, wird berührt. Zwei weiche Formen liegen aneinander; welche tastet und welche berührt wird, wechselt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'merleau-ponty',wer:'Maurice Merleau-Ponty',titel:'Die Hand, die berührt, wird berührt',
 fuss:'Zwei weiche Formen liegen aneinander, wie eine Hand in der anderen. Die eine tastet, die andere wird betastet. Dann kehrt es sich um, langsam, ohne dass eine Seite gewinnt: Beides zugleich gelingt nie ganz. Der Körper ist beides, einer, der spürt, und etwas, das gespürt wird. Antippen lässt die Rollen wechseln.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,ph=0,ziel=0,u=0,nz=0;
  function form(c,cx,cy,R,seite,t,w){c.beginPath();for(var i=0;i<=80;i++){var a=i/80*6.283,r=R*(1+.1*Math.sin(a*2+w+t*.3)+.06*Math.sin(a*3-w*2+t*.22)+.04*Math.sin(a*5+w)),x=cx+Math.cos(a)*r*.82,y=cy+Math.sin(a)*r*1.12;
    var gr=seite<0?Math.min(x,F.cx+Math.sin((y-cy)/R*2.2+t*.25)*R*.07):Math.max(x,F.cx+Math.sin((y-cy)/R*2.2+t*.25)*R*.07);if(i)c.lineTo(gr,y);else c.moveTo(gr,y)}c.closePath()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},los:function(t,tipp){if(tipp){ziel=1-ziel;hin=t;nz=t+8}},
   bild:function(t){var c=K.ctx,i,s;if(tl===null){tl=t;nz=t+5}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){tt+=dt;if(t>nz){ziel=1-ziel;nz=t+7}}u+=(ziel-u)*Math.min(1,dt*.9);if(LX.ruhig)u=ziel;
    var R=Math.min(S*.27,F.w*.26),cy=F.cy,xl=F.cx-R*.62,xr=F.cx+R*.62;
    for(s=-1;s<=1;s+=2){var akt=s<0?1-u:u,cx=s<0?xl:xr;LX.schein(c,cx,cy,R*1.5,LX.ROT,.12+.2*akt);form(c,cx,cy,R,s,tt,s<0?0:2.4);c.fillStyle=LX.rgba(LX.ROT,.1+.5*akt);c.fill();c.strokeStyle=LX.rgba(LX.ELF,.55+.4*akt);c.lineWidth=1.4;c.stroke();
     // feine Tastlinien von der tastenden Seite zur Naht
     for(i=0;i<9;i++){var yy=cy+(i-4)*R*.2,pu=(tt*.45+i*.13)%1,x0=cx,x1=F.cx-s*3,xx=LX.mix(x0,x1,pu);c.fillStyle=LX.rgba(LX.GOLD,akt*Math.sin(pu*3.1416)*.9);c.beginPath();c.arc(xx,yy+Math.sin(pu*5+i)*4,1.8,0,6.3);c.fill()}}
    c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=1.6;c.beginPath();for(i=0;i<=40;i++){var y2=cy+(i/40-.5)*R*2.05,x2=F.cx+Math.sin((y2-cy)/R*2.2+tt*.25)*R*.07;if(i)c.lineTo(x2,y2);else c.moveTo(x2,y2)}c.stroke();LX.schein(c,F.cx,cy,R*.5,LX.GOLD,.16);
    LX.etikett(K,t-hin<2.2?'Die Rollen wechseln':(u<.5?'Links tastet, rechts wird berührt':'Rechts tastet, links wird berührt'),1)}}}});
})();

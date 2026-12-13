// Niklas Luhmann: Wahrnehmung mitteilen, ohne sie zu sagen. Zwei geschlossene Glaskugeln, in jeder ein eigenes Flimmern; dazwischen eine Form aus Messing.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'luhmann',wer:'Niklas Luhmann',titel:'Wahrnehmung mitteilen, ohne sie zu sagen',
 fuss:'Zwei geschlossene Glaskugeln, in jeder flimmert es auf eigene Art. Nichts geht von der einen in die andere. Antippen legt eine Form aus Messing in die Lücke: Beide richten ihr Flimmern auf sie aus, jede auf ihre Weise.',
 neu:function(K){var F,u=0,ziel=0,tl=null,naechste=null,r=LX.rng(15),A=[],B=[],i,N=46;
  for(i=0;i<N;i++){A.push({a:r()*6.28,d:Math.sqrt(r())*.78,w:.05+r()*.12,p:r()*6.28,k:i/N});B.push({s:r()*90,p:r()*6.28,k:i/N,d:.2+r()*.6})}
  function raute(k,s){var q=k*4,e=Math.floor(q),f=q-e,P=[[0,-1],[.62,0],[0,1],[-.62,0],[0,-1]];return[LX.mix(P[e][0],P[e+1][0],f)*s,LX.mix(P[e][1],P[e+1][1],f)*s]}
  function kugel(c,x,y,R,ton){var hl=LX.thema==='hell',g=c.createRadialGradient(x-R*.3,y-R*.35,R*.05,x,y,R);g.addColorStop(0,hl?'rgba(255,255,255,.7)':'rgba('+ton+',.2)');g.addColorStop(.6,hl?'rgba(246,243,236,.5)':'rgba(14,14,20,.78)');g.addColorStop(.93,hl?'rgba(196,192,186,.5)':'rgba(30,32,44,.86)');g.addColorStop(1,hl?'rgba(110,106,100,.6)':'rgba(120,130,150,.5)');c.beginPath();c.arc(x,y,R,0,6.3);c.fillStyle=g;c.fill()}
  function glas(c,x,y,R){c.save();c.beginPath();c.arc(x,y,R,0,6.3);c.clip();var s=c.createRadialGradient(x-R*.42,y-R*.48,0,x-R*.42,y-R*.48,R*.5);s.addColorStop(0,'rgba(255,255,255,.75)');s.addColorStop(.25,'rgba(255,255,255,.2)');s.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=s;c.fillRect(x-R,y-R,R*2,R*2);
    var w=c.createRadialGradient(x+R*.3,y+R*.55,0,x+R*.3,y+R*.55,R*.7);w.addColorStop(0,'rgba(236,200,140,.14)');w.addColorStop(1,'rgba(236,200,140,0)');c.fillStyle=w;c.fillRect(x-R,y-R,R*2,R*2);c.restore();
    c.beginPath();c.arc(x,y,R-.5,0,6.3);c.strokeStyle=LX.thema==='hell'?'rgba(80,76,70,.55)':'rgba(200,206,220,.4)';c.lineWidth=1;c.stroke()}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp){ziel=1-ziel;naechste=t+12.6}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2.5;if(!LX.ruhig&&t>naechste){ziel=1-ziel;naechste=t+(ziel?17:9)}
    u+=(ziel-u)*Math.min(1,dt*0.64);if(LX.ruhig)u=ziel;var e=ease(u),hoch=F.h>F.w*1.25,R=Math.min(F.m*.27,(hoch?F.h:F.w)*.168),ab=R*1.62,ax=hoch?F.cx:F.cx-ab,ay=hoch?F.cy-ab:F.cy,bx=hoch?F.cx:F.cx+ab,by=hoch?F.cy+ab:F.cy,tt=LX.ruhig?2:t,
      rx=hoch?0:1,ry=hoch?1:0,hell=LX.thema==='hell',gA=LX.glut(hell?[200,136,30]:[236,186,104]),gB=LX.glut(hell?[50,84,200]:[150,172,240]);
    LX.raum(K,F);if(!hell){var bg=c.createRadialGradient(F.cx,F.cy,0,F.cx,F.cy,F.m*.8);bg.addColorStop(0,'rgba(44,36,32,.55)');bg.addColorStop(1,'rgba(8,7,10,0)');c.fillStyle=bg;c.fillRect(F.x0,F.y0,F.w,F.h)}
    // Schatten und Glaskörper
    [[ax,ay],[bx,by]].forEach(function(p,k){c.save();c.translate(p[0],p[1]+R*1.02);c.scale(1,.16);LX.schein(c,0,0,R*1.25,hell?[70,52,28]:[0,0,0],hell?.4:.8);c.restore();kugel(c,p[0],p[1],R,k?'150,172,240':'236,186,104')});
    // Flimmern links: ruhige Bahnen; rechts: unruhiges Zittern. Mit der Form: links ihr Umriss, rechts ihre Achse
    c.save();c.globalCompositeOperation=LX.add();
    for(i=0;i<N;i++){var q=A[i],w=q.a+tt*q.w,fx=Math.cos(w)*q.d*R*.86,fy=Math.sin(w)*q.d*R*.86,z=raute(q.k,R*.5),en=ease(e*1.5-q.k*.5),x=LX.mix(fx,z[0]+rx*R*.16,en),y=LX.mix(fy,z[1]+ry*R*.16,en),al=.5+.5*Math.sin(tt*.8+q.p),gr=R*(.1+.05*al);c.globalAlpha=.45+.5*al;c.drawImage(gA,ax+x-gr,ay+y-gr,gr*2,gr*2);
      var b=B[i],jx=(LX.rausch(tt*.5+b.s,b.s)-.5)*2*R*.74,jy=(LX.rausch(b.s,tt*.5+b.s*1.7)-.5)*2*R*.74,jl=Math.sqrt(jx*jx+jy*jy)/(R*.8);if(jl>1){jx/=jl;jy/=jl}
      var zx=(LX.rausch(tt*1.4+b.s,3)-.5)*R*(b.k<.7?.1:.3)-rx*R*.16,zy2=(b.k<.7?(b.k/.7-.5)*R*1.2:(b.k<.85?-1:1)*R*.62+(LX.rausch(tt*1.4+b.s,7)-.5)*R*.26)-ry*R*.16,eb=ease(e*1.5-b.k*.5),bl=LX.hash(Math.floor(tt*3+b.p),i)>.35?1:.25,g2=R*(.08+.05*bl);
      c.globalAlpha=.4+.55*bl;c.drawImage(gB,bx+LX.mix(jx,zx,eb)-g2,by+LX.mix(jy,zy2,eb)-g2,g2*2,g2*2)}
    c.restore();glas(c,ax,ay,R);glas(c,bx,by,R);
    // die Form in der Lücke: Messing, vier Flächen, steht auf ihrer Spitze
    if(e>.005){var S=R*.34*(.6+.4*e),fy0=F.cy-(1-e)*R*.5,dr=Math.sin(tt*.25)*.35,br=S*.62*Math.cos(dr),kn=S*.62*Math.sin(dr)*.5;c.save();c.globalAlpha=e;c.translate(F.cx,fy0);
      c.save();c.translate(0,S*1.06);c.scale(1,.2);LX.schein(c,0,0,S*.9,hell?[70,52,28]:[0,0,0],hell?.4:.8);c.restore();
      [[[0,-S],[-br,0],[kn,S*.06]],[[0,-S],[kn,S*.06],[br,0]],[[0,S],[-br,0],[kn,S*.06]],[[0,S],[kn,S*.06],[br,0]]].forEach(function(P,k){c.beginPath();c.moveTo(P[0][0],P[0][1]);c.lineTo(P[1][0],P[1][1]);c.lineTo(P[2][0],P[2][1]);c.closePath();c.fillStyle=['#e9c98a','#b08a48','#8a6832','#5c4420'][k];c.fill()});
      c.strokeStyle='rgba(255,244,214,.7)';c.lineWidth=.7;c.beginPath();c.moveTo(0,-S);c.lineTo(kn,S*.06);c.lineTo(0,S);c.stroke();c.restore();
      // ihr Widerschein auf beiden Gläsern
      c.save();c.globalCompositeOperation=LX.add();c.globalAlpha=.5*e;var wr=R*.3;c.drawImage(gA,ax+rx*R*.72-wr*.4,ay+ry*R*.72-wr,wr*.8,wr*2);c.drawImage(gA,bx-rx*R*.72-wr*.4,by-ry*R*.72-wr,wr*.8,wr*2);c.restore()}
    LX.raumEnde(K,F,.55);LX.etikett(K,u>.5?'Eine Form':'Eine Lücke',Math.abs(u-.5)*2)}}}});
})();

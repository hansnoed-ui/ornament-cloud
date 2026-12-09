// Cao Fei: eine Stadt in der Online-Welt bauen. Eine Insel aus gestapelten Bauten schwebt über dem Wasser und dreht sich.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'cao-fei',wer:'Cao Fei',titel:'Eine Stadt im Netz bauen',
 fuss:'Eine Insel aus gestapelten Bauten schwebt über dem Wasser und dreht sich langsam. Von 2007 bis 2011 baute die Künstlerin in einer Online-Welt eine eigene Stadt aus allem, was das schnelle Bauen in China prägte: Türme, Schlote, ein Riesenrad. Sie war dort als erfundene Figur unterwegs und lud Gäste ein. Die Stadt gab es nur, solange jemand sie besuchte. Antippen setzt einen Block dazu.',
 neu:function(K){var F,S,u,tl=null,tt=0,hin=-9,B=[],ZU=[],next=3,ende=-99,rad=0;
  function dazu(){if(ende>0)return;var m=-1,mh=99;for(var i=0;i<B.length;i++){if(B[i].k||i===rad)continue;var h=B[i].h+B[i].e*.42+LX.hash(i,ZU.length)*.6;if(h<mh){mh=h;m=i}}ZU.push({i:m,n:B[m].e,g:tt});B[m].e++;if(ZU.length>=12)ende=tt+3}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);u=Math.min(F.w*.1,F.h*.1);if(!B.length){var z=LX.rng(12),mh=0;for(var gy=0;gy<4;gy++)for(var gx=0;gx<4;gx++){if(z()<.2)continue;var k=z()<.16,b={x:gx-1.5,y:gy-1.5,h:k?2.3+z():.5+Math.floor(z()*4)*.5,w:k?.2:.6+z()*.22,k:k,e:0,f:z()};B.push(b);if(!k&&b.h>mh){mh=b.h;rad=B.length-1}}}},
   tippen:function(){},los:function(t,tipp){if(tipp){dazu();next=tt+5;hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=2;else tt+=dt;
    if(tt>next&&!LX.ruhig){dazu();next=tt+5}
    if(ende>0&&tt>ende+1.5){ZU=[];for(i=0;i<B.length;i++)B[i].e=0;ende=-99}
    var a=tt*.14,ca=Math.cos(a),sa=Math.sin(a),cx=F.cx,cy=F.y0+F.h*.5+Math.sin(tt*.7)*4,zA=ende>0?1-ease((tt-ende)/1.4):1;
    function pr(x,y,h){return[cx+(x*ca-y*sa)*u,cy+(x*sa+y*ca)*u*.5-h*u]}
    function f(col,s,al){return 'rgba('+(Math.min(255,col[0]*s)|0)+','+(Math.min(255,col[1]*s)|0)+','+(Math.min(255,col[2]*s)|0)+','+al+')'}
    // Wasser
    var yw=cy+u*4.1;LX.see(c,cx,yw,u*3.4,.2,1);c.lineCap='round';for(i=0;i<5;i++){var ww=u*(2.6-i*.4)*(.8+.2*Math.sin(tt*.5+i*2));c.strokeStyle=LX.rgba(LX.ELF,.16-.02*i);c.lineWidth=1;c.beginPath();c.moveTo(cx-ww+Math.sin(tt*.3+i)*6,yw+(i-2)*7);c.lineTo(cx+ww+Math.sin(tt*.3+i)*6,yw+(i-2)*7);c.stroke()}
    // Insel: Unterseite und Platte
    var g=c.createLinearGradient(0,cy,0,cy+u*2.6);g.addColorStop(0,f(LX.ROT,.5,.9));g.addColorStop(1,f(LX.ROT,.3,0));c.fillStyle=g;c.beginPath();c.moveTo(cx-u*2.9,cy);c.quadraticCurveTo(cx-u*1.2,cy+u*1.6,cx-u*.1,cy+u*2.6);c.quadraticCurveTo(cx+u*1.3,cy+u*1.5,cx+u*2.9,cy);c.closePath();c.fill();
    c.fillStyle=f(LX.ROT,.62,1);c.beginPath();c.ellipse(cx,cy,u*2.9,u*1.45,0,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.ELF,.3);c.lineWidth=1;c.stroke();
    // Bauten
    var L=[];for(i=0;i<B.length;i++){var b=B[i];L.push({x:b.x,y:b.y,w:b.w,h0:0,h1:b.h,col:b.k?[LX.mix(LX.ROT[0],LX.ELF[0],.45),LX.mix(LX.ROT[1],LX.ELF[1],.45),LX.mix(LX.ROT[2],LX.ELF[2],.45)]:[LX.mix(LX.ROT[0],LX.ELF[0],b.f*.5),LX.mix(LX.ROT[1],LX.ELF[1],b.f*.5),LX.mix(LX.ROT[2],LX.ELF[2],b.f*.5)],al:1,d:b.x*sa+b.y*ca,k:b.k})}
    for(i=0;i<ZU.length;i++){var q=ZU[i],bb=B[q.i],ag=tt-q.g,fl=(1-ease(ag/.7))*3,h0=bb.h+q.n*.42+fl;L.push({x:bb.x,y:bb.y,w:bb.w*.72,h0:h0,h1:h0+.4,col:LX.GOLD,al:ease(ag/.3)*zA,d:bb.x*sa+bb.y*ca+.001*(q.n+1)})}
    L.sort(function(p,q){return p.d-q.d});
    var E=[[-1,-1],[1,-1],[1,1],[-1,1]],NO=[[0,-1],[1,0],[0,1],[-1,0]];
    for(i=0;i<L.length;i++){var o=L[i],hw=o.w/2;for(j=0;j<4;j++){var n=NO[j],vy=n[0]*sa+n[1]*ca;if(vy<=0)continue;var vx=n[0]*ca-n[1]*sa,s=.4+.5*Math.max(0,-.55*vx+.83*vy),e1=E[j],e2=E[(j+1)%4],p1=pr(o.x+e1[0]*hw,o.y+e1[1]*hw,o.h0),p2=pr(o.x+e2[0]*hw,o.y+e2[1]*hw,o.h0),p3=pr(o.x+e2[0]*hw,o.y+e2[1]*hw,o.h1),p4=pr(o.x+e1[0]*hw,o.y+e1[1]*hw,o.h1);
       c.fillStyle=f(o.col,s,o.al);c.beginPath();c.moveTo(p1[0],p1[1]);c.lineTo(p2[0],p2[1]);c.lineTo(p3[0],p3[1]);c.lineTo(p4[0],p4[1]);c.closePath();c.fill();
       if(!o.k&&o.col!==LX.GOLD){c.fillStyle=LX.rgba(LX.GOLD,.75);for(var hh=.3;hh<o.h1-.1;hh+=.5){var m1=pr(o.x+(e1[0]*.6+e2[0]*.4)*hw,o.y+(e1[1]*.6+e2[1]*.4)*hw,hh);c.fillRect(m1[0]-1,m1[1]-1,2,2)}}}
      c.fillStyle=f(o.col,1.12,o.al);c.beginPath();for(j=0;j<4;j++){var pt=pr(o.x+E[j][0]*hw,o.y+E[j][1]*hw,o.h1);if(j)c.lineTo(pt[0],pt[1]);else c.moveTo(pt[0],pt[1])}c.closePath();c.fill()}
    // Riesenrad
    var rb=B[rad],rm=pr(rb.x,rb.y,rb.h+rb.e*.42+.85),rr=u*.6;c.strokeStyle=LX.rgba(LX.GOLD,.9);c.lineWidth=1.1;c.beginPath();c.arc(rm[0],rm[1],rr,0,6.3);for(i=0;i<6;i++){var ra=tt*.4+i*1.047;c.moveTo(rm[0],rm[1]);c.lineTo(rm[0]+Math.cos(ra)*rr,rm[1]+Math.sin(ra)*rr)}c.moveTo(rm[0],rm[1]);c.lineTo(rm[0],rm[1]+u*.85);c.stroke();
    // Besucher
    c.globalCompositeOperation=LX.add();var gl=LX.glut(LX.ROT);for(i=0;i<7;i++){var ph=tt*(.25+i*.04)*(i%2?1:-1)+i*1.3,r2=2.1+((i*.37)%1)*1.3,bp=pr(Math.cos(ph)*r2,Math.sin(ph)*r2,.6+((i*.61)%1)*2.6+Math.sin(tt+i)*.15);c.drawImage(gl,bp[0]-9,bp[1]-9,18,18)}c.globalCompositeOperation='source-over';
    LX.etikett(K,t-hin<2.2?'Ein Block mehr':(ende>0&&tt>ende?'Die Stadt beginnt neu':'Die Stadt wächst: '+(B.length+ZU.length)+' Bauten'),1)}}}});
})();

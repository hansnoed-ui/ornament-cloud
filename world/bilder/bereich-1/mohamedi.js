// Nasreen Mohamedi: die Linie, an der der Blick nicht fertig wird. Ein Blatt im Streiflicht, Bleistiftlinien mit atmenden Abständen; Halten holt das Blatt heran.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'mohamedi',wer:'Nasreen Mohamedi',titel:'Die Linie, an der der Blick nicht fertig wird',
 fuss:'Feine Bleistiftlinien, deren Abstände sich langsam verschieben wie Atem; eine einzelne zieht schräg darüber. Halten holt sie heran, bis man das Korn des Strichs sieht und die Stelle, wo der Stift ansetzt.',
 neu:function(K){var gb=null,F,z=0,halt=false,bis=0,tl=null,graf=null,muster=null,N=36,L=[],r=LX.rng(41),i;
  for(i=0;i<N;i++)L.push({a:r()<.2?.1+r()*.3:0,e:r()<.25?.6+r()*.3:1,w:.45+r()*.5,g:.7+r()*.6,p:r()*6.28});
  function baue(){var dk=LX.thema!=='hell';gb=LX.thema;graf=LX.tex(192,192,function(x,y,p){var v=LX.rausch(x*.8,y*.8)*.55+LX.hash(x,y)*.45;p[0]=dk?232:52;p[1]=dk?224:50;p[2]=dk?206:56;p[3]=v<.2?0:Math.min(255,(v-.2)*640)})}
  return{bauen:function(){F=LX.feld(K);if(!graf||gb!==LX.thema)baue();muster=null},
   tippen:function(){halt=true},los:function(t,tipp){halt=false;if(tipp)bis=t+7},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var tt=LX.ruhig?20:t,zy=tt%32,an=halt||t<bis||(!LX.ruhig&&zy>11&&zy<21);
    z+=((an?1:0)-z)*Math.min(1,dt*0.88);var s=1+1.25*ease(z),bw=Math.min(F.w*.9,F.h*1.05),bh=bw*.8,fx=.2,fy=.74,
      X=F.cx-bw/2+(bw*(fx-.5))*(1-s)*ease(z)*1.0-(s-1)*bw*fx*0+0,Y;
    // Blickpunkt wandert beim Heranholen in die Mitte
    var px=LX.mix(F.cx-bw/2+bw*fx,F.cx,ease(z)),py=LX.mix(F.cy-bh/2+bh*fy,F.cy,ease(z));X=px-bw*fx*s;Y=py-bh*fy*s;
    c.save();c.beginPath();c.rect(0,F.y0-8,K.W,F.h+22);c.clip();
    var lx=.5+.5*Math.sin(tt*.05);
    
    if(!muster){muster=c.createPattern(graf,'repeat');try{muster.setTransform(new DOMMatrix().scale(.42))}catch(e){}}
    c.save();c.beginPath();c.rect(X,Y,bw*s,bh*s);c.clip();c.translate(X,Y);c.scale(s,s);c.strokeStyle=muster;c.lineCap='round';
    // das Bündel: Abstände atmen, die Gesamthöhe bleibt
    var sum=0,g=[];for(n=0;n<N;n++){g[n]=L[n].g*(1+.42*Math.sin(tt*.11+n*.31+L[n].p*.2));sum+=g[n]}var y=bh*.2,hh=bh*.42;
    for(n=0;n<N;n++){y+=g[n]/sum*hh;var q=L[n],x0=bw*(.14+q.a*.5),x1=bw*(.14+.72*q.e),sch=(n/N-.5)*bh*.05;c.lineWidth=q.w;c.globalAlpha=.42+.36*q.w;c.beginPath();c.moveTo(x0,y+sch*.2);c.lineTo(x1,y-sch);c.stroke();
      if(n%6===0){c.beginPath();c.moveTo(x0,y+sch*.2);c.lineTo(x1,y-sch);c.stroke()}}
    // die eine schräge Linie, langsam gezogen
    var zu=LX.ruhig?1:ease(((tt%64))/6),ax=bw*fx,ay=bh*fy,ex=bw*.88,ey=bh*.13;c.globalAlpha=1;c.lineWidth=1.05;
    for(n=0;n<2;n++){c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+(ex-ax)*zu,ay+(ey-ay)*zu);c.stroke()}
    c.fillStyle=muster;c.beginPath();c.arc(ax,ay,1.15,0,6.3);c.fill();c.beginPath();c.arc(ax,ay,.8,0,6.3);c.fill();
    c.restore();c.restore();LX.saum(K,0,F.y0-8,K.W,F.h+22,10);
    LX.etikett(K,z>.5?'Nah':'Fern',Math.abs(z-.5)*2)}}}});
})();

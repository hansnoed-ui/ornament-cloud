// Frida Kahlo: das Selbstbild in Serie. Ein Zeichen vervielfacht sich zum Rapport, bis nur das Muster bleibt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kahlo',wer:'Frida Kahlo',titel:'Das Selbstbild in Serie',
 fuss:'Ein Zeichen aus Bogen und Blüte, kein Gesicht. Es vervielfacht sich, erst vier, dann hundert, bis ein Rapport bleibt. Antippen holt das eine wieder heraus.',
 neu:function(K){var f,x0,y0,z=0,ziel=0,t1=null,naechste=null,tuch;
  function zeichen(c,s,sa){var r=LX.rng(sa),kr=.16+r()*.1,dr=(r()-.5)*.5,bl=5+Math.floor(r()*2),gr=.85+r()*.3,i;
    c.lineCap='round';c.strokeStyle=LX.thema==='hell'?'#1f1c1a':'#ece4d2';c.lineWidth=s*.05;c.beginPath();c.moveTo(-s*.34,s*.2);c.bezierCurveTo(-s*.22,s*(.2-kr*1.6),-s*.06,s*(.2-kr),0,s*.2);c.bezierCurveTo(s*.06,s*(.2-kr),s*.22,s*(.2-kr*1.6),s*.34,s*.2);c.stroke();
    c.save();c.translate(0,-s*.14);c.rotate(dr);for(i=0;i<bl;i++){c.save();c.rotate(i/bl*6.28318);c.fillStyle=i%2?'#6d9a82':'#8fb39a';c.beginPath();c.ellipse(0,-s*.1*gr,s*.055*gr,s*.1*gr,0,0,7);c.fill();c.restore()}
    c.fillStyle='#deb268';c.beginPath();c.arc(0,0,s*.04,0,7);c.fill();c.restore();
    c.fillStyle='#8a7f6c';c.beginPath();c.ellipse(-s*.2,-s*.08,s*.05,s*.022,-.6,0,7);c.fill();c.beginPath();c.ellipse(s*.2,-s*.08,s*.05,s*.022,.6,0,7);c.fill()}
  return{
   bauen:function(){f=Math.min(K.W-2*K.seite-6,K.H-K.oben-K.unten-6);x0=(K.W-f)/2;y0=K.oben+(K.H-K.oben-K.unten-f)/2;var D=K.D,m=36;
    tuch=document.createElement('canvas');tuch.width=tuch.height=(f+2*m)*D;var c=tuch.getContext('2d');c.scale(D,D);c.shadowColor=LX.sch(.7);c.shadowBlur=22;c.shadowOffsetX=5;c.shadowOffsetY=8;c.fillStyle='#e9dfc9';c.fillRect(m,m,f,f);c.shadowColor='transparent';
    c.lineWidth=.5;for(var i=0;i<f;i+=2.6){c.strokeStyle='rgba(110,92,60,.13)';c.beginPath();c.moveTo(m+i,m);c.lineTo(m+i,m+f);c.stroke();c.strokeStyle='rgba(255,253,244,.2)';c.beginPath();c.moveTo(m,m+i);c.lineTo(m+f,m+i);c.stroke()}
    var g=c.createLinearGradient(m,m,m+f,m+f);g.addColorStop(0,'rgba(255,252,240,.3)');g.addColorStop(1,'rgba(70,52,28,.2)');c.fillStyle=g;c.fillRect(m,m,f,f);tuch.m=m},
   tippen:function(x,y,t){ziel=ziel>.5?0:1;naechste=t+(ziel?16:7)},
   bild:function(t){var c=K.ctx;if(t1===null)t1=t;var dt=Math.max(0,Math.min(.05,t-t1));t1=t;if(naechste===null)naechste=t+2.2;if(!LX.ruhig&&t>naechste){ziel=ziel>.5?0:1;naechste=t+(ziel?16:7)}
    z+=(ziel-z)*Math.min(1,dt*(ziel>z?.42:1.5));var n=Math.pow(10,ease(z)),s=f/n*.92,m=tuch.m;
    c.save();c.beginPath();c.rect(x0,y0,f,f);c.clip();
    var cx=x0+f/2,cy=y0+f/2,kk=Math.ceil(n/2)+1;
    for(var i=-kk;i<=kk;i++)for(var j=-kk-1;j<=kk;j++){var x=cx+i*f/n,y=cy+(j+(Math.abs(i)%2?.5:0))*f/n;if(x<x0-s||x>x0+f+s||y<y0-s||y>y0+f+s)continue;
      c.save();c.translate(x,y);zeichen(c,s,(i+50)*131+(j+50)*17+3);c.restore()}
    c.restore();LX.saum(K,x0,y0,f,f)}}}});
})();

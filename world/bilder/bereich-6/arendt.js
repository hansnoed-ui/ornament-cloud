// Hannah Arendt: drei Tätigkeiten. Arbeiten kehrt wieder, Herstellen hinterlässt ein Ding, Handeln setzt etwas in Gang, das weiterläuft.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'arendt',wer:'Hannah Arendt',titel:'Drei Tätigkeiten unterscheiden',
 fuss:'Links das Arbeiten: Es beginnt immer wieder von vorn, und was entsteht, wird verbraucht. In der Mitte das Herstellen: Am Ende steht ein Ding, das bleibt. Rechts das Handeln: Jemand fängt etwas an, andere nehmen es auf, und niemand weiss, wohin es führt. Antippen setzt einen neuen Anfang.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,P=[],E=[];
  function start(t){var a=Math.floor(Math.random()*P.length);kante(a,t,0)}
  function kante(a,t,tief){var b,q=0;do{b=Math.floor(Math.random()*P.length)}while(b===a&&q++<9);E.push({a:a,b:b,g:t,tief:tief,f:false})}
  function wort(c,x,y,o,u){c.textAlign='center';c.font='500 11px "Barlow Condensed",sans-serif';c.fillStyle=LX.rgba(LX.ELF,.9);c.fillText(o,x,y);c.font='400 11px "Barlow Condensed",sans-serif';c.fillStyle=LX.rgba(LX.ELF,.55);c.fillText(u,x,y+15)}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(61),x=F.x0+F.w*5/6,r=Math.min(F.w/6.6,S*.17);P=[];for(var i=0;i<8;i++){var a=i/8*6.283+z()*.5,d=r*(.45+z()*.6);P.push({x:x+Math.cos(a)*d,y:F.cy-S*.04+Math.sin(a)*d*1.25,l:-9})}E=[]},tippen:function(){},
   los:function(t,tipp){if(tipp){start(t);nz=t+5;hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null){t0=t;nz=t+.8}var tt=LX.ruhig?9:Math.max(0,t-t0),cy=F.cy-S*.04,r=Math.min(F.w/7.4,S*.13),x1=F.x0+F.w/6,x2=F.x0+F.w/2,x3=F.x0+F.w*5/6;
    if(!LX.ruhig&&t>nz){start(t);nz=t+5}
    // Arbeiten
    var ph=(tt/4)%1,a=ph*6.283-1.571;c.strokeStyle=LX.rgba(LX.ELF,.4);c.lineWidth=1;c.beginPath();c.arc(x1,cy,r,0,6.3);c.stroke();
    c.strokeStyle=LX.rgba(LX.ROT,.9);c.lineWidth=2;c.lineCap='round';c.beginPath();c.arc(x1,cy,r,a-.9,a);c.stroke();c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(x1+Math.cos(a)*r,cy+Math.sin(a)*r,3,0,6.3);c.fill();
    var pr=ph<.8?ease(ph/.8):1-ease((ph-.8)/.2);c.fillStyle=LX.rgba(LX.GOLD,.85*pr);c.beginPath();c.arc(x1,cy,r*.3*pr,0,6.3);c.fill();
    // Herstellen
    var hz=tt%16,hp=ease(hz/6),ha=1-ease((hz-14.6)/1.4),s=r*.82,U=[[-s,s],[s,s],[s,-s],[-s,-s],[-s,s]],len=hp*4;c.strokeStyle=LX.rgba(LX.ELF,.95*ha);c.lineWidth=1.6;c.lineJoin='round';c.beginPath();c.moveTo(x2+U[0][0],cy+U[0][1]);
    for(i=0;i<4;i++){var f=Math.max(0,Math.min(1,len-i));if(f<=0)break;c.lineTo(x2+LX.mix(U[i][0],U[i+1][0],f),cy+LX.mix(U[i][1],U[i+1][1],f))}c.stroke();
    var hf=ease((hz-6)/1.5)*ha;if(hf>0){c.fillStyle=LX.rgba(LX.ELF,.14*hf);c.fillRect(x2-s,cy-s,2*s,2*s);c.strokeStyle=LX.rgba(LX.GOLD,.8*hf);c.lineWidth=1.2;c.beginPath();c.moveTo(x2-s*.5,cy);c.lineTo(x2+s*.5,cy);c.moveTo(x2,cy-s*.5);c.lineTo(x2,cy+s*.5);c.stroke()}
    else if(hp<1){var ii=Math.min(3,Math.floor(len)),ff=len-ii;c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(x2+LX.mix(U[ii][0],U[ii+1][0],ff),cy+LX.mix(U[ii][1],U[ii+1][1],ff),2.6,0,6.3);c.fill()}
    // Handeln
    for(i=E.length-1;i>=0;i--){var e=E[i],al=t-e.g;if(al<0)continue;var p=ease(al/.9),A=P[e.a],B=P[e.b],k=Math.max(0,1-Math.max(0,al-5)/2.5);
     if(al<.1)A.l=Math.max(A.l,t);if(p>=1&&!e.f){e.f=true;B.l=t;if(e.tief<3&&!LX.ruhig){kante(e.b,t+.25,e.tief+1);if(Math.random()<.45)kante(e.b,t+.5,e.tief+1)}}
     c.strokeStyle=LX.rgba(LX.GOLD,.75*k);c.lineWidth=1.2;c.beginPath();c.moveTo(A.x,A.y);c.lineTo(LX.mix(A.x,B.x,p),LX.mix(A.y,B.y,p));c.stroke();if(al>7.6)E.splice(i,1)}
    for(i=0;i<P.length;i++){var q=P[i],gl=Math.max(0,1-(t-q.l)/1.6);if(gl>0)LX.schein(c,q.x,q.y,14,LX.GOLD,gl*.7);c.fillStyle=LX.rgba(gl>0?LX.GOLD:LX.ELF,.85);c.beginPath();c.arc(q.x,q.y,2.6+gl*1.4,0,6.3);c.fill()}
    var wy=cy+Math.min(F.w/6.6,S*.17)*1.25+26;wort(c,x1,wy,'ARBEITEN','kehrt wieder');wort(c,x2,wy,'HERSTELLEN','bleibt');wort(c,x3,wy,'HANDELN','geht weiter');
    LX.etikett(K,t-hin<2.2?'Ein neuer Anfang':'Drei Tätigkeiten',1)}}}});
})();

// John Cage: Zeitklammern. Drei Stimmen, jede mit einem Fenster für den Anfang und einem für das Ende; dazwischen entscheidet der Moment.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'cage',wer:'John Cage',titel:'Zeitklammern',
 fuss:'Drei Stimmen, eine Minute, hier im Zeitraffer. Für jeden Klang ist nur ein Fenster gegeben, in dem er beginnen darf, und eines, in dem er enden soll. Bei jedem Durchgang fällt er anders; die früheren bleiben blass stehen. Dazwischen ist Stille, und auch sie ist nicht leer. Antippen setzt einen Zufallston.',
 neu:function(K){var F,t0=null,r=LX.rng(52),KL=[[4,10,15,21],[20,27,34,41],[39,45,51,58]],D=[],alt=[],ZU=[],T=60,pin=null,gb=null,ST=[],i;
  for(i=0;i<46;i++)ST.push({x:r(),y:r(),p:r()*6.28,s:.3+r()*.7});
  function wuerfle(){if(D.length){alt.push(D);if(alt.length>3)alt.shift()}D=KL.map(function(k){return{a:k[0]+r()*(k[1]-k[0]),e:k[2]+r()*(k[3]-k[2]),h:(r()-.5),st:.6+r()*.4}})}
  function baue(){gb=LX.thema;var col=LX.GOLD;pin=LX.tex(256,24,function(x,y,p){var v=Math.abs(y-11.5)/11.5,k=LX.fbm(x*.05,y*.3,3),tr=LX.fbm(x*.16,y*.22,3)*1.4,en=Math.min(1,x/22,(255-x)/40),a=Math.max(0,1-Math.pow(v,2.4)*(1.1+.5*k))*(.55+.45*tr)*Math.pow(en,.6);p[0]=col[0];p[1]=col[1];p[2]=col[2];p[3]=255*Math.min(1,a)})}
  function zeit(s){s=Math.floor(s);return Math.floor(s/60)+'′'+('0'+s%60).slice(-2)+'″'}
  return{bauen:function(){F=LX.feld(K);if(!pin||gb!==LX.thema)baue();if(!D.length)wuerfle()},
   tippen:function(x,y){this.tipp=[x,y]},los:function(){},
   bild:function(t){var c=K.ctx,k;if(t0===null)t0=t;var tt=LX.ruhig?47:Math.max(0,t-t0)*3;if(tt>T+9){t0=t;tt=0;wuerfle();ZU=[]}
    var bw=F.w*.94,X=F.cx-bw/2,px=function(s){return X+bw*s/T},ab=Math.min(F.h*.27,120),kopf=px(Math.min(T,tt));
    if(this.tipp){if(tt<T)ZU.push({s:tt,y:Math.max(F.y0+10,Math.min(F.y0+F.h-10,this.tipp[1])),t:t});this.tipp=null}
    // Stille: feiner Staub, der nie stillsteht
    ST.forEach(function(q){var x=F.x0+F.w*((q.x+t*.004*q.s)%1),y=F.y0+F.h*q.y+Math.sin(t*.2+q.p)*5;c.fillStyle=LX.rgba(LX.ELF,.1+.12*Math.sin(t*.5+q.p)*Math.sin(t*.5+q.p));c.beginPath();c.arc(x,y,.9*q.s+.3,0,6.3);c.fill()});
    c.font='300 10.5px "IBM Plex Mono",monospace';c.textBaseline='alphabetic';
    for(k=0;k<3;k++){var y=F.cy+(k-1)*ab,q=KL[k],d=D[k];
      c.strokeStyle=LX.rgba(LX.ELF,.22);c.lineWidth=.6;c.beginPath();c.moveTo(X,y);c.lineTo(X+bw,y);c.stroke();
      // Fenster für Anfang (oben) und Ende (unten)
      c.strokeStyle=LX.rgba(LX.ELF,.75);c.lineWidth=.9;c.beginPath();c.moveTo(px(q[0]),y-13);c.lineTo(px(q[0]),y-21);c.lineTo(px(q[1]),y-21);c.lineTo(px(q[1]),y-13);c.moveTo(px(q[2]),y+13);c.lineTo(px(q[2]),y+21);c.lineTo(px(q[3]),y+21);c.lineTo(px(q[3]),y+13);c.stroke();
      c.fillStyle=LX.rgba(LX.ELF,.78);c.textAlign='left';c.fillText(zeit(q[0])+' ↔ '+zeit(q[1]),px(q[0]),y-26);c.textAlign='right';c.fillText(zeit(q[2])+' ↔ '+zeit(q[3]),px(q[3]),y+33);
      alt.forEach(function(A,n){var o=A[k];c.globalAlpha=.1+.07*n;c.drawImage(pin,px(o.a),y-5+o.h*5,px(o.e)-px(o.a),10)});c.globalAlpha=1;
      if(tt>d.a){var bis=Math.min(tt,d.e),w=px(bis)-px(d.a),ges=px(d.e)-px(d.a);c.save();c.beginPath();c.rect(px(d.a),y-13,w,26);c.clip();c.globalAlpha=.95;c.drawImage(pin,px(d.a),y-11*d.st+d.h*4,ges,22*d.st);c.drawImage(pin,px(d.a),y-11*d.st+d.h*4,ges,22*d.st);c.restore();
        if(tt<d.e)LX.schein(c,px(tt),y+d.h*4,14,LX.GOLD,.45)}}
    ZU.forEach(function(z){var a=t-z.t,x=px(z.s);if(a<9){c.strokeStyle=LX.rgba(LX.ROT,.7*(1-a/9));c.lineWidth=1;c.beginPath();c.arc(x,z.y,3+a*5,0,6.3);c.stroke()}c.fillStyle=LX.rgba(LX.ROT,.9);c.beginPath();c.arc(x,z.y,2,0,6.3);c.fill()});
    // die laufende Zeit
    if(tt<=T){c.strokeStyle=LX.rgba(LX.ELF,.55);c.lineWidth=.7;c.beginPath();c.moveTo(kopf,F.cy-ab-34);c.lineTo(kopf,F.cy+ab+36);c.stroke()}
    LX.etikett(K,zeit(Math.min(T,tt)),1)}}}});
})();

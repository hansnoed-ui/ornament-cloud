// Marta Minujín: ein Tempel aus verbotenen Büchern. Aus Buchrücken wachsen Säulen und Gebälk; dann fliegen die Bücher davon.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'minujin',wer:'Marta Minujín',titel:'Ein Tempel aus verbotenen Büchern',
 fuss:'Buch um Buch wächst ein Tempel: Säulen, Gebälk, Giebel, alles aus Büchern, die verboten waren. Steht er, wird er nicht bewahrt. Die Bücher lösen sich und gehen an alle, die gekommen sind. Vom Denkmal bleibt ein Umriss; das Eigentliche ist jetzt in vielen Händen. Antippen gibt ein Buch weiter.',
 neu:function(K){var F,B=[],t0=null,hin=-9,frei=0,AUF=8,STEH=2.5,WEG=11,r=LX.rng(83);
  function bau(){B=[];var W=Math.min(F.w*.86,F.h*1.15),H=W*.62,x0=F.cx-W/2,yb=F.cy+H*.52,NS=6,sw=W*.085,bh=H*.62/12,i,k,FA=[LX.ELF,LX.ROT,LX.GOLD,[126,146,178],[196,146,158],[142,172,152]];
   function add(x,y,w,h,ord){B.push({x:x,y:y,w:w,h:h,o:ord+r()*.04,f:FA[Math.floor(r()*FA.length)],a:r()*6.28,v:.5+r()*.9,d:(r()-.5)*5})}
   for(i=0;i<NS;i++){var sx=x0+W*.04+i*(W*.92-sw)/(NS-1);for(k=0;k<12;k++){add(sx,yb-(k+1)*bh,sw*.48,bh-1.5,k/12*.6);add(sx+sw*.52,yb-(k+1)*bh,sw*.48,bh-1.5,k/12*.6+.02)}}
   var gy=yb-12*bh;for(i=0;i<22;i++)add(x0+i*W/22,gy-bh*1.2,W/22-1.5,bh*1.1,.64+i/22*.08);
   for(k=0;k<5;k++){var n=18-k*4,ww=W*(1-k*.21);for(i=0;i<n;i++)add(F.cx-ww/2+i*ww/n,gy-bh*1.2-(k+1)*bh*1.05,ww/n-1.5,bh*.95,.74+k*.05+i/n*.03)}
   B.sort(function(a,b){return a.o-b.o});B.forEach(function(b,i){b.i=i});B.W=W;B.H=H;B.yb=yb;B.x0=x0;B.gy=gy;B.bh=bh}
  return{bauen:function(){F=LX.feld(K);bau()},tippen:function(){},los:function(t,tipp){if(tipp){frei+=3;hin=t}},
   bild:function(t){var c=K.ctx,i,N=B.length;if(t0===null)t0=t;var tt=LX.ruhig?AUF+1:t-t0;if(tt>AUF+STEH+WEG+3.5){t0=t;tt=0;frei=0}
    var da=Math.floor(ease(tt/AUF)*N),weg=Math.min(N,Math.floor(Math.max(0,(tt-AUF-STEH)/WEG)*N)+frei*4),wegf=Math.max(0,(tt-AUF-STEH)/WEG)*N+frei*4;
    // der Umriss, der bleibt
    var ua=Math.min(.3,weg/N*.4);if(ua>0){c.strokeStyle=LX.rgba(LX.ELF,ua);c.lineWidth=1;c.beginPath();c.moveTo(B.x0,B.yb);c.lineTo(B.x0+B.W,B.yb);c.moveTo(B.x0,B.gy-B.bh*1.2);c.lineTo(B.x0+B.W,B.gy-B.bh*1.2);c.lineTo(F.cx,B.gy-B.bh*6.6);c.closePath();c.stroke()}
    for(i=0;i<da;i++){var b=B[i],fl=wegf-(N-1-i)*1.0;// von oben nach unten lösen
      if(fl<=0){c.fillStyle=LX.rgba(b.f,.9);c.fillRect(b.x,b.y,b.w,b.h)}else{var s=fl/N*WEG*1.0,e=Math.min(1,s/3.2),al=1-e;if(al<=0)continue;var dx=Math.cos(b.a)*F.m*.5*e*b.v,dy=Math.sin(b.a)*F.m*.5*e*b.v-F.m*.12*Math.sin(e*3.14);c.save();c.translate(b.x+b.w/2+dx,b.y+b.h/2+dy);c.rotate(b.d*e);c.fillStyle=LX.rgba(b.f,.9*al);c.fillRect(-b.w/2,-b.h/2,b.w,b.h);c.restore()}}
    if(t-hin<1.2)LX.schein(c,F.cx,B.gy-B.bh*3,F.m*.3,LX.GOLD,.25*(1-(t-hin)/1.2));
    LX.etikett(K,t-hin<2?'Ein Buch geht weiter':tt<AUF?da+' Bücher':weg<=0?'Der Tempel steht':weg>=N?'Alle Bücher sind verschenkt':weg+' Bücher verschenkt',1)}}}});
})();

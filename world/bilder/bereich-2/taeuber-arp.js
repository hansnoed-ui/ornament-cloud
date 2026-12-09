// Sophie Taeuber-Arp: dieselbe Form in jedem Stoff. Eine Komposition aus Kreisen und Rechtecken, gewebt, in Holz geschnitten, in Glas gelegt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'taeuber-arp',wer:'Sophie Taeuber-Arp',titel:'Dieselbe Form in jedem Stoff',
 fuss:'Kreise, Rechtecke, ein Halbkreis: dieselbe Anordnung, erst gewebt aus Faden, dann aus Holz geschnitten, dann in farbiges Glas gelegt. Die Form wandert durch die Stoffe und bleibt sich gleich; kein Stoff ist der eigentliche. Antippen wechselt.',
 neu:function(K){var F,L=[],gb=null,gw=0,st=0,von=0,u=1,tl=null,naechste=null,NAME=['Faden','Holz','Glas'],DD,
   FO=[{t:'k',x:.34,y:.3,r:.2,c:0},{t:'r',x:.66,y:.12,w:.16,h:.56,c:2},{t:'h',x:.42,y:.74,r:.24,c:3},{t:'k',x:.78,y:.8,r:.075,c:5},{t:'r',x:.1,y:.56,w:.42,h:.035,c:5},{t:'r',x:.12,y:.84,w:.07,h:.07,c:1},{t:'r',x:.23,y:.84,w:.07,h:.07,c:1},{t:'k',x:.52,y:.47,r:.05,c:4}],
   FD=[[222,178,104],[143,179,154],[111,163,184],[207,154,160],[236,226,204],[70,62,58]],FH=[[190,146,64],[96,146,116],[62,126,150],[184,112,124],[232,222,198],[52,46,44]];
  function pfad(c,f,S){c.beginPath();if(f.t==='k')c.arc(f.x*S,f.y*S,f.r*S,0,6.3);else if(f.t==='h'){c.arc(f.x*S,f.y*S,f.r*S,0,Math.PI);c.closePath()}else c.rect(f.x*S,f.y*S,f.w*S,f.h*S)}
  function baue(S){var hell=LX.thema==='hell',FA=hell?FH:FD,k;gb=LX.thema;gw=S;L=[];
    var web=LX.tex(16,16,function(x,y,p){var a=(x>>2)+(y>>2)&1,q=a?(y%4):(x%4),v=a?.9:1.04;v*=.86+.14*Math.sin((q+.5)/4*Math.PI);v-=((x%4===0&&!a)||(y%4===0&&a))?.16:0;p[0]=p[1]=p[2]=Math.max(0,Math.min(255,v*236))}),
      holz=LX.tex(256,256,function(x,y,p){var w=LX.fbm(x*.008,y*.03,3),v=.5+.5*Math.sin(x*.1+w*17),f=.8+.16*v+.08*(LX.rausch(x*1.2,y*.08)-.5);p[0]=255*f;p[1]=246*f;p[2]=228*f});
    for(k=0;k<3;k++){var o=LX.lw(S*1.2,S*1.2),c=o.getContext('2d');c.translate(S*.08,S*.08);
      FO.forEach(function(f,n){var col=FA[f.c],cs='rgb('+col.join(',')+')';c.save();
        if(k===0){pfad(c,f,S);c.shadowColor=LX.schf(.3);c.shadowBlur=S*.006;c.shadowOffsetY=S*.003;c.fillStyle=cs;c.fill();c.shadowColor='transparent';c.clip();c.globalCompositeOperation='multiply';var m=c.createPattern(web,'repeat');try{m.setTransform(new DOMMatrix().scale(S/520))}catch(e){}c.fillStyle=m;c.fillRect(0,0,S,S);
          c.globalCompositeOperation='source-over';c.globalAlpha=.1;c.fillStyle=c.createPattern(LX.korn(),'repeat');c.fillRect(0,0,S,S)}
        else if(k===1){pfad(c,f,S);c.shadowColor=LX.schf(hell?.5:.8);c.shadowBlur=S*.03;c.shadowOffsetX=S*.014;c.shadowOffsetY=S*.02;c.fillStyle=cs;c.fill();c.shadowColor='transparent';c.clip();c.globalCompositeOperation='multiply';var h=c.createPattern(holz,'repeat');try{h.setTransform(new DOMMatrix().rotate(n*37).scale(S/420))}catch(e){}c.fillStyle=h;c.fillRect(0,0,S,S);c.globalCompositeOperation='source-over';
          // Fase: Licht oben links, Schatten unten rechts
          c.lineWidth=S*.012;c.translate(S*.004,S*.005);pfad(c,f,S);c.strokeStyle='rgba(255,255,255,.5)';c.stroke();c.translate(-S*.008,-S*.01);pfad(c,f,S);c.strokeStyle='rgba(40,26,10,.42)';c.stroke()}
        else{pfad(c,f,S);c.shadowColor=LX.rgba(col,hell?.5:.45);c.shadowBlur=S*.05;c.shadowOffsetX=S*.03;c.shadowOffsetY=S*.04;c.fillStyle=LX.rgba(f.c===5?[110,104,100]:f.c===4?[214,226,222]:col,hell?.62:.6);c.fill();c.shadowColor='transparent';c.clip();
          var g=c.createLinearGradient(0,0,S,S);g.addColorStop(0,'rgba(255,255,255,.42)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(255,255,255,.16)');g.addColorStop(.7,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,S,S);
          c.lineWidth=S*.008;pfad(c,f,S);c.strokeStyle='rgba(255,255,255,.75)';c.stroke();c.lineWidth=S*.003;c.strokeStyle=LX.rgba(col.map(function(v){return v*.6|0}),.6);c.stroke()}
        c.restore()});L.push(o)}}
  function weiter(t){von=st;st=(st+1)%3;u=0;naechste=t+11}
  return{bauen:function(){F=LX.feld(K);DD=Math.min(K.D,2);var S=Math.round(Math.min(F.w*.96,F.h*.96)*DD);if(!L.length||gb!==LX.thema||gw!==S)baue(S)},
   tippen:function(){},los:function(t,tipp){if(tipp&&u>.6)weiter(t)},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+4;if(!LX.ruhig&&t>naechste)weiter(t);
    u=Math.min(1,u+dt*.3);if(LX.ruhig)u=1;var e=ease(u),S=gw/DD,X=F.cx-S/2-S*.08,Y=F.cy-S/2-S*.08,W=S*1.2;
    // weicher Wechsel, der von links nach rechts durch das Bild zieht
    if(e<1){var xs=X+W*(e*1.3-.15),br=W*.15;c.save();c.beginPath();c.rect(xs,Y,W,W);c.clip();c.drawImage(L[von],X,Y,W,W);c.restore();c.save();c.beginPath();c.rect(X,Y,xs-X,W);c.clip();c.drawImage(L[st],X,Y,W,W);c.restore();
      c.save();c.globalAlpha=1;var n,schritte=10;for(n=0;n<schritte;n++){c.save();c.beginPath();c.rect(xs+br*n/schritte,Y,br/schritte+.6,W);c.clip();c.globalAlpha=1-(n+.5)/schritte;c.drawImage(L[st],X,Y,W,W);c.restore()}c.restore();
      LX.schein(c,xs,F.cy,S*.5,LX.GOLD,.05)}
    else c.drawImage(L[st],X,Y,W,W);
    LX.etikett(K,NAME[u<.5?von:st],Math.abs(u-.5)*2)}}}});
})();

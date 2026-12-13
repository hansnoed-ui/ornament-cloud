// Agnes Martin: das Raster von Hand ziehen. Bleistiftlinien, eine nach der anderen, am Lineal gezogen, mit kleinen Ansätzen und wechselndem Druck; dazwischen ein Hauch Farbe.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'martin',wer:'Agnes Martin',titel:'Das Raster von Hand ziehen',
 fuss:'Eine Bleistiftlinie nach der anderen, am Lineal entlang gezogen, Stück um Stück. Wo der Stift neu ansetzt, bleibt eine winzige Lücke, der Druck der Hand wechselt: Das Raster ist genau und doch nicht mechanisch. Antippen beginnt ein neues, mit anderem Mass.',
 neu:function(K){var F,graf=null,gb=null,muster=null,t0=null,seed=3,G=null;
  function plan(s){var r=LX.rng(s*31+5),nh=16+(r()*15|0),nv=r()<.3?0:5+(r()*11|0),i,L=[];for(i=0;i<=nh;i++)L.push({h:1,p:i/nh,s:r()*90,w:.5+r()*.35});for(i=0;i<=nv&&nv;i++)L.push({h:0,p:i/nv,s:r()*90,w:.45+r()*.3});return{L:L,nh:nh,b:2+(r()*2|0),f:r()<.5}}
  function baue(){var dk=LX.thema!=='hell';gb=LX.thema;graf=LX.tex(192,192,function(x,y,p){var v=LX.rausch(x*.8,y*.8)*.55+LX.hash(x,y)*.45;p[0]=dk?232:58;p[1]=dk?224:56;p[2]=dk?206:62;p[3]=v<.2?0:Math.min(255,(v-.2)*640)})}
  return{bauen:function(){F=LX.feld(K);if(!graf||gb!==LX.thema)baue();muster=null;if(!G)G=plan(seed)},
   tippen:function(){},los:function(t,tipp){if(tipp&&t0!==null){var N=G.L.length,e=N*.75+2;if(t-t0<e+34)t0=t-(e+34)}},
   bild:function(t){var c=K.ctx,i,j;if(t0===null)t0=t;var N=G.L.length,ende=N*.75+2,tt=LX.ruhig?ende+5:t-t0,al=1;
    if(tt>ende+34){al=1-(tt-ende-34)/4;if(al<=0){seed++;G=plan(seed);t0=t;tt=0;al=1;N=G.L.length}}
    var bw=Math.min(F.w*.84,F.h*.9),X=F.cx-bw/2,Y=F.cy-bw/2,hell=LX.thema==='hell';
    if(!muster){muster=c.createPattern(graf,'repeat');try{muster.setTransform(new DOMMatrix().scale(.42))}catch(e){}}
    // Hauch von Farbe in jedem zweiten Band, an den Seiten auslaufend
    var wa=ease(tt/30)*al;for(i=0;i<G.nh;i+=G.b){var g=c.createLinearGradient(X,0,X+bw,0),s=(i/G.b)%2?(G.f?'111,163,184':'207,154,160'):(hell?'154,116,50':'222,178,104'),a=(hell?.13:.09)*wa;g.addColorStop(0,'rgba('+s+',0)');g.addColorStop(.1,'rgba('+s+','+a+')');g.addColorStop(.9,'rgba('+s+','+a+')');g.addColorStop(1,'rgba('+s+',0)');c.fillStyle=g;c.fillRect(X,Y+bw*i/G.nh,bw,bw/G.nh)}
    c.save();c.strokeStyle=muster;c.lineCap='round';var kopf=null;
    for(i=0;i<N;i++){var q=G.L[i],e=Math.max(0,Math.min(1,(tt-i*.75)/2));if(e<=0)break;e=e*e*(3-2*e);c.lineWidth=q.w;var ST=4+(q.s%2|0),k;
      // am Lineal gezogen, Stück um Stück: wo der Stift neu ansetzt, bleibt eine winzige Lücke, der Druck wechselt
      for(k=0;k<ST;k++){var u0=k/ST+(k?.004:0),u1=Math.min(e,(k+1)/ST-.004);if(u1<=u0)break;var ver=(LX.hash(q.s+k,i)-.5)*.7,dr=.75+.5*LX.hash(i+k*3.1,q.s);c.globalAlpha=Math.min(1,(.5+.4*q.w)*dr)*al;c.beginPath();var M=12;
        for(j=0;j<=M;j++){var u=u0+(u1-u0)*j/M,z=ver+(LX.rausch(q.s+u*30,i)-.5)*.35,x=q.h?X+bw*u:X+bw*q.p+z,y=q.h?Y+bw*q.p+z:Y+bw*u;if(j)c.lineTo(x,y);else c.moveTo(x,y);if(j===M&&e<1&&u1===e)kopf=[x,y]}
        c.stroke();if((i+k)%4===0)c.stroke()}}
    c.restore();
    if(kopf){c.fillStyle=LX.rgba(LX.ELF,.8);c.beginPath();c.arc(kopf[0],kopf[1],1.3,0,6.3);c.fill();LX.schein(c,kopf[0],kopf[1],9,LX.GOLD,.25)}
    LX.etikett(K,tt<ende?'Linie '+Math.min(N,1+Math.floor(tt/.75))+' von '+N:'Raster',1)}}}});
})();

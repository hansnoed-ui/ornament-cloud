// Bodys Isek Kingelez: die Stadt als Modell. Zuschnitte aus Karton richten sich auf und werden Häuser an einer Strasse; das Licht wandert.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kingelez',wer:'Bodys Isek Kingelez',titel:'Die Stadt als Modell',
 fuss:'Flache Zuschnitte aus Karton liegen auf dem Grund. Einer nach dem anderen richtet sich auf und wird Haus, Turm, Halle an einer Strasse. Es ist eine Stadt, in der niemand wohnt: eine Ordnung als Vorschlag. Antippen legt sie flach und baut sie nach anderem Plan.',
 neu:function(K){var F,t0=null,seed=6,H=null,ab=null,
   KA=[[201,172,128],[214,190,150],[186,156,112]],AK=[[222,178,104],[143,179,154],[111,163,184],[207,154,160],[236,226,204],[165,140,201]],AH=[[190,146,64],[96,146,116],[62,126,150],[184,112,124],[240,232,214],[120,96,168]];
  function plan(s){var r=LX.rng(s*23+9),L=[],i,j;for(j=0;j<4;j++)for(i=0;i<5;i++){if(r()<.1)continue;var w=.42+r()*.4,d=.42+r()*.4,yy=j+(j>1?.7:0),h=.5+r()*r()*3.2,typ=r();
      L.push({x:i+(1-w)/2,y:yy+(1-d)/2,w:w,d:d,h:h,k:(r()*3)|0,a:(r()*6)|0,a2:(r()*6)|0,typ:typ<.3?2:typ<.55?1:0,v:r(),st:.28+r()*.2})}
    L.sort(function(a,b){return(a.x+a.y)-(b.x+b.y)});L.forEach(function(b,n){b.t=.8+n*.8+b.v});return L}
  function huelle(P){P.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});var U=[],L=[],i,cr=function(o,a,b){return(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])};
    for(i=0;i<P.length;i++){while(L.length>1&&cr(L[L.length-2],L[L.length-1],P[i])<=0)L.pop();L.push(P[i])}for(i=P.length-1;i>=0;i--){while(U.length>1&&cr(U[U.length-2],U[U.length-1],P[i])<=0)U.pop();U.push(P[i])}L.pop();U.pop();return L.concat(U)}
  return{bauen:function(){F=LX.feld(K);if(!H)H=plan(seed)},
   tippen:function(){},los:function(t,tipp){if(tipp&&ab===null&&t0!==null)ab=t},
   bild:function(t){var c=K.ctx,n;if(t0===null)t0=t;var tt=LX.ruhig?200:t-t0,dau=.8+H.length*.8+6,flach=0;if(!LX.ruhig&&ab===null&&tt>dau+40)ab=t;
    if(ab!==null){flach=ease((t-ab)/4);if(t-ab>5){seed++;H=plan(seed);t0=t;tt=0;ab=null;flach=0}}
    var hell=LX.thema==='hell',s=Math.min(F.w/8.6,F.h/7.6),ox=F.cx+s*.15,oy=F.cy+s*.75,AC=hell?AH:AK,li=LX.ruhig?.4:Math.sin(t*.045),wx=.55+.5*li,wy=-.25-.2*li;
    function pr(x,y,z){x-=2.5;y-=2.35;return[ox+(x-y)*.866*s,oy+(x+y)*.5*s-z*s]}
    function vier(a,b,d,e,f){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1]);c.closePath();c.fillStyle=f;c.fill()}
    function ton(col,k){return 'rgb('+col.map(function(v){return Math.max(0,Math.min(255,v*k))|0}).join(',')+')'}
    LX.see(c,F.cx,F.cy+s*.4,F.m*.85,.5,1);
    // Strasse
    var sa=pr(-.3,2.2,0),sb=pr(5.3,2.2,0),sc=pr(5.3,2.5,0),sd=pr(-.3,2.5,0);c.strokeStyle=LX.rgba(LX.ROT,.55);c.lineWidth=1;c.setLineDash([7,6]);c.beginPath();c.moveTo((sa[0]+sd[0])/2,(sa[1]+sd[1])/2);c.lineTo((sb[0]+sc[0])/2,(sb[1]+sc[1])/2);c.stroke();c.setLineDash([]);
    var E=H.map(function(b){return ease((tt-b.t)/4.5)*(1-flach)});
    // Schatten
    H.forEach(function(b,n){var h=b.h*E[n];if(h<.02)return;var P=[],x,y;[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.d],[b.x,b.y+b.d]].forEach(function(v){P.push(pr(v[0],v[1],0));P.push(pr(v[0]+h*wx,v[1]+h*wy,0))});P=huelle(P);c.beginPath();P.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.closePath();c.fillStyle=LX.schf(hell?.13:.3);c.fill()});
    H.forEach(function(b,n){var e=E[n],h=b.h*e,col=KA[b.k],ein=Math.min(1,Math.max(0,(tt-b.t+3)/2))*(1-Math.max(0,flach-.8)*5);if(ein<=0)return;c.globalAlpha=ein;
      function kiste(x0,y0,x1,y1,z0,z1,col,ak){var l=.98+.1*li,rr=.74-.1*li;vier(pr(x0,y1,z0),pr(x1,y1,z0),pr(x1,y1,z1),pr(x0,y1,z1),ton(col,l*.92));vier(pr(x1,y0,z0),pr(x1,y1,z0),pr(x1,y1,z1),pr(x1,y0,z1),ton(col,rr));vier(pr(x0,y0,z1),pr(x1,y0,z1),pr(x1,y1,z1),pr(x0,y1,z1),ton(col,1.1));
        if(ak&&z1-z0>.25){var z;c.lineWidth=Math.max(1,s*.035);for(z=z0+b.st;z<z1-.08;z+=b.st){var p1=pr(x0,y1,z),p2=pr(x1,y1,z),p3=pr(x1,y0,z);c.strokeStyle=ton(ak,.95);c.beginPath();c.moveTo(p1[0],p1[1]);c.lineTo(p2[0],p2[1]);c.stroke();c.strokeStyle=ton(ak,.7);c.beginPath();c.moveTo(p2[0],p2[1]);c.lineTo(p3[0],p3[1]);c.stroke()}}
        var k1=pr(x0,y1,z1),k2=pr(x1,y1,z1),k3=pr(x1,y0,z1);c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=.7;c.beginPath();c.moveTo(k1[0],k1[1]);c.lineTo(k2[0],k2[1]);c.lineTo(k3[0],k3[1]);c.stroke()}
      kiste(b.x,b.y,b.x+b.w,b.y+b.d,0,Math.max(.012,h*(b.typ===1?.6:1)),col,AC[b.a]);
      if(h>.05){if(b.typ===1)kiste(b.x+b.w*.2,b.y+b.d*.2,b.x+b.w*.8,b.y+b.d*.8,h*.6,h,AC[b.a2],null);
        else if(b.typ===2)kiste(b.x-.04,b.y-.04,b.x+b.w+.04,b.y+b.d+.04,h,h+.09*e,AC[b.a2],null)}});
    c.globalAlpha=1;LX.etikett(K,flach>0?'Zuschnitt':tt<dau?'Aufrichten':'Ein Vorschlag',1)}}}});
})();

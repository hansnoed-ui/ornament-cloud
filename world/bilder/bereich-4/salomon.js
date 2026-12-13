// Charlotte Salomon: ein Leben in drei Farben. Blatt um Blatt aus Rot, Gelb und Blau, über tausend; dann Stille.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'salomon',wer:'Charlotte Salomon',titel:'Ein Leben in drei Farben',
 fuss:'Jedes kleine Feld ist ein Blatt, gemalt aus nur drei Farben: Rot, Gelb, Blau. In knapp zwei Jahren entstanden über tausend, immer schneller, als bliebe wenig Zeit. Dann hört es auf, und die Blätter bleiben. Antippen holt ein Blatt nach vorn.',
 neu:function(K){var F,t0=null,L,lc,n=0,N,sp,ze,z,gross=null,T=20;
  function blatt(c,x,y,w,h,seed,dick){var r=LX.rng(seed*13+5),hell=LX.thema==='hell',FA=hell?[[190,52,44],[214,160,40],[46,74,150]]:[[226,92,80],[236,196,96],[120,150,236]],i,k=3+(r()*2|0);c.lineCap='round';
    for(i=0;i<k;i++){c.strokeStyle=LX.rgba(FA[(seed+i+(r()*3|0))%3],.82);c.lineWidth=w*(.16+r()*.2)*dick;c.beginPath();c.moveTo(x+w*(.15+r()*.7),y+h*(.15+r()*.7));c.quadraticCurveTo(x+w*r(),y+h*r(),x+w*(.15+r()*.7),y+h*(.15+r()*.7));c.stroke()}}
  return{bauen:function(){F=LX.feld(K);z=Math.max(7,Math.floor(Math.sqrt(F.w*F.h/1060)));sp=Math.floor(F.w/z);ze=Math.floor(F.h/z);N=sp*ze;L=LX.lw(F.w*K.D,F.h*K.D);lc=L.getContext('2d');lc.scale(K.D,K.D);n=0},
   tippen:function(x,y){var i=Math.floor((x-(F.cx-sp*z/2))/z),j=Math.floor((y-F.y0)/z);if(i>=0&&i<sp&&j>=0&&j<ze&&j*sp+i<n)gross={s:j*sp+i,t:null}},los:function(){},
   bild:function(t){var c=K.ctx;if(t0===null)t0=t;var tt=LX.ruhig?T:Math.max(0,t-t0);if(tt>T+12){t0=t;tt=0;n=0;lc.clearRect(0,0,F.w,F.h)}
    var ziel=Math.min(N,Math.floor(N*Math.pow(Math.min(1,(tt+.4)/T),1.7))),q=0,x0=F.cx-sp*z/2;
    while(n<ziel&&q++<60){blatt(lc,(n%sp)*z+.6,Math.floor(n/sp)*z+.6,z-1.2,z-1.2,n,1);n++}
    var aus=tt>T+9.5?1-ease((tt-T-9.5)/2.5):1;c.globalAlpha=aus;c.drawImage(L,x0,F.y0,F.w,F.h);c.globalAlpha=1;
    if(n<N&&n>0){var lx=x0+((n-1)%sp)*z+z/2,ly=F.y0+Math.floor((n-1)/sp)*z+z/2;c.strokeStyle=LX.rgba(LX.ROT,.9);c.lineWidth=1;c.beginPath();c.arc(lx,ly,z*.8,0,6.3);c.stroke()}
    if(gross){if(gross.t===null)gross.t=t;var u=t-gross.t,a=ease(u/.5)*(1-ease((u-2.8)/.7)),G=F.m*.56;if(u>3.6)gross=null;else{var g=LX.T.gr;LX.schein(c,F.cx,F.cy,G*1.05,g,.97*a);LX.schein(c,F.cx,F.cy,G*.9,g,.9*a);c.globalAlpha=a;blatt(c,F.cx-G/2,F.cy-G/2,G,G,gross.s,.8);c.globalAlpha=1}}
    LX.etikett(K,n<N?'Blatt '+n:'Über tausend Blätter · 1940 bis 1942',aus)}}}});
})();

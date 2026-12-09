// Zeami: langsam beginnen, steigern, rasch enden. Ein Pinselzug in drei Zeitmassen; in ihm ein kleinerer mit demselben Verlauf, und noch einer.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'zeami',wer:'Zeami',titel:'Langsam beginnen, steigern, rasch enden',
 fuss:'Ein Pinselzug: Er setzt zögernd an, wird breiter und bewegter und reisst am Ende schnell ab. Darunter derselbe Verlauf noch einmal, kleiner, und noch einmal. Dasselbe Mass gilt für den ganzen Tag, das Stück, die einzelne Geste. Antippen beginnt mit anderem Schwung.',
 neu:function(K){var F,bw,bh,DD,L1=null,c1,lauf=null,warte=1,nr=0,seed=3,r=LX.rng(8),aus=1,weg=false,tl=null,PL=null,mark=[];
  function glatt(P){var Q=[],i,j,n=P.length;for(i=0;i<n-1;i++){var p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(n-1,i+2)];for(j=0;j<40;j++){var u=j/40,u2=u*u,u3=u2*u;
      Q.push([.5*(2*p1[0]+(-p0[0]+p2[0])*u+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*u2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*u3),.5*(2*p1[1]+(-p0[1]+p2[1])*u+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*u2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*u3)])}}Q.push(P[n-1]);return Q}
  function plan(s){var q=LX.rng(s*29+1),a=(q()-.5)*.1,b=.05+q()*.06,d=q()<.5?1:-1;return[[.0,.5+a],[.12,.5+a*.6],[.26,.5-d*b*.3],[.42,.5+d*b],[.58,.5-d*b*.9],[.72,.5+d*b*.5],[.86,.5-d*b*.2-.02],[1,.5-.07]]}
  // Zeitmass: die erste Hälfte der Zeit für ein Viertel des Wegs, das letzte Siebtel für fast ein Drittel
  function weg_(z){return z<.5?.25*(z/.5):z<.86?.25+.45*ease((z-.5)/.36)*1+0*(z):.7+.3*Math.pow((z-.86)/.14,.8)}
  var ST=[{x:.06,y:.27,w:.88,W:.075,dau:8.5},{x:.2,y:.58,w:.56,W:.046,dau:6},{x:.32,y:.8,w:.33,W:.027,dau:4}];
  function start(k){var s=ST[k],Q=glatt(PL.map(function(p){return[(s.x+p[0]*s.w)*bw*DD,(s.y+(p[1]-.5)*s.w*.9)*bh*DD]})),W=s.W*bw*DD,B=Math.max(6,Math.min(46,Math.round(W/1.4))),b=[],i;for(i=0;i<B;i++)b.push({o:(i/(B-1))*2-1+(r()-.5)*.08,l:.5+.5*r(),s:r()*90,x:0,y:0,da:false});return{s:s,Q:Q,W:W,b:b,i:1,z:0}}
  function zieh(L,dt){var Q=L.Q,n=Q.length,c=c1,s=L.s,k,j;L.z=Math.min(1,L.z+dt/s.dau);var bis=Math.min(n-1,Math.round(weg_(L.z)*(n-1)));c.lineCap='round';c.strokeStyle=LX.thema==='hell'?'rgb(24,22,27)':'rgb(236,228,210)';
    for(;L.i<=bis;L.i++){var u=L.i/(n-1),p=Q[L.i],q=Q[L.i-1],dx=p[0]-q[0],dy=p[1]-q[1],l=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/l,ny=dx/l,
        dr=u<.25?.22+.3*ease(u/.25):u<.7?.52+.48*Math.sin(Math.PI*(u-.25)/.9)+.1*Math.sin(u*40):Math.max(.06,1*(1-(u-.7)/.3)*.9+.08),w=L.W*dr/2;c.lineWidth=Math.max(1,L.W*dr/L.b.length*1.8);
      for(j=0;j<L.b.length;j++){k=L.b[j];var x=p[0]+nx*k.o*w,y=p[1]+ny*k.o*w,tr=u<.7?.25*u:.18+2.6*(u-.7),ink=k.l+.4-tr*(.5+1.3*LX.rausch(k.s,u*13))-.2*Math.abs(k.o)*u;
        if(ink>.14&&k.da){c.globalAlpha=Math.min(.66,ink*.72);c.beginPath();c.moveTo(k.x,k.y);c.lineTo(x,y);c.stroke()}k.x=x;k.y=y;k.da=ink>.14}}
    c.globalAlpha=1;return L.z>=1}
  return{bauen:function(){F=LX.feld(K);bw=Math.min(F.w,F.h*1.15);bh=Math.min(F.h,bw*1.1);DD=Math.min(K.D,2);L1=LX.lw(bw*DD,bh*DD);c1=L1.getContext('2d');PL=plan(seed);lauf=null;nr=0;warte=.4;aus=1;weg=false;
     if(LX.ruhig){for(var k=0;k<3;k++){var L=start(k);while(!zieh(L,.5));}nr=3}},
   tippen:function(){},los:function(t,tipp){if(tipp&&!weg&&nr>0)weg=true},
   bild:function(t){var c=K.ctx;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;
    if(!LX.ruhig){if(weg){aus-=dt*.4;if(aus<=0){c1.clearRect(0,0,L1.width,L1.height);seed++;PL=plan(seed);aus=1;weg=false;nr=0;lauf=null;warte=1.2}}
     else if(lauf){if(zieh(lauf,dt)){lauf=null;warte=nr>=3?22:1.2}}else{warte-=dt;if(warte<=0){if(nr>=3)weg=true;else{lauf=start(nr);nr++}}}}
    var X=F.cx-bw/2,Y=F.cy-bh/2,hell=LX.thema==='hell';
    c.save();c.shadowColor=hell?'rgba(40,38,46,.5)':'rgba(236,228,210,.45)';c.shadowBlur=3*K.D;c.shadowOffsetX=6000*K.D;c.globalAlpha=.5*Math.max(0,aus);c.drawImage(L1,X-6000,Y,bw,bh);c.restore();
    c.globalAlpha=Math.max(0,aus);c.drawImage(L1,X,Y,bw,bh);c.globalAlpha=1;
    var ph='';if(lauf){var p=lauf.Q[Math.min(lauf.Q.length-1,lauf.i)];LX.schein(c,X+p[0]/DD,Y+p[1]/DD,Math.max(6,lauf.W/DD*.9),hell?[255,255,255]:LX.GOLD,.35);ph=lauf.z<.5?'Langsam beginnen':lauf.z<.86?'Steigern':'Rasch enden'}
    // drei Marken unter dem grossen Zug
    var s=ST[0],my=Y+(s.y+.19)*bh,gz=nr>=1?(lauf&&nr===1?lauf.z:1):0;c.font='500 10px "Barlow Condensed",sans-serif';c.textAlign='center';try{c.letterSpacing='2px'}catch(e){}
    [['LANGSAM',.125,0],['STEIGERN',.475,.5],['RASCH',.85,.86]].forEach(function(m){var al=ease((gz-m[2])*8)*Math.max(0,aus);if(al<=0)return;c.fillStyle=LX.rgba(LX.ROT,al);c.fillText(m[0],X+(s.x+m[1]*s.w)*bw,my)});try{c.letterSpacing='0px'}catch(e){}
    c.strokeStyle=LX.rgba(LX.ROT,.5*ease(gz*4)*Math.max(0,aus));c.lineWidth=.7;c.beginPath();[.25,.7].forEach(function(u){var x=X+(s.x+u*s.w)*bw;c.moveTo(x,my-9);c.lineTo(x,my+3)});c.stroke();
    LX.etikett(K,ph||(nr>=3?'Dasselbe Mass in jeder Grösse':'Ein Zug'),1)}}}});
})();

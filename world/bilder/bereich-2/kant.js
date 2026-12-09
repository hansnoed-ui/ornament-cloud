// Immanuel Kant: Schönheit ohne Zweck. Eine Ranke wächst, verzweigt sich, rollt sich ein; sie bedeutet nichts und will nichts.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'kant',wer:'Immanuel Kant',titel:'Schönheit ohne Zweck',
 fuss:'Eine Ranke wächst über die Seite, verzweigt sich und rollt sich an den Enden ein. Sie stellt nichts dar, dient zu nichts und gefällt doch: Auf die Frage «Wozu?» bleibt die Antwort leer. Antippen lässt eine andere wachsen.',
 neu:function(K){var F,t0=null,seed=4,S=null,BL=null,DAU=18,lager=null,lk='';
  function plan(s){var r=LX.rng(s*19+7),ph=r()*6.28,am=.07+r()*.06,fl=r()<.5,St=[],B=[],i,k,P=[];
    function stamm(u){var x=.14+.7*u,y=.86-.66*u+am*Math.sin(u*7.2+ph);return[fl?1-x:x,y]}
    for(i=0;i<=160;i++){var p=stamm(i/160);P.push([p[0],p[1],.0065*(1-.7*i/160)])}St.push({P:P,t:0,d:DAU});
    function ranke(x,y,w,seite,gr,t,d){var Q=[],n=Math.round(70+20*gr),h=w;for(i=0;i<n;i++){Q.push([x,y,.0042*gr*(1-i/n)+.001]);var ds=.0105*gr*(1-i/n*.8);x+=Math.cos(h)*ds;y+=Math.sin(h)*ds;h+=seite*(.02+i*.0034/gr)}St.push({P:Q,t:t,d:d});return Q}
    for(k=0;k<7;k++){var u=.03+k*.135+(r()-.5)*.03,a=stamm(u),b=stamm(u+.01),w=Math.atan2(b[1]-a[1],b[0]-a[0]),seite=k%2?1:-1,gr=.75+.5*Math.sin(Math.PI*(k+.5)/7)+r()*.2,Q=ranke(a[0],a[1],w+seite*.85,seite,gr,u*DAU,4.5);
      var m=Q[(Q.length*.3)|0],m2=Q[(Q.length*.3+1)|0];ranke(m[0],m[1],Math.atan2(m2[1]-m[1],m2[0]-m[0])-seite*.9,-seite,gr*.5,u*DAU+1.5,3.5);
      B.push({x:a[0],y:a[1],w:w-seite*(1.0+r()*.4),l:.055+r()*.035,t:u*DAU+.5});if(r()<.6)B.push({x:m[0],y:m[1],w:Math.atan2(m2[1]-m[1],m2[0]-m[0])+seite*1.1,l:.035+r()*.02,t:u*DAU+2.2})}
    return{S:St,B:B}}
  return{bauen:function(){F=LX.feld(K);if(!S){var p=plan(seed);S=p.S;BL=p.B}},
   tippen:function(){},los:function(t,tipp){if(tipp){seed++;var p=plan(seed);S=p.S;BL=p.B;t0=t}},
   bild:function(t){var c=K.ctx,i,c0=c;if(t0===null)t0=t;var tt=LX.ruhig?DAU+20:Math.max(0,t-t0),aus=1;if(!LX.ruhig&&tt>DAU+40){aus=1-(tt-DAU-40)/5;if(aus<=0){seed++;var p=plan(seed);S=p.S;BL=p.B;t0=t;tt=0;aus=1}}
    var bw=Math.min(F.w,F.h*.95),bh=Math.min(F.h*.96,bw*1.2),X=F.cx-bw/2,Y=F.cy-bh/2,sk=Math.min(bw,bh);c.lineCap='round';
    function zieh(dx,dy,f){c.strokeStyle=f;S.forEach(function(s){var e=(tt-s.t)/s.d;if(e<=0)return;e=Math.min(1,e);var n=s.P.length,bis=Math.floor((n-1)*(s===S[0]?e:ease(e)));for(i=2;i<=bis+1;i+=2){var a=s.P[i-2],b=s.P[Math.min(bis,i)];c.lineWidth=Math.max(.6,(a[2]+b[2])*.5*sk*2);c.beginPath();c.moveTo(X+a[0]*bw+dx,Y+a[1]*bh+dy);c.lineTo(X+b[0]*bw+dx,Y+b[1]*bh+dy);c.stroke()}})}
    function blaetter(dx,dy,f){c.fillStyle=f;BL.forEach(function(b){var e=ease((tt-b.t)/2.5);if(e<=0)return;var l=b.l*sk*e;c.save();c.translate(X+b.x*bw+dx,Y+b.y*bh+dy);c.rotate(b.w);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.5,-l*.42,l,0);c.quadraticCurveTo(l*.5,l*.3,0,0);c.fill();c.restore()})}
    var fertig=tt>DAU+12,ky=[seed,LX.thema,F.w,F.h,K.D].join();
    if(fertig&&lk===ky){c.globalAlpha=Math.max(0,aus);c.drawImage(lager,0,0,K.W,K.H);c.globalAlpha=1}
    else{var a0=aus;if(fertig){lager=LX.lw(K.W*K.D,K.H*K.D);c=lager.getContext('2d');c.scale(K.D,K.D);c.lineCap='round';aus=1}
    blaetter(1.2,1.8,LX.schf(.16*aus));zieh(1,1.6,LX.schf(.16*aus));
    blaetter(0,0,LX.rgba(LX.ROT,.9*aus));zieh(0,0,LX.rgba(LX.ELF,.92*aus));
    // Blattadern
    c.strokeStyle=LX.rgba(LX.T.gr,.5*aus);c.lineWidth=.6;BL.forEach(function(b){var e=ease((tt-b.t)/2.5);if(e<.5)return;var l=b.l*sk*e;c.save();c.translate(X+b.x*bw,Y+b.y*bh);c.rotate(b.w);c.beginPath();c.moveTo(l*.08,0);c.quadraticCurveTo(l*.5,-l*.06,l*.92,0);c.stroke();c.restore()});
      if(fertig){c=c0;lk=ky;aus=a0;c.globalAlpha=Math.max(0,aus);c.drawImage(lager,0,0,K.W,K.H);c.globalAlpha=1}}
    if(tt<DAU){var st=S[0].P,k=Math.max(0,Math.min(st.length-1,Math.floor((st.length-1)*tt/DAU))),p=st[k];LX.schein(c,X+p[0]*bw,Y+p[1]*bh,12,LX.GOLD,.35)}
    LX.etikett(K,tt<DAU+8?'Wozu?':'Ohne Wozu',tt<DAU+8?1:ease((tt-DAU-8)/3))}}}});
})();

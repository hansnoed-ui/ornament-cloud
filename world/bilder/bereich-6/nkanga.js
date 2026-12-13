// Otobong Nkanga: dem Stoff auf seinem Weg folgen. Ströme fliessen zu einem Block; Stücke gehen hinaus, ein Faden läuft zurück.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'nkanga',wer:'Otobong Nkanga',titel:'Dem Stoff auf seinem Weg folgen',
 fuss:'Von mehreren Seiten fliessen Stoffe zusammen und werden in der Mitte zu einem Block: einer Seife. Stück um Stück geht sie hinaus, von Hand zu Hand. Was dafür zurückkommt, läuft als feiner Faden zurück in den Kreislauf und nährt das Nächste. Das Werk ist kein Ding, sondern dieser Kreislauf. Antippen schickt ein Stück auf den Weg.',
 neu:function(K){var F,t0=null,hin=-9,r=LX.rng(41),Q=[],S=[],ns=0,NQ=5;
  function stueck(t){var a=r()*6.2832;S.push({t:t,a:a,d:.3+r()*.14,q:Math.floor(r()*NQ)});if(S.length>14)S.shift()}
  return{bauen:function(){F=LX.feld(K);Q=[];for(var i=0;i<NQ;i++){var a=-2.2+i*1.26;Q.push([F.cx+Math.cos(a)*F.w*.46,F.cy+Math.sin(a)*F.h*.44,a])}},tippen:function(){},los:function(t,tipp){if(tipp){stueck(t);hin=t}},
   bild:function(t){var c=K.ctx,i,k;if(t0===null){t0=t;ns=t+5}var tt=LX.ruhig?12:t-t0;if(!LX.ruhig&&t>ns){stueck(t);ns=t+2.1}
    var gross=ease(tt/6),bw=F.m*.11*(.25+.75*gross);
    // Ströme: Teilchen auf gebogenen Bahnen
    for(i=0;i<NQ;i++){var q=Q[i],mx=(q[0]+F.cx)/2+Math.sin(q[2]*3)*F.m*.12,my=(q[1]+F.cy)/2+Math.cos(q[2]*2)*F.m*.12;
      c.strokeStyle=LX.rgba(LX.ROT,.3);c.lineWidth=1;c.beginPath();c.moveTo(q[0],q[1]);c.quadraticCurveTo(mx,my,F.cx,F.cy);c.stroke();
      for(k=0;k<7;k++){var u=((tt*.16+k/7+i*.13)%1),v=1-u,x=v*v*q[0]+2*v*u*mx+u*u*F.cx,y=v*v*q[1]+2*v*u*my+u*u*F.cy;c.fillStyle=LX.rgba(LX.ROT,.85*Math.min(1,u*5)*(1-u*.4));c.beginPath();c.arc(x,y,1.8+1.2*u,0,6.3);c.fill()}
      c.fillStyle=LX.rgba(LX.ELF,.8);c.beginPath();c.arc(q[0],q[1],3.4,0,6.3);c.fill()}
    // Stücke gehen hinaus, der Faden kommt zurück
    S.forEach(function(s){var a=t-s.t,e=ease(a/3),al=1-ease((a-9)/3);if(al<=0)return;var x=F.cx+Math.cos(s.a)*F.m*s.d*e,y=F.cy+Math.sin(s.a)*F.m*s.d*e,z=bw*.34;
      c.save();c.translate(x,y);c.rotate(s.a+e*1.4);c.fillStyle=LX.rgba(LX.ELF,.92*al);c.fillRect(-z/2,-z/2,z,z);c.restore();
      if(a>3){var rr=ease((a-3)/3.5),q2=Q[s.q];c.strokeStyle=LX.rgba(LX.GOLD,.75*al);c.lineWidth=1.1;c.beginPath();c.moveTo(x,y);c.lineTo(LX.mix(x,q2[0],rr),LX.mix(y,q2[1],rr));c.stroke();if(rr<1)LX.schein(c,LX.mix(x,q2[0],rr),LX.mix(y,q2[1],rr),8,LX.GOLD,.6*al);else LX.schein(c,q2[0],q2[1],14,LX.GOLD,.45*al)}});
    // der Block
    LX.schein(c,F.cx,F.cy,bw*1.9,LX.ROT,.25*gross);var g=c.createLinearGradient(F.cx-bw/2,F.cy-bw/2,F.cx+bw/2,F.cy+bw/2),hell=LX.thema==='hell';g.addColorStop(0,hell?'rgb(70,64,58)':'rgb(214,206,190)');g.addColorStop(1,hell?'rgb(34,31,28)':'rgb(150,143,130)');c.fillStyle=g;c.fillRect(F.cx-bw/2,F.cy-bw/2,bw,bw);
    c.strokeStyle=LX.rgba(LX.T.gr,.35);c.lineWidth=1;c.beginPath();for(i=1;i<3;i++){c.moveTo(F.cx-bw/2+i*bw/3,F.cy-bw/2);c.lineTo(F.cx-bw/2+i*bw/3,F.cy+bw/2);c.moveTo(F.cx-bw/2,F.cy-bw/2+i*bw/3);c.lineTo(F.cx+bw/2,F.cy-bw/2+i*bw/3)}c.stroke();
    LX.etikett(K,t-hin<2.4?'Ein Stück geht hinaus':tt<6?'Die Stoffe kommen zusammen':'Hinaus und zurück',1)}}}});
})();

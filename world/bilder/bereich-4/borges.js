// Jorge Luis Borges: die Verzweigung. Ein Weg gabelt sich, jede Gabel gabelt sich wieder; alle Zweige bleiben bestehen und werden zugleich gegangen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'borges',wer:'Jorge Luis Borges',titel:'Die Verzweigung',
 fuss:'Ein Weg gabelt sich. Jeder Zweig gabelt sich wieder, und keiner fällt weg: Auf jedem geht ein Licht weiter. In gewöhnlichen Geschichten wählt man einen Weg. In diesem Garten werden alle zugleich gegangen, und die Zeit selbst verzweigt sich. Antippen pflanzt einen anderen Garten.',
 neu:function(K){var F,t0=null,seed=2,E=[],TF=6,SCH=2.1;
  function bau(){var r=LX.rng(seed),i,l;E=[];for(l=0;l<=TF;l++)E.push([]);var unten=F.y0+F.h*.98;
    function y(l){return unten-F.h*.95*Math.pow(l/(TF+1),.82)}
    (function ast(l,x,idx){var y0=y(l),y1=y(l+1);if(l===0){E[0].push([x,y0,x,y1]);ast(1,x,0);return}if(l>TF)return;var sp=F.w*.46/Math.pow(2,l)*(1.02+.0*l);[-1,1].forEach(function(s){var x1=x+s*sp*(.82+r()*.36);E[l].push([x,y0,x1,y1]);ast(l+1,x1,0)})})(0,F.cx,0)}
  return{bauen:function(){F=LX.feld(K);bau()},tippen:function(){},los:function(t,tipp){if(tipp){seed+=5;bau();t0=t}},
   bild:function(t){var c=K.ctx,l,i;if(t0===null)t0=t;var T=(TF+1)*SCH+9,tt=LX.ruhig?T-4:Math.max(0,t-t0);if(tt>T){t0=t;tt=0;seed+=5;bau()}var g=tt/SCH+.55,aus=tt>T-2.2?1-ease((tt-T+2.2)/2.2):1,sp=LX.glut(LX.ROT);
    c.lineCap='round';var spitzen=[];
    for(l=0;l<=TF;l++){var f=Math.max(0,Math.min(1,g-l));if(f<=0)break;var fe=ease(f);c.strokeStyle=LX.rgba(LX.ELF,(.75-.05*l)*aus);c.lineWidth=Math.max(.6,2.2-l*.28);c.beginPath();
      E[l].forEach(function(e){var my=(e[1]+e[3])/2,N=10,k;c.moveTo(e[0],e[1]);var px=e[0],py=e[1];for(k=1;k<=N*fe;k++){var u=k/N,a=1-u;px=a*a*a*e[0]+3*a*a*u*e[0]+3*a*u*u*e[2]+u*u*u*e[2];py=a*a*a*e[1]+3*a*a*u*my+3*a*u*u*my+u*u*u*e[3];c.lineTo(px,py)}if(f<1||l===TF)spitzen.push([px,py])});c.stroke();if(f<1)break}
    c.save();c.globalCompositeOperation=LX.add();c.globalAlpha=aus;var R=spitzen.length>40?7:spitzen.length>10?10:14,p=.85+.15*Math.sin(t*2.2);spitzen.forEach(function(s,i){var q=R*(g>TF+1?.8+.3*Math.sin(t*1.3+i):p);c.drawImage(sp,s[0]-q,s[1]-q,q*2,q*2)});c.restore();
    LX.etikett(K,spitzen.length+(spitzen.length===1?' Weg':' Wege, alle zugleich'),aus)}}}});
})();

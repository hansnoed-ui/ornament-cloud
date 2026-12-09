// Hélène Cixous: geben, ohne zu rechnen. Links ein Kreis, in dem alles zurückkommt; rechts eine Quelle, deren Fäden nicht zurückkehren.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'cixous',wer:'Hélène Cixous',titel:'Geben, ohne zu rechnen',
 fuss:'Links ein Kreis: Was gegeben wird, kommt als Gegenleistung zurück. Rechts eine Quelle: Sie gibt, ohne zu zählen, und nichts muss zurückkehren. Die Fäden verzweigen sich und verlieren sich im Grund. Antippen lässt die Quelle überfliessen.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,rest=0,Z=[];
  function faden(x,y,a,tief){if(Z.length>70)return;Z.push({x:x,y:y,a:a,al:0,P:[[x,y]],tief:tief,leb:4.5+Math.random()*2.5,w:Math.random()*9})}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);Z=[]},tippen:function(){},
   los:function(t,tipp){if(tipp){for(var i=0;i<12;i++)faden(F.x0+F.w*.62,F.cy,(i/12-.5)*5.6+Math.random()*.3,0);hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig)tt+=dt;
    var lx=F.x0+F.w*.22,r=S*.15,qx=F.x0+F.w*.62,qy=F.cy;
    if(LX.ruhig&&!Z.length){for(i=0;i<14;i++)faden(qx,qy,(i/14-.5)*5,0);for(j=0;j<150;j++)schritt(.03)}
    function schritt(d){for(var i=Z.length-1;i>=0;i--){var z=Z[i];z.al+=d;if(z.al<z.leb*.8){z.a+=Math.sin(z.al*1.7+z.w)*d*.9;z.x+=Math.cos(z.a)*S*.055*d;z.y+=Math.sin(z.a)*S*.055*d;var q=z.P[z.P.length-1];if(Math.abs(q[0]-z.x)+Math.abs(q[1]-z.y)>3)z.P.push([z.x,z.y]);if(z.tief<2&&Math.random()<d*.3)faden(z.x,z.y,z.a+(Math.random()<.5?-1:1)*(.5+Math.random()*.4),z.tief+1)}if(z.al>z.leb)Z.splice(i,1)}}
    if(!LX.ruhig){schritt(dt);rest+=dt*1.5;while(rest>=1){rest--;faden(qx,qy,(Math.random()-.5)*4.4,0)}}
    // der geschlossene Kreis
    var a=tt*.75;c.strokeStyle=LX.rgba(LX.ELF,.45);c.lineWidth=1;c.beginPath();c.arc(lx,F.cy,r,0,6.3);c.stroke();
    c.strokeStyle=LX.rgba(LX.ROT,.9);c.lineWidth=2;c.lineCap='round';c.beginPath();c.arc(lx,F.cy,r,a-1.1,a);c.stroke();
    c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(lx+Math.cos(a)*r,F.cy+Math.sin(a)*r,3.2,0,6.3);c.fill();c.beginPath();c.arc(lx-r,F.cy,2.2,0,6.3);c.fill();
    // die Quelle
    for(i=0;i<Z.length;i++){var z=Z[i],k=Math.min(1,z.al/.5)*Math.max(0,1-Math.pow(z.al/z.leb,2));c.strokeStyle=LX.rgba(LX.GOLD,k*(z.tief?.55:.8));c.lineWidth=z.tief?.9:1.3;c.lineJoin='round';c.beginPath();c.moveTo(z.P[0][0],z.P[0][1]);for(j=1;j<z.P.length;j++)c.lineTo(z.P[j][0],z.P[j][1]);c.lineTo(z.x,z.y);c.stroke();c.fillStyle=LX.rgba(LX.GOLD,k);c.beginPath();c.arc(z.x,z.y,1.5,0,6.3);c.fill()}
    var pu=t-hin<1.2?1-(t-hin)/1.2:0;LX.schein(c,qx,qy,22+pu*30+2*Math.sin(tt*1.4),LX.GOLD,.5+pu*.4);c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(qx,qy,4,0,6.3);c.fill();
    LX.etikett(K,t-hin<2.2?'Die Quelle fliesst über':'Links kehrt es zurück, rechts nicht',1)}}}});
})();

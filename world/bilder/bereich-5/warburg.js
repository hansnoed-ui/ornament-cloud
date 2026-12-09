// Aby Warburg: die Bildertafel. Kleine Bilder ordnen sich um; feine Linien zeigen, welche Gebärden zusammengehören.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'warburg',wer:'Aby Warburg',titel:'Die Bildertafel',
 fuss:'Kleine Bilder aus ganz verschiedenen Zeiten, jedes mit einer Gebärde. Sie werden umgehängt, und Linien zeigen, welche zusammengehören: derselbe Schwung, hier in einem alten Relief, dort in einer Reklame. Dann wird wieder umgehängt, und anderes fällt auf. Die Erkenntnis liegt zwischen den Bildern. Antippen hängt um.',
 neu:function(K){var F,B=[],N=12,um=null,nr=0,hin=-9,r=LX.rng(41),auto=null;
  function lage(seed){var q=LX.rng(seed),P=[],i,j,v=0;while(P.length<N&&v++<5000){var x=.1+q()*.8,y=.1+q()*.8,ok=true;for(j=0;j<P.length;j++)if(Math.abs(x-P[j][0])<.22&&Math.abs(y-P[j][1])<.21)ok=false;if(ok)P.push([x,y])}while(P.length<N)P.push([q(),q()]);return P}
  function haenge(t){nr++;var P=lage(nr*13+2);B.forEach(function(b,i){b.vx=b.x;b.vy=b.y;b.zx=P[i][0];b.zy=P[i][1]});um=t;auto=t+7.5}
  return{bauen:function(){F=LX.feld(K);r=LX.rng(41);B=[];var P=lage(2);for(var i=0;i<N;i++)B.push({x:P[i][0],y:P[i][1],vx:P[i][0],vy:P[i][1],zx:P[i][0],zy:P[i][1],art:i%3,w:.11+r()*.05,h:.1+r()*.07,dr:(r()-.5)*.1,ton:r(),v:r()})},
   tippen:function(){},los:function(t,tipp){if(tipp){haenge(t);hin=t}},
   bild:function(t){var c=K.ctx,i;if(auto===null){auto=t+4;um=t-9}if(!LX.ruhig&&t>auto)haenge(t);var u=t-um,gruppe=Math.floor(nr)%3,lin=ease((u-1.9)/1.3),m=Math.min(F.w,F.h);
    B.forEach(function(b){var e=ease((u-b.v*.5)/1.5);b.x=LX.mix(b.vx,b.zx,e);b.y=LX.mix(b.vy,b.zy,e)});
    function ort(b){return[F.x0+b.x*F.w,F.y0+b.y*F.h]}
    // Linien zwischen den Bildern einer Gebärde
    var G=B.filter(function(b){return b.art===gruppe}).sort(function(a,b){return a.x-b.x});if(lin>0){c.strokeStyle=LX.rgba(LX.ROT,.95);c.lineWidth=1.1;c.beginPath();var L=(G.length-1)*lin;for(i=0;i<G.length-1&&i<L;i++){var a=ort(G[i]),z=ort(G[i+1]),f=Math.min(1,L-i);c.moveTo(a[0],a[1]);c.lineTo(a[0]+(z[0]-a[0])*f,a[1]+(z[1]-a[1])*f)}c.stroke()}
    B.forEach(function(b){var p=ort(b),w=b.w*m,h=b.h*m,an=b.art===gruppe?lin:0,hell=LX.thema==='hell',T=hell?[250,246,238]:[206+b.ton*20,198+b.ton*18,182+b.ton*14];
      c.save();c.translate(p[0],p[1]);c.rotate(b.dr*(1-an*.5));c.fillStyle='rgb('+T.map(function(v){return v|0}).join(',')+')';c.fillRect(-w/2,-h/2,w,h);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
      c.strokeStyle=an>0?LX.rgba(hell?LX.ROT:[30,84,104],.6+.4*an):'rgba(40,34,28,.75)';c.lineWidth=1.6+an*.6;c.lineCap='round';c.beginPath();var g=Math.min(w,h)*.34;
      if(b.art===0){c.moveTo(-g,g*.6);c.quadraticCurveTo(-g*.2,-g*1.1,g,-g*.5)}else if(b.art===1){c.arc(0,g*.2,g*.75,Math.PI*1.05,Math.PI*1.95)}else{c.moveTo(-g*.8,-g*.6);c.lineTo(0,g*.5);c.lineTo(g*.8,-g*.3)}c.stroke();
      if(an>0){c.strokeStyle=LX.rgba(LX.ROT,an);c.lineWidth=1.4;c.strokeRect(-w/2,-h/2,w,h)}c.restore()});
    LX.etikett(K,t-hin<2.4?'Umgehängt':lin>.5?['Der Schwung','Der Bogen','Der Knick'][gruppe]+' wandert':'Umhängen',1)}}}});
})();

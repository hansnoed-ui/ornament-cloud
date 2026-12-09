// Sylvia Wynter: die Geschichte vom Menschen neu erzählen. Ein Kreis bedeckt alles und erweist sich als eine Form unter vielen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'wynter',wer:'Sylvia Wynter',titel:'Die Geschichte vom Menschen neu erzählen',
 fuss:'Ein grosser Kreis bedeckt fast alles. Dann zieht er sich zusammen, und es zeigt sich: Er war nur eine Form unter vielen. Die Denkerin aus Jamaika beschreibt so, was Europa lange «den Menschen» nannte. Gemeint war eine einzige Sorte, die sich für das Ganze hielt. Der Mensch, sagt sie, lebt nach den Geschichten, die er über sich erzählt, und man kann sie anders erzählen. Antippen lässt eine weitere Form erscheinen.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,FO=[],X=[],z=LX.rng(9);
  function eine(x,y,g){return{x:x,y:y,n:2+Math.floor(z()*6),l:.12+z()*.22,p:z()*6.283,s:S*(.06+z()*.025),c:Math.floor(z()*3),g:g}}
  function form(c,o,al){var col=[LX.ROT,LX.ELF,LX.GOLD][o.c];c.beginPath();for(var i=0;i<=60;i++){var a=i/60*6.2832,r=o.s*(1+o.l*Math.cos(o.n*a+o.p));if(i)c.lineTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r);else c.moveTo(o.x+Math.cos(a)*r,o.y+Math.sin(a)*r)}c.closePath();c.fillStyle=LX.rgba(col,.16*al);c.fill();c.strokeStyle=LX.rgba(col,.9*al);c.lineWidth=1.5;c.stroke()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);z=LX.rng(9);FO=[];for(var i=0;i<9;i++){if(i===4)continue;FO.push(eine(F.x0+F.w*((i%3)+.5+(z()-.5)*.3)/3,F.y0+F.h*(Math.floor(i/3)+.5+(z()-.5)*.3)/3,2.2+FO.length*.4))}X=[]},
   tippen:function(){},los:function(t,tipp){if(tipp){if(X.length>=7)X=[];X.push(eine(F.x0+F.w*(.1+z()*.8),F.y0+F.h*(.08+z()*.84),tt));hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=14;else tt+=dt;
    var p=ease((tt-.9)/6.5);c.lineJoin='round';
    for(i=0;i<FO.length;i++)form(c,FO[i],ease((tt-FO[i].g)/1.6));for(i=0;i<X.length;i++){var a=ease((tt-X[i].g)/.7);if(tt-X[i].g<1.4)LX.schein(c,X[i].x,X[i].y,S*.14,LX.GOLD,.6*(1-(tt-X[i].g)/1.4));form(c,X[i],a)}
    var r=LX.mix(S*.5,S*.075,p);c.beginPath();c.arc(F.cx,F.cy,r,0,6.3);c.fillStyle=LX.rgba(LX.ELF,LX.mix(.9,.16,p));c.fill();c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=1.5;c.stroke();
    LX.etikett(K,t-hin<2.2?'Noch eine andere Form':(p<.15?'Eine Form gibt sich als das Ganze aus':(p<1?'Sie zieht sich zusammen':'Eine unter vielen')),1)}}}});
})();

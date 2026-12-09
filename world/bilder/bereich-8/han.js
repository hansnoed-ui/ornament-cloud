// Byung-Chul Han: verweilen. Oben ein glatter, schneller Strom; unten ein Punkt, der bleibt, und Ringe, die langsam wachsen.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'han',wer:'Byung-Chul Han',titel:'Verweilen',
 fuss:'Oben zieht ein glatter Strom vorbei, schnell und ohne Spur. Unten bleibt ein Punkt, wo er ist, und um ihn wachsen langsam Ringe. Der Philosoph beschreibt die Gegenwart als Zeit, die nichts mehr zurückhält: alles sichtbar, schnell, angenehm. Verloren geht dabei das Verweilen, das Bleiben bei einer Sache, ohne etwas von ihr zu wollen. Erst darin entsteht Dauer. Antippen stört den Punkt, und die Ringe beginnen neu.',
 neu:function(K){var F,S,d,tl=null,tt=0,hin=-9,g0=.3,G=null,MAX=9,DA=2.4;
  function ring(c,x,y,r,k,al,lw){c.strokeStyle=LX.rgba(LX.ROT,al);c.lineWidth=lw;c.beginPath();for(var i=0;i<=64;i++){var a=i/64*6.2832,rr=r*(1+.07*(LX.rausch(Math.cos(a)*1.6+k*3.1+5,Math.sin(a)*1.6+k*1.7+5)-.5)*2);if(i)c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);else c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.stroke()}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);d=Math.min(F.h*.036,F.w*.045)},
   tippen:function(){},los:function(t,tipp){if(tipp){G={n:Math.min(MAX,(tt-g0)/DA),g:tt};g0=tt+.9;hin=t}},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=20;else tt+=dt;
    // Strom
    c.lineCap='round';for(i=0;i<30;i++){var h1=LX.hash(i,1),h2=LX.hash(i,2),h3=LX.hash(i,3),len=30+h1*70,sp=150+h2*170,x=F.x0-len+((h3*900+tt*sp)%(F.w+len)),y=F.y0+F.h*(.03+.2*LX.hash(i,4)),e=Math.max(0,Math.sin(3.1416*Math.max(0,Math.min(1,(x+len/2-F.x0)/F.w))));
      var gr=c.createLinearGradient(x,0,x+len,0);gr.addColorStop(0,LX.rgba(LX.ELF,0));gr.addColorStop(1,LX.rgba(LX.ELF,(.18+.4*h1)*e));c.strokeStyle=gr;c.lineWidth=1+h2;c.beginPath();c.moveTo(Math.max(F.x0,x),y);c.lineTo(Math.min(F.x0+F.w,x+len),y);c.stroke()}
    var px=F.cx,py=F.y0+F.h*.64,f=Math.max(0,(tt-g0)/DA),n=Math.min(MAX,Math.floor(f));
    if(G){var ag=tt-G.g,ga=1-ease(ag/1.3);if(ga>0)for(i=0;i<G.n;i++)ring(c,px+Math.sin(ag*9+i)*3*ga,py,(8+(i+1)*d)*(1+.12*ease(ag/1.3)),i,.6*ga,1.3);else G=null}
    for(i=0;i<n;i++)ring(c,px,py,8+(i+1)*d,i,.75-.03*(n-i),1.4);
    if(n<MAX&&f>0){var q=ease(f-n);ring(c,px,py,8+(n+q)*d,n,.75*q,1.4)}
    var st=G?Math.max(0,1-(tt-G.g)/.9):0;LX.schein(c,px+Math.sin(tt*30)*2*st,py,18+4*Math.sin(tt*.9),LX.GOLD,.75);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(px+Math.sin(tt*30)*2*st,py,4.4,0,6.3);c.fill();
    LX.etikett(K,t-hin<2.4?'Gestört: es beginnt neu':(n?'Verweilt: '+n+(n===1?' Ring':' Ringe'):'Der Punkt bleibt'),1)}}}});
})();

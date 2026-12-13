// Gregory Bateson: der Unterschied, der einen Unterschied macht. Ein Feld gleich liegender Körner; eines dreht sich, und die Drehung läuft durch alle.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'bateson',wer:'Gregory Bateson',titel:'Der Unterschied, der einen Unterschied macht',
 fuss:'Körner liegen alle gleich, nichts fällt auf. Dann dreht sich eines: ein Unterschied. Er läuft als Welle durch das Feld, bis alle anders liegen, und ist verschwunden, sobald alle wieder gleich sind. Antippen setzt den nächsten.',
 neu:function(K){var F,G=[],tl=null,ziel=.5,ev=null,naechste=null,r=LX.rng(40),cols,rows,ab;
  function start(t,i){if(ev&&t-ev.t<ev.dau)return;var neu=ziel+(.7+r()*.9)*(r()<.5?1:-1);ev={t:t,i:i,w:neu,dau:0};var g0=G[i],mx=0;G.forEach(function(g){g.d=Math.sqrt(Math.pow(g.x-g0.x,2)+Math.pow(g.y-g0.y,2));g.von=ziel;if(g.d>mx)mx=g.d});ev.dau=2.2+mx*.03+4;ziel=neu;naechste=t+ev.dau+5}
  return{bauen:function(){F=LX.feld(K);ab=Math.max(19,Math.min(26,F.w/15));cols=Math.floor(F.w/ab);rows=Math.floor(F.h*.92/(ab*.8));var alt=G;G=[];var i,j,n=0;for(j=0;j<rows;j++)for(i=0;i<cols;i++){G.push({x:F.cx+(i-(cols-1)/2+(j%2?.25:-.25))*ab+(LX.hash(i,j)-.5)*3,y:F.cy+(j-(rows-1)/2)*ab*.8+(LX.hash(j,i+9)-.5)*3,a:alt[n]?alt[n].a:ziel,l:0,d:0,von:ziel,g:.85+.3*LX.hash(i+3,j)});n++}ev=null},
   tippen:function(x,y){this.tipp=[x,y]},los:function(){},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+2;
    if(this.tipp){var bx=this.tipp,be=0,bd=1e9;G.forEach(function(g,k){var d=Math.pow(g.x-bx[0],2)+Math.pow(g.y-bx[1],2);if(d<bd){bd=d;be=k}});start(t,be);this.tipp=null}
    if(!LX.ruhig&&t>naechste)start(t,(r()*G.length)|0);
    var hell=LX.thema==='hell',rx=ab*.4,ry=ab*.15,korn=LX.kugel(hell?[224,208,172]:[214,198,160],.5),gold=LX.kugel(hell?[196,146,52]:[232,186,104],.8),sch=LX.schatten(),phase=0;
    LX.see(c,F.cx,F.cy,F.m*.8,.8,.8);
    for(n=0;n<G.length;n++){var g=G[n],za=ziel,quelle=0;if(ev){var te=t-ev.t,an=n===ev.i?0:2.2+g.d*.03;if(te<an){za=g.von}else{if(te-an<1.6)g.l=Math.max(g.l,1-(te-an)/1.6)}if(n===ev.i)quelle=te<ev.dau-4?1:Math.max(0,1-(te-(ev.dau-4))/3)}
      g.a+=(za-g.a)*Math.min(1,dt*(n===(ev&&ev.i)?1.1:1.7));g.l=Math.max(0,g.l-dt*.5);
      c.drawImage(sch,g.x-rx*.9+1.5,g.y-ry*.2+2,rx*2.1,ry*3);
      c.save();c.translate(g.x,g.y);c.rotate(g.a);c.drawImage(korn,-rx*g.g,-ry,rx*2*g.g,ry*2);if(quelle>0){c.globalAlpha=quelle;c.drawImage(gold,-rx*g.g,-ry,rx*2*g.g,ry*2)}else if(g.l>0){c.globalAlpha=g.l*.55;c.drawImage(gold,-rx*g.g,-ry,rx*2*g.g,ry*2)}c.restore()}
    if(ev){var te2=t-ev.t;phase=te2<2.2?1:te2<ev.dau-4?2:te2<ev.dau?3:0}
    LX.etikett(K,['Alles gleich','Ein Unterschied','Er macht einen Unterschied','Alles gleich'][phase],1)}}}});
})();

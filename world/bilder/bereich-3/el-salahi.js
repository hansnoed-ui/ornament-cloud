// El-Salahi: den Buchstaben aufbrechen. Dieselben fünf Züge sind Schriftzeichen, Vogel, Gesicht, Ranke.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
function bogen(a0,a1){var k=4/3*Math.tan((a1-a0)/4),rx=.72,ry=.66,cy=-.02,p=function(a){return[rx*Math.cos(a),cy+ry*Math.sin(a)]},d=function(a){return[-rx*Math.sin(a),ry*Math.cos(a)]},A=p(a0),B=p(a1),dA=d(a0),dB=d(a1);
  return[A[0],A[1],A[0]+k*dA[0],A[1]+k*dA[1],B[0]-k*dB[0],B[1]-k*dB[1],B[0],B[1]]}
var q=Math.PI/4;
var F=[ // je fünf Züge: vier Bögen und ein Punkt
 {n:'Zeichen',z:[bogen(-.25,q*.9),bogen(q*.9,q*2),bogen(q*2,q*3.1),bogen(q*3.1,Math.PI+.3),[-.06,-.62,-.02,-.6,.02,-.56,.06,-.52]]},
 {n:'Vogel',z:[[-.5,-.05,-.3,.5,.3,.5,.52,.02],[-.45,-.12,-.15,-.5,.35,-.45,.8,-.02],[.48,.06,.7,.1,.86,.26,.95,.52],[-.5,-.05,-.78,-.3,-.74,-.68,-.46,-.62],[-.64,-.5,-.62,-.48,-.6,-.46,-.56,-.44]]},
 {n:'Gesicht',z:[[-.62,-.3,-.46,-.52,-.25,-.52,-.1,-.36],[.12,-.36,.27,-.52,.48,-.52,.64,-.3],[.02,-.3,.02,0,-.06,.2,.13,.25],[-.3,.5,-.1,.66,.15,.66,.36,.5],[-.37,-.22,-.34,-.2,-.31,-.18,-.28,-.16]]},
 {n:'Ranke',z:[[0,.92,.06,.6,-.1,.3,0,.05],[0,.05,.1,-.2,-.05,-.45,.05,-.7],[0,.32,-.3,.27,-.6,.02,-.66,-.3],[0,.02,.3,-.04,.6,-.24,.6,-.56],[.03,-.9,.05,-.88,.07,-.86,.1,-.83]]}];
var FOLGE=[0,1,0,2,0,3];
LX.szenen.push({id:'el-salahi',wer:'Ibrahim El-Salahi',titel:'Den Buchstaben aufbrechen',
 fuss:'Tusche, mit breiter Feder gezogen: fünf Züge, ein Schriftzeichen. Antippen löst sie, und dieselben Züge fügen sich zu Vogel, Gesicht, Ranke.',
 neu:function(K){var Fd,R,cx,cy,S,fi=0,von=0,nach=0,t0=null,naechste=null,DAUER=4.2,B=13;
  function weiter(t){von=FOLGE[fi];fi=(fi+1)%FOLGE.length;nach=FOLGE[fi];t0=t;naechste=t+DAUER+4.5}
  // ein Zug der Feder: Borste für Borste, gegen das Ende trocken
  function zug(c,p,br,k,punkt){var n=26,nx=Math.cos(-.62)*br,ny=Math.sin(-.62)*br,P=[],i,b;for(i=0;i<=n;i++){var s=i/n,a=1-s;P.push([(a*a*a*p[0]+3*a*a*s*p[2]+3*a*s*s*p[4]+s*s*s*p[6])*R,(a*a*a*p[1]+3*a*a*s*p[3]+3*a*s*s*p[5]+s*s*s*p[7])*R])}
    c.lineCap='round';c.lineJoin='round';c.lineWidth=Math.max(1,br*2/B*1.7);c.strokeStyle=punkt?LX.rgba(LX.ROT,1):LX.thema==='hell'?'rgb(24,22,27)':'rgb(236,228,210)';
    for(b=0;b<B;b++){var o=b/(B-1)*2-1,la=.55+.45*LX.hash(b*7.1,k*3.3),auf=false;for(i=1;i<=n;i++){var u=i/n,ink=la+.4-u*(.35+1.1*LX.rausch(b*2.3+k*11,u*7))-.2*Math.abs(o)*u;if(ink<.16){auf=false;continue}
        c.globalAlpha=Math.min(.9,ink*.95);c.beginPath();c.moveTo(P[i-1][0]+nx*o,P[i-1][1]+ny*o);c.lineTo(P[i][0]+nx*o,P[i][1]+ny*o);c.stroke()}}c.globalAlpha=1}
  return{
   bauen:function(){Fd=LX.feld(K);S=Math.min(Fd.w*.96,Fd.h*.98);R=S/2*.78;cx=Fd.cx;cy=Fd.cy},
   tippen:function(x,y,t){if(t0===null||t-t0>DAUER*.8)weiter(t)},
   bild:function(t){var c=K.ctx;if(naechste===null)naechste=t+2.2;if(!LX.ruhig&&t>naechste)weiter(t);
    var A=F[von].z,Bz=F[nach].z,br=R*.066;c.save();c.beginPath();c.rect(cx-S/2,cy-S/2,S,S);c.clip();c.translate(cx,cy);
    for(var k=0;k<5;k++){var u=t0===null?1:ease((t-t0-k*.28)/(DAUER-1.2)),tr=Math.sin(Math.PI*u),p=[],w=k*1.7+nach;
      for(var i=0;i<8;i+=2){p.push(A[k][i]+(Bz[k][i]-A[k][i])*u+tr*.16*Math.cos(w+i),A[k][i+1]+(Bz[k][i+1]-A[k][i+1])*u+tr*.16*Math.sin(w*1.3+i))}
      zug(c,p,k===4?br*1.25:br,k,k===4)}
    c.restore();
    var ru=t0===null?1:ease((t-t0)/DAUER),al=t0===null?1:Math.abs(ru-.5)*2;LX.etikett(K,(ru<.5?F[von]:F[nach]).n,al)}}}});
})();

// Marcel Mauss: der Kreis der Gabe. Eine Gabe geht von Punkt zu Punkt: geben, annehmen, erwidern; die Fäden werden mit jedem Gang stärker.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'mauss',wer:'Marcel Mauss',titel:'Der Kreis der Gabe',
 fuss:'Fünf Punkte, zwischen ihnen wandert eine Gabe. Drei Schritte wiederholen sich: geben, annehmen, erwidern. Wer annimmt, steht in der Pflicht, selbst wieder zu geben. Mit jedem Gang wird der Faden zwischen zweien stärker. So entsteht aus Geschenken ein Band, das eine Gemeinschaft zusammenhält. Antippen bringt eine weitere Gabe in den Kreis.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,N=5,C=[],G=[],L=[-9,-9,-9,-9,-9];
  function gabe(von){var n;do{n=Math.floor(Math.random()*N)}while(n===von);G.push({a:von,b:n,u:0,ph:0,leg:0})}
  function ort(i,cx,cy,R){var a=i/N*6.283-1.571;return[cx+Math.cos(a)*R,cy+Math.sin(a)*R*.92]}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);if(!C.length)for(var i=0;i<N*N;i++)C.push(0)},tippen:function(){},
   los:function(t,tipp){if(tipp){if(G.length>=4)G.splice(1,1);gabe(Math.floor(Math.random()*N));hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null){tl=t;gabe(0);if(LX.ruhig){for(i=0;i<N;i++)C[i*N+(i+1)%N]=3;G[0].u=.5}}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig)tt+=dt;
    var R=Math.min(S*.3,F.w*.36),cx=F.cx,cy=F.cy,P=[];for(i=0;i<N;i++)P.push(ort(i,cx,cy,R));
    for(i=0;i<N;i++)for(j=0;j<i;j++){var v=C[i*N+j]+C[j*N+i];if(!LX.ruhig){C[i*N+j]*=Math.exp(-dt*.035);C[j*N+i]*=Math.exp(-dt*.035)}c.strokeStyle=LX.rgba(v>.3?LX.GOLD:LX.ELF,v>.3?Math.min(.85,.25+v*.1):.14);c.lineWidth=.8+Math.min(4,v*.5);c.lineCap='round';c.beginPath();c.moveTo(P[i][0],P[i][1]);c.quadraticCurveTo(LX.mix((P[i][0]+P[j][0])/2,cx,.3),LX.mix((P[i][1]+P[j][1])/2,cy,.3),P[j][0],P[j][1]);c.stroke()}
    var wort='';for(i=0;i<G.length;i++){var g=G[i];if(!LX.ruhig){if(g.ph===0){g.u+=dt/1.9;if(g.u>=1){g.u=0;g.ph=1;C[g.a*N+g.b]+=1;L[g.b]=t}}else{g.u+=dt/1.1;if(g.u>=1){var von=g.b,n=Math.random()<.5?g.a:-1;if(n<0){do{n=Math.floor(Math.random()*N)}while(n===von)}g.a=von;g.b=n;g.u=0;g.ph=0;g.leg++}}}
     var A=P[g.a],B=P[g.b],e=g.ph?1:ease(g.u),mx=LX.mix((A[0]+B[0])/2,cx,.3),my=LX.mix((A[1]+B[1])/2,cy,.3),x=(1-e)*(1-e)*A[0]+2*e*(1-e)*mx+e*e*B[0],y=(1-e)*(1-e)*A[1]+2*e*(1-e)*my+e*e*B[1];
     LX.schein(c,x,y,15,LX.GOLD,.7);c.fillStyle=LX.rgba(LX.GOLD,1);c.beginPath();c.arc(x,y,4.2,0,6.3);c.fill();if(i===0)wort=g.ph?'Annehmen':(g.leg?'Erwidern':'Geben')}
    for(i=0;i<N;i++){var gl=Math.max(0,1-(t-L[i])/1.3);c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(P[i][0],P[i][1],8,0,6.3);c.fill();if(gl>0){c.strokeStyle=LX.rgba(LX.GOLD,gl);c.lineWidth=1.2;c.beginPath();c.arc(P[i][0],P[i][1],8+(1-gl)*14,0,6.3);c.stroke()}
     c.strokeStyle=LX.rgba(LX.ELF,.95);c.lineWidth=1.5;c.beginPath();c.arc(P[i][0],P[i][1],8,0,6.3);c.stroke();c.fillStyle=LX.rgba(LX.ELF,.85);c.beginPath();c.arc(P[i][0],P[i][1],2.6,0,6.3);c.fill()}
    LX.etikett(K,t-hin<2.2?'Eine weitere Gabe':wort,1)}}}});
})();

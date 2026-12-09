// Caroline Levine: vier Formen, dieselben Punkte. Sechzehn Perlen als Ganzes, als Rhythmus, als Rangordnung, als Netz.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'levine',wer:'Caroline Levine',titel:'Vier Formen, dieselben Punkte',
 fuss:'Sechzehn Perlen, viermal anders geordnet: umschlossen als Ganzes, gereiht als Rhythmus, gestuft als Rangordnung, verbunden als Netz. Es sind immer dieselben Perlen; was sich ändert, ist die Form, die sie hält. Antippen wechselt.',
 neu:function(K){var F,st=0,von=0,u=1,tl=null,naechste=null,r=LX.rng(21),N=16,B=[],i,NAME=['Ganzes','Rhythmus','Rangordnung','Netz'],COL=[[232,222,200],[196,156,88],[74,58,50]],NP=[],NE=[],EB=[];
  for(i=0;i<N;i++)B.push({c:COL[i%3],v:r()*.3});
  // Netz: verstreute Orte, jeder mit seinen zwei nächsten verbunden
  (function(){var k,j,ok,x,y,q=0;for(i=0;i<N;i++){do{x=.08+r()*.84;y=.1+r()*.8;ok=true;for(j=0;j<i;j++)if(Math.pow(x-NP[j][0],2)+Math.pow(y-NP[j][1],2)<.03)ok=false}while(!ok&&q++<900);NP.push([x,y])}
    for(i=0;i<N;i++){var d=[];for(j=0;j<N;j++)if(j!==i)d.push([Math.pow(NP[i][0]-NP[j][0],2)+Math.pow(NP[i][1]-NP[j][1],2),j]);d.sort(function(a,b){return a[0]-b[0]});for(k=0;k<2;k++)if(i<d[k][1]||true)NE.push([i,d[k][1]])}
    var E=[1,2,4,9],n=0,e,a=0,vor=[];for(e=0;e<4;e++){var jetzt=[];for(k=0;k<E[e];k++){jetzt.push(n);if(e)EB.push([n,vor[Math.floor(k*vor.length/E[e])]]);n++}vor=jetzt}})();
  function ort(n,s,R){var m=F.m;if(s===0){var a=n*2.39996,rr=Math.sqrt((n+.5)/N)*m*.2;return[F.cx+Math.cos(a)*rr,F.cy+Math.sin(a)*rr]}
    if(s===1){var gr=(n/4)|0,in_=n%4,w=Math.min(F.w*.94,m*1.5),x=F.cx-w/2+w*((gr*5+in_+[0,0,.0,.9][in_]*.0+(in_===3?.35:0))/19.35);return[x,F.cy+(in_===3?-R*.0:0)]}
    if(s===2){var E=[1,2,4,9],e=0,k=n;while(k>=E[e]){k-=E[e];e++}var w2=Math.min(F.w*.92,m*1.4);return[F.cx+(E[e]>1?(k/(E[e]-1)-.5):0)*w2*[0,.3,.62,1][e],F.cy+(e-1.5)*m*.2]}
    return[F.cx+(NP[n][0]-.5)*Math.min(F.w*.94,m*1.5),F.cy+(NP[n][1]-.5)*m*.78]}
  function weiter(t){von=st;st=(st+1)%4;u=0;naechste=t+10}
  return{bauen:function(){F=LX.feld(K)},
   tippen:function(){},los:function(t,tipp){if(tipp&&u>.6)weiter(t)},
   bild:function(t){var c=K.ctx,n;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(naechste===null)naechste=t+3.5;if(!LX.ruhig&&t>naechste)weiter(t);
    u=Math.min(1,u+dt*.26);if(LX.ruhig)u=1;var m=F.m,R=Math.min(m*.04,F.w/16*.42),P=[];
    LX.see(c,F.cx,F.cy+m*.04,m*.74,.55,1);
    for(n=0;n<N;n++){var e=ease(u*1.35-B[n].v),a=ort(n,von,R),z=ort(n,st,R);P.push({x:LX.mix(a[0],z[0],e),y:LX.mix(a[1],z[1],e)-Math.sin(Math.PI*e)*m*.03,b:B[n]})}
    function fa(s){return st===s?ease(u*1.7-.6):von===s?1-ease(u*3.2):0}
    function strich(a){c.strokeStyle=LX.schf(.22*a);c.lineWidth=1.5;c.save();c.translate(1.2,R*.8);c.stroke();c.restore();c.strokeStyle=LX.rgba(LX.ROT,.95*a);c.lineWidth=1.2;c.stroke()}
    var f=fa(0);if(f>.01){c.beginPath();c.arc(F.cx,F.cy,m*.2+R*2.4,-1.57,-1.57+6.283*Math.min(1,f*1.2));strich(f)}
    f=fa(1);if(f>.01){c.beginPath();c.moveTo(P[0].x-R*2.4,P[0].y);c.lineTo(P[0].x-R*2.4+(P[N-1].x-P[0].x+R*4.8)*f,P[0].y);strich(f)}
    f=fa(2);if(f>.01){c.beginPath();EB.forEach(function(k){c.moveTo(P[k[0]].x,P[k[0]].y);c.lineTo(P[k[1]].x,P[k[1]].y)});strich(f)}
    f=fa(3);if(f>.01){c.beginPath();NE.forEach(function(k){c.moveTo(P[k[0]].x,P[k[0]].y);c.lineTo(P[k[1]].x,P[k[1]].y)});strich(f)}
    P.slice().sort(function(p,q){return p.y-q.y}).forEach(function(p){LX.koerper(c,p.x,p.y,R,R,p.b.c,1,.6)});
    LX.etikett(K,NAME[u<.5?von:st],Math.abs(u-.5)*2)}}}});
})();

// Nāgārjuna: vier Antworten verneinen. Vier Felder leuchten auf und erlöschen; es bleibt ein Netz, in dem jeder Punkt an den andern hängt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'nagarjuna',wer:'Nāgārjuna',titel:'Vier Antworten verneinen',
 fuss:'Vier Felder leuchten nacheinander auf und erlöschen: Es ist. Es ist nicht. Beides. Keines von beiden. Der indische Mönch, der um das Jahr 200 lebte, prüfte jede dieser Antworten und liess keine stehen. Übrig bleibt kein fester Kern, sondern ein Netz. Nichts besteht aus sich allein, alles entsteht in Abhängigkeit von anderem. Fehlt ein Punkt, verschieben sich alle übrigen. Diese Leere meint nicht das Nichts, sondern dass nichts für sich steht. Antippen nimmt einen Punkt heraus.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,off=0,A=8.4,E=3.2,T=8.4+1.5+5*3.2+3.5,P=[],L=[],ru=-1,W=['IST','IST NICHT','BEIDES','KEINES'];
  function runde(r){var z=LX.rng(40+r*13),o=[],i;for(i=0;i<P.length;i++)o.push(i);for(i=o.length-1;i>0;i--){var j=Math.floor(z()*(i+1)),h=o[i];o[i]=o[j];o[j]=h}for(i=0;i<P.length;i++)P[o[i]].o=i}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var r=LX.rng(57),i,j;P=[];for(i=0;i<12;i++){var a=i/12*6.2832+r()*.3,rr=(i%2?.23:.45)+r()*.05;P.push({ax:F.cx+Math.cos(a)*F.w*rr,ay:F.cy+Math.sin(a)*F.h*rr*.95,al:1,o:i})}for(i=0;i<12;i++){P[i].x=P[i].ax;P[i].y=P[i].ay}
    L=[];for(i=0;i<12;i++){var d=[];for(j=0;j<12;j++)if(j!==i)d.push([Math.hypot(P[i].ax-P[j].ax,P[i].ay-P[j].ay),j]);d.sort(function(a,b){return a[0]-b[0]});for(j=0;j<3;j++){var k=d[j][1],da=false;for(var q=0;q<L.length;q++)if(L[q][0]===k&&L[q][1]===i)da=true;if(!da)L.push([i,k])}}ru=-1},tippen:function(){},
   los:function(t,tipp){if(tipp){var zz=(tt+off)%T,nb;if(zz<A)nb=A;else{var n=Math.floor((zz-A-1.5)/E)+1;nb=n<5&&zz>=A?A+1.5+Math.max(0,n)*E:T}off+=nb-zz;hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(LX.ruhig)tt=A+1;else tt+=dt;
    var z=tt+off,r=Math.floor(z/T),zz=z%T;if(r!==ru){ru=r;runde(r)}c.lineCap='round';
    // die vier Felder
    var fa=1-ease((zz-A+.9)/.9);if(fa>0){var g=S*.3,lu=S*.04;c.font='500 '+Math.round(Math.max(11,S*.036))+'px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';try{c.letterSpacing='2px'}catch(e){}
      for(i=0;i<4;i++){var x=F.cx+((i%2)-.5)*(g+lu)-g/2,y=F.cy+(Math.floor(i/2)-.5)*(g+lu)-g/2,zi=zz-.4-i*1.9,an=ease(zi/.5),ab=ease((zi-1.3)/.6),hell=an*(1-ab);
        if(hell>0){c.fillStyle=LX.rgba(LX.ROT,.26*hell*fa);c.fillRect(x,y,g,g);LX.schein(c,x+g/2,y+g/2,g*.8,LX.ROT,.35*hell*fa)}
        c.strokeStyle=LX.rgba(LX.ELF,(.25+.6*hell)*fa);c.lineWidth=1.1;c.strokeRect(x,y,g,g);c.fillStyle=LX.rgba(LX.ELF,(.3+.7*hell)*fa*(1-.5*ab));c.fillText(W[i],x+g/2,y+g/2);
        if(ab>0){c.strokeStyle=LX.rgba(LX.GOLD,.8*fa);c.lineWidth=1.3;c.beginPath();c.moveTo(x+g*.2,y+g*.5);c.lineTo(x+g*(.2+.6*ab),y+g*.5);c.stroke()}}try{c.letterSpacing='0px'}catch(e){}}
    // das Netz
    var na=ease((zz-A+.4)/1.6)*(zz>T-1.2?1-ease((zz-(T-1.2))/1.2):1),weg=zz<A+1.5?0:Math.min(5,Math.floor((zz-A-1.5)/E)+1);if(zz>T-1.2)weg=5;
    for(i=0;i<12;i++){var p=P[i],ziel=(zz>=A&&p.o<weg)?0:1;if(LX.ruhig)p.al=1;else p.al+=(ziel-p.al)*Math.min(1,dt*2.2)}
    if(!LX.ruhig)for(i=0;i<12;i++){var p2=P[i],sx=0,sy=0,sw=0;for(j=0;j<L.length;j++){var o=L[j][0]===i?L[j][1]:(L[j][1]===i?L[j][0]:-1);if(o<0)continue;var w2=P[o].al;sx+=P[o].x*w2;sy+=P[o].y*w2;sw+=w2}
      var tx=p2.ax,ty=p2.ay;if(sw>.01){tx=p2.ax*.5+sx/sw*.5;ty=p2.ay*.5+sy/sw*.5}p2.x+=(tx-p2.x)*Math.min(1,dt*1.6);p2.y+=(ty-p2.y)*Math.min(1,dt*1.6)}
    if(na>0){c.lineWidth=1.1;for(j=0;j<L.length;j++){var a2=P[L[j][0]],b2=P[L[j][1]],al=a2.al*b2.al*na;if(al<.02)continue;c.strokeStyle=LX.rgba(LX.ROT,.6*al);c.beginPath();c.moveTo(a2.x,a2.y);c.lineTo(b2.x,b2.y);c.stroke();var u=(tt*.22+j*.37)%1;LX.schein(c,LX.mix(a2.x,b2.x,u),LX.mix(a2.y,b2.y,u),6,LX.ELF,.5*al)}
      for(i=0;i<12;i++){var p3=P[i],al3=p3.al*na;if(al3<.02)continue;if(p3.al<.95&&p3.al>.05)LX.schein(c,p3.x,p3.y,S*.09,LX.GOLD,.7*p3.al*na);c.fillStyle=LX.rgba(LX.ELF,al3);c.beginPath();c.arc(p3.x,p3.y,4.2,0,6.3);c.fill()}}
    var fi=Math.min(3,Math.max(0,Math.floor((zz-.4)/1.9))),zi2=zz-.4-fi*1.9;
    LX.etikett(K,t-hin<2?(zz<A+1.6?'Keine der vier bleibt stehen':'Einer fehlt: alle verschieben sich'):(zz<A-.9?(zi2>1.3?'Auch das nicht':'Antwort '+(fi+1)+' von 4'):(weg===0?'Alles hängt an anderem':(weg<5?'Einer fehlt: alle verschieben sich':'Nichts steht für sich'))),1)}}}});
})();

// Felix Gonzalez-Torres: ein Haufen, der abnimmt und wieder wächst. Jedes Stück darf mitgenommen werden; das Gewicht sinkt und wird wieder aufgefüllt.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'gonzalez-torres',wer:'Felix Gonzalez-Torres',titel:'Ein Haufen, der abnimmt und wieder wächst',
 fuss:'Ein Haufen kleiner, eingewickelter Stücke mit einem festgelegten Gewicht. Wer vorbeikommt, darf eines mitnehmen. Der Haufen wird leichter, Stück um Stück. Dann wird er wieder aufgefüllt, bis das Gewicht stimmt. Das Werk ist weder der volle noch der halbe Haufen, sondern dieses Abnehmen und Wiederkehren. Antippen nimmt ein Stück.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,P=[],voll=null,txt='';
  function nimm(t){var b=-1,by=1e9;for(var i=0;i<P.length;i++){var p=P[i];if(p.weg===null&&p.da<=t){var v=p.ry+p.z*.02;if(v<by){by=v;b=i}}}if(b>=0)P[b].weg=t;return b>=0}
  function da(t){var n=0;for(var i=0;i<P.length;i++)if(P[i].weg===null)n++;return n}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(69),alt=P,s=Math.min(S*.034,F.w*.03),r,j,k=0;P=[];for(r=0;r<10;r++){var cnt=Math.round(17-r*1.7+(r>6?-(r-6):0));for(j=0;j<cnt;j++){var o=alt[k]||{};P.push({rx:(j-(cnt-1)/2)*s*1.2+(z()-.5)*s*.5,ry:-r*s*.78+(z()-.5)*s*.3,ro:(z()-.5)*1.4,f:Math.floor(z()*5),z:z()*40,weg:o.weg===undefined?null:o.weg,da:o.da||-9,s:s});k++}}},tippen:function(){},
   los:function(t,tipp){if(tipp){if(nimm(t)){hin=t;nz=t+1.6}}},
   bild:function(t){var c=K.ctx,i;if(t0===null){t0=t;nz=t+1.2;if(LX.ruhig)for(i=0;i<P.length;i++)if(P[i].ry<-P[i].s*5)P[i].weg=t-9}
    var n=da(t),N=P.length,hell=LX.thema==='hell',FA=hell?[[74,68,58],[154,116,50],[59,85,184],[163,90,102],[79,125,99]]:[[241,232,214],[222,178,104],[159,180,255],[207,154,160],[143,179,154]];
    if(!LX.ruhig){if(voll!==null){if(t-voll>5.5){voll=null;nz=t+1.5}}else if(n<=N*.6){if(t>nz+1.2){voll=t;for(i=0;i<N;i++)if(P[i].weg!==null){P[i].weg=null;P[i].da=t+(-P[i].ry/(P[i].s*8))*2.4+Math.random()*.5}}}else if(t>nz){nimm(t);nz=t+.55}}
    var bx=F.cx,by=F.cy+S*.2;c.strokeStyle=LX.rgba(LX.ELF,.25);c.lineWidth=1;c.beginPath();c.moveTo(bx-F.w*.4,by+P[0].s*.6);c.lineTo(bx+F.w*.4,by+P[0].s*.6);c.stroke();
    for(i=0;i<N;i++){var p=P[i],x=bx+p.rx,y=by+p.ry,al=1,s=p.s;
     if(p.weg!==null){var w=(t-p.weg)/1.5;if(w>=1)continue;var e=ease(w);x+=Math.sin(p.z)*s*3*e;y-=s*5*e;al=1-e}
     else if(p.da>t-1){var q=(t-p.da)/1;if(q<0)continue;if(q<1){y-=(1-ease(q))*S*.3;al=ease(q*2)}}
     c.save();c.translate(x,y);c.rotate(p.ro);c.globalAlpha=al;var col=FA[p.f];c.fillStyle=LX.rgba(col,.92);c.beginPath();c.ellipse(0,0,s*.5,s*.33,0,0,6.3);c.fill();c.beginPath();c.moveTo(-s*.45,0);c.lineTo(-s*.82,-s*.26);c.lineTo(-s*.82,s*.26);c.closePath();c.moveTo(s*.45,0);c.lineTo(s*.82,-s*.26);c.lineTo(s*.82,s*.26);c.closePath();c.fill();
     c.fillStyle=hell?'rgba(255,255,255,.35)':'rgba(255,255,255,.4)';c.beginPath();c.ellipse(-s*.1,-s*.1,s*.22,s*.09,0,0,6.3);c.fill();c.restore()}
    var kg=(79*da(t)/N).toFixed(1).replace('.',',')+' kg';LX.etikett(K,t-hin<2.2?'Eines genommen · '+kg:(voll!==null?'Wieder aufgefüllt · '+kg:kg),1)}}}});
})();

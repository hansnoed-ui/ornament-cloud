// Doris Salcedo: Stühle für die Abwesenden. An einer hohen Wand sinken Stühle an Fäden herab, einer nach dem anderen, 53 Stunden lang.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'salcedo',wer:'Doris Salcedo',titel:'Stühle für die Abwesenden',
 fuss:'Eine hohe Wand. Vom Dach sinken an Fäden einfache Stühle herab, langsam, jeder zu seiner Zeit, 53 Stunden lang: so lange, wie an diesem Ort einst gekämpft wurde. Kein Name, kein Bild. Ein Stuhl wartet auf einen Körper; ein leerer Stuhl an einer Hauswand zeigt, dass jemand fehlt. Antippen lässt einen weiteren Stuhl herab.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,C=[],P=[],MAX=28,aus=null;
  function stuhl(c,x,y,s,ro,al,col){c.save();c.translate(x,y);c.rotate(ro);c.strokeStyle=LX.rgba(col,al);c.lineWidth=1.5;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-s*.5,-s);c.lineTo(-s*.5,s);c.moveTo(-s*.5,0);c.lineTo(s*.5,0);c.lineTo(s*.5,s);c.moveTo(-s*.5,-s*.55);c.lineTo(-s*.2,-s*.55);c.stroke();c.restore()}
  function dazu(t){if(C.length<MAX)C.push(t)}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(73);P=[];for(var i=0;i<MAX;i++)P.push({x:.08+z()*.84,y:.14+z()*.78,w:z()*6.3,s:.8+z()*.4});P.sort(function(a,b){return b.y-a.y+ (z()-.5)*.5})},tippen:function(){},
   los:function(t,tipp){if(tipp){if(C.length>=MAX||aus!==null){C=[];aus=null}dazu(t);nz=t+1.6;hin=t}},
   bild:function(t){var c=K.ctx,i;if(t0===null){t0=t;nz=t+.8;if(LX.ruhig)for(i=0;i<18;i++)C.push(t-20)}var fa=1;
    if(!LX.ruhig){if(aus!==null){fa=1-ease((t-aus)/2);if(t-aus>2.2){C=[];aus=null;nz=t+1;fa=1}}else if(C.length>=MAX){if(t>nz+5)aus=t}else if(t>nz){dazu(t);nz=t+1.15}}
    var x0=F.x0+F.w*.08,W=F.w*.84,y0=F.y0+F.h*.04,Hh=F.h*.92,s=Math.min(S*.028,11);
    c.fillStyle=LX.rgba(LX.ELF,.045);c.fillRect(x0,y0,W,Hh);c.strokeStyle=LX.rgba(LX.ELF,.12);c.lineWidth=1;for(i=1;i<6;i++){c.beginPath();c.moveTo(x0,y0+Hh*i/6);c.lineTo(x0+W,y0+Hh*i/6);c.stroke()}
    c.strokeStyle=LX.rgba(LX.ELF,.8);c.lineWidth=2;c.beginPath();c.moveTo(x0-5,y0);c.lineTo(x0+W+5,y0);c.stroke();
    for(i=0;i<C.length;i++){var p=P[i],al=t-C[i],q=ease(al/3.4),x=x0+W*p.x,ye=y0+Hh*p.y,y=LX.mix(y0+6,ye,q),ro=Math.sin(t*.8+p.w)*.07*(1-.5*q)+Math.sin(p.w*3)*.12,neu=Math.max(0,1-al/4.5);
     c.strokeStyle=LX.rgba(LX.ELF,.3*fa);c.lineWidth=.8;c.beginPath();c.moveTo(x,y0);c.lineTo(x,y-s*p.s);c.stroke();if(neu>0)LX.schein(c,x,y,16,LX.ROT,neu*.6*fa);stuhl(c,x,y,s*p.s,ro,fa,neu>0?LX.ROT:LX.ELF)}
    var st=Math.min(53,Math.round(53*C.length/MAX));LX.etikett(K,t-hin<2.2?'Ein weiterer Stuhl':(C.length>=MAX?'53 Stunden':'Stunde '+st+' von 53'),1)}}}});
})();

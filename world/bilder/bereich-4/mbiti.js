// John S. Mbiti: zwei Zeiten. Von rechts kommt ein dünner Faden; in der Mitte das helle Feld des Erlebten; nach links fliesst alles in ein tiefes Gewebe.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'mbiti',wer:'John S. Mbiti',titel:'Zwei Zeiten',
 fuss:'Rechts nur ein dünner Faden: was noch nicht erlebt ist, hat kaum Gewicht. In der Mitte das helle Feld dessen, was gerade geschieht. Von dort wandert jedes Ereignis nach links in ein Gewebe, das dichter und tiefer wird. Die Zeit läuft hier nicht nach vorn, sie füllt sich nach hinten. Antippen setzt ein Ereignis in die Mitte.',
 neu:function(K){var F,L,lc,E=[],tl=null,naechst=0,r=LX.rng(9),will=false,zahl=0;
  function webe(x,y,n,a){lc.strokeStyle=LX.rgba(LX.ROT,a);lc.lineWidth=1;lc.beginPath();for(var i=0;i<n;i++){var gx=Math.round((x+(r()-.5)*26)/5)*5,gy=Math.round((y+(r()-.5)*26)/5)*5;if(r()<.5){lc.moveTo(gx-4,gy);lc.lineTo(gx+4,gy)}else{lc.moveTo(gx,gy-4);lc.lineTo(gx,gy+4)}}lc.stroke()}
  function ziel(){var u=Math.pow(r(),1.5);return[F.w*(.02+.4*u),F.h*(.5+(r()-.5)*(.9-.5*u))]}
  return{bauen:function(){F=LX.feld(K);L=LX.lw(F.w*K.D,F.h*K.D);lc=L.getContext('2d');lc.scale(K.D,K.D);r=LX.rng(9);for(var i=0;i<230;i++){var z=ziel();webe(z[0],z[1],5,.3)}E=[]},
   tippen:function(){},los:function(t,tipp){if(tipp)will=true},
   bild:function(t){var c=K.ctx;if(tl===null){tl=t;naechst=t+.2}var mx=F.x0+F.w*.62,my=F.cy,m=F.m,i;
    if(will){E.push({t:t-3,z:ziel()});will=false}if(t>naechst&&!LX.ruhig){E.push({t:t,z:ziel()});naechst=t+1.7}
    function faden(x){return my+Math.sin(x*.035+t*.4)*5}
    LX.raum(K,F);c.drawImage(L,F.x0,F.y0,F.w,F.h);
    // der dünne Faden von rechts
    c.strokeStyle=LX.rgba(LX.ELF,.6);c.lineWidth=.8;c.setLineDash([2,5]);c.beginPath();for(var x=F.x0+F.w;x>=mx;x-=6){if(x===F.x0+F.w)c.moveTo(x,faden(x));else c.lineTo(x,faden(x))}c.stroke();c.setLineDash([]);
    LX.see(c,mx,my,m*.3,1,1);LX.schein(c,mx,my,m*.2,LX.GOLD,.2+.04*Math.sin(t));
    E=E.filter(function(e){var u=t-e.t,x,y,R,a=1;if(u<3){var f=ease(u/3);x=LX.mix(F.x0+F.w,mx,f);y=faden(x)*(1-f)+my*f;R=1.5+3.5*f;a=.4+.6*f}else if(u<4.6){x=mx;y=my;R=5+2*Math.sin((u-3)*3)}else{var g=ease((u-4.6)/3.2);x=LX.mix(mx,F.x0+e.z[0],g);y=LX.mix(my,F.y0+e.z[1],g);R=5-3*g;if(g>=1){webe(e.z[0],e.z[1],9,.6);zahl++;return false}}
      LX.schein(c,x,y,R*3.5,LX.GOLD,.4*a);c.fillStyle=LX.rgba(LX.GOLD,a);c.beginPath();c.arc(x,y,R,0,6.3);c.fill();return true});
    LX.raumEnde(K,F);
    c.save();c.font='500 11px "Barlow Condensed",sans-serif';c.fillStyle=LX.rgba(LX.ELF,.62);try{c.letterSpacing='3px'}catch(q){}c.textAlign='left';c.fillText('TIEFE VERGANGENHEIT',F.x0+2,F.y0+12);c.textAlign='center';c.fillText('JETZT',mx,my-m*.2);c.textAlign='right';c.fillText('NOCH NICHT',F.x0+F.w-2,my+26);c.restore();
    LX.etikett(K,'Die Zeit füllt sich nach hinten',1)}}}});
})();

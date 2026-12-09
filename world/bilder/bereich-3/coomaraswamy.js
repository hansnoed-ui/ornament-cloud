// Coomaraswamy: das Ornament als Ausstattung. Zieht man Gebrauch und Schmuck auseinander, verblassen beide.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'coomaraswamy',wer:'Ananda K. Coomaraswamy',titel:'Das Ornament als Ausstattung lesen',
 fuss:'Antippen trennt Gebrauch und Schmuck: Beide verblassen. Nochmals antippen, und das Gefäss ist wieder ganz.',
 neu:function(K){var f,cx,cy,d=0,ziel=0,x0=null,d0=0,t1=null,auto=null,puls=-9,war=0,offen=false,halt=null;
  // Umriss eines Wassergefässes: Halbmesser je Höhe (0 oben, 1 unten)
  var PR=[[0,.3],[.04,.305],[.1,.25],[.2,.225],[.3,.29],[.45,.455],[.58,.5],[.72,.45],[.86,.3],[.94,.2],[1,.22]];
  function rad(v){for(var i=1;i<PR.length;i++)if(v<=PR[i][0]){var a=PR[i-1],b=PR[i],u=(v-a[0])/(b[0]-a[0]);u=u*u*(3-2*u);return a[1]+(b[1]-a[1])*u}return PR[PR.length-1][1]}
  function gefaess(c,h,farbe){var n=70,i,p=new Path2D();for(i=0;i<=n;i++){var v=i/n;p[i?'lineTo':'moveTo'](rad(v)*h,(v-.5)*h)}for(i=n;i>=0;i--){v=i/n;p.lineTo(-rad(v)*h,(v-.5)*h)}p.closePath();
    var g=c.createRadialGradient(h*.1,h*.56,h*.1,h*.1,h*.56,h*.7);g.addColorStop(0,LX.sch(.7));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.ellipse(h*.1,h*.53,h*.62,h*.09,0,0,7);c.fill();
    g=c.createLinearGradient(-h*.5,0,h*.5,0);var s=farbe;
    g.addColorStop(0,'rgb('+Math.round(40+10*s)+','+Math.round(34+2*s)+',26)');g.addColorStop(.28,'rgb('+Math.round(190+48*s)+','+Math.round(176+26*s)+','+Math.round(150-18*s)+')');
    g.addColorStop(.36,'rgb(255,'+Math.round(246+4*s)+','+Math.round(226-10*s)+')');g.addColorStop(.5,'rgb('+Math.round(150+50*s)+','+Math.round(138+14*s)+','+Math.round(118-44*s)+')');
    g.addColorStop(.86,'rgb('+Math.round(60+26*s)+','+Math.round(54+4*s)+','+Math.round(46-16*s)+')');g.addColorStop(1,'rgb(24,20,16)');c.fillStyle=g;c.fill(p);
    c.save();c.clip(p);g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'rgba(255,250,230,.12)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=g;c.fillRect(-h,-h,2*h,2*h);
    // gedrehte Rillen an Hals und Fuss
    c.lineWidth=.6;[.12,.14,.2,.88,.9].forEach(function(v){var r=rad(v)*h,y=(v-.5)*h;c.strokeStyle='rgba(20,14,6,.4)';c.beginPath();c.ellipse(0,y,r,r*.16,0,0,3.1416);c.stroke();c.strokeStyle='rgba(255,246,220,.25)';c.beginPath();c.ellipse(0,y+1,r,r*.16,0,0,3.1416);c.stroke()});c.restore();
    c.fillStyle='#0b0907';c.beginPath();c.ellipse(0,-h*.5,rad(0)*h*.9,rad(0)*h*.14,0,0,7);c.fill();c.strokeStyle='rgba(255,246,220,.7)';c.lineWidth=1;c.beginPath();c.ellipse(0,-h*.5,rad(0)*h,rad(0)*h*.16,0,0,7);c.stroke()}
  function band(c,h,t,al,ganz){var v1=.46,v2=.66,n=18,dreh=t*.05,k,seite;
    for(seite=ganz>0?0:1;seite<2;seite++){var vorn=seite===1;
      for(k=0;k<n;k++){var ph=k/n*6.28318+dreh,co=Math.cos(ph),si=Math.sin(ph);if(vorn?co<=0:co>0)continue;var a=al*(vorn?1:.3*ganz)*Math.min(1,Math.abs(co)*3);if(a<=.01)continue;
        for(var j=0;j<2;j++){var v=j?.6:.52,r=rad(v)*h,x=si*r,y=(v-.5)*h+co*r*.16,w=r*.115*Math.abs(co),hh=h*(j?.03:.045);
          c.fillStyle=LX.rgba(LX.ROT,a*(j?.7:1));c.beginPath();c.moveTo(x,y-hh);c.quadraticCurveTo(x+w,y,x,y+hh);c.quadraticCurveTo(x-w,y,x,y-hh);c.fill();
          if(!j){c.fillStyle='rgba(235,250,240,'+(a*.5)+')';c.beginPath();c.ellipse(x-w*.2,y-hh*.3,w*.16,hh*.3,0,0,7);c.fill()}}}
      [v1,v2].forEach(function(v){var r=rad(v)*h,y=(v-.5)*h;c.strokeStyle=LX.rgba(LX.ROT,al*(vorn?.9:.3*ganz));c.lineWidth=1.1;c.beginPath();c.ellipse(0,y,r,r*.16,0,vorn?0:3.1416,vorn?3.1416:6.2832);c.stroke()})}}
  return{
   bauen:function(){f=Math.min(K.H-K.oben-K.unten-30,(K.W-2*K.seite)*1.15);cx=K.W/2;cy=K.oben+(K.H-K.oben-K.unten-30)/2},
   tippen:function(){auto=null;offen=ziel<.5;ziel=offen?.9:0;halt=offen?performance.now()/1000+7:null},
   bild:function(t){var c=K.ctx;if(t1===null){t1=t;auto=t+3.5}var dt=Math.max(0,Math.min(.05,t-t1));t1=t;
    if(x0===null&&!LX.ruhig&&auto!==null){var u=(t-auto)%15;ziel=u>0&&u<7?ease(u/4.5)*.9:0}else if(auto===null){if(halt!==null&&t>halt){ziel=0;halt=null}if(halt===null&&d<.01)auto=t+5}
    d+=(ziel-d)*Math.min(1,dt*(ziel<d?5.5:2.2));if(war>.25&&d<.03)puls=t;war=d;
    var h=Math.min(f*.62,(K.W-2*K.seite)*.66),weg=d*Math.min(K.W*.25,f*.34),glanz=Math.max(0,1-(t-puls)/2.6),farbe=Math.max(0,(1-d*1.6))*.75+.25*glanz*(1-d);
    c.save();c.translate(cx-weg*.9,cy);c.globalAlpha=1-.55*d;gefaess(c,h,farbe);c.restore();
    c.save();c.translate(cx+weg*1.1,cy-d*h*.1);band(c,h,t,1-.55*d,ease(d*2.2));c.restore();
    if(glanz>0&&d<.2){c.save();c.globalCompositeOperation='lighter';var g=c.createRadialGradient(cx,cy,0,cx,cy,h*.75);g.addColorStop(0,'rgba(222,178,104,'+(.16*glanz*glanz)+')');g.addColorStop(1,'rgba(222,178,104,0)');c.fillStyle=g;c.fillRect(cx-h,cy-h,2*h,2*h);c.restore()}
    var la=ease(d*2.5)*.75;if(la>0){c.font='500 12px "Barlow Condensed",sans-serif';c.textAlign='center';try{c.letterSpacing='3px'}catch(e){}c.fillStyle=LX.rgba(LX.ELF,la);
      c.fillText('GEBRAUCH',cx-weg*.9,cy+h*.5+34);c.fillText('SCHMUCK',cx+weg*1.1,cy+h*.5+34);try{c.letterSpacing='0px'}catch(e){}}}}}});
})();

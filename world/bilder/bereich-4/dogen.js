// Dōgen: Sein-Zeit. Ein Stein, ein Halm, ein Tropfen, eine Schale; jedes Ding zieht seinen eigenen Zeitkreis in seinem eigenen Tempo.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'dogen',wer:'Dōgen',titel:'Jedes Ding ist seine Zeit',
 fuss:'Ein Tropfen, ein Halm, eine Schale, ein Stein. Um jedes Ding wächst ein Kreis, bei jedem in einem anderen Tempo: der des Tropfens schliesst sich rasch, der des Steins sehr langsam. Die Kreise berühren sich und gleichen sich nicht an. Zeit ist hier kein Behälter, sie ist das Ding selbst. Antippen lässt einen Kreis neu beginnen.',
 neu:function(K){var F,t0=null,D=[{p:3.6,o:0},{p:7.5,o:0},{p:13,o:0},{p:24,o:0}],tipp=null;
  function ort(i){var dx=Math.min(F.w*.25,F.m*.3),dy=Math.min(F.h*.25,F.m*.3);return[F.cx+(i%2?dx:-dx),F.cy+(i<2?-dy:dy)]}
  return{bauen:function(){F=LX.feld(K)},tippen:function(x,y){tipp=[x,y]},los:function(){},
   bild:function(t){var c=K.ctx,i,j;if(t0===null)t0=t;var tt=Math.max(0,t-t0)+(LX.ruhig?40:0),m=F.m,R=Math.min(m*.2,F.w*.24);
    if(tipp){var b=0,bd=1e9;for(i=0;i<4;i++){var q=ort(i),d=Math.pow(q[0]-tipp[0],2)+Math.pow(q[1]-tipp[1],2);if(d<bd){bd=d;b=i}}D[b].o=tt;tipp=null}
    for(i=0;i<4;i++){var o=ort(i),x=o[0],y=o[1],u=(tt-D[i].o)/D[i].p,n=Math.floor(u),f=u-n;
      LX.see(c,x,y+R*.2,R*1.1,.5,.8);
      for(j=0;j<Math.min(n,4);j++){c.strokeStyle=LX.rgba(LX.ELF,.13);c.lineWidth=.7;c.beginPath();c.arc(x,y,R+4+j*4,0,6.3);c.stroke()}
      c.strokeStyle=LX.rgba(LX.ROT,.95);c.lineWidth=1.4;c.lineCap='round';c.beginPath();c.arc(x,y,R,-1.5708,-1.5708+6.2832*f);c.stroke();
      var ex=x+Math.cos(-1.5708+6.2832*f)*R,ey=y+Math.sin(-1.5708+6.2832*f)*R;LX.schein(c,ex,ey,12,LX.ROT,.4);c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.arc(ex,ey,2.2,0,6.3);c.fill();
      if(i===0){var fy=((tt*.55)%1);LX.koerper(c,x,y+R*.1,R*.12,R*.15,LX.thema==='hell'?[90,120,200]:[150,176,250],1,.9);c.strokeStyle=LX.rgba(LX.ROT,.5*(1-fy));c.lineWidth=.8;c.beginPath();c.ellipse(x,y+R*.3,R*.5*fy,R*.12*fy,0,0,6.3);c.stroke()}
      else if(i===1){var w=Math.sin(tt*.7)*R*.12;c.strokeStyle='rgb(104,128,92)';c.lineWidth=2.2;c.beginPath();c.moveTo(x-R*.05,y+R*.42);c.quadraticCurveTo(x-R*.1,y-R*.1,x+R*.12+w,y-R*.45);c.stroke();c.lineWidth=1.4;c.beginPath();c.moveTo(x-R*.07,y+R*.15);c.quadraticCurveTo(x+R*.15,y,x+R*.32+w*.6,y-R*.12);c.stroke()}
      else if(i===2){var s=LX.schatten();c.drawImage(s,x-R*.5,y+R*.12,R*1.1,R*.3);var g=c.createLinearGradient(x-R*.42,0,x+R*.42,0);g.addColorStop(0,'rgb(96,82,70)');g.addColorStop(.35,'rgb(196,176,150)');g.addColorStop(1,'rgb(84,70,60)');c.fillStyle=g;c.beginPath();c.moveTo(x-R*.42,y-R*.08);c.bezierCurveTo(x-R*.4,y+R*.4,x+R*.4,y+R*.4,x+R*.42,y-R*.08);c.closePath();c.fill();c.fillStyle='rgb(58,48,42)';c.beginPath();c.ellipse(x,y-R*.08,R*.42,R*.09,0,0,6.3);c.fill()}
      else LX.koerper(c,x,y+R*.05,R*.4,R*.28,[150,146,138],1,.15)}
    LX.etikett(K,'Vier Dinge, vier Zeiten',1)}}}});
})();

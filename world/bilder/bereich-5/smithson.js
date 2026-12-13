// Robert Smithson: dem Zerfall eine Form geben. Eine Spirale aus dunklem Gestein im See; das Wasser steigt und fällt, Salz legt sich darauf.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'smithson',wer:'Robert Smithson',titel:'Dem Zerfall eine Form geben',
 fuss:'Ein Damm aus dunklem Gestein rollt sich im flachen See zu einer Spirale ein. Dann steigt das Wasser, und sie verschwindet für Jahre. Wenn es fällt, taucht sie wieder auf, weiss überkrustet von Salz. Das Werk hält den Zerfall nicht auf. Es gibt ihm eine Form, an der man ihn sieht. Antippen lässt den See steigen oder fallen.',
 neu:function(K){var F,P=[],w=0,zi=0,salz=0,tl=null,auto=null,hin=-9,war=0,r=LX.rng(17);
  return{bauen:function(){F=LX.feld(K);r=LX.rng(17);P=[];var m=F.m,N=150,i,a0=2.5,ux=F.cx-m*.52,uy=F.cy+m*.47,sx=F.cx+Math.cos(a0)*m*.4,sy=F.cy+Math.sin(a0)*m*.4;for(i=0;i<8;i++)P.push([ux+(sx-ux)*i/8,uy+(sy-uy)*i/8,r(),r()]);for(i=0;i<=N;i++){var u=i/N,a=a0-u*2.3*6.2832,rr=m*(.4-.33*Math.pow(u,.85));P.push([F.cx+Math.cos(a)*rr,F.cy+Math.sin(a)*rr,r(),r()])}},
   tippen:function(){},los:function(t,tipp){if(tipp){zi=zi?0:1;hin=t;auto=t+9}},
   bild:function(t){var c=K.ctx,i;if(tl===null){tl=t;auto=t+4.5}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig&&t>auto){zi=zi?0:1;auto=t+(zi?7:9)}
    w+=(zi-w)*Math.min(1,dt*.55);if(w>.85&&!war){war=1}if(w<.5&&war){war=0;salz=Math.min(1,salz+.34)}var m=F.m,hell=LX.thema==='hell',W=ease(w),sz=salz*(1-W);
    LX.raum(K,F);
    // der See: heller Spiegel, steigt
    var see=hell?[150,186,196]:[70,110,128];LX.schein(c,F.cx,F.cy,m*.58,see,(hell?.22:.2)+.34*W);
    // das Ufer
    c.fillStyle=LX.rgba(LX.ELF,hell?.16:.14);c.beginPath();c.arc(F.cx-m*.62,F.cy+m*.62,m*.26,0,6.3);c.fill();
    // der Damm: dunkles Gestein, darüber Salz
    c.lineCap='round';c.lineJoin='round';var st=hell?[52,48,46]:[150,142,132],ws=[244,240,232],col=st.map(function(v,j){return LX.mix(v,ws[j],sz)|0}),a=1-W*.86;
    c.strokeStyle=LX.schf(.25*a);c.lineWidth=m*.05;c.beginPath();P.forEach(function(p,i){if(i)c.lineTo(p[0]+2,p[1]+3);else c.moveTo(p[0]+2,p[1]+3)});c.stroke();
    c.strokeStyle=LX.rgba(col,a);c.lineWidth=m*.042;c.beginPath();P.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])});c.stroke();
    c.fillStyle=LX.rgba(sz>.3?[200,196,188]:(hell?[20,18,18]:[210,202,190]),.5*a);c.beginPath();P.forEach(function(p){var x=p[0]+(p[2]-.5)*m*.036,y=p[1]+(p[3]-.5)*m*.036;c.moveTo(x+1.3,y);c.arc(x,y,1.3,0,6.3)});c.fill();
    // Wellenlinien, wenn das Wasser steht
    if(W>.05){c.strokeStyle=LX.rgba(hell?[255,255,255]:[190,220,232],.4*W);c.lineWidth=.8;c.beginPath();for(i=0;i<9;i++){var y=F.y0+F.h*(.1+i*.1),x0=F.x0+F.w*(.1+(i%3)*.1)+Math.sin(t*.4+i)*8;c.moveTo(x0,y);c.quadraticCurveTo(x0+F.w*.12,y-3,x0+F.w*.24,y)}c.stroke()}
    K.ctx.restore();LX.saum(K,F.x0,F.y0,F.w,F.h,F.m*.12);
    LX.etikett(K,t-hin<2.4?(zi?'Der See steigt':'Der See fällt'):W>.6?'Unter Wasser':salz>0?'Wieder da, weiss von Salz':'Die Spirale',1)}}}});
})();

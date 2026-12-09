// Monir Farmanfarmaian: Spiegel schneiden und setzen. Das Licht zerfällt in jedem Stück anders, das Muster bleibt.
(function(){'use strict';var LX=window.LX;
LX.szenen.push({id:'farmanfarmaian',wer:'Monir Shahroudy Farmanfarmaian',titel:'Spiegel schneiden und setzen',
 fuss:'Ein Sechseck aus Spiegelstücken. Ein Licht wandert und bricht sich in jedem Stück anders, das Muster bleibt. Antippen oder halten lenkt das Licht.',
 neu:function(K){var n=6,F=[],R,s,cx,cy,finger=null,frei=null,r=LX.rng(1924),roh=[];
  function in6(a,b){return Math.max(Math.abs(a),Math.abs(b),Math.abs(a+b))<=n}
  (function(){for(var a=-n;a<=n;a++)for(var b=-n;b<=n;b++){if(in6(a,b)&&in6(a+1,b)&&in6(a,b+1))roh.push([a,b,a+1,b,a,b+1]);if(in6(a+1,b)&&in6(a+1,b+1)&&in6(a,b+1))roh.push([a+1,b,a+1,b+1,a,b+1])}
    roh.forEach(function(q){var w=r()*6.283,l=Math.sqrt(r());q.push(Math.cos(w)*l,Math.sin(w)*l)})})();
  return{
   bauen:function(){var f=Math.min(K.W-2*K.seite,K.H-K.oben-K.unten);R=f/2*.96;s=R/n;cx=K.W/2;cy=K.oben+(K.H-K.oben-K.unten)/2;
    F=roh.map(function(q){var p=[];for(var i=0;i<6;i+=2)p.push((q[i]+q[i+1]*.5)*s,q[i+1]*s*.866);return{p:p,x:(p[0]+p[2]+p[4])/3,y:(p[1]+p[3]+p[5])/3,tx:q[6],ty:q[7]}})},
   tippen:function(x,y){finger=[x-cx,y-cy];frei=null},ziehen:function(x,y){finger=[x-cx,y-cy]},los:function(t,tipp){if(tipp)frei=t+5;else finger=null},
   bild:function(t){var c=K.ctx,hell=LX.thema==='hell';if(frei!==null&&t>frei){finger=null;frei=null}
    var L=finger||[R*.62*Math.sin(t*.27),R*.62*Math.sin(t*.19+1.3)],sg=R*.4;
    c.save();c.translate(cx,cy);
    var g=c.createRadialGradient(R*.06,R*.1,R*.6,R*.06,R*.1,R*1.25);g.addColorStop(0,LX.sch(.7));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(R*.06,R*.1,R*1.25,0,7);c.fill();
    c.lineJoin='round';c.lineWidth=Math.max(.8,s*.05);c.strokeStyle=hell?'#6f685c':'#0c0b0b';
    for(var i=0;i<F.length;i++){var f=F[i],px=f.x+f.tx*R*.5-L[0],py=f.y+f.ty*R*.5-L[1],gl=Math.exp(-(px*px+py*py)/(sg*sg)),
        him=.5-.5*f.ty,zug=Math.exp(-Math.pow(f.tx*.6+f.x/R-Math.sin(t*.16)*1.3,2)*7)*.28,lum=(hell?.5:.14)+(hell?.34:.46)*him+zug,
        rr=38+178*lum+230*gl,gg=42+178*lum+205*gl,bb=46+176*lum+150*gl;
      if(i===97){rr=rr*.35+LX.ROT[0]*.65*(.7+gl);gg=gg*.35+LX.ROT[1]*.65*(.7+gl);bb=bb*.35+LX.ROT[2]*.65*(.7+gl)}
      c.fillStyle='rgb('+Math.min(255,rr|0)+','+Math.min(255,gg|0)+','+Math.min(255,bb|0)+')';c.beginPath();c.moveTo(f.p[0],f.p[1]);c.lineTo(f.p[2],f.p[3]);c.lineTo(f.p[4],f.p[5]);c.closePath();c.fill();c.stroke()}
    c.strokeStyle=LX.rgba(LX.GOLD,.85);c.lineWidth=1.4;c.beginPath();for(i=0;i<6;i++){var w=i/6*6.28318;c[i?'lineTo':'moveTo'](Math.cos(w)*(R+3),Math.sin(w)*(R+3))}c.closePath();c.stroke();
    c.restore()}}}});
})();

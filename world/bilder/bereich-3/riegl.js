// Riegl: der Ranke folgen. Eine Ranke wandert und wechselt die Gestalt, ohne je neu anzusetzen.
(function(){'use strict';var LX=window.LX;
// Vier Gestalten derselben Form: Blattzahl, Fächerweite, Neigung, Einrollen, Länge, Breite
var G=[{n:'Lotus',g:[1,0,0,1,0,0,1],sp:.95,ti:0,cu:.05,le:.8,wi:.26},{n:'Palmette',g:[1,1,1,1,1,1,1],sp:2.7,ti:0,cu:.5,le:.92,wi:.13},
       {n:'Akanthus',g:[1,.2,1,.85,1,.2,.7],sp:2.1,ti:.55,cu:1.5,le:1,wi:.2},{n:'Arabeske',g:[1,0,0,.15,0,0,1],sp:3.4,ti:.2,cu:3.3,le:1.25,wi:.075}];
function misch(u){u=((u%4)+4)%4;var a=Math.floor(u),b=(a+1)%4,f=u-a;f=f<.3?0:f>.7?1:(f-.3)/.4;f=f*f*(3-2*f);var A=G[a],B=G[b],o={g:[]};
  ['sp','ti','cu','le','wi'].forEach(function(k){o[k]=A[k]+(B[k]-A[k])*f});for(var i=0;i<7;i++)o.g[i]=A.g[i]+(B.g[i]-A.g[i])*f;return o}
LX.szenen.push({id:'riegl',wer:'Alois Riegl',titel:'Der Ranke folgen',
 fuss:'Eine Ranke wandert und wird dabei Lotus, Palmette, Akanthus, Arabeske. Nirgends ein Schnitt. Antippen kehrt die Zeit um.',
 neu:function(K){var bh,by,ab,lauf=0,richt=1,gesch=1,t1=null;
  function blatt(c,L,wd,cu,seite,pass){var n=16,l=[],r=[],x=0,y=0,w=-Math.PI/2,ds=L/n;
    for(var i=0;i<=n;i++){var s=i/n,br=wd*L*Math.pow(Math.sin(Math.PI*Math.min(1,s*.94+.03)),.7)*(1-.35*s),nx=Math.cos(w+Math.PI/2),ny=Math.sin(w+Math.PI/2);l.push(x+nx*br,y+ny*br);r.push(x-nx*br,y-ny*br);
      w+=seite*cu*ds/L*(0.4+1.9*s*s);x+=Math.cos(w)*ds;y+=Math.sin(w)*ds}
    c.beginPath();c.moveTo(l[0],l[1]);for(i=1;i<=n;i++)c.lineTo(l[i*2],l[i*2+1]);for(i=n;i>=0;i--)c.lineTo(r[i*2],r[i*2+1]);c.closePath();
    if(pass===0){c.fillStyle=LX.sch(.55);c.fill()}else{var g=c.createLinearGradient(-wd*L,0,wd*L,0);g.addColorStop(0,'#fbf4e2');g.addColorStop(1,'#b3a78e');c.fillStyle=g;c.fill();c.strokeStyle='rgba(80,64,40,.35)';c.lineWidth=.6;c.stroke()}}
  function motiv(c,m,L,pass){for(var i=0;i<7;i++){var gw=m.g[i];if(gw<.03)continue;var a=m.ti+m.sp*(i/6-.5),se=i<3?-1:i>3?1:(m.ti>0.1?1:0);c.save();c.rotate(a);blatt(c,L*m.le*(.55+.45*gw)*(1-.16*Math.abs(i-3)/3),m.wi,m.cu,se,pass);c.restore()}}
  return{
   bauen:function(){bh=Math.min((K.H-K.oben-K.unten)*.62,K.W*.86);by=K.oben+(K.H-K.oben-K.unten-26)/2;ab=bh*.56},
   tippen:function(){richt=-richt},
   bild:function(t){var c=K.ctx;if(t1===null)t1=t;var dt=Math.max(0,Math.min(.05,t-t1));t1=t;gesch+=(richt-gesch)*Math.min(1,dt*1.6);if(!LX.ruhig)lauf+=gesch*dt*bh*.085;
    var amp=bh*.17,PER=12,i0=Math.floor((lauf-ab)/ab)-1,i1=i0+Math.ceil(K.W/ab)+3,i,pass;
    c.save();c.beginPath();c.rect(0,by-bh/2,K.W,bh);c.clip();
    function sy(x){return by+amp*Math.sin((x+lauf)/ab*Math.PI)}
    for(pass=0;pass<2;pass++){c.save();if(pass===0)c.translate(2.5,4);
      // Stamm der Ranke
      c.beginPath();for(var x=-10;x<=K.W+10;x+=4)c[x===-10?'moveTo':'lineTo'](x,sy(x));c.lineCap='round';c.lineWidth=bh*.03;c.strokeStyle=pass?'#d9ceb6':LX.sch(.55);c.stroke();
      if(pass){c.lineWidth=bh*.008;c.strokeStyle='rgba(255,250,235,.8)';c.beginPath();for(x=-10;x<=K.W+10;x+=4)c[x===-10?'moveTo':'lineTo'](x-1,sy(x)-bh*.008);c.stroke()}
      for(i=i0;i<=i1;i++){var wx=(i+.5)*ab,x2=wx-lauf,auf=(i%2===0),u=(((i%PER)+PER)%PER)/3,m=misch(u+.0),yb=sy(x2);
        c.save();c.translate(x2,yb);if(!auf)c.scale(1,-1);motiv(c,m,bh*.27,pass);
        if(pass){c.fillStyle=LX.rgba(LX.ROT,1);c.beginPath();c.ellipse(0,0,bh*.026,bh*.016,0,0,7);c.fill()}c.restore()}
      c.restore()}
    c.restore();
    c.strokeStyle=LX.rgba(LX.GOLD,.8);c.lineWidth=1;c.beginPath();c.moveTo(K.seite,by-bh/2);c.lineTo(K.W-K.seite,by-bh/2);c.moveTo(K.seite,by+bh/2);c.lineTo(K.W-K.seite,by+bh/2);c.stroke();
    // Etiketten wandern mit
    c.font='500 11px "Barlow Condensed",sans-serif';c.textAlign='center';try{c.letterSpacing='3px'}catch(e){}
    for(i=i0;i<=i1;i++){var k=((i%PER)+PER)%PER;if(k%3!==1)continue;var lx=(i+.5)*ab-lauf,al=Math.max(0,Math.min(1,Math.min(lx-K.seite,K.W-K.seite-lx)/50));c.fillStyle=LX.rgba(LX.ELF,.6*al);c.fillText(G[(k-1)/3].n.toUpperCase(),lx,by+bh/2+22)}
    try{c.letterSpacing='0px'}catch(e){}}}}});
})();

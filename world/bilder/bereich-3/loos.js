// Loos: Weglassen. Die Zierstücke fallen, die Wand wird glatt, und die Adern des Steins beginnen zu wandern.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
// Wertrauschen für den Marmor
var perm=new Uint8Array(512);(function(){var r=LX.rng(1910),i;for(i=0;i<256;i++)perm[i]=i;for(i=255;i>0;i--){var j=Math.floor(r()*(i+1)),t=perm[i];perm[i]=perm[j];perm[j]=t}for(i=0;i<256;i++)perm[256+i]=perm[i]})();
function vn(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);xi&=255;yi&=255;
  var a=perm[perm[xi]+yi],b=perm[perm[xi+1]+yi],c=perm[perm[xi]+yi+1],d=perm[perm[xi+1]+yi+1];return(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)/255}
function fbm(x,y){return vn(x,y)*.55+vn(x*2.1+7,y*2.1+3)*.3+vn(x*4.3+1,y*4.3+9)*.15}
LX.szenen.push({id:'loos',wer:'Adolf Loos',titel:'Weglassen',
 fuss:'Antippen lässt ein Zierstück fallen. Ist die Wand glatt, tritt der Stein hervor: ein Muster, das niemand gezeichnet hat.',
 neu:function(K){var fw,fh,cx,cy,S=[],naechste=null,glatt=null,MW=264,MH=330,mc=document.createElement('canvas'),mx=mc.getContext('2d'),im,bild=0,
   SP=[.2,.5,.8],ZE=[.2,.5,.8],bwF=.17,bhF=.25;
  mc.width=MW;mc.height=MH;im=mx.createImageData(MW,MH);
  function marmor(t){var d=im.data,i=0,z=t*.012;for(var y=0;y<MH;y++)for(var x=0;x<MW;x++){var u=x/MW*3.1,v=y/MH*3.9,
      w1=fbm(u+z,v*.8-z*.6),w2=fbm(u*1.7-z*.7+4,v*1.7+2),
      band=Math.sin((u*.55+v*1.35+w1*3.4)*3.1),ad=Math.exp(-band*band*90),ad2=Math.exp(-Math.pow(Math.sin((u*1.4-v*.5+w2*2.6)*2.3),2)*240),
      gr=.5+.5*Math.sin((u*.3+v*.9+w1*2.2)*1.7),fad=Math.exp(-Math.pow(Math.sin((u*.2+v*.47+w1*1.9+w2*.5)*1.55-1.1),2)*1500);
    var kn=(vn(u*23,v*23)-.5)*9,R=233-34*gr-88*ad-30*ad2+kn,G=229-27*gr-82*ad-28*ad2+kn,B=214-33*gr-84*ad-30*ad2+kn;
    R+=(143-R)*fad*.9;G+=(179-G)*fad*.9;B+=(154-B)*fad*.9;d[i++]=R;d[i++]=G;d[i++]=B;d[i++]=255}mx.putImageData(im,0,0)}
  function relief(c,p){c.shadowColor='rgba(20,14,8,.5)';c.shadowBlur=5;c.shadowOffsetX=2.2;c.shadowOffsetY=3.2;c.fillStyle='#ded5c2';c.fill(p);c.shadowColor='transparent';
    var g=c.createLinearGradient(0,-fw*.05,0,fw*.05);g.addColorStop(0,'rgba(255,252,242,.55)');g.addColorStop(1,'rgba(120,100,70,.22)');c.fillStyle=g;c.fill(p);
    c.strokeStyle='rgba(255,252,240,.6)';c.lineWidth=.7;c.stroke(p)}
  function form(art){var p=new Path2D(),w=fw*bwF*1.36,h;
    if(art===0){h=fw*.062;p.moveTo(-w/2,h/2);p.lineTo(0,-h/2);p.lineTo(w/2,h/2);p.closePath();p.moveTo(-w*.3,h*.3);p.lineTo(0,-h*.18);p.lineTo(w*.3,h*.3);p.closePath()}
    else if(art===1){h=fw*.055;p.moveTo(-w/2,h/2);p.quadraticCurveTo(0,-h*1.4,w/2,h/2);p.closePath()}
    else if(art===2){h=fw*.05;w=fw*.05;p.moveTo(-w*.7,-h/2);p.lineTo(w*.7,-h/2);p.lineTo(w*.45,h/2);p.lineTo(-w*.45,h/2);p.closePath();p.rect(-fw*bwF*.62,h*.5,fw*bwF*1.24,h*.28)}
    else if(art===3){h=fw*.03;p.rect(-fw*.5-fw*.02,-h/2,fw*1.04,h);var n=26;for(var i=0;i<n;i++)p.rect(-fw*.5+fw*(i+.25)/n,h/2,fw/n*.5,h*.6)}
    else{h=fw*.016;p.rect(-fw*.5,-h/2,fw,h);p.rect(-fw*.5,h*1.2,fw,h*.4)}
    return p}
  function stuecke(){S=[];var i,j;S.push({art:3,x:0,y:-fh*.5+fw*.018});
    for(j=0;j<3;j++)for(i=0;i<3;i++)S.push({art:j,x:(SP[i]-.5)*fw,y:(ZE[j]-.5)*fh-fw*bhF*.5-fw*(j===2?.035:.045)});
    S.splice(4,0,{art:4,x:0,y:(.36-.5)*fh});
    var r=LX.rng(33),ord=S.map(function(s,k){return k});for(i=ord.length-1;i>0;i--){j=Math.floor(r()*(i+1));var t=ord[i];ord[i]=ord[j];ord[j]=t}
    S.forEach(function(s,k){s.p=form(s.art);s.ab=null;s.dreh=(r()-.5)*1.6;s.zug=(r()-.5)*fw*.12;s.rang=ord.indexOf(k)});glatt=null}
  function fallen(t,k){if(k==null){var b=null;S.forEach(function(s){if(s.ab===null&&(b===null||s.rang<b.rang))b=s});k=b}if(k&&k.ab===null)k.ab=t;naechste=t+2.6;
    if(S.every(function(s){return s.ab!==null}))glatt=t+1.8}
  return{
   bauen:function(){fh=Math.min(K.H-K.oben-K.unten-10,(K.W-2*K.seite-8)*1.25);fw=fh/1.25;cx=K.W/2;cy=K.oben+(K.H-K.oben-K.unten)/2;stuecke();naechste=null},
   tippen:function(x,y,t){if(glatt!==null){if(t>glatt+9)stuecke(),naechste=t+3;return}
    var b=null,bd=fw*.16;S.forEach(function(s){if(s.ab!==null)return;var d=Math.hypot(cx+s.x-x,cy+s.y-y);if(s.art>=3)d=Math.abs(cy+s.y-y)+fw*.04;if(d<bd){bd=d;b=s}});fallen(t,b)},
   bild:function(t){var c=K.ctx,i,j;if(naechste===null)naechste=t+2.2;if(!LX.ruhig&&glatt===null&&t>naechste)fallen(t);
    var m=glatt===null?0:ease((t-glatt)/6.5),z=1+.04*m;if(m>0&&(bild++%3===0||m<1))marmor(t);
    c.save();c.translate(cx,cy);c.scale(z,z);
    // Schatten der Fassade auf dem Grund
    c.shadowColor=LX.sch(.75);c.shadowBlur=34;c.shadowOffsetX=8;c.shadowOffsetY=12;c.fillStyle='#cfc6b2';c.fillRect(-fw/2,-fh/2,fw,fh);c.shadowColor='transparent';
    var g=c.createLinearGradient(-fw/2,-fh/2,fw/2,fh/2);g.addColorStop(0,'rgba(255,250,236,.32)');g.addColorStop(.6,'rgba(255,250,236,0)');g.addColorStop(1,'rgba(60,44,24,.25)');c.fillStyle=g;c.fillRect(-fw/2,-fh/2,fw,fh);
    c.save();c.beginPath();c.rect(-fw/2,-fh/2,fw,fh);c.clip();c.globalCompositeOperation='multiply';c.fillStyle=c.createPattern(LX.korn(),'repeat');c.fillRect(-fw/2,-fh/2,fw,fh);c.globalCompositeOperation='source-over';
    if(m>0){c.globalAlpha=m;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(mc,-fw/2,-fh/2,fw,fh);
      // Politur: ein ruhiger Lichtstreif
      g=c.createLinearGradient(-fw/2,-fh/2,fw/2,fh*.2);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.35,'rgba(255,255,255,.03)');g.addColorStop(.5,'rgba(255,255,255,.13)');g.addColorStop(.62,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-fw/2,-fh/2,fw,fh);c.globalAlpha=1}
    c.restore();
    // Fenster
    var bw=fw*bwF,bh=fw*bhF;for(j=0;j<3;j++)for(i=0;i<3;i++){var x=(SP[i]-.5)*fw,y=(ZE[j]-.5)*fh;
      c.fillStyle='rgba(40,30,18,.45)';c.fillRect(x-bw/2-1.5,y-bh/2-1.5,bw+3,bh+3);
      g=c.createLinearGradient(x-bw/2,y-bh/2,x+bw/2,y+bh/2);g.addColorStop(0,'#090909');g.addColorStop(1,'#1d1a18');c.fillStyle=g;c.fillRect(x-bw/2,y-bh/2,bw,bh);
      c.strokeStyle='rgba(222,178,104,.22)';c.lineWidth=.6;c.beginPath();c.moveTo(x,y-bh/2);c.lineTo(x,y+bh/2);c.moveTo(x-bw/2,y-bh*.18);c.lineTo(x+bw/2,y-bh*.18);c.stroke();
      c.fillStyle='rgba(255,250,236,.5)';c.fillRect(x-bw/2-1.5,y+bh/2+.5,bw+3,1)}
    // Zierstücke: an der Wand oder im Fall
    for(i=0;i<S.length;i++){var s=S[i];if(s.ab===null){c.save();c.translate(s.x,s.y);relief(c,s.p);c.restore();continue}
      var u=t-s.ab,sp=Math.max(0,1-u/2.2);if(sp>0){c.save();c.translate(s.x,s.y);c.globalAlpha=.1*sp;c.fillStyle='#3a2c18';c.fill(s.p);c.restore()}
      var fy=s.y+fh*1.5*u*u*.5,a=1-ease((fy-fh*.42)/(fh*.3));if(a<=0)continue;
      c.save();c.globalAlpha=a;c.translate(s.x+s.zug*u,fy);c.rotate(s.dreh*u*u*.6);relief(c,s.p);c.restore()}
    c.restore()}}}});
})();

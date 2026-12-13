// Gell: das Muster als Falle. Ein einziger Faden, verschlungen; der Blick folgt und kommt nie an.
(function(){'use strict';var LX=window.LX;
LX.szenen.push({id:'gell',wer:'Alfred Gell',titel:'Das Muster als Falle lesen',
 fuss:'Dem Lichtpunkt mit dem Blick folgen. Antippen treibt ihn an. Ein Ende gibt es nicht.',
 neu:function(K){var P=8,Q=13,N=P*260,pts,o,R,cx,cy,pos=0,t1=null,t0=null,druck=false,bis=null,tempo=1;
  function pt(i){var th=i/N*6.28318*P,w=Q*th/P,r=R*(.6+.36*Math.cos(w));return[r*Math.cos(th),r*Math.sin(th),Math.sin(w)]}
  return{
   bauen:function(){var f=Math.min(K.W-2*K.seite,K.H-K.oben-K.unten-26),D=K.D;R=f/2*.98;cx=K.W/2;cy=K.oben+(K.H-K.oben-K.unten-26)/2;
    pts=[];for(var i=0;i<=N;i++)pts.push(pt(i));
    // Stücke nach Tiefe ordnen: was unten liegt, zuerst; so entsteht das Geflecht
    var B=5,st=[];for(i=0;i<N;i+=B)st.push([i,pts[Math.min(N,i+2)][2]]);st.sort(function(a,b){return a[1]-b[1]});
    o=document.createElement('canvas');o.width=o.height=Math.ceil((f+40)*D);var c=o.getContext('2d');c.scale(D,D);c.translate(f/2+20,f/2+20);c.lineCap='butt';c.lineJoin='round';
    var br=Math.max(3.4,f*.0125);
    function zug(a,b,w,stil,dx){c.beginPath();c.moveTo(pts[a][0]+dx,pts[a][1]+dx);for(var j=a+1;j<=b;j++)c.lineTo(pts[j][0]+dx,pts[j][1]+dx);c.lineWidth=w;c.strokeStyle=stil;c.stroke()}
    st.forEach(function(s){var a=Math.max(0,s[0]-1),b=Math.min(N,s[0]+B+1),h=.5+.5*s[1],L=Math.round(150+60*h);
      zug(a,b,br*2.1,LX.T.g,0);zug(a,b,br,'rgb('+Math.round(L*.78)+','+Math.round(L*.72)+','+Math.round(L*.62)+')',0);
      zug(a,b,br*.5,'rgb('+(L+22)+','+(L+14)+','+(L-4)+')',-br*.14);zug(a,b,br*.12,'rgba(255,252,240,.75)',-br*.26)})},
   tippen:function(){druck=true;bis=null},los:function(t,tipp){if(tipp)bis=t+3.5;else druck=false},
   bild:function(t){var c=K.ctx,f=o.width/K.D;if(bis!==null&&t>bis){druck=false;bis=null}if(t1===null)t1=t0=t;var dt=Math.max(0,Math.min(.05,t-t1));t1=t;
    tempo+=((druck?4.2:1)-tempo)*Math.min(1,dt*2.5);if(!LX.ruhig||druck)pos=((pos+dt*tempo*N/150)%N+N)%N;
    c.drawImage(o,cx-f/2,cy-f/2,f,f);
    c.save();c.translate(cx,cy);var hl=LX.thema==='hell';c.globalCompositeOperation=hl?'source-over':'lighter';c.lineCap='round';
    var n=150,i0=Math.floor(pos);for(var k=n;k>0;k-=3){var a=pts[((i0-k)%N+N)%N],b=pts[((i0-k+3)%N+N)%N],al=Math.pow(1-k/n,2);
      c.strokeStyle=LX.rgba(LX.ROT,(hl?.85:.5)*al);c.lineWidth=2.2+2*al;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
    var p=pts[i0];c.shadowColor=LX.rgba(LX.ROT,1);c.shadowBlur=18*K.D;c.fillStyle=hl?LX.rgba(LX.ROT,1):'rgba(225,245,232,1)';c.beginPath();c.arc(p[0],p[1],3.2,0,7);c.fill();c.restore();
    var s=Math.floor(t-t0),mm=Math.floor(s/60),ss=s%60;c.fillStyle=LX.rgba(LX.ELF,.55);c.font='300 11px "IBM Plex Mono",monospace';c.textAlign='center';try{c.letterSpacing='2.5px'}catch(e){}
    c.fillText((mm<10?'0':'')+mm+':'+(ss<10?'0':'')+ss,cx,cy+f/2+22);try{c.letterSpacing='0px'}catch(e){}}}}});
})();

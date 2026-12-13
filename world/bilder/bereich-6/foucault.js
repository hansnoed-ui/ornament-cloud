// Michel Foucault: der Autor als Aufgabe. Verstreute Textblöcke; ein Namenszug sammelt einige zu einem Werk.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'foucault',wer:'Michel Foucault',titel:'Den Autor als Aufgabe sehen',
 fuss:'Verstreute Texte treiben nebeneinander her. Dann setzt jemand einen Namen darüber, und einige rücken zusammen: Sie gelten jetzt als ein Werk, gehören zueinander, werden gemeinsam gelesen. Die übrigen treten zurück. Der Name ist hier keine Person, sondern eine Art zu ordnen. Antippen setzt den Namen oder nimmt ihn weg.',
 neu:function(K){var F,S,t0=null,hin=-9,nz=0,an=false,um=-9,B=[];
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h);var z=LX.rng(70);B=[];for(var i=0;i<15;i++){var Z=[],n=3+Math.floor(z()*3);for(var j=0;j<n;j++)Z.push(.5+z()*.5);B.push({x:(z()-.5)*.86,y:(z()-.5)*.8,w:z()*6.3,v:.2+z()*.25,Z:Z,in:i<8})}},tippen:function(){},
   los:function(t,tipp){if(tipp){an=!an;um=t;hin=t;nz=t+9}},
   bild:function(t){var c=K.ctx,i,j;if(t0===null){t0=t;nz=t+3.5;if(LX.ruhig){an=true;um=t-9}}var tt=LX.ruhig?2:Math.max(0,t-t0);if(!LX.ruhig&&t>nz){an=!an;um=t;nz=t+8.5}
    var u=ease((t-um)/2);if(!an)u=1-u;if(um<0&&!LX.ruhig)u=0;var bw=Math.min(S*.17,F.w*.16),zh=bw*.13,k=0,gx=F.cx,gy=F.cy+S*.04;
    for(i=0;i<B.length;i++){var b=B[i],x=F.cx+b.x*F.w+Math.sin(tt*b.v+b.w)*S*.03,y=F.cy+b.y*F.h+Math.cos(tt*b.v*.8+b.w)*S*.025,al=.7;
     if(b.in){var col=k%2,row=Math.floor(k/2),zx=gx+(col-.5)*bw*1.25,zy=gy+(row-1.5)*zh*6.4+zh*2,uu=ease(Math.max(0,Math.min(1,u*1.4-k*.05)));x=LX.mix(x,zx,uu);y=LX.mix(y,zy,uu);al=LX.mix(.7,1,uu);k++}else{al=LX.mix(.7,.22,u);x+=(x-F.cx)*.1*u}
     c.strokeStyle=LX.rgba(LX.ELF,al*.85);c.lineWidth=1.3;c.lineCap='round';c.beginPath();for(j=0;j<b.Z.length;j++){c.moveTo(x-bw/2,y+j*zh-b.Z.length*zh/2);c.lineTo(x-bw/2+bw*b.Z[j],y+j*zh-b.Z.length*zh/2)}c.stroke()}
    // der Namenszug
    if(u>0){var nx=gx-bw*.9,ny=gy-zh*6.4*1.5-zh*3.2,nw=bw*1.8,p=u;LX.schein(c,gx,ny,nw*.5,LX.GOLD,.14*u);c.strokeStyle=LX.rgba(LX.GOLD,u);c.lineWidth=1.8;c.lineCap='round';c.lineJoin='round';c.beginPath();
     for(i=0;i<=40*p;i++){var f=i/40,px=nx+nw*f,py=ny+Math.sin(f*17)*zh*1.1*Math.sin(f*3.1416)*(.5+.5*Math.sin(f*5.3+1));if(i)c.lineTo(px,py);else c.moveTo(px,py)}c.stroke();
     c.strokeStyle=LX.rgba(LX.GOLD,.45*u);c.lineWidth=1;c.beginPath();c.moveTo(nx,ny+zh*1.8);c.lineTo(nx+nw*p,ny+zh*1.8);c.stroke()}
    LX.etikett(K,t-hin<2.2?(an?'Der Name ordnet':'Der Name fällt weg'):(an?'Mit Namen: ein Werk':'Ohne Namen: verstreute Texte'),1)}}}});
})();

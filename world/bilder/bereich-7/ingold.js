// Tim Ingold: der Linie folgen. Links verbundene Punkte, rechts eine Linie, die geht und auf Hindernisse antwortet.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
LX.szenen.push({id:'ingold',wer:'Tim Ingold',titel:'Der Linie folgen',
 fuss:'Links drei Punkte, mit geraden Strichen verbunden: Der Weg ist nur die kürzeste Strecke zwischen festen Zielen. Rechts geht eine Linie los, ohne Plan. Sie weicht aus, schmiegt sich an, wird langsamer und schneller, und man sieht ihr an, wo sie war. So, sagt der Anthropologe, arbeitet eine Hand mit ihrem Material. Antippen setzt der Linie ein Hindernis in den Weg.',
 neu:function(K){var F,S,tl=null,tt=0,hin=-9,W=null,H=[],T=[],alt=[],saat=9;
  function los(){var z=LX.rng(saat++);alt=T;T=[];H=[];for(var i=0;i<6;i++)H.push({x:.5+z()*.44,y:.12+z()*.76,r:.035+z()*.035,g:-9});W={x:.44,y:.2+z()*.6,a:(z()-.5)*.8,w:z()*9,g:tl}}
  return{bauen:function(){F=LX.feld(K);S=Math.min(F.w,F.h)},tippen:function(){},
   los:function(t,tipp){if(tipp&&W){H.push({x:Math.min(.95,W.x+Math.cos(W.a)*.09),y:Math.max(.06,Math.min(.94,W.y+Math.sin(W.a)*.09)),r:.04,g:t});hin=t}},
   bild:function(t){var c=K.ctx,i,j;if(tl===null){tl=t;los();if(LX.ruhig)for(j=0;j<500;j++)schritt(.03)}var dt=Math.max(0,Math.min(.05,t-tl));tl=t;if(!LX.ruhig){tt+=dt;schritt(dt)}
    function schritt(d){if(!W)return;var ax=0,ay=0,v=1;for(var i=0;i<H.length;i++){var h=H[i],dx=W.x-h.x,dy=(W.y-h.y)*(F.h/F.w),di=Math.sqrt(dx*dx+dy*dy)-h.r;if(di<.09){var k=(.09-di)/.09;ax+=dx/(di+h.r)*k;ay+=dy/(di+h.r)*k;v=Math.min(v,.45+di*6)}}
     var za=Math.sin(W.w+tt*.5)*.7+(W.y<.12?.8:0)-(W.y>.88?.8:0),ha=Math.atan2(Math.sin(za)+ay*3.2,Math.cos(za)+ax*3.2+.25);var da=ha-W.a;while(da>3.1416)da-=6.283;while(da<-3.1416)da+=6.283;W.a+=da*Math.min(1,d*3);
     W.x+=Math.cos(W.a)*.05*v*d;W.y+=Math.sin(W.a)*.05*v*d*(F.w/F.h);var l=T[T.length-1];if(!l||Math.abs(l[0]-W.x)+Math.abs(l[1]-W.y)>.004)T.push([W.x,W.y,v]);if(W.x>1.0||W.x<.4){W.g=tl;los()}}
    function X(x){return F.x0+x*F.w}function Y(y){return F.y0+y*F.h}
    // links: Transport
    var A=[[.08,.74],[.2,.26],[.33,.62]];c.strokeStyle=LX.rgba(LX.ELF,.6);c.lineWidth=1.2;c.beginPath();c.moveTo(X(A[0][0]),Y(A[0][1]));c.lineTo(X(A[1][0]),Y(A[1][1]));c.lineTo(X(A[2][0]),Y(A[2][1]));c.stroke();
    for(i=0;i<3;i++){c.fillStyle=LX.rgba(LX.T.gr,1);c.beginPath();c.arc(X(A[i][0]),Y(A[i][1]),5,0,6.3);c.fill();c.strokeStyle=LX.rgba(LX.ELF,.9);c.lineWidth=1.4;c.stroke()}
    var pp=(tt*.5)%2,sg=Math.floor(pp),f=pp-sg;if(Math.floor(tt*.5)%2===0||true){var a=A[sg],b=A[sg+1];c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(X(LX.mix(a[0],b[0],f)),Y(LX.mix(a[1],b[1],f)),2.6,0,6.3);c.fill()}
    // rechts: Gehen
    for(i=0;i<H.length;i++){var h=H[i],neu=Math.max(0,1-(t-h.g)/1.6),p=h.g>0?ease((t-h.g)/.5):1;if(neu>0)LX.schein(c,X(h.x),Y(h.y),h.r*F.w*2.4,LX.GOLD,neu*.6);c.fillStyle=LX.rgba(LX.ELF,.1);c.strokeStyle=LX.rgba(h.g>0?LX.GOLD:LX.ELF,.6);c.lineWidth=1.1;c.beginPath();c.arc(X(h.x),Y(h.y),h.r*F.w*p,0,6.3);c.fill();c.stroke()}
    function spur(P,al){if(P.length<2)return;c.strokeStyle=LX.rgba(LX.ROT,al);c.lineWidth=2;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(X(P[0][0]),Y(P[0][1]));for(var i=1;i<P.length;i++)c.lineTo(X(P[i][0]),Y(P[i][1]));c.stroke()}
    spur(alt,.9*Math.max(0,1-(t-(W?W.g:t))/3));spur(T,.95);if(W){LX.schein(c,X(W.x),Y(W.y),13,LX.ROT,.8);c.fillStyle=LX.rgba(LX.ELF,1);c.beginPath();c.arc(X(W.x),Y(W.y),3,0,6.3);c.fill()}
    LX.etikett(K,t-hin<2.4?'Ein Hindernis: die Linie antwortet':'Links verbunden, rechts gegangen',1)}}}});
})();

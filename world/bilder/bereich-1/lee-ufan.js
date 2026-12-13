// Lee Ufan: Begegnung statt Gegenstand. Ein Stein, eine Stahlplatte, ein wanderndes Licht; bei einem Abstand ist die Spannung am grössten.
(function(){'use strict';var LX=window.LX;
// Wertrauschen für Stein und Stahl
function hash(x,y){var n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function rausch(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  return (hash(xi,yi)*(1-u)+hash(xi+1,yi)*u)*(1-v)+(hash(xi,yi+1)*(1-u)+hash(xi+1,yi+1)*u)*v}
function fbm(x,y){var s=0,a=.5,i;for(i=0;i<5;i++){s+=a*rausch(x,y);x*=2.03;y*=2.03;a*=.5}return s}
LX.szenen.push({id:'lee-ufan',wer:'Lee Ufan',titel:'Begegnung statt Gegenstand',
 fuss:'Ein Stein und eine Stahlplatte im leeren Raum, das Licht wandert langsam. Halten rückt die beiden näher oder weiter: Bei einem Abstand spannt sich der Raum zwischen ihnen.',
 neu:function(K){var F,d=.95,ri=-1,halt=false,bis=0,tl=null,nr=0,
  SW=280,SH=200,H=null,NX,NY,NZ,AL,MA,st=null,sc,img,stahl=null,la=-.9;
  var PL=[[.55,-.25,.78],[-.5,-.35,.82],[.1,.6,.74],[-.2,-.7,.9],[.75,.3,.95],[-.7,.25,.88]];
  function baueStein(){H=new Float32Array(SW*SH);NX=new Float32Array(SW*SH);NY=new Float32Array(SW*SH);NZ=new Float32Array(SW*SH);AL=new Float32Array(SW*SH);MA=new Float32Array(SW*SH);var x,y,i,k;
    for(y=0;y<SH;y++)for(x=0;x<SW;x++){i=y*SW+x;var u=(x/SW-.5)*2.08,v=(y/SH-.52)*2.08/.86,w=Math.atan2(v,u),rr=Math.sqrt(u*u+v*v)*(1+.1*Math.sin(w*3+1.3)+.06*Math.sin(w*5+.4)+.05*(rausch(w*2+9,3)-.5));
      var m=Math.min(1,Math.max(0,(1-rr)/.025))*Math.min(1,Math.max(0,(.6-v)/.03));MA[i]=m;if(m<=0){H[i]=0;continue}
      var h=Math.sqrt(Math.max(0,1-rr*rr))*1.05;for(k=0;k<PL.length;k++){var hp=PL[k][0]*u+PL[k][1]*v+PL[k][2];if(hp<h)h=h*.25+hp*.75}
      h+=(fbm(u*3+5,v*3+2)-.5)*.16+(fbm(u*11,v*11)-.5)*.045;H[i]=h;AL[i]=.78+.42*fbm(u*6+20,v*6+7)-(rausch(u*40,v*40)>.86?.16:0)}
    for(y=0;y<SH;y++)for(x=0;x<SW;x++){i=y*SW+x;if(MA[i]<=0)continue;var hx=(H[i+(x<SW-1?1:0)]-H[i-(x>0?1:0)])*SW*.26,hy=(H[i+(y<SH-1?SW:0)]-H[i-(y>0?SW:0)])*SH*.19,l=Math.sqrt(hx*hx+hy*hy+1);NX[i]=-hx/l;NY[i]=-hy/l;NZ[i]=1/l}
    st=document.createElement('canvas');st.width=SW;st.height=SH;sc=st.getContext('2d');img=sc.createImageData(SW,SH)}
  function schattiere(lx,ly,lz){var D=img.data,i,j,n=SW*SH,hell=LX.thema==='hell',amb=hell?.36:.2;for(i=0,j=0;i<n;i++,j+=4){var m=MA[i];if(m<=0){D[j+3]=0;continue}
      var df=NX[i]*lx+NY[i]*ly+NZ[i]*lz;if(df<0)df=0;var y=(i/SW|0)/SH,ao=1-.5*Math.max(0,(y-.55)/.3),sp=Math.pow(Math.max(0,NZ[i]*.75+(NX[i]*lx+NY[i]*ly)*.66),22)*.2,e=(amb+df*.95)*AL[i]*ao;
      D[j]=Math.min(255,(e*176+sp*255)|0);D[j+1]=Math.min(255,(e*168+sp*250)|0);D[j+2]=Math.min(255,(e*156+sp*235)|0);D[j+3]=(m*255)|0}
    sc.putImageData(img,0,0)}
  function baueStahl(){stahl=document.createElement('canvas');stahl.width=200;stahl.height=320;var c=stahl.getContext('2d'),im=c.createImageData(200,320),D=im.data,x,y,j=0;
    for(y=0;y<320;y++)for(x=0;x<200;x++,j+=4){var g=.55+.5*fbm(x*.012+3,y*.05)+.22*(fbm(x*.25,y*.012+8)-.5)+.1*(hash(x,y)-.5),rost=Math.max(0,fbm(x*.02+40,y*.02+11)-.55)*1.3;
      D[j]=(62*g+70*rost)|0;D[j+1]=(68*g+40*rost)|0;D[j+2]=(76*g+22*rost)|0;D[j+3]=255}c.putImageData(im,0,0)}
  function weich(c,pfad,farbe,blur){c.save();c.shadowColor=farbe;c.shadowBlur=blur*K.D;c.shadowOffsetX=6000*K.D;c.shadowOffsetY=0;c.translate(-6000,0);c.fillStyle='#000';pfad();c.fill();c.restore()}
  return{bauen:function(){F=LX.feld(K);if(!H){baueStein();baueStahl()}nr=0},
   tippen:function(){halt=true},los:function(t,tipp){halt=false;if(tipp)bis=t+1.8},
   bild:function(t){var c=K.ctx,i;if(tl===null)tl=t;var dt=Math.max(0,Math.min(.05,t-tl));tl=t;var an=halt||t<bis,tt=LX.ruhig?8:t;
    if(!LX.ruhig){d+=ri*dt*(an?.14:.016);if(d<.16){d=.16;ri=1}if(d>1){d=1;ri=-1}}else d=.5;
    la=Math.sin(tt*.07-1.1);var lx=la*.62,ly=-.5,lz=.62,ll=Math.sqrt(lx*lx+ly*ly+lz*lz);lx/=ll;ly/=ll;lz/=ll;
    if(nr++%2===0)schattiere(lx,ly,lz);
    var gut=.5,sp=Math.exp(-Math.pow((d-gut)/.1,2)),m=F.m,hell=LX.thema==='hell',gy=F.cy+m*.26,sw=m*.45,sh=sw*SH/SW,ab=m*(.03+.25*d),pw=m*.27,ph=m*.6,
      stx=F.cx-(sw*.93+ab+pw)/2,px=stx+sw*.93+ab,nei=-.09,schf=hell?'rgba(70,52,28,':'rgba(0,0,0,',wurf=-lx*m*.55;
    // Boden: ein weicher Lichtsee, der mit dem Licht wandert
    c.save();c.translate(F.cx+lx*m*.25,gy+m*.03);c.scale(1,.2);var bg=c.createRadialGradient(0,0,0,0,0,m*.95);bg.addColorStop(0,hell?'rgba(255,250,236,.85)':'rgba(222,178,104,.13)');bg.addColorStop(1,hell?'rgba(255,250,236,0)':'rgba(222,178,104,0)');c.fillStyle=bg;c.beginPath();c.arc(0,0,m*.95,0,6.3);c.fill();c.restore();
    var hg=c.createLinearGradient(0,gy-m*.1,0,gy+m*.3);hg.addColorStop(0,schf+'0)');hg.addColorStop(.35,schf+(hell?'.07)':'.35)'));hg.addColorStop(1,schf+'0)');c.fillStyle=hg;c.fillRect(F.x0-K.seite,gy-m*.1,K.W,m*.4);
    // Schlagschatten: Platte und Stein, weich, vom Licht weg
    weich(c,function(){c.beginPath();c.moveTo(px,gy);c.lineTo(px+pw,gy+nei*pw);c.lineTo(px+pw+wurf,gy+nei*pw+m*.1);c.lineTo(px+wurf,gy+m*.12);c.closePath()},schf+(hell?'.42)':'.8)'),16);
    weich(c,function(){c.beginPath();c.ellipse(stx+sw*.5+wurf*.42,gy+m*.035,sw*.5,sw*.1,0,0,6.3)},schf+(hell?'.5)':'.85)'),14);
    weich(c,function(){c.beginPath();c.ellipse(stx+sw*.5,gy+m*.008,sw*.4,sw*.035,0,0,6.3)},schf+(hell?'.55)':'.9)'),5);
    // Spannung im Zwischenraum: der Boden hellt auf, ein Faden legt sich
    var zx0=stx+sw*.93,zx1=px-2,zm=(zx0+zx1)/2;
    if(sp>.02){c.save();c.translate(zm,gy+m*.03);c.scale(1,.16);LX.schein(c,0,0,Math.max(8,(zx1-zx0)*.75),hell?[255,246,222]:[222,178,104],sp*(hell?.9:.35));c.restore();
      c.beginPath();c.moveTo(zx0,gy+m*.03);c.lineTo(zx0+(zx1-zx0)*Math.min(1,sp*1.25),gy+m*.03+nei*0);c.strokeStyle=LX.rgba(LX.ROT,sp);c.lineWidth=1.4;c.stroke()}
    // Stahlplatte: Kante, Fläche mit Walzhaut, wanderndes Streiflicht, Stein als matter Widerschein
    c.save();c.transform(1,nei,0,1,px,gy);c.fillStyle=hell?'#2c3036':'#1c1f24';c.fillRect(-m*.014,-ph+m*.004,m*.014,ph);
    c.beginPath();c.rect(0,-ph,pw,ph);c.clip();c.drawImage(stahl,0,-ph,pw,ph);
    var vg=c.createLinearGradient(0,-ph,0,0);vg.addColorStop(0,'rgba(255,255,255,.16)');vg.addColorStop(.25,'rgba(255,255,255,0)');vg.addColorStop(.8,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=vg;c.fillRect(0,-ph,pw,ph);
    var bx=pw*(.5+la*.75),sg=c.createLinearGradient(bx-pw*.5,0,bx+pw*.5,-ph*.3);sg.addColorStop(0,'rgba(210,222,235,0)');sg.addColorStop(.5,'rgba(214,226,238,'+(.3+.1*sp).toFixed(2)+')');sg.addColorStop(1,'rgba(210,222,235,0)');c.globalCompositeOperation='lighter';c.fillStyle=sg;c.fillRect(0,-ph,pw,ph);c.globalCompositeOperation='source-over';
    c.globalAlpha=.1+.16*sp;c.save();c.scale(-1,1);c.drawImage(st,-(-ab-sw*.3),-sh*.93,sw*.9,sh*.9);c.restore();c.globalAlpha=1;
    c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1;c.beginPath();c.moveTo(.5,-ph);c.lineTo(.5,0);c.stroke();c.restore();
    // Stein
    c.imageSmoothingEnabled=true;try{c.imageSmoothingQuality='high'}catch(e){}c.drawImage(st,stx,gy-sh*.728,sw,sh);
    // Staub im Licht, sehr langsam
    if(!LX.ruhig)for(i=0;i<22;i++){var dp=((t*.018+i*.173)%1),dx2=F.x0+((i*.61)%1)*F.w+Math.sin(t*.13+i)*9,dy2=gy-dp*m*.7;c.beginPath();c.arc(dx2,dy2,.6+((i*7)%3)*.35,0,6.3);c.fillStyle=hell?'rgba(154,116,50,'+(.3*Math.sin(Math.PI*dp)).toFixed(3)+')':'rgba(246,226,170,'+(.42*Math.sin(Math.PI*dp)).toFixed(3)+')';c.fill()}
    LX.etikett(K,sp>.6?'Begegnung':d<gut?'Zu nah':'Zu fern',1)}}}});
})();

// Gertrude Stein: beharren. Ein Satz kehrt wieder, jedes Mal um ein Wort verschoben, bis ein Teppich aus Text entsteht.
(function(){'use strict';var LX=window.LX,ease=LX.ease;
var WORT=LX.en?['A','sentence','returns','and','is','not','the','same']:['Ein','Satz','kehrt','wieder','und','ist','nicht','derselbe'];
LX.szenen.push({id:'stein',wer:'Gertrude Stein',titel:'Beharren',
 fuss:'Mit der Schreibmaschine getippt: Ein Satz kehrt wieder, bei jedem Durchlauf rückt ein Wort um eine Stelle, die alten Fassungen bleiben stehen und verblassen. Antippen schreibt die nächste Zeile.',
 neu:function(K){var Z=[],fs,rh,cw,Fd,naechste=null,roll=0,nr=0,ZEI=44;
  function zeile(t){var w,neu=-1;if(!Z.length)w=WORT.map(function(_,i){return i});else{w=Z[Z.length-1].w.slice();var k=(nr*3)%(WORT.length-1),h=w[k];w[k]=w[k+1];w[k+1]=h;neu=k}
    Z.push({w:w,neu:neu,t0:t,nr:nr++});naechste=t+4.2}
  return{
   bauen:function(){var c=K.ctx;Fd=LX.feld(K);c.font='400 100px "IBM Plex Mono",monospace';cw=c.measureText('n').width/100;fs=Math.min(15,(Fd.w-34)/(ZEI*cw));rh=fs*1.9},
   tippen:function(x,y,t){zeile(t)},
   bild:function(t){var c=K.ctx,k,i,j;if(naechste===null){for(k=0;k<3;k++)zeile(t-20);naechste=t+1.2}if(!LX.ruhig&&t>naechste)zeile(t);
    var fy=Fd.y0,fh=Fd.h+22,R=Math.max(3,Math.floor((fh-30)/rh)),ziel=Math.max(0,nr-R)*rh;roll+=(ziel-roll)*.05;while(Z.length>R+3)Z.shift();
    var hell=LX.thema==='hell',x0=Fd.cx-ZEI*cw*fs/2,letzte=Z[Z.length-1].nr,tippx=null,tippy=null;
    
    c.save();c.beginPath();c.rect(Fd.x0,fy+4,Fd.w,fh-8);c.clip();c.font='400 '+fs+'px "IBM Plex Mono",monospace';c.textBaseline='middle';c.textAlign='left';
    for(k=0;k<Z.length;k++){var z=Z[k],rang=letzte-z.nr,y=fy+18+rh*.5+z.nr*rh-roll,grund=rang===0?.92:Math.max(.16,.6*Math.pow(.84,rang)),sp=0;
      for(i=0;i<z.w.length;i++){var wort=WORT[z.w[i]],gruen=rang===0&&i===z.neu+1&&z.neu>=0;
        for(j=0;j<wort.length;j++,sp++){var a=Math.max(0,Math.min(1,(t-z.t0)*11-sp));if(a<=0)continue;if(a<1){tippx=x0+(sp+1)*cw*fs;tippy=y}var h=LX.hash(sp*3.1,z.nr*7.7);
          c.fillStyle=gruen?LX.rgba(LX.ROT,(grund*(.75+.25*h)).toFixed(3)):LX.rgba(LX.ELF,(grund*(.7+.3*h)).toFixed(3));c.fillText(wort[j],x0+sp*cw*fs+(h-.5)*.5,y+(LX.hash(sp,z.nr)-.5)*1.1)}sp++}}
    // Schreibstelle: ein kurzer Schatten des Typenhebels
    if(tippx!==null){c.fillStyle=LX.schf(.25);c.fillRect(tippx,tippy-fs*.7,fs*.55,fs*1.4)}
    c.restore();LX.saum(K,Fd.x0,fy,Fd.w,fh,12)}}}});
})();

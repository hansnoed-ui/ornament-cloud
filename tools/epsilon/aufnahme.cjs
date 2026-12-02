// Nimmt Szenen der echten Seiten als Einzelbilder auf (quadratisch, Bühne allein).
const {chromium}=require('playwright');
const [,,out,nur]=process.argv;
const szenen=[
 {n:'koerper',u:'alpha/formen/koerper/',sel:'#buehne',bilder:72,dx:9},
 {n:'eigenzeit',u:'alpha/formen/eigenzeit/',sel:'#buehne',bilder:72,dx:7},
 {n:'khipu',u:'alpha/theorie/khipu/',sel:'#khipu',bilder:72,dx:7},
];
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const s of szenen){ if(nur&&s.n!==nur)continue;
 const p=await b.newPage({viewport:{width:900,height:900}});
 await p.goto('http://localhost:8765/'+s.u);
 await p.addStyleTag({content:`body>*:not(:has(${s.sel})):not(${s.sel}){visibility:hidden!important} ${s.sel}{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:99999;visibility:visible!important;margin:0!important;max-width:none!important} ${s.sel} *{visibility:visible} .hinweis,.lesen,[class*=hinweis]{display:none!important}`});
 await p.evaluate(()=>window.dispatchEvent(new Event('resize')));
 await p.waitForTimeout(4000);
 await p.mouse.move(100,450);await p.mouse.down();
 for(let i=0;i<s.bilder;i++){ await p.mouse.move(100+(i+1)*s.dx, 450,{steps:2}); 
   await p.screenshot({path:`${out}/${s.n}-${String(i).padStart(3,'0')}.png`});}
 await p.mouse.up(); await p.close();}
await b.close();})();

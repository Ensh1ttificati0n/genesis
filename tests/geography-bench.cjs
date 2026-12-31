'use strict';
const {chromium}=require('playwright-core');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const root=path.join(__dirname,'..');
const revision=process.argv[2];
const source=revision?execFileSync('git',['show',revision+':index.html'],{cwd:root,encoding:'utf8'}):fs.readFileSync(path.join(root,'index.html'),'utf8');
const probe=`
  window.startup=performance.now()-window.started;
  window.probe={
    generate:()=>terrain(terrainSeed),
    paint:data=>buildAtlas(data),
    enter:()=>{if(typeof flyToGround==='function'){flyToGround();for(let i=0;i<40;i++)drawFrame(.05)}else{setSurface(true);drawFrame(.016)}},
    orbit:()=>drawFrame(.016),
    drag:i=>{moveMap(4*Math.sin(i/8),2*Math.cos(i/8));drawFrame(.016)},
    zoom:i=>{if(!(i%10))zoomBy(i%20?1/1.3:1.3);drawFrame(.016)},
    climate:typeof climateAt==="function"?()=>{simulateUntil(state.time+25000n*unitsPerYear);drawFrame(.016)}:null,
    water:i=>{state.life=(i%100)/100;drawFrame(.016)},
    center:()=>{focus(earth);setRate(0);for(let i=0;i<20;i++)drawFrame(.1)},
    near:()=>{zoomBy(3);for(let i=0;i<20;i++)drawFrame(.1)},
    flush:()=>{ctx.getImageData(0,0,1,1);$('mini').getContext('2d').getImageData(0,0,1,1)},
    mini:()=>{const c=$('mini');c.getContext('2d').drawImage(atlas.base,0,0,c.width,c.height)}
  };`;
async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
  try{
    console.log('Chromium',browser.version(),revision||'working tree');
    for(const [width,height] of [[1280,800],[1920,1080]]){
      const page=await browser.newPage({viewport:{width,height}});
      page.on('pageerror',e=>{throw e});
      const measured=source.replace('<script>','<script>window.started=performance.now();')
        .replace('const planetMap=terrain(terrainSeed);','const begin=performance.now();const planetMap=terrain(terrainSeed);window.cold=performance.now()-begin;')
        .replace(/raf=requestAnimationFrame\(loop\);\r?\n\}\)\(\);/,probe+'\n})();');
      await page.setContent(measured);
      console.log(width,height,await page.evaluate(async()=>{
        const api=window.probe,ms=()=>performance.now();
        function stat(list,p=.5){return +list.sort((a,b)=>a-b)[Math.floor(list.length*p)].toFixed(3)}
        function batch(fn,n=100){
          const times=[];
          for(let j=0;j<6;j++){
            const t=ms();
            for(let i=0;i<n;i++)fn(i);
            api.flush();
            if(j)times.push((ms()-t)/n);
          }
          return stat(times);
        }
        api.center();
        const orbit=batch(api.orbit);
        const t=ms();api.enter();api.flush();
        const entry=+(ms()-t).toFixed(2);
        const result={startup:+window.startup.toFixed(2),cold:+(window.cold||0).toFixed(2),entry,orbit,static:batch(api.orbit)};
        api.near();
        Object.assign(result,{drag:batch(api.drag),zoom:batch(api.zoom),water:batch(api.water),mini:batch(api.mini)});
        if(api.climate)result.climate=batch(api.climate,40);
        const samples=[];
        for(let i=0;i<101;i++){
          const timestamp=await new Promise(requestAnimationFrame);
          if(i>=10)samples.push(timestamp);
          api.drag(i);
        }
        const delta=samples.slice(1).map((v,i)=>v-samples[i]);
        const data=api.generate();
        return {...result,rafMedian:stat(delta),rafP95:stat(delta,.95),generation:batch(api.generate,1),paint:batch(()=>api.paint(data),1)};
      }));
      await page.close();
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

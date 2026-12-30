'use strict';
const {chromium}=require('playwright-core');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const revision=process.argv[2];
const source=revision?execFileSync('git',['show',revision+':index.html'],{cwd:root,encoding:'utf8'}):fs.readFileSync(path.join(root,'index.html'),'utf8');
const probe=`
  setRate(0,true);
  focus(earth);
  for(let i=0;i<25;i++)drawFrame(.1);
  drag={moved:true};
  window.measure=()=>{
    const batch=()=>{
      const start=performance.now();
      for(let i=0;i<120;i++){
        state.yaw=TAU*i/120;
        state.pitch=.8*Math.cos(state.yaw);
        drawFrame(1/60);
      }
      ctx.getImageData(0,0,1,1);
      return (performance.now()-start)/120;
    };
    batch();
    const times=Array.from({length:9},batch).sort((a,b)=>a-b);
    return {medianMs:+times[4].toFixed(4),minMs:+times[0].toFixed(4),maxMs:+times[8].toFixed(4)};
  };`;
async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
  try{
    console.log('Chromium',browser.version(),revision||'working tree');
    for(const [width,height] of [[1280,800],[1920,1080]]){
      const page=await browser.newPage({viewport:{width,height}});
      const cdp=await page.context().newCDPSession(page);
      await page.setContent(source.replace(/raf=requestAnimationFrame\(loop\);\r?\n\}\)\(\);/,probe+'\n})();'));
      const stats=await page.evaluate(()=>window.measure());
      await cdp.send('HeapProfiler.collectGarbage');
      const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage');
      console.log(width,height,{...stats,heapKiB:Math.round(usedSize/1024),backingKiB:Math.round(backingStorageSize/1024)});
      await page.close();
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

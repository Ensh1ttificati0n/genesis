'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const revision=process.argv[2]||'local';
const html=revision==='local'?fs.readFileSync(path.join(root,'index.html'),'utf8'):
  execFileSync('git',['show',revision+':index.html'],{cwd:root,encoding:'utf8'});
const probe=`
  window.populate=total=>{
    setRate(0,true);
    const model=createSociety(planetMap,mapWidth,mapHeight,terrainSeed,total);
    const land=[];
    for(let y=4;y<mapHeight;y+=8)for(let x=4;x<mapWidth;x+=8){
      const tile=y*mapWidth+x;
      if(planetMap.height[tile]>=0)land.push(tile);
    }
    const groups=total/10;
    if(groups>land.length)throw Error('Terra insuficiente');
    for(let i=0;i<groups;i++)if(!model.found(land[Math.floor(i*land.length/groups)]))throw Error('Falha na criação');
    state.civ=model;
    state.backlog=0n;state.fraction=0n;
    simulateUntil(state.time+5000000n);
    const w=model.world;
    view.visit=Math.floor(groups/2);
    centerVillage(w.villages[view.visit].origin);
    view.dirty=true;drawFrame(0);
    if(typeof villageMarkers!=='undefined'){
      const markers=villageMarkers.get(w);
      if(!markers||markers.count!==groups)throw Error('Marcadores incompletos');
      const v=w.villages[view.visit];
      const x=Math.floor((v.origin%mapWidth)*geo.miniWidth/mapWidth);
      const y=Math.floor(Math.floor(v.origin/mapWidth)*geo.miniWidth/(2*mapHeight));
      if(markers.layer.getContext('2d').getImageData(x,y,1,1).data[3]!==255)throw Error('Aldeia ausente');
    }
    return w.live;
  };
  window.measure=async()=>{
    const w=state.civ.world;
    const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())));
    for(let i=0;i<15;i++)await frame();
    const intervals=[];
    const startTicks=w.ticks,initial=state.time;
    const start=last=clockNow();
    setRate(2,true);
    let prev=performance.now();
    while(clockNow()-start<3000000){
      const now=await frame();
      intervals.push(now-prev);prev=now;
    }
    setRate(0,true);
    const elapsed=last-start;
    intervals.sort((a,b)=>a-b);
    return {live:w.live,ticks:w.ticks-startTicks,elapsedMs:elapsed/1000,
      offsetMs:Number(initial%10000n)/1000,timeMs:Number(state.time-initial)/1000,lagMs:Number(state.backlog)/1000,
      frames:intervals.length,p50:intervals[Math.floor(intervals.length/2)],
      p95:intervals[Math.ceil(intervals.length*.95)-1],max:intervals.at(-1)};
  };`;
async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setContent(html.replace('  resize();startSimulation();',probe+'  resize();startSimulation();'));
    await page.click('#pause');
    await page.click('[data-body="earth"]');
    await page.click('#surface');
    await page.locator('#mini').waitFor();
    console.log(revision,browser.version());
    for(const total of process.argv.length>3?process.argv.slice(3).map(Number):[500,5000,20000]){
      const live=await page.evaluate(total=>populate(total),total);
      assert(live>0&&live<=total);
      const result=await page.evaluate(()=>measure());
      assert.equal(result.ticks,Math.floor(Math.round((result.timeMs+result.offsetMs)*1000)/10000));
      assert(Math.abs(result.elapsedMs-result.timeMs-result.lagMs)<.001);
      console.log(JSON.stringify({total,liveAtStart:live,...result},(_,v)=>typeof v==='number'?+v.toFixed(3):v));
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
const assert=require('node:assert/strict');
const {createSociety}=require('./civ.cjs');
const {performance}=require('node:perf_hooks');
console.log(process.version,process.platform,require('node:os').cpus()[0].model);
for(const total of [10,100,500]){
  const width=1024,height=512,area=width*height;
  const map={height:new Int16Array(area).fill(70),biome:Uint8Array.from({length:area},(_,i)=>i%6)};
  const samples=[];
  for(let seed=17;seed<22;seed++){
    const model=createSociety(map,width,height,seed);
    for(let i=0;i<total/10;i++)assert(model.found((40+72*Math.floor(i/10))*width+60+i%10*90));
    const batch=n=>{for(let j=0;j<n;j++)model.tick()};
    batch(99);
    for(let j=0;j<4;j++){
      const start=performance.now();
      batch(50);
      samples.push((performance.now()-start)/50);
      assert.equal(model.world.live,total);
    }
  }
  samples.sort((a,b)=>a-b);
  console.log(total,'pessoas, ms/tick, média',(samples.reduce((x,y)=>x+y)/samples.length).toFixed(4),
    'mediana',((samples[9]+samples[10])/2).toFixed(4),'p95',samples[18].toFixed(4));
}

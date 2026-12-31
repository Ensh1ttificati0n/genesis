'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
const {performance}=require('node:perf_hooks');
const root=path.resolve(__dirname,'..');
const revision=process.argv[2]||'local';
const source=revision==='local'?fs.readFileSync(path.join(root,'index.html'),'utf8'):
  execFileSync('git',['show',revision+':index.html'],{cwd:root,encoding:'utf8'});
const core=source.slice(source.indexOf('  function createSociety('),source.indexOf('  function simulateUntil('));
const create=Function(core+';return createSociety')();
const width=1024,height=512,area=width*height;
const map={height:new Int16Array(area).fill(70),biome:Uint8Array.from({length:area},(_,i)=>i%6)};
function usage(){
  global.gc();
  const {heapUsed,arrayBuffers}=process.memoryUsage();
  return heapUsed+arrayBuffers;
}
function measure(total){
  const start=usage(),begin=performance.now();
  const model=create(map,width,height,17,total);
  const groups=total/10;
  for(let i=0;i<groups;i++){
    const x=8+16*(i%64),y=8+16*Math.floor(i/64);
    assert(model.found(y*width+x));
  }
  const setup=performance.now()-begin;
  const w=model.world;
  for(let i=0;i<500;i++)model.tick();
  const mb=(usage()-start)/1048576;
  const samples=[],housing=[];
  for(let i=0;i<500;i++){
    const t=performance.now();
    model.tick();
    const elapsed=performance.now()-t;
    samples.push(elapsed);
    if(w.ticks%10===0)housing.push(elapsed);
  }
  assert.equal(w.live,total);
  assert(w.villages.every(v=>v.houses>0));
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  samples.sort((a,b)=>a-b);
  const line={total,setupMs:setup,MiB:mb,mean:mean(samples),p50:samples[249],p95:samples[474],p99:samples[494],max:samples[499],housing:mean(housing),seed:w.seed,state:require('./sim.cjs').snapshot(w)};
  console.log(JSON.stringify(line,(_,x)=>typeof x==='number'?+x.toFixed(4):x));
}
if(!global.gc)throw Error('Use node --expose-gc tests/sim-bench.cjs [revisão]');
console.log(revision,process.version,require('node:os').cpus()[0].model);
for(const total of [500,5000,20000])measure(total);

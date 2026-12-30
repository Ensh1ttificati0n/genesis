'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const block=source.slice(source.indexOf('  function createSociety('),source.indexOf('  function simulateUntil('));
assert(!/Math\.random|document\.|window\.|ctx\./.test(block));
const createSociety=Function(block+';return createSociety')();
function terrain(w=48,h=36){
  const height=new Int16Array(w*h).fill(20),biome=new Uint8Array(w*h);
  for(let i=0;i<height.length;i++){
    const x=i%w,y=Math.floor(i/w);
    biome[i]=(x+y)%5;
    if(!x||!y||x===w-1||y===h-1||x===20&&y!==18||x===26&&y>12&&y<22)height[i]=-1;
  }
  return {height,biome};
}
function sample(seed){
  const map=terrain(),model=createSociety(map,48,36,seed);
  assert.equal(model.found(0),false);
  assert(model.found(18*48+18));
  assert.equal(model.world.live,10);
  const p=model.world.people;
  for(const a of Object.values(p))assert(ArrayBuffer.isView(a)&&a.length===500);
  assert.equal(new Set(p.id.slice(0,10)).size,10);
  return {map,model};
}
function run(){
  const {model,map}=sample(17),p=model.world.people;
  const tasks=new Set(),positions=p.pos.slice();
  let crossed=false;
  for(let t=0;t<800;t++){
    model.tick();
    for(let i=0;i<10;i++){
      if(!p.health[i])continue;
      assert(map.height[p.pos[i]]>=0);
      assert([0,1,48].includes(Math.abs(p.pos[i]-positions[i])));
      positions[i]=p.pos[i];tasks.add(p.task[i]);
      if(p.pos[i]%48>20)crossed=true;
    }
  }
  assert(crossed);
  assert(tasks.has(2)&&tasks.has(3));
  assert.equal(p.age[0]>=2600,true);
  const a=sample(41).model,b=sample(41).model;
  a.advance(0n,3500000n);
  for(let t=0n;t<3500000n;t+=1000n)b.advance(t,t+1000n);
  assert.deepEqual(a.world,b.world);
  a.world.people.lifespan[0]=a.world.people.age[0]+1;
  a.tick();assert(a.world.deaths>0);
  console.log('OK: 10 adultos, IDs, 500 posições, fome, descanso, idade, morte, desvio pela passagem em terra e ticks equivalentes.');
}
if(require.main===module)run();
module.exports={createSociety,sample,terrain};

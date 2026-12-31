'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {createSociety}=require('./civ.cjs');

function snapshot(w){
  const hash=createHash('sha256');
  function add(value){
    if(ArrayBuffer.isView(value)){
      hash.update(value.constructor.name+'['+value.length+']');
      hash.update(value);
    }else if(value instanceof Map)add([...value]);
    else if(Array.isArray(value)){
      hash.update('[');
      for(const item of value)add(item);
      hash.update(']');
    }else if(value!==null&&typeof value==='object'){
      hash.update('{');
      for(const name of Object.keys(value).sort()){hash.update(name+'=');add(value[name])}
      hash.update('}');
    }else hash.update(JSON.stringify(value)+';');
  }
  const {villages,...world}=w;
  add(world);
  for(const {index,back,depth,...v} of villages){
    add(v);
    add(Int32Array.from(v.cells,(tile,i)=>back instanceof Map?back.get(tile):v.cells[back[i]]));
    add(Uint8Array.from(v.cells,(tile,i)=>depth instanceof Map?depth.get(tile):depth[i]));
  }
  return hash.digest('hex');
}

function scenario(create,seed,sliced){
  const width=96,height=72,size=width*height;
  const terrain={height:new Int16Array(size).fill(70),biome:Uint8Array.from({length:size},(_,i)=>i%6)};
  for(let row=0;row<height;row++)if(row%10)terrain.height[width*row+4]=-1;
  const model=create(terrain,width,height,seed,50),w=model.world,p=w.people;
  let time=0n;
  function advance(ticks){
    const end=time+BigInt(ticks)*10000n;
    while(time<end){
      const next=sliced&&time+13333n<end?time+13333n:end;
      model.advance(time,next);
      time=next;
    }
  }
  for(const origin of [0,28,31*width+46,size-1])assert(model.found(origin));
  assert(w.villages[0].cells.includes(width-1));
  assert(!w.villages[0].cells.includes(size-1));
  assert(!model.found(width+4));
  advance(270);
  for(const i of [0,11,32,39])p.lifespan[i]=p.age[i]+1;
  advance(1);
  assert.equal(w.deaths,4);
  assert(model.found(width*35+50));
  assert.deepEqual([0,11,32,39,40,45].map(i=>p.id[i]),[41,42,43,44,45,50]);
  assert(!model.found(28));
  advance(529);
  assert(w.births>0);
  const middle=snapshot(w);
  for(const i of [4,13,23,45])p.lifespan[i]=p.age[i]+1;
  advance(1800);
  assert.equal(w.ticks,2600);
  assert.equal(w.live,50+w.births-w.deaths);
  for(let g=0;g<w.villages.length;g++){
    const slots=p.village.filter((v,i)=>v===g&&p.health[i]);
    assert.equal(slots.length,w.villages[g].members);
  }
  return [middle,snapshot(w)];
}

function capacity(){
  const w=17,h=9;
  const model=createSociety({height:new Int16Array(w*h).fill(20),biome:new Uint8Array(w*h)},w,h,17);
  const {world}=model,p=world.people;
  for(let i=0;i<50;i++)assert(model.found(i));
  assert.equal(world.live,500);
  assert(!model.found(20));
  assert.equal(world.villages.length,50);
  for(const v of world.villages){
    assert.equal(v.cells.length,w*h);
    assert.equal(new Set(v.cells).size,w*h);
  }
  for(let i=490;i<500;i++)p.lifespan[i]=p.age[i]+1;
  model.tick();
  assert.equal(world.live,490);
  assert(model.found(30));
  assert.equal(world.live,500);
  assert.equal(p.id[490],501);
  assert.equal(p.id[499],510);
  model.tick();
  assert.equal(world.villages[49].members,0);
  assert.equal(world.villages[50].members,10);
  assert.equal(world.live,500);
  assert(p.health.every(Boolean));
}

function run(){
  capacity();
  const expected={
    "17": [
      "a758f1622b657a0b8511deeac418f1fe8c96681374844fb66695d32c189435d3",
      "812a1964eae9d77f8cb29058e9f62843f9f2deb7231d5b6b5fb2a3d9afd25dc3"
    ],
    "41": [
      "3873eee72ece6157835a8b4b5c5cd8ccecaeaada9cd7b219c0e2619552ff5b1b",
      "2127e986a03e1722206f2ce83a0861d14c8fc322175a9f71c67a19cbd847e36c"
    ],
    "73": [
      "ae3b01895cc874d5e2b6dbef30f451553f8b1d05c1ac583dd4ac156e20dbd587",
      "b89df5cd1e13eb77a95456bb0a0108308f67d970f7a9b86396b133ff7f6ca9e6"
    ]
  };
  for(const seed of [17,41,73]){
    const one=scenario(createSociety,seed,false);
    assert.deepEqual(one,expected[seed]);
    assert.deepEqual(scenario(createSociety,seed,true),one);
  }
  console.log('OK: 500 vagas, estados de 56003f7 em 800 e 2600 ticks, três sementes, cinco aldeias, vagas recicladas, famílias, polos, longitude circular e relógio fracionado.');
}
if(require.main===module)run();
module.exports={snapshot,scenario};

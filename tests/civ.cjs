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
function conservation(model){
  const w=model.world,p=w.people;
  for(let type=1;type<=3;type++){
    let natural=0,stock=0,cargo=0,onsite=0;
    for(let j=0;j<w.kind.length;j++)if(w.kind[j]===type)natural+=w.amount[j];
    for(const v of w.villages){
      stock+=v.stock[type];
      if(v.project)onsite+=v.project.materials[type];
    }
    for(let i=0;i<p.id.length;i++)if(p.item[i]===type)cargo+=p.load[i];
    assert.equal(w.initial[type]+w.growth[type],natural+w.harvest[type]);
    assert.equal(w.harvest[type],onsite+stock+cargo+w.eaten[type]+w.used[type]+w.lost[type]);
  }
}
function resources(){
  const {model}=sample(73),w=model.world,p=w.people;
  let seen=false,vanished=false;
  for(let t=0;t<1600;t++){
    model.tick();
    const reserved=new Set();
    for(let i=0;i<10;i++){
      if(p.task[i]===4||p.task[i]===6){
        assert.equal(w.owner[p.goal[i]],p.id[i]);
        assert(!reserved.has(p.goal[i]));
        reserved.add(p.goal[i]);
      }
      if(p.load[i]&&!seen){
        const type=p.item[i];
        assert(w.harvest[type]>w.delivered[type]);
        p.lifespan[i]=p.age[i]+1;
        seen=true;
      }
    }
    if(t%25===0)conservation(model);
    if(w.kind.some((k,i)=>k&&!w.amount[i]))vanished=true;
  }
  assert(seen&&vanished&&w.lost.some(n=>n>0));
  assert(w.growth[1]>0&&w.growth[2]>0&&!w.growth[3]);
  assert(w.delivered.slice(1).every(n=>n>0));
  conservation(model);
  console.log('OK: reservas exclusivas, entrega física, perdas, esgotamento, rebrota e balanço por recurso.');
}
function villages(seed){
  const {map,model}=sample(seed),w=model.world,p=w.people,v=w.villages[0];
  const jobs=new Set(),tasks=new Set(),since=new Map(),children=new Set();
  const activity=new Map();
  let first=0,partial=false,longest=0;
  for(let t=1;t<=2500;t++){
    const before=p.pos.slice();
    model.tick();
    const occupied=new Set(),promised=[0,0,0,0];
    for(let i=0;i<p.id.length;i++){
      if(!p.health[i])continue;
      assert(map.height[p.pos[i]]>=0);
      if(p.age[i]>0)assert([0,1,48].includes(Math.abs(p.pos[i]-before[i])));
      if(!activity.has(p.id[i]))activity.set(p.id[i],new Set());
      if(p.task[i])activity.get(p.id[i]).add(p.task[i]);
      if(t%300===0){
        if(p.age[i]>=300)assert(activity.get(p.id[i]).size>1,'Sem alternância de tarefas');
        activity.get(p.id[i]).clear();
      }
      const last=since.get(p.id[i]);
      if(!last||p.task[i]!==last.task||p.goal[i]!==last.goal)since.set(p.id[i],{task:p.task[i],goal:p.goal[i],t});
      else longest=Math.max(longest,t-last.t+1);
      if(p.promise[i])promised[p.supply[i]]+=p.promise[i];
      if([4,6].includes(p.task[i])){
        assert(!occupied.has(p.goal[i]));
        occupied.add(p.goal[i]);
        assert.equal(w.owner[p.goal[i]],p.id[i]);
      }
      jobs.add(p.job[i]);tasks.add(p.task[i]);
      if(p.age[i]===0){
        if(!first)first=t;
        children.add(i);
        assert(p.home[i]);
        const a=p.id.indexOf(p.parentA[i]),b=p.id.indexOf(p.parentB[i]);
        assert(a>=0&&b>=0&&a!==b&&p.home[a]&&p.home[b]);
        for(const trait of [p.speed,p.strength,p.longevity])assert([trait[a],trait[b]].includes(trait[i]));
        assert.equal(p.lifespan[i],100*p.longevity[i]);
      }
    }
    if(v.project){
      assert.deepEqual(Array.from(v.project.reserved),promised);
      if(v.project.progress>0&&v.project.progress<v.project.required)partial=true;
    }
    if(t%20===0)conservation(model);
    if(t===600){
      assert.deepEqual(v.buildings.slice(0,2).map(b=>b.type),[0,1]);
      assert(v.houses>=3&&v.births>=1&&partial);
      assert.equal(v.members,10+v.births);
      console.log('Semente',seed,'— ano 6, casas',v.houses,'nascimentos',v.births,'primeiro no tick',first);
    }
  }
  assert(longest<120,'Tarefa sem progresso por '+longest+' ticks');
  assert([1,2,3,4].every(j=>jobs.has(j)));
  assert([7,8,9].every(j=>tasks.has(j)));
  assert([...children].some(i=>p.age[i]>=1800&&p.job[i]!==0));
  assert.equal(new Set(v.buildings.map(b=>b.site)).size,v.buildings.length);
  for(const b of v.buildings){
    assert(!w.kind[b.site]&&map.height[b.site]>=0);
    assert.equal(b.required,b.progress);
    if(b.type===2)assert(b.beds<=4);
  }
  assert.equal(w.used[2],15+12*v.houses);
  assert.equal(w.used[3],8+4*v.houses);
  const one=sample(seed).model;
  one.advance(0n,25000000n);
  assert.deepEqual(one.world,w);
  conservation(model);
}
function extinction(){
  const {model}=sample(41),w=model.world,p=w.people;
  while(!w.regrow.size&&w.ticks<300)model.tick();
  assert(w.regrow.size);
  for(let i=0;i<p.id.length;i++)p.lifespan[i]=p.age[i]+1;
  model.tick();
  assert.equal(w.live,0);
  assert(!w.owner.some(Boolean));
  model.advance(0n,100000000000000000000n);
  assert.equal(w.regrow.size,0);
  conservation(model);
  assert(model.found(w.villages[0].origin));
  assert(p.id[0]>10);
}
function run(){
  extinction();
  for(const seed of [17,41,73])villages(seed);
  console.log('OK: construção gradual, famílias, herança, crescimento, profissões, reservas, rotas e determinismo em 25 anos.');
  resources();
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

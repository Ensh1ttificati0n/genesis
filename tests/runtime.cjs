// Deterministic runtime logic test using a minimal Canvas/DOM test double.
// This exercises the actual inline script; it is not an Electron/browser rendering test.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
class Element {
  constructor(id=''){this.id=id;this.dataset={};this.style={};this.hidden=false;this.textContent='';this.value='';this.children=[];this.listeners={};this.classList={add(){},remove(){}};this.attributes={};}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  addEventListener(name,fn){this.listeners[name]=fn;}
  setAttribute(name,value){this.attributes[name]=value;}
  dispatch(name,extra={}){this.listeners[name]?.({target:this,preventDefault(){},...extra});}
}
class Button extends Element {}
class Input extends Element {}
class Canvas extends Element {
  constructor(id=''){super(id);this.width=640;this.height=400;this.clientWidth=1280;this.clientHeight=800;this.draws=[];const c=this;this.ctx={
    createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4),width:w,height:h}},
    putImageData(d){c.image=d},drawImage(img,x,y,w,h){c.draws.push({img,x,y,w,h})},
    fillRect(x,y,w,h){if(x===0&&y===0&&w===c.width&&h===c.height)c.draws=[];},
    strokeRect(){},beginPath(){},arc(){},ellipse(){},fill(){},stroke(){},moveTo(){},lineTo(){},strokeText(){},fillText(){}
  }}
  getContext(){return this.ctx}
  setPointerCapture(){}
}
const ids={hud:new Element('hud'),mini:new Canvas('mini'),mapTools:new Element('mapTools'),surface:new Button('surface'),space:new Canvas('space'),bodies:new Element('bodies'),speed:new Input('speed')};
for(const id of ['pause','spark','out','in','overview','reset','cancelReset','confirmReset'])ids[id]=new Button(id);
ids.resetDialog=Object.assign(new Element('resetDialog'),{open:false,showModal(){this.open=true},close(){this.open=false}});
ids.journal=Object.assign(new Element('journal'),{open:false,showModal(){this.open=true},close(){this.open=false}});
for(const id of ['entries','conditions','eventPhase','eventTitle','eventTime','eventCount'])ids[id]=new Element(id);
for(const id of ['trackEvent','showJournal','closeJournal'])ids[id]=new Button(id);
for(const id of ['bodyType','bodyName','bodyInfo','life','lifeText','lifeProgress','lifeState','lifeBar','rate','year','zoomLabel'])ids[id]=new Element(id);
const handlers={};let now=0,frame=null;
const win={innerWidth:1280,innerHeight:800,addEventListener(name,fn){handlers[name]=fn}};
const mock={
 document:{hidden:false,addEventListener(name,fn){handlers[name]=fn},getElementById:id=>ids[id],createElement:tag=>tag==='canvas'?new Canvas():tag==='button'?new Button():new Element(),createTextNode:t=>t,querySelectorAll:()=>ids.bodies.children},
 window:win,HTMLInputElement:Input,HTMLButtonElement:Button,performance:{now:()=>now},
 requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){},console
};
vm.runInNewContext(source.replace('  resize();startSimulation();','  window.readWorld=()=>state;window.map=()=>({view,atlas,terrain,terrainSeed});resize();startSimulation();'),mock);
function positions(){return ids.space.draws.map(({x,y,w,h})=>[x,y,w,h]);}
const initial=positions();
function jump(ms){now+=ms;frame(now);}
function reset(){ids.reset.dispatch('click');assert(ids.resetDialog.open);ids.confirmReset.dispatch('click');assert(!ids.resetDialog.open);}
function speed(index){ids.speed.value=String(index);ids.speed.dispatch('input');}
function year(){return BigInt(ids.year.textContent.replace(/\D/g,''));}
function advance(ms){for(let elapsed=0;elapsed<ms;elapsed+=20){now+=20;const f=frame;frame=null;assert(f);f(now);}}
function select(id){ids.bodies.children.find(b=>b.dataset.body===id).dispatch('click');advance(1400);}
function counts(){const draw=[...ids.space.draws].sort((a,b)=>b.w-a.w)[0];assert(draw?.img.image,'Sprite não renderizado.');const d=draw.img.image.data;let green=0,blue=0;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;if(d[i+1]>d[i+2]*1.08&&d[i+1]>65)green++;if(d[i+2]>d[i+1]*1.1&&d[i+2]>65)blue++;}return {green,blue};}
advance(100);assert.equal(ids.bodies.children.length,9);assert.equal(ids.bodyName.textContent,'Sistema Solar');
ids.pause.dispatch('click');const y=ids.year.textContent;advance(300);assert.equal(ids.year.textContent,y);
select('mercury');assert.equal(ids.bodyName.textContent,'Mercúrio');assert.equal(ids.life.hidden,true);
select('earth');assert.equal(ids.bodyName.textContent,'Terra');assert.equal(ids.spark.hidden,false);
const before=counts();ids.spark.dispatch('click');advance(200);assert.equal(ids.lifeState.textContent,'Plâncton 0%');
ids.speed.value='5';ids.speed.dispatch('input');assert.equal(ids.rate.textContent,'1.000.000 anos/s');
advance(5100);assert.equal(ids.lifeState.textContent,'Plâncton 100%');assert.equal(ids.spark.hidden,true);
ids.pause.dispatch('click');advance(500);const after=counts();
assert(after.green>before.green+100&&after.blue<before.blue,JSON.stringify({before,after}));
handlers.keydown({key:'Escape',target:ids.bodies.children[0]});advance(1500);assert.equal(ids.bodyName.textContent,'Sistema Solar');
assert.equal(ids.zoomLabel.textContent,'1.0×');
ids.in.dispatch('click');advance(1000);assert(Number.parseFloat(ids.zoomLabel.textContent)>1);
console.log('OK: lógica runtime (DOM/Canvas simulado), pausa, seleção, zoom, faísca e alteração de pixels de água:',{before,after});
handlers.keydown({key:'ArrowRight',target:ids.space,preventDefault(){}});
ids.reset.dispatch('click');
jump(60000);
ids.cancelReset.dispatch('click');
assert.equal(ids.rate.textContent,'Pausado');
assert.equal(year(),5100000n);
reset();
assert.deepEqual(positions(),initial);
assert.equal(year(),0n);
assert.equal(ids.bodyName.textContent,'Sistema Solar');
assert.equal(ids.zoomLabel.textContent,'1.0×');
assert.equal(ids.speed.value,'1');
assert.equal(ids.lifeBar.style.width,'0%');
ids.pause.dispatch('click');select('earth');
assert.deepEqual(counts(),before);
assert.equal(ids.spark.hidden,false);
ids.spark.dispatch('click');
speed(5);jump(2300);
assert.equal(ids.lifeState.textContent,'Plâncton 46%');
const frozen=positions();
ids.reset.dispatch('click');
handlers.keydown({key:'Escape',target:ids.cancelReset});
jump(20000);
assert.equal(year(),2300000n);
assert.deepEqual(positions(),frozen);
ids.resetDialog.dispatch('cancel');
assert.equal(ids.resetDialog.open,false);
assert.equal(ids.bodyName.textContent,'Terra');
jump(2700);
assert.equal(ids.lifeState.textContent,'Plâncton 100%');
jump(8000);
assert.equal(year(),13000000n);
assert.match(ids.lifeText.textContent,/13\.000\.000 anos/);
mock.document.hidden=true;handlers.visibilitychange();jump(60000);
mock.document.hidden=false;handlers.visibilitychange();jump(1000);
assert.equal(year(),14000000n);
reset();
for(const [i,r] of [0,1,100,10000,100000,1000000].entries()){
  speed(i);
  const start=year();
  jump(1000);
  assert.equal(year()-start,BigInt(r));
}
reset();speed(5);
advance(3000);const smooth=year();
reset();speed(5);jump(3000);
assert.equal(year(),smooth);
reset();speed(5);
const start=performance.now();
const heap=process.memoryUsage().heapUsed;
for(let i=0;i<1100;i++)jump(8400000000);
assert.equal(year(),9240000000000000n);
speed(1);jump(1000);
assert.equal(year(),9240000000000001n);
console.log('OK: 1100 intervalos, ano',year(),(performance.now()-start).toFixed(1),'ms, variação do heap',process.memoryUsage().heapUsed-heap,'bytes');
speed(0);select('earth');ids.spark.dispatch('click');speed(5);jump(2500);
assert.equal(ids.lifeState.textContent,'Plâncton 50%');
reset();reset();
assert.deepEqual(positions(),initial);
assert.equal(year(),0n);
ids.pause.dispatch('click');ids.pause.dispatch('click');jump(1000);
assert.equal(year(),1n);
console.log('OK: reset, cancelamento, órbitas, água, nova faísca, continuidade e velocidades.');

function seedEarth(){
  reset();speed(0);select('earth');ids.spark.dispatch('click');speed(5);
}
function snapshot(){
  const {time,biomass,sky,seedTime}=win.readWorld();
  return JSON.stringify({time,biomass,sky,seedTime},(key,value)=>typeof value==='bigint'?String(value):key==='body'?value.id:value);
}
seedEarth();jump(1393);
assert.equal(ids.eventCount.textContent,'0');
assert.match(ids.eventTitle.textContent,/Meteoro · Marte/);
jump(1);
assert.equal(ids.eventCount.textContent,'1');
assert.equal(win.readWorld().sky.worlds.mars.count,1n);
assert.equal(win.readWorld().sky.worlds.earth.count,0n);
jump(5947);assert.equal(year(),7341000n);
assert.equal(ids.lifeState.textContent,'Plâncton 100%');
const alive=counts();
jump(1);
assert.equal(ids.eventCount.textContent,'4');
assert.equal(ids.lifeState.textContent,'Plâncton 25%');
assert.match(ids.conditions.textContent,/Luz 25%/);
assert.match(ids.lifeText.textContent,/dormência/);
assert(counts().blue>alive.blue);
const hitState=snapshot();
ids.showJournal.dispatch('click');
assert(ids.journal.open);
assert.equal(ids.entries.children.length,4);
assert.match(ids.entries.children[0].children[2].textContent,/100% para 25%/);
assert.match(ids.entries.children[1].children[1].textContent,/Chuva de meteoros/);
assert.match(ids.entries.children[2].children[2].textContent,/Tempestade/);
jump(80000);assert.equal(snapshot(),hitState);
ids.journal.dispatch('cancel');assert(!ids.journal.open);
speed(0);jump(5000);assert.equal(snapshot(),hitState);
ids.reset.dispatch('click');jump(10000);ids.cancelReset.dispatch('click');
assert.equal(snapshot(),hitState);
speed(5);jump(630);
assert.equal(ids.lifeState.textContent,'Plâncton 25%');
assert.match(ids.lifeText.textContent,/metade/);
jump(720);
assert.equal(ids.lifeState.textContent,'Plâncton 32%');
assert.match(ids.conditions.textContent,/dissipada/);
jump(3390);
assert.equal(ids.lifeState.textContent,'Plâncton 100%');
assert.equal(win.readWorld().sky.worlds.earth.marks.length,1);
seedEarth();ids.overview.dispatch('click');jump(7342);
assert.equal(snapshot(),hitState);
ids.trackEvent.dispatch('click');assert.equal(ids.bodyName.textContent,'Terra');
jump(2010);ids.trackEvent.dispatch('click');
assert.equal(ids.bodyName.textContent,'Urano');
assert.match(ids.conditions.textContent,/Tempestade/);
speed(0);ids.showJournal.dispatch('click');ids.entries.children[1].dispatch('click');
assert(!ids.journal.open);assert.equal(ids.bodyName.textContent,'Terra');
assert.equal(ids.rate.textContent,'Pausado');
speed(5);jump(6648);
assert.equal(year(),16000000n);
for(const world of Object.values(win.readWorld().sky.worlds))assert.equal(world.count,1n);
seedEarth();
for(let i=0;i<207;i++)jump(1000);
const gradual=snapshot();
seedEarth();jump(207000);
assert.equal(snapshot(),gradual);
assert.equal(win.readWorld().sky.recent.length,12);
for(const world of Object.values(win.readWorld().sky.worlds))assert.equal(world.marks.length,3);
reset();
assert.equal(ids.eventCount.textContent,'0');
assert.equal(win.readWorld().sky.recent.length,0);
for(const world of Object.values(win.readWorld().sky.worlds))assert.equal(world.marks.length,0);
console.log('OK: oito alvos, três tipos, poeira, tempestades, dano, dormência, recuperação, histórico, replay e avanço de 207 milhões de anos.');

function switchView(active){
  assert.equal(ids.surface.hidden,false);
  ids.surface.dispatch('click');
  jump(0);
  assert.equal(win.map().view.active,active);
  assert.equal(ids.mini.hidden,!active);
  assert.equal(ids.mapTools.hidden,!active);
  assert.equal(win.readWorld().selected,'earth');
}
speed(0);
select('mars');
assert(ids.surface.hidden);
select('earth');
assert.equal(win.map().atlas,null);
const world=win.readWorld();
const orbit=[world.yaw,world.pitch,world.targetZoom];
switchView(true);
const {atlas,terrain,terrainSeed,view}=win.map();
assert.equal(atlas.cells.length,320*192);
assert.deepEqual(atlas.cells,terrain(terrainSeed));
assert.notDeepEqual(atlas.cells,terrain(terrainSeed+1));
const land=atlas.cells.indexOf(1),sea=atlas.cells.indexOf(0);
assert(land>=0&&sea>=0);
function pixel(img,i){return [...img.image.data.slice(i*4,i*4+3)]}
assert.deepEqual(pixel(atlas.base,land),pixel(atlas.green,land));
let deep=0;
for(let i=0;i<atlas.cells.length;i++){
  const blue=pixel(atlas.base,i),green=pixel(atlas.green,i);
  if(atlas.cells[i])assert.deepEqual(blue,green);
  else{
    if(blue[2]>blue[1])deep++;
    assert(green[1]>green[2]&&green[2]<blue[2]);
  }
}
assert(deep>0);
const prior=snapshot();
ids.space.dispatch('wheel',{clientX:640,clientY:400,deltaY:-150});
advance(500);
assert(view.zoom>1.5);
ids.space.dispatch('pointerdown',{button:0,clientX:500,clientY:400});
ids.space.dispatch('pointermove',{clientX:410,clientY:300});
ids.space.dispatch('pointerup',{clientX:410,clientY:300});
assert(view.x>160&&view.y>96);
const position=[view.x,view.y,view.zoom];
for(let i=0;i<5;i++){switchView(false);switchView(true)}
assert.deepEqual([view.x,view.y,view.zoom],position);
assert.deepEqual([world.yaw,world.pitch,world.targetZoom],orbit);
assert.equal(win.map().atlas,atlas);
assert.equal(win.readWorld(),world);
ids.mini.dispatch('pointerdown',{button:0,offsetX:0,offsetY:0});
jump(0);
assert(view.x>0&&view.x<160&&view.y>0&&view.y<96);
for(let i=0;i<15;i++)ids.out.dispatch('click');
advance(500);assert.equal(view.zoom,1);
for(let i=0;i<15;i++)ids.in.dispatch('click');
advance(500);assert.equal(view.zoom,6);
jump(100000);assert.equal(snapshot(),prior);
ids.spark.dispatch('click');
speed(5);jump(5000);
assert.equal(view.tint,100);
assert.equal(year(),5000000n);
switchView(false);
assert.equal(ids.lifeState.textContent,'Plâncton 100%');
switchView(true);jump(2342);
assert.equal(snapshot(),hitState);
assert.equal(view.tint,25);assert.equal(view.dust,75);
assert.equal(view.hit,world.sky.worlds.earth.marks[0]);
ids.showJournal.dispatch('click');jump(90000);
ids.journal.dispatch('cancel');assert.equal(snapshot(),hitState);
ids.reset.dispatch('click');jump(90000);ids.cancelReset.dispatch('click');
assert(view.active);assert.equal(snapshot(),hitState);
handlers.keydown({key:'Escape',target:ids.surface});
assert(!view.active);assert.equal(world.selected,'earth');
assert.equal(snapshot(),hitState);
switchView(true);jump(4740);
assert.equal(view.tint,100);assert.equal(view.dust,0);
assert.equal(world.sky.worlds.earth.count,1n);
ids.showJournal.dispatch('click');ids.entries.children.at(-1).dispatch('click');
assert(!view.active);assert.equal(world.selected,'mars');
seedEarth();switchView(true);jump(207000);
assert.equal(snapshot(),gradual);
reset();
assert(!win.map().view.active);assert.equal(year(),0n);
assert(ids.mini.hidden&&ids.surface.hidden);
assert.deepEqual(positions(),initial);
speed(0);select('earth');switchView(true);
assert.equal(win.map().view.zoom,1.5);
assert.equal(win.map().view.tint,0);
assert.equal(win.map().view.hit,undefined);
assert.equal(win.map().atlas,atlas);
assert(!ids.spark.hidden);
console.log('OK: superfície, semente, cores, câmera, minimapa, transições, relógio único, impactos, histórico, recuperação e reinício.');

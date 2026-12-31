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
    setTransform(a,b,d,e){this.sx=a;this.sy=e},
    measureText(name){return {width:name.length*4,actualBoundingBoxLeft:0,actualBoundingBoxRight:0,actualBoundingBoxAscent:4,actualBoundingBoxDescent:4}},
    fillRect(x,y,w,h){if(x===0&&y===0&&w*this.sx===c.width&&h*this.sy===c.height)c.draws=[];},
    strokeRect(){},beginPath(){},arc(){},ellipse(){},fill(){},stroke(){},moveTo(){},lineTo(){},strokeText(){},fillText(){}
  }}
  getContext(){return this.ctx}
  setPointerCapture(){}
}
const ids={hud:new Element('hud'),mini:new Canvas('mini'),mapTools:new Element('mapTools'),surface:new Button('surface'),space:new Canvas('space'),bodies:new Element('bodies'),speed:new Input('speed')};
for(const id of ['movePlanet','undoOrbit','pause','spark','out','in','overview','reset','cancelReset','confirmReset'])ids[id]=new Button(id);
ids.resetDialog=Object.assign(new Element('resetDialog'),{open:false,showModal(){this.open=true},close(){this.open=false}});
ids.journal=Object.assign(new Element('journal'),{open:false,showModal(){this.open=true},close(){this.open=false}});
for(const id of ['orbitHint','placement','moveInfo','moveHelp','coords','mapClimate','orbitClimate','localClimate','ground','cellInfo','elevation','entries','conditions','eventPhase','eventTitle','eventTime','eventCount'])ids[id]=new Element(id);
for(const id of ['trackEvent','showJournal','closeJournal'])ids[id]=new Button(id);
for(const id of ['bodyType','bodyName','bodyInfo','life','lifeText','lifeProgress','lifeState','lifeBar','rate','year','zoomLabel'])ids[id]=new Element(id);
const handlers={};let now=0,frame=null;
const win={innerWidth:1280,innerHeight:800,addEventListener(name,fn){handlers[name]=fn}};
const mock={
 document:{hidden:false,addEventListener(name,fn){handlers[name]=fn},getElementById:id=>ids[id],createElement:tag=>tag==='canvas'?new Canvas():tag==='button'?new Button():new Element(),createTextNode:t=>t,querySelectorAll:()=>ids.bodies.children},
 window:win,HTMLInputElement:Input,HTMLButtonElement:Button,performance:{now:()=>now},
 requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){},console
};
vm.runInNewContext('const Math=globalThis.Math;'+source.replace('  resize();startSimulation();','  window.readWorld=()=>state;window.map=()=>({view,atlas,drawFrame,surfaceScale,globePoint,landingZoom,terrain,terrainSeed,planetMap,geo,geoIndex,diskIndex,screenIndex,locate,block,indexAt,terrainType,environmentType,moveMap,field,thermal,climateAt,temperature,frozen,sprites,planets,positionAt,project,destination,orbitConflicts});resize();startSimulation();'),mock);
function positions(){return ids.space.draws.map(({x,y,w,h})=>[x,y,w,h]);}
const initial=positions();
function jump(ms){now+=ms;frame(now);}
function reset(){ids.reset.dispatch('click');assert(ids.resetDialog.open);ids.confirmReset.dispatch('click');assert(!ids.resetDialog.open);}
function speed(index){ids.speed.value=String(index);ids.speed.dispatch('input');}
function year(){return BigInt(ids.year.textContent.replace(/\D/g,''));}
function advance(ms){for(let elapsed=0;elapsed<ms;elapsed+=20){now+=20;const f=frame;frame=null;assert(f);f(now);}}
function select(id){ids.bodies.children.find(b=>b.dataset.body===id).dispatch('click');advance(1400);}
function counts(){const draw=[...ids.space.draws].sort((a,b)=>b.w-a.w)[0];assert(draw?.img.image,'Sprite não renderizado.');const d=draw.img.image.data;let green=0,blue=0;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;if(d[i+1]>d[i+2]*1.08&&d[i+1]>65)green++;if(d[i+2]>d[i+1]*1.1&&d[i+2]>65)blue++;}return {green,blue};}
ids.pause.dispatch('click');advance(100);assert.equal(ids.bodies.children.length,9);assert.equal(ids.bodyName.textContent,'Sistema Solar');
const y=ids.year.textContent;advance(300);assert.equal(ids.year.textContent,y);
select('mercury');assert.equal(ids.bodyName.textContent,'Mercúrio');assert.equal(ids.life.hidden,true);
select('earth');assert.equal(ids.bodyName.textContent,'Terra');assert.equal(ids.spark.hidden,false);
const before=counts();ids.spark.dispatch('click');advance(200);assert.equal(ids.lifeState.textContent,'Plâncton 0%');
ids.speed.value='6';ids.speed.dispatch('input');assert.equal(ids.rate.textContent,'1.000.000 anos/s');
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
assert.equal(ids.speed.value,'2');
assert.equal(ids.lifeBar.style.width,'0%');
ids.pause.dispatch('click');select('earth');
assert.deepEqual(counts(),before);
assert.equal(ids.spark.hidden,false);
ids.spark.dispatch('click');
speed(6);jump(2300);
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
for(const [i,r] of [0,0.1,1,100,10000,100000,1000000].entries()){
  speed(i);
  const start=year();
  jump(10000);
  assert.equal(year()-start,BigInt(r*10));
}
reset();speed(6);
advance(3000);const smooth=year();
reset();speed(6);jump(3000);
assert.equal(year(),smooth);
reset();speed(6);
const start=performance.now();
const heap=process.memoryUsage().heapUsed;
for(let i=0;i<1100;i++)jump(8400000000);
assert.equal(year(),9240000000000000n);
speed(2);jump(1000);
assert.equal(year(),9240000000000001n);
console.log('OK: 1100 intervalos, ano',year(),(performance.now()-start).toFixed(1),'ms, variação do heap',process.memoryUsage().heapUsed-heap,'bytes');
speed(0);select('earth');ids.spark.dispatch('click');speed(6);jump(2500);
assert.equal(ids.lifeState.textContent,'Plâncton 50%');
reset();reset();
assert.deepEqual(positions(),initial);
assert.equal(year(),0n);
ids.pause.dispatch('click');ids.pause.dispatch('click');jump(1000);
assert.equal(year(),1n);
console.log('OK: reset, cancelamento, órbitas, água, nova faísca, continuidade e velocidades.');

function seedEarth(){
  reset();speed(0);select('earth');ids.spark.dispatch('click');speed(6);
}
function snapshot(){
  const {time,biomass,sky,seedTime,climate}=win.readWorld();
  return JSON.stringify({time,biomass,sky,seedTime,climate},(key,value)=>typeof value==='bigint'?String(value):key==='body'?value.id:value);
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
const impactClimate=win.readWorld().climate;
const unshaded=win.map().climateAt(win.readWorld().time);
assert.equal((unshaded.shift-impactClimate.shift)/2,15);
assert(impactClimate.ice>unshaded.ice&&impactClimate.liquid<unshaded.liquid);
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
speed(6);jump(630);
assert.equal(ids.lifeState.textContent,'Plâncton 25%');
assert.match(ids.lifeText.textContent,/metade/);
jump(720);
assert.equal(ids.lifeState.textContent,'Plâncton 32%');
assert.match(ids.conditions.textContent,/dissipada/);
assert.deepEqual(win.readWorld().climate,win.map().climateAt(win.readWorld().time));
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
speed(6);jump(6648);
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

function settleCamera(){
  for(let i=0;i<42;i++)win.map().drawFrame(.05);
}
function switchView(active){
  assert.equal(ids.surface.hidden,false);
  ids.surface.dispatch('click');
  settleCamera();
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
const {atlas,terrain,terrainSeed,view,planetMap,geo,geoIndex,diskIndex,screenIndex,locate,block,indexAt,terrainType,moveMap,field}=win.map();
const {width:w,height:h}=geo;
assert.equal(terrainSeed,17);
assert.equal(planetMap.cells.length,w*h);
assert.equal(planetMap.height.byteLength+planetMap.cells.byteLength+planetMap.biome.byteLength,4*w*h);
const visited=Array.from({length:w*h/(geo.region**2)},(_,i)=>block(i,geo.region));
for(const region of visited.reverse())locate(region.at(0,0));
const replay=terrain(terrainSeed);
const other=terrain(terrainSeed+1);
for(const key of ['cells','height','biome']){
  assert.deepEqual(planetMap[key],replay[key]);
  assert.notDeepEqual(planetMap[key],other[key]);
}
for(const planet of [planetMap,other]){
  for(const [lon,lat] of [[-105,46],[-61,-12],[12,51],[22,2],[95,49],[135,-25],[0,-82]]){
    assert(planet.height[geoIndex(lon,lat)]>=0,'Continente ausente em '+[lon,lat]);
  }
  for(const [lon,lat] of [[-148,0],[-31,-15],[80,-25],[0,88]])assert(planet.height[geoIndex(lon,lat)]<0);
}
assert.equal(geoIndex(-180,0),geoIndex(180,0));
assert.equal(geoIndex(20,90),geoIndex(20,101));
assert.equal(geoIndex(20,-90),geoIndex(20,-99));
assert.equal(indexAt(-1,-1),w-1);
assert.equal(indexAt(w,h),(h-1)*w);
assert.equal(indexAt(3*w+1,10),10*w+1);
assert.throws(()=>locate(-1));
assert.throws(()=>locate(w*h));
assert.throws(()=>block(-1,geo.chunk));
assert.throws(()=>block(w*h/(geo.chunk**2),geo.chunk));
assert.throws(()=>block(0,geo.chunk).at(geo.chunk,0));
assert.throws(()=>block(0,geo.region).at(0,-1));
const noiseGrid=field(16,17);
for(let y=0;y<h;y++)assert(Math.abs(noiseGrid[y*w]-noiseGrid[y*w+w-1])<.03);
const types=new Set(),zones=new Set();
let deep=0,different=0;
const blocks=new Map();
for(const size of [geo.region,geo.chunk]){
  blocks.set(size,Array.from({length:w*h/(size*size)},(_,id)=>block(id,size)));
}
const base=atlas.base.image.data,bloom=atlas.green.image.data;
for(let i=0;i<w*h;i++){
  const {x,y,lon,lat,region,chunk}=locate(i);
  assert.equal(geoIndex(lon,lat),i);
  assert.equal(indexAt(x,y),i);
  assert.equal(blocks.get(geo.region)[region.id].at(region.u,region.v),i);
  assert.equal(blocks.get(geo.chunk)[chunk.id].at(chunk.u,chunk.v),i);
  const z=planetMap.height[i],type=planetMap.cells[i],zone=planetMap.biome[i];
  types.add(type);zones.add(zone);
  assert(z>=-1000&&z<=1000&&type<=7&&zone<=5);
  assert.equal(type,terrainType(z));
  assert.equal(z<0,type<3);
  if(zone===5)assert(z>=465);
  if(zone===2)assert(z>=0);
  if(Math.abs(lat)>73)assert.equal(zone,4);
  if((other.height[i]<0)!==(z<0))different++;
  const k=4*i;
  if(z>=0){
    for(let j=0;j<4;j++)assert.equal(base[k+j],bloom[k+j]);
  }else{
    if(base[k+2]>base[k+1])deep++;
    assert(bloom[k+1]>bloom[k+2]&&bloom[k+2]<base[k+2]);
  }
}
assert(deep>0&&different>0&&different<w*h*.05);
assert.equal(terrainType(0),3);
assert.equal(types.size,8);
assert.equal(zones.size,6);
assert.equal(diskIndex(0,0),geoIndex(geo.meridian,0));
assert.equal(diskIndex(-.28,-.3),geoIndex(-7.07,17.4576));
const map=ids.space;
assert.equal(view.zoom,geo.minZoom);
assert.equal(map.width,win.innerWidth);
assert.equal(map.height,win.innerHeight);
const center=()=>[map.width/2,map.height/2];
const tileScale=()=>win.map().surfaceScale();
const halfY=()=>map.height/(2*tileScale());
const visibleAt=(x,y)=>indexAt((x+.5-view.bounds.x)/tileScale(),(y+.5-view.bounds.y)/tileScale());
assert.equal(screenIndex(0,0),visibleAt(0,0));
assert.equal(screenIndex(map.width-1,map.height-1),visibleAt(map.width-1,map.height-1));
assert.equal(screenIndex(...center()),geoIndex(orbit[0]*360/(2*Math.PI)+geo.meridian,-orbit[1]*360/(2*Math.PI)));
assert.equal(view.inspected,screenIndex(map.width/2,map.height/2));
const mid=view.x;
const full=tileScale()*w;
moveMap(full+1,1e4);
assert(view.x<mid&&view.x>mid-3);
assert.equal(view.y,halfY());
moveMap(-full-1,0);
assert(Math.abs(view.x-mid)<1e-8);
moveMap(0,(halfY()-h/2)*tileScale());
console.log('OK: mapa global, duas sementes, oito terrenos, seis ambientes, limites, endereço e projeção de',w*h,'células. Costa diferente em',different);
const prior=snapshot();
ids.space.dispatch('wheel',{clientX:view.left+map.width/2,clientY:view.top+map.height/2,deltaY:-160});
advance(500);
assert(view.zoom>geo.minZoom*1.5);
ids.space.dispatch('pointerdown',{button:0,clientX:500,clientY:400});
ids.space.dispatch('pointermove',{clientX:410,clientY:300});
ids.space.dispatch('pointerup',{clientX:410,clientY:300});
assert(view.x>w/2&&view.y>h/2);
settleCamera();
const position=[view.x,view.y,view.zoom];
for(let i=0;i<5;i++){switchView(false);switchView(true)}
for(const [j,n] of [view.x,view.y,view.zoom].entries())assert(Math.abs(n-position[j])<1e-7,JSON.stringify([position,j,n]));
assert.equal(screenIndex(...center()),indexAt(...position));
assert.equal(win.map().atlas,atlas);
assert.equal(win.readWorld(),world);
ids.mini.dispatch('pointerdown',{button:0,offsetX:0,offsetY:0});
jump(0);
assert.equal(view.x,0);assert.equal(view.y,halfY());
moveMap(4,10000);assert(view.x>w-5);assert.equal(view.y,halfY());
moveMap(-4,-10000);assert(view.x<1||view.x>w-1);assert.equal(view.y,h-halfY());
const marked=screenIndex(map.width*.3,map.height*.3);
ids.space.dispatch('wheel',{clientX:view.left+map.width*.3,clientY:view.top+map.height*.3,deltaY:-150});
advance(500);
const anchored=screenIndex(map.width*.3,map.height*.3);
assert(Math.abs(marked%w-anchored%w)<=1&&Math.abs(Math.floor(marked/w)-Math.floor(anchored/w))<=1);
win.innerWidth=1920;win.innerHeight=1080;
const address=screenIndex(map.width/2,map.height/2);
handlers.resize();jump(0);
assert.equal(screenIndex(map.width/2,map.height/2),address);
win.innerWidth=1280;win.innerHeight=800;handlers.resize();jump(0);
for(let i=0;i<15;i++)ids.out.dispatch('click');
settleCamera();assert(!view.active);assert(world.zoom<win.map().landingZoom());
for(let i=0;i<28;i++)ids.in.dispatch('click');
settleCamera();assert(view.active);assert.equal(view.zoom,geo.maxZoom);
jump(100000);assert.equal(snapshot(),prior);
ids.spark.dispatch('click');
speed(6);jump(5000);
assert.equal(view.tint,100);
assert.equal(year(),5000000n);
switchView(false);
assert.equal(ids.lifeState.textContent,'Plâncton 100%');
switchView(true);jump(2342);
assert.equal(snapshot(),hitState);
assert.equal(view.tint,25);assert.equal(view.dust,75);
assert.equal(view.hit,world.sky.worlds.earth.marks[0]);
const impactCell=diskIndex(view.hit.x,view.hit.y);
assert(planetMap.height[impactCell]>=0);
assert.equal(impactCell,geoIndex(-7.07,17.4576));
ids.showJournal.dispatch('click');jump(90000);
ids.journal.dispatch('cancel');assert.equal(snapshot(),hitState);
ids.reset.dispatch('click');jump(90000);ids.cancelReset.dispatch('click');
assert(view.active);assert.equal(snapshot(),hitState);
handlers.keydown({key:'Escape',target:ids.surface});settleCamera();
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
assert.equal(win.map().view.zoom,geo.minZoom);
assert.equal(win.map().screenIndex(...center()),geoIndex(orbit[0]*360/(2*Math.PI)+geo.meridian,-orbit[1]*360/(2*Math.PI)));
assert.equal(win.map().planetMap,planetMap);
assert.deepEqual(planetMap,replay);
assert.equal(win.map().view.tint,0);
assert.equal(win.map().view.hit,undefined);
assert.equal(win.map().atlas,atlas);
assert(!ids.spark.hidden);
console.log('OK: superfície, semente, cores, câmera, minimapa, transições, relógio único, impactos, histórico, recuperação e reinício.');

const {thermal,temperature,frozen:isFrozen,climateAt,sprites}=win.map();
const initialClimate=win.readWorld().climate;
const originalSprite=sprites.get('earth').image.data.slice();
const initialMask=atlas.mask.data.slice();
const pacific=geoIndex(-150,45);
assert(planetMap.height[pacific]<0);
assert(temperature(pacific,0)>0);
assert.equal(isFrozen(pacific,-thermal.base[pacific]),true);
assert.equal(isFrozen(pacific,1-thermal.base[pacific]),false);
const period=6000000n*1000000n;
assert.deepEqual(climateAt(period*10n**20n+period/4n),climateAt(period/4n));
function checkCoverage(){
  const {shift,ice,liquid,mean}=win.readWorld().climate;
  let ocean=0,covered=0,surface=0,total=0;
  assert.equal(ice+liquid,1);
  assert.equal(atlas.shift,shift);
  for(let y=0;y<h;y++){
    const weight=Math.sin(Math.PI*(y+.5)/h);
    for(let x=0;x<w;x++){
      const i=y*w+x,sea=planetMap.height[i]<0,temp=temperature(i,shift);
      const expected=sea&&temp<=0;
      if(sea)ocean+=weight;
      if(expected)covered+=weight;
      total+=temp*weight;
      surface+=weight;
      assert.equal(atlas.mask.data[i*4+3],expected?255:0);
    }
  }
  assert(Math.abs(ice-covered/ocean)<1e-9);
  assert(Math.abs(mean-total/surface)<1e-8);
  return ids.mapClimate.textContent;
}
const startReport=checkCoverage();
speed(6);jump(1500);
const cold=win.readWorld().climate,coldReport=checkCoverage();
assert(cold.ice>initialClimate.ice&&cold.mean<initialClimate.mean);
assert(isFrozen(pacific,cold.shift));
speed(0);switchView(false);
assert.equal(ids.orbitClimate.textContent,coldReport);
assert.notDeepEqual(sprites.get('earth').image.data,originalSprite);
ids.overview.dispatch('click');speed(6);jump(3000);
const warm=win.readWorld().climate;
assert(warm.liquid>initialClimate.liquid&&warm.mean>initialClimate.mean);
assert(!isFrozen(pacific,warm.shift));
speed(0);select('earth');switchView(true);
const warmReport=checkCoverage();
assert.equal(ids.orbitClimate.textContent,warmReport);
reset();speed(0);select('earth');switchView(true);
assert.deepEqual(win.readWorld().climate,initialClimate);
assert.deepEqual(atlas.mask.data,initialMask);
assert.deepEqual(sprites.get('earth').image.data,originalSprite);
assert.equal(ids.mapClimate.textContent,startReport);
console.log('OK: clima, áreas ponderadas, gelo oceânico, degelo, impacto, órbita e reinício.',{startReport,coldReport,warmReport});

reset();speed(0);
const {planets,positionAt,project}=win.map();
const {destination,orbitConflicts}=win.map();
const footprint=p=>p.id==='saturn'?42:p.id==='uranus'?27.52:p.r;
function verifySpacing(){
  let min=Infinity;
  for(const [i,p] of planets.entries()){
    const {a,e}=p.track;
    assert(a*(1+e)<=650+1e-8);
    for(const q of planets.slice(0,i)){
      const gap=Math.max(a*(1-e)-q.track.a*(1+q.track.e),q.track.a*(1-q.track.e)-a*(1+e))-footprint(p)-footprint(q);
      assert(gap>=5-1e-8,p.name+' / '+q.name+' gap '+gap);
      min=Math.min(min,gap);
    }
  }
  return min;
}
assert(Math.abs(verifySpacing()-13.48)<1e-8);
for(const [index,radius,sign,neighbor] of [[6,399,-1,5],[6,427.48,1,7],[7,493.52,-1,6],[7,537.48,1,8]]){
  const p=planets[index];
  for(const ellipse of [false,true]){
    const blocked=r=>orbitConflicts(p,destination(p,r,0,ellipse));
    assert.equal(blocked(radius).length,0);
    assert.equal(blocked(radius-sign*.001).length,0);
    assert(blocked(radius+sign*.001).includes(planets[neighbor]));
  }
}
console.log('OK: limites internos e externos dos anéis, órbitas circulares e elípticas, ±0,001 u.');
const originals=planets.map(p=>positionAt(p.track));
const pointer=(name,clientX,clientY,shiftKey=false)=>ids.space.dispatch(name,{button:0,pointerId:17,clientX,clientY,shiftKey});
select('sun');
assert(ids.movePlanet.hidden);
for(const [index,body] of planets.entries()){
  assert.equal(sprites.get(body.id).width,160);
  if(!index)continue;
  select(body.id);
  assert(!ids.movePlanet.hidden);
  const old=body.track;
  const yaw=win.readWorld().yaw;
  ids.movePlanet.dispatch('click');
  const tx=640+(body.orbit+8)*800/1410,ty=384;
  pointer('pointermove',tx,ty);
  assert.equal(ids.placement.hidden,false);
  assert.equal(body.track,old);
  handlers.keydown({key:'Shift',preventDefault(){}});
  assert.match(ids.moveInfo.textContent,/Elíptica/);
  handlers.keyup({key:'Shift'});
  assert.match(ids.moveInfo.textContent,/Circular/);
  pointer('pointerdown',tx,ty);
  pointer('pointerup',tx,ty);
  verifySpacing();
  assert.equal(win.readWorld().yaw,yaw);
  assert.equal(body.track.e,0);
  assert.equal(body.pos.y,0);
  assert.equal(ids.placement.hidden,true);
  assert.equal(ids.undoOrbit.hidden,false);
  const projected=project(body.pos);
  assert(Math.abs(projected.x*2-tx)<1e-8&&Math.abs(projected.y*2-ty)<1e-8);
  ids.undoOrbit.dispatch('click');
  verifySpacing();
  assert.equal(body.track,old);
  assert.deepEqual(body.pos,originals[index]);
}
const earthBody=planets.find(p=>p.id==='earth');
select('earth');
const camera=win.readWorld();
const cameraStart=[camera.yaw,camera.pitch];
pointer('pointerdown',640,384);pointer('pointermove',642,387);
pointer('pointerup',642,387);
assert.deepEqual([camera.yaw,camera.pitch],cameraStart);
assert.equal(camera.selected,'earth');
const assertFixedOrbits=()=>{
  assert(ids.placement.hidden&&ids.undoOrbit.hidden);
  assert.deepEqual(planets.map(p=>p.pos),originals);
  assert(planets.every(p=>p.track.a===p.orbit&&p.track.e===0));
};
pointer('pointerdown',640,384);pointer('pointermove',766,412);
assertFixedOrbits();
assert.notEqual(camera.yaw,cameraStart[0]);
ids.space.dispatch('pointercancel');
const cancelledYaw=camera.yaw;
advance(300);assert.equal(camera.yaw,cancelledYaw);
assertFixedOrbits();
for(const body of planets.slice(1)){
  select(body.id);
  const start=camera.yaw;
  for(let j=0;j<4;j++){
    pointer('pointerdown',640,384);
    pointer('pointermove',960,384);
    advance(150);
    pointer('pointerup',960,384);
    advance(60);
    assertFixedOrbits();
    assert.equal(camera.selected,body.id);
    assert(Math.abs(camera.yaw-start+(j+1)*Math.PI/2)<1e-8);
  }
}
const flick=()=>{
  pointer('pointerdown',640,384);jump(16);
  pointer('pointermove',680,384);jump(16);
  pointer('pointermove',720,384);pointer('pointerup',720,384);
  const released=camera.yaw;
  advance(40);assert(camera.yaw<released);
  return released;
};
flick();
pointer('pointerdown',640,384);
const stopped=camera.yaw;
advance(100);pointer('pointerup',640,384);advance(200);
assert.equal(camera.yaw,stopped);
const released=flick();
advance(450);
const still=camera.yaw;
assert(released-still<.4);
advance(100);assert.equal(still,camera.yaw);
pointer('pointerdown',640,384);
pointer('pointermove',640,1200);
assert(camera.pitch>1.50&&camera.pitch<Math.PI/2);
pointer('pointermove',640,-200);
assert(camera.pitch< -1.50&&camera.pitch> -Math.PI/2);
ids.space.dispatch('pointercancel');
handlers.keydown({key:'ArrowDown',preventDefault(){}});
assert(camera.pitch> -Math.PI/2);
assertFixedOrbits();
select('earth');
ids.movePlanet.dispatch('click');
pointer('pointerdown',766,412);
assert(!ids.placement.hidden);
ids.space.dispatch('pointercancel');
assertFixedOrbits();
console.log('OK: câmera sobre oito planetas, volta completa, limiar, polos, inércia, interrupção e órbitas intactas.');
function tryDistance(r,shift=false){
  const px=640+r*800/1410;
  pointer('pointermove',px,384,shift);
  pointer('pointerdown',px,384,shift);pointer('pointerup',px,384,shift);
  verifySpacing();
}
const edit=()=>{select('earth');ids.movePlanet.dispatch('click')};
edit();
const initialEarth=earthBody.track;
tryDistance(327);
assert.match(ids.moveHelp.textContent,/Júpiter/);
assert.equal(earthBody.track,initialEarth);
assert(!ids.placement.hidden&&ids.undoOrbit.hidden);
tryDistance(215.999,true);
assert.match(ids.moveHelp.textContent,/Marte/);
tryDistance(650,true);
assert.match(ids.moveHelp.textContent,/Marte.*Júpiter.*Saturno.*Urano.*Netuno/);
assert.equal(earthBody.track,initialEarth);
tryDistance(215,true);
assert(ids.placement.hidden);
assert(Math.abs(earthBody.track.a*(1+earthBody.track.e)-215)<1e-8);
ids.undoOrbit.dispatch('click');verifySpacing();
assert.equal(earthBody.track,initialEarth);
edit();
tryDistance(800);
assert(Math.abs(Math.hypot(earthBody.pos.x,earthBody.pos.z)-650)<1e-8);
const distant=earthBody.track;
const inner=destination(earthBody,0,0,true);
assert(inner.e>.8&&inner.e<1);
assert(orbitConflicts(earthBody,inner).length>0);
edit();
tryDistance(0,true);
assert.equal(earthBody.track,distant);
assert(!ids.placement.hidden);
ids.movePlanet.dispatch('click');
ids.undoOrbit.dispatch('click');verifySpacing();
assert.equal(earthBody.track,initialEarth);
edit();tryDistance(205,true);
const outer=earthBody.track;
assert(Math.abs(outer.a*(1-outer.e)-earthBody.orbit)<1e-8);
assert(Math.abs(outer.a*(1+outer.e)-205)<1e-8);
edit();tryDistance(166,true);
assert.notEqual(earthBody.track,outer);
for(const track of [inner,outer,earthBody.track]){
  for(let i=0;i<200;i++){
    const phase=Math.PI*i/100;
    const {x,z}=positionAt({...track,phase});
    const radius=Math.hypot(x,z);
    assert(radius>=planets[0].r+earthBody.r+5-1e-7&&radius<=650+1e-7);
    const second=Math.hypot(x+2*track.a*track.e*Math.cos(track.axis),z+2*track.a*track.e*Math.sin(track.axis));
    assert(Math.abs(radius+second-2*track.a)<1e-7);
  }
}
const savedPhase=outer.phase;
speed(2);jump(1000);speed(0);
ids.undoOrbit.dispatch('click');
verifySpacing();
assert.equal(earthBody.track,outer);assert.notEqual(outer.phase,savedPhase);
assert.deepEqual(earthBody.pos,positionAt(outer));
assert.deepEqual(planets[0].pos,originals[0]);
for(let i=0;i<3;i++){
  edit();
  tryDistance(327,true);
  assert(!ids.placement.hidden);
  reset();speed(0);
  assert(Math.abs(verifySpacing()-13.48)<1e-8);
}
console.log('OK: 36 pares iniciais, folga mínima 13,48 u, margem de 5 u, bloqueios nomeados, desfazer e reinícios seguros.');
assert.deepEqual(positions(),initial);
assert(ids.undoOrbit.hidden&&ids.placement.hidden);
assert(planets.every(p=>p.track.a===p.orbit&&p.track.e===0));
console.log('OK: oito planetas móveis, Sol fixo, projeção, limites, elipses, cancelamento, órbita anterior e reset.');

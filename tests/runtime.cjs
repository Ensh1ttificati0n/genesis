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
    beginPath(){},arc(){},ellipse(){},fill(){},stroke(){},moveTo(){},lineTo(){},strokeText(){},fillText(){}
  }}
  getContext(){return this.ctx}
  setPointerCapture(){}
}
const ids={space:new Canvas('space'),bodies:new Element('bodies'),speed:new Input('speed')};
for(const id of ['pause','spark','out','in','overview'])ids[id]=new Button(id);
for(const id of ['bodyType','bodyName','bodyInfo','life','lifeText','lifeProgress','lifeState','lifeBar','rate','year','zoomLabel'])ids[id]=new Element(id);
const handlers={};let now=0,frame=null;
const win={innerWidth:1280,innerHeight:800,addEventListener(name,fn){handlers[name]=fn}};
const mock={
 document:{getElementById:id=>ids[id],createElement:tag=>tag==='canvas'?new Canvas():tag==='button'?new Button():new Element(),createTextNode:t=>t,querySelectorAll:()=>ids.bodies.children},
 window:win,HTMLInputElement:Input,HTMLButtonElement:Button,performance:{now:()=>now},
 requestAnimationFrame:fn=>{frame=fn;return 1},cancelAnimationFrame(){},console
};
vm.runInNewContext(source,mock);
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

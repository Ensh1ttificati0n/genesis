'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const dir=path.resolve(process.argv[2]||'dist/surface-detail');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const probe=`
  function land(){
    startSimulation();setRate(0,true);focus(earth);
    for(let i=0;i<20;i++)drawFrame(.1);
    flyToGround();
    for(let i=0;i<26;i++)drawFrame(.06);
  }
  resize();land();
  function capture(){
    const pixels=ctx.getImageData(canvas.width/2-128,canvas.height/2-128,256,256).data;
    const colors=new Set();
    let hash=1,green=0,blue=0;
    for(let i=0;i<pixels.length;i+=4){
      const color=pixels[i]*65536+pixels[i+1]*256+pixels[i+2];
      colors.add(color);hash=Math.imul(hash^color,16777619);
      green+=pixels[i+1];blue+=pixels[i+2];
    }
    return {hash,colors:colors.size,green,blue,cell:screenIndex(view.width/2,view.height/2)};
  }
  function place(lon,lat,zoom){
    view.x=column(lon);view.y=row(lat);mapJump(zoom);drawFrame(.016);
    return capture();
  }
  window.detail={
    place,land,
    cache:()=>scenery.size,
    cycle:(time,life)=>{
      state.life=life;state.climate=climateAt(BigInt(time)*unitsPerYear);
      drawFrame(.016);return capture();
    },
    elapsed:n=>{
      if(n!==null)earthSeconds=n;
      drawFrame(.05);return capture();
    },
    baseline:()=>[String(state.time),state.civ===null,view.active,canvas.width,canvas.height],
    resources:()=>{
      const model=createSociety(planetMap,mapWidth,mapHeight,terrainSeed);
      let tile=geoIndex(-56,-12);
      while(model.world.kind[tile]!==2)tile++;
      const {lon,lat}=locate(tile),initial=place(lon,lat,56);
      if(!model.found(geoIndex(14,26)))throw Error('Falha ao fundar aldeia de controle');
      state.civ=model;
      const w=model.world,seed=w.seed;
      const visible=place(lon,lat,56);
      w.amount[tile]=0;
      const cut=place(lon,lat,56);
      const unchanged=seed===w.seed;
      w.regrow.set(1,[tile]);model.tick();
      const after=w.seed;
      const regrown=place(lon,lat,56);
      return {tile,initial,visible,cut,regrown,trees:w.amount[tile],seedStable:unchanged&&w.seed===after};
    }
  };`;
async function run(){
  fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage({viewport:{width:1200,height:760}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setContent(source.replace('  resize();startSimulation();raf=requestAnimationFrame(loop);',probe));
    const place=(...args)=>page.evaluate(a=>detail.place(...a),args);
    const shot=name=>page.screenshot({path:path.join(dir,name+'.png')});
    const coast=[-37.08984375,-12.83203125],scales=[];
    const before=await page.evaluate(()=>detail.baseline());
    for(const zoom of [5,14,36,64]){
      const frame=await place(...coast,zoom);
      scales.push(frame);await shot('costa-'+zoom);
    }
    assert.equal(new Set(scales.map(f=>f.cell)).size,1);
    assert.equal(new Set(scales.map(f=>f.hash)).size,4);
    assert(scales.at(-1).colors>100);
    const scenes={floresta:[-56,-12,48],deserto:[14,26,45],montanhas:[85,29,36],gelo:[-150,82,54],
      pinheiros:[38,58,44],temperado:[5,46,44],mar:[-150,-3,42]};
    const hashes=[];
    for(const [name,args] of Object.entries(scenes)){
      const f=await place(...args);
      assert(f.colors>12,name);
      hashes.push(f.hash);await shot(name);
    }
    assert.equal(new Set(hashes).size,hashes.length);
    assert.deepEqual(await page.evaluate(()=>detail.baseline()),before);
    const ocean=await place(-150,-3,42);
    assert.deepEqual(await page.evaluate(()=>detail.elapsed(null)),ocean);
    assert.notEqual((await page.evaluate(()=>detail.elapsed(2))).hash,ocean.hash);
    assert.deepEqual(await page.evaluate(()=>detail.elapsed(0)),ocean);
    const bloom=await page.evaluate(()=>detail.cycle(0,1));
    assert(bloom.green>bloom.blue&&ocean.blue>ocean.green);
    await shot('plancton');
    await page.evaluate(()=>detail.cycle(0,0));
    const water=await place(-150,45,42);
    const ice=await page.evaluate(()=>detail.cycle(1500000,0));
    assert.notEqual(water.hash,ice.hash);
    assert.deepEqual(await page.evaluate(()=>detail.cycle(6000000,0)),water);
    assert.deepEqual(await place(179.75,2,32),await place(-180.25,2,32));
    const trees=await page.evaluate(()=>detail.resources());
    assert.deepEqual(trees.visible,trees.initial);
    assert.notEqual(trees.visible.hash,trees.cut.hash);
    assert.deepEqual(trees.regrown,trees.initial);
    assert(trees.seedStable&&trees.trees===10);
    await page.evaluate(()=>detail.land());
    assert.deepEqual(await place(...coast,64),scales.at(-1));
    const cache=await page.evaluate(()=>detail.cache());
    assert(cache<=192);assert.deepEqual(errors,[]);
    console.log('OK: quatro escalas, célula',scales[0].cell,'e sete paisagens. Cache',cache,'blocos.');
    console.log('OK: água, pausa, plâncton, gelo e degelo, longitude circular e reinício. Árvore',trees.tile,'esgotada e restaurada sem mudança da semente.');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

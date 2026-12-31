'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const output=path.resolve(process.argv[2]||'dist/aldeia');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const probe=`
  window.world=()=>state.civ?.world;
  window.review={view:()=>view,earth:planetMap,geoIndex,centerVillage,
    skip:n=>{simulateUntil(state.time+BigInt(n)*10000n);drawFrame(0)},
    time:()=>String(state.time),
    select:()=>{const hit=view.people.at(-1);return [view.left+hit.x,view.top+hit.y]},
    compare:()=>{
      const v=state.civ.world.villages[0];
      function simulate(pan){
        state.civ=createSociety(planetMap,mapWidth,mapHeight,terrainSeed);
        state.civ.found(v.origin);
        state.time=0n;
        if(pan){
          for(let i=0;i<100;i++){
            simulateUntil(state.time+100000n);
            if(i%10===0){
              moveMap(83,-40);drawFrame(0);
            }
          }
        }else simulateUntil(10000000n);
        return state.civ.world;
      }
      const a=simulate(false),b=simulate(true);
      function equal(x,y){
        if(x===y)return true;
        if(!x||!y||typeof x!=='object'||x.constructor!==y.constructor)return false;
        if(x instanceof Map)return equal([...x],[...y]);
        if(ArrayBuffer.isView(x))return x.length===y.length&&x.every((n,i)=>n===y[i]);
        return Object.keys(x).length===Object.keys(y).length&&Object.keys(x).every(k=>equal(x[k],y[k]));
      }
      return equal(a,b);
    },
    slow:()=>{
      setRate(2,true);
      const before=state.civ.world.ticks;
      last=clockNow()-1000000;
      advanceTime();
      const first=state.civ.world.ticks-before,lag=state.backlog;
      for(let i=0;i<14;i++){last=clockNow()-1;advanceTime()}
      setRate(0,true);
      return first===8&&lag>=920000n&&state.civ.world.ticks-before>=100&&state.backlog===0n;
    },
    started:()=>state.seedTime!==null
  };`;
async function run(){
  fs.mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(6000);
    await page.setContent(source.replace('  resize();startSimulation();',probe+'  resize();startSimulation();'));
    const click=id=>page.locator('#'+id).click();
    const shot=name=>page.screenshot({path:path.join(output,name+'.png')});
    await click('pause');await page.click('[data-body="earth"]');await click('surface');
    const place=async(lon,lat)=>{
      await page.locator('#mini').waitFor();
      const pos=await page.locator('#mini').evaluate((c,[lon,lat])=>{
        const r=c.getBoundingClientRect();
        return [r.left+c.clientLeft+c.clientWidth*(lon+180)/360,r.top+c.clientTop+c.clientHeight*(90-lat)/180];
      },[lon,lat]);
      await page.mouse.click(...pos);
      await page.mouse.click(720,450);
    };
    await click('people');await place(-150,0);
    assert.equal(await page.evaluate(()=>!!world()),false);
    await place(-56,-12);
    await page.waitForFunction(()=>world()?.live===10);
    assert.equal(await page.locator('#rate').textContent(),'0,1 ano/s');
    await page.locator('#speed').press('End');
    assert.equal(await page.locator('#rate').textContent(),'1 ano/s');
    await click('pause');
    await page.mouse.move(2,2);
    await shot('fundadores');
    await page.mouse.click(...await page.evaluate(()=>review.select()));
    assert(await page.locator('#citizen').isVisible());
    assert.match(await page.locator('#vitals').innerText(),/Força/);
    await shot('pessoa');
    await click('closeCitizen');
    await page.evaluate(()=>review.skip(128-world().ticks));
    await shot('obras');
    await page.evaluate(()=>review.skip(500));
    const stats=await page.evaluate(()=>{
      const v=world().villages[0];
      return {ticks:world().ticks,houses:v.houses,births:v.births,live:v.members,store:v.buildings[1]?.type};
    });
    console.log('Terra',stats);
    assert(stats.houses>=3&&stats.births>=1&&stats.store===1);
    await shot('aldeia');
    await page.locator('#space').hover();
    await page.mouse.wheel(0,-1600);
    await page.waitForFunction(()=>review.view().zoom===64);
    await page.mouse.move(1,1);
    await shot('familia');
    const child=await page.evaluate(()=>{
      const v=review.view(),hit=v.people.find(h=>h.id>10);
      return [v.left+hit.x,v.top+hit.y];
    });
    await page.mouse.click(...child);
    assert.match(await page.locator('#vitals').innerText(),/Pais #/);
    await shot('filho');
    await click('closeCitizen');
    await page.setViewportSize({width:744,height:501});
    await click('settlement');
    await page.evaluate(()=>review.skip(90));
    await page.mouse.move(1,1);
    await shot('compacto');
    await page.setViewportSize({width:1440,height:900});
    assert(await page.evaluate(()=>review.compare()));
    assert(await page.evaluate(()=>review.slow()));
    await click('reset');await click('confirmReset');
    assert.equal(await page.evaluate(()=>!!world()),false);
    assert.equal(await page.locator('#speed').getAttribute('max'),'6');
    await click('pause');await page.click('[data-body="earth"]');await click('surface');
    await page.locator('#mini').waitFor();
    await click('spark');
    assert(await page.evaluate(()=>review.started()));
    await click('people');await place(-56,-12);
    await page.waitForFunction(()=>world()?.live===10);
    assert.deepEqual(errors,[]);
    console.log('OK: faísca ativa, construção e nascimento na Terra, zoom 64×, câmeras, atraso sem perda de ticks.');
    console.log('OK: criação em terra sem faísca, rejeição no oceano, 0,1 ano/s, limite, inspeção e reset.',output);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

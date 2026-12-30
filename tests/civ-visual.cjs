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
    digest:()=>JSON.stringify(state.civ.world,(k,v)=>v instanceof Map?[...v]:v)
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
    const rect=await page.locator('#space').boundingBox();
    const place=(lon,lat)=>page.mouse.click(rect.x+(lon+180)*rect.width/360,rect.y+(90-lat)*rect.height/180);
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
    await click('reset');await click('confirmReset');
    assert.equal(await page.evaluate(()=>!!world()),false);
    assert.equal(await page.locator('#speed').getAttribute('max'),'6');
    assert.deepEqual(errors,[]);
    console.log('OK: criação em terra sem faísca, rejeição no oceano, 0,1 ano/s, limite, inspeção e reset.',output);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

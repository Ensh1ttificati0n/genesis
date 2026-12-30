'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path');
const output=path.resolve(process.argv[2]||'dist/surface');
async function run(){
  fs.mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(15000);
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(pathToFileURL(path.join(__dirname,'..','index.html')).href);
    const click=id=>page.locator('#'+id).click();
    const mini=page.locator('#mini'),map=page.locator('#space');
    const shot=async name=>{
      await page.waitForTimeout(300);
      await page.screenshot({path:path.join(output,name+'.png')});
    };
    const zoom=async count=>{
      for(let i=0;i<Math.abs(count);i++)await click(count<0?'out':'in');
      await page.waitForTimeout(540);
    };
    async function visit(lon,lat,steps){
      const pos=await mini.evaluate((c,[x,y])=>{
        const b=c.getBoundingClientRect();
        return [b.left+c.clientLeft+c.clientWidth*x,b.top+c.clientTop+c.clientHeight*y];
      },[(lon+180)/360,(90-lat)/180]);
      await page.mouse.click(...pos);
      await zoom(steps);
      await page.mouse.click(...pos);
      await page.mouse.move(10,10);
    }
    const frame=()=>map.evaluate(c=>c.toDataURL());
    await click('pause');
    await page.click('[data-body="earth"]');
    await page.waitForTimeout(800);
    await click('in');
    await shot('orbita');
    await click('surface');
    await mini.waitFor();
    await shot('global');
    const baseline=await frame();
    await visit(-60,-18,2);
    await shot('america-sul');
    await visit(84,29,2);
    await shot('montanhas');
    await mini.screenshot({path:path.join(output,'minimapa.png')});
    const before=await frame();
    await page.keyboard.press('Escape');
    await click('surface');
    await page.waitForTimeout(100);
    assert.ok(before===await frame(),'A posição mudou na reentrada');
    await visit(0,-80,-1);
    await shot('polar');
    await visit(46,-18,0);
    await shot('costa');
    await visit(179,66,0);
    const right=await page.locator('#coords').innerText();
    for(let i=0;i<6;i++)await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(120);
    const left=await page.locator('#coords').innerText();
    assert.ok(right.endsWith('L')&&left.endsWith('O'),right+' -> '+left);
    await shot('pacifico');
    const box=await map.boundingBox();
    await page.mouse.move(box.x+box.width*.55,box.y+box.height*.4);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width*.35,box.y+box.height*.48,{steps:35});
    await page.mouse.up();
    await page.mouse.wheel(0,-100);
    await page.waitForTimeout(400);
    await click('reset');await click('confirmReset');await click('pause');
    await page.click('[data-body="earth"]');await click('surface');
    await page.waitForTimeout(320);
    assert.ok(baseline===await frame(),'Mapa divergente após o reinício');
    await visit(-7,17.5,1);
    await click('spark');
    await page.locator('#speed').press('End');
    await page.waitForFunction(()=>document.querySelector('#conditions').textContent.includes('Luz'));
    await click('pause');
    await shot('impacto');
    assert.match(await page.locator('#lifeState').innerText(),/25%/);
    await page.setViewportSize({width:744,height:501});
    await shot('compacto');
    const overlap=await page.evaluate(()=>{
      const boxes=['#mini','#cellInfo','#observatory','.bottom section:first-child'].map(sel=>document.querySelector(sel).getBoundingClientRect());
      return boxes.some((rect,i)=>i>0&&rect.top<boxes[i-1].bottom);
    });
    assert.equal(overlap,false,'Sobreposição no painel compacto');
    await page.setViewportSize({width:1440,height:900});
    await click('pause');
    await page.waitForFunction(()=>document.querySelector('#lifeState').dataset.life==='1');
    await click('pause');await shot('recuperacao');
    await click('surface');
    await shot('orbita-recuperada');
    assert.deepEqual(errors,[]);
    console.log('OK: órbita, mapa, continentes, relevo, minimapa, polos, longitude circular, reset, impacto e recuperação sem erros JS.',output);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

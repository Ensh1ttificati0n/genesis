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
    const still=()=>page.waitForSelector('#hud[data-motion="still"]');
    const click=async id=>{
      await page.locator('#'+id).click();
      if(id==='surface'){
        await page.waitForFunction(()=>document.querySelector('#hud').dataset.motion==='moving');
        await still();
      }
    };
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
      await page.mouse.move(720,450);
    }
    const frame=()=>map.evaluate(c=>c.toDataURL());
    await click('pause');
    await page.click('[data-body="earth"]');
    await page.waitForTimeout(800);
    await click('in');
    await shot('orbita');
    await click('surface');
    await mini.waitFor();
    await visit(0,0,0);
    await shot('regional');
    const baseline=await frame();
    await visit(-60,-18,2);
    await shot('america-sul');
    await visit(84,29,2);
    await shot('montanhas');
    await mini.screenshot({path:path.join(output,'minimapa.png')});
    const before=await frame();
    await page.keyboard.press('Escape');
    await mini.waitFor({state:'hidden'});await still();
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
    await visit(0,0,0);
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
    await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
    await page.clock.pauseAt(new Date('2026-01-01T00:00:05Z'));
    await page.reload();
    await page.evaluate(()=>{
      document.querySelector('#pause').click();
      document.querySelector('[data-body="earth"]').click();
    });
    await page.clock.runFor(900);
    await page.evaluate(()=>document.querySelector('#surface').click());
    await page.clock.runFor(1400);
    const pacific=await mini.evaluate(c=>{
      const b=c.getBoundingClientRect();
      return [b.left+c.clientLeft+c.clientWidth/12,b.top+c.clientTop+c.clientHeight/4];
    });
    await page.mouse.click(...pacific);
    await page.mouse.move(720,450);
    await page.clock.runFor(40);
    const local=page.locator('#localClimate'),global=page.locator('#mapClimate');
    const miniFrame=()=>mini.evaluate(c=>c.toDataURL());
    const original=await frame(),small=await miniFrame();
    assert.match(await local.innerText(),/Água líquida/);
    await page.evaluate(()=>{
      const speed=document.querySelector('#speed');
      speed.value='6';
      speed.dispatchEvent(new Event('input'));
    });
    await page.clock.fastForward(1500);
    assert.match(await local.innerText(),/Gelo marinho/);
    assert.equal(await global.getAttribute('data-shift'),'-32');
    assert.ok(original!==await frame()&&small!==await miniFrame());
    await shot('congelamento');
    await page.clock.fastForward(3000);
    assert.match(await local.innerText(),/Água líquida/);
    assert.equal(await global.getAttribute('data-shift'),'16');
    await shot('degelo');
    await page.clock.fastForward(1500);
    assert.ok(original===await frame()&&small===await miniFrame());
    const summary=await global.innerText();
    await page.evaluate(()=>{document.querySelector('#pause').click();document.querySelector('#surface').click()});
    await page.clock.runFor(1400);
    assert.equal(await page.locator('#orbitClimate').innerText(),summary);
    assert.deepEqual(errors,[]);
    console.log('OK: órbita, mapa, continentes, relevo, minimapa, polos, longitude circular, reset, impacto, recuperação, congelamento e degelo sem erros JS.',output);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

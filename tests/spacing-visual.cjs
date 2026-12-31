'use strict';
const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const output=path.resolve(process.argv[2]||'dist/spacing');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const probe=`
  window.demo={
    audit:()=>{
      const text=ctx.fillText.bind(ctx),entries=[];
      ctx.fillText=(label,x,y)=>{
        const m=ctx.measureText(label);
        entries.push({left:x-m.actualBoundingBoxLeft-1,right:x+m.actualBoundingBoxRight+1,
          top:y-m.actualBoundingBoxAscent-1,bottom:y+m.actualBoundingBoxDescent+1});
        text(label,x,y);
      };
      let total=0;
      for(let i=0;i<96;i++){
        entries.length=0;
        state.selected=planets[i%9].id;
        state.yaw=i*TAU/32;
        state.pitch=i<32?0:i<64 ? .65 : 1.53;
        render();
        const focus=pickables.find(q=>q.p.id===state.selected);
        for(const [j,a] of entries.entries()){
          for(const b of entries.slice(0,j)){
            if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)throw Error('Nomes sobrepostos');
          }
          const dx=Math.max(a.left-focus.x,0,focus.x-a.right),dy=Math.max(a.top-focus.y,0,focus.y-a.bottom);
          if(Math.hypot(dx,dy)<focus.r)throw Error('Nome sobre o foco');
        }
        total+=entries.length;
      }
      ctx.fillText=text;
      return total;
    },
    verifyFocus:()=>{
      const active=pickables.find(q=>q.p===earth),front=pickables.find(q=>q.p.id==='jupiter');
      const sample=()=>Array.from(ctx.getImageData(canvas.width/2,canvas.height*.48,1,1).data);
      const actual=sample();
      drawPlanet(active);
      const expected=sample();
      return {alpha:front.opacity,delta:Math.max(...expected.map((n,i)=>Math.abs(n-actual[i]))),
        hit:selectUnder(active.x,active.y).id};
    },
    display:()=>[canvas,$('mini')].filter(c=>!c.hidden).map(c=>({
      buffer:[c.width,c.height],expected:[Math.round(c.clientWidth*devicePixelRatio),Math.round(c.clientHeight*devicePixelRatio)],
      smoothing:c.getContext('2d').imageSmoothingEnabled
    })),
    reset:()=>{startSimulation();setRate(0,true);restoreOrbits();state.time=0n;drawFrame(0)},
    front:()=>{
      focus(earth);
      for(let i=0;i<30;i++)drawFrame(.1);
      const j=planets[5];
      state.pitch=0;
      state.yaw=Math.atan2(j.pos.x-earth.pos.x,j.pos.z-earth.pos.z);
      drawFrame(0);
    },
    prepare:()=>{focus(earth);$('movePlanet').click();drawFrame(0)},
    point:r=>[canvas.clientWidth*(.5+r*baseScale/W),canvas.clientHeight*.48],
    orbit:()=>earth.track.a,
    dims:()=>[canvas.width,canvas.height,canvas.clientWidth,canvas.clientHeight],
    center:()=>Array.from(ctx.getImageData(canvas.width/2,canvas.height*.48,1,1).data)
  };
`;
async function run(){
  fs.mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setContent(source.replace('  resize();startSimulation();',probe+'  resize();startSimulation();'));
    const shot=async name=>{await page.waitForTimeout(100);await page.screenshot({path:path.join(output,name+'.png')})};
    await page.evaluate(()=>demo.reset());
    await shot('sistema');
    console.log('Canvas e janela',await page.evaluate(()=>demo.dims()));
    await page.evaluate(()=>demo.front());
    await shot('foco');
    const proof=await page.evaluate(()=>demo.verifyFocus());
    assert(proof.alpha<.1&&proof.hit==='earth'&&proof.delta<24,JSON.stringify(proof));
    console.log('Foco preservado',proof);
    console.log('Centro do foco',await page.evaluate(()=>demo.center()));
    await page.evaluate(()=>{demo.reset();demo.prepare()});
    const target=await page.evaluate(()=>demo.point(327));
    await page.mouse.move(...target);
    await shot('conflito');
    console.log(await page.locator('#moveInfo').innerText());
    await page.mouse.click(...target);
    console.log('Terra após tentativa',await page.evaluate(()=>demo.orbit()));
    assert.equal(await page.evaluate(()=>demo.orbit()),184);
    assert.match(await page.locator('#moveHelp').innerText(),/Júpiter/);
    assert(await page.locator('#placement').isVisible());
    await page.keyboard.press('Escape');
    await page.close();
    for(const ratio of [1,1.25,2]){
      const test=await browser.newPage({viewport:{width:1000,height:700},deviceScaleFactor:ratio});
      test.on('pageerror',e=>errors.push(e.message));
      await test.setContent(source.replace('  resize();startSimulation();',probe+'  resize();startSimulation();'));
      await test.evaluate(()=>demo.reset());
      const check=async()=>{
        for(const c of await test.evaluate(()=>demo.display())){
          assert.deepEqual(c.buffer,c.expected);
          assert(!c.smoothing);
        }
      };
      await check();
      const labels=await test.evaluate(()=>demo.audit());
      assert(labels>400);
      console.log('DPR',ratio,'nomes em 96 orientações',labels);
      await test.evaluate(()=>{demo.reset();demo.prepare()});
      await test.mouse.click(...await test.evaluate(()=>demo.point(200)));
      const radius=await test.evaluate(()=>demo.orbit());
      assert(Math.abs(radius-200)<2);
      await test.click('#undoOrbit');
      assert.equal(await test.evaluate(()=>demo.orbit()),184);
      await test.click('[data-body="earth"]');
      await test.click('#surface');
      await test.locator('#mini').waitFor();
      await check();
      const rect=await test.locator('#space').boundingBox();
      await test.click('#people');
      const pos=await test.locator('#mini').evaluate(c=>{
        const r=c.getBoundingClientRect();
        return [r.left+c.clientLeft+c.clientWidth*124/360,r.top+c.clientTop+c.clientHeight*102/180];
      });
      await test.mouse.click(...pos);
      await test.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2);
      await test.waitForFunction(()=>document.querySelector('#population').innerText.includes('10 hab.'));
      await test.keyboard.press('Escape');
      await test.waitForFunction(()=>document.querySelector('#mini').hidden);
      await check();
      await test.close();
    }
    console.log('OK: bloqueio, foco, nomes, órbita, superfície, minimapa e ponteiro nas três escalas.');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

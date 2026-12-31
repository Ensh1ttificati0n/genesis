'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const dir=path.resolve(process.argv[2]||'dist/camera');
const probe=`
  resize();startSimulation();setRate(0,true);
  const original=canvas;
  window.eye={
    point(lon,lat){
      state.yaw+=lon*TAU/360-earthAngle();
      state.pitch=-lat*TAU/360;
      drawFrame(.01);
    },
    frame(n,x,y){
      for(let i=0;i<n;i++)drawFrame(1/30);
      const point=globePoint(x,y);
      const rect=canvas.getBoundingClientRect();
      const pixel=ctx.getImageData(Math.floor(canvas.width*x),Math.floor(canvas.height*y),1,1).data;
      return {earth:state.selected===earth.id,selected:state.selected,zoom:state.zoom,local:view.zoom,
        phase:descent(),ground:view.active,year:String(state.time),live:!!globe,opacity:pixel[3],
        lon:point?.lon,lat:point?.lat,center:view.x,row:view.y,cell:screenIndex(x*innerWidth,y*innerHeight),
        first:point&&geoIndex(point.lon*360/TAU,point.lat*360/TAU),
        full:original===$('space')&&rect.width===innerWidth&&rect.height===innerHeight&&
          canvas.width===Math.round(innerWidth*devicePixelRatio)&&canvas.height===Math.round(innerHeight*devicePixelRatio)};
    },
    wheel(delta,x,y){
      canvas.dispatchEvent(new WheelEvent('wheel',{clientX:innerWidth*x,clientY:innerHeight*y,deltaY:delta,cancelable:true}));
    },
    orbit(){return JSON.stringify(planets.map(p=>[p.track,p.pos]))}
  };`;
const html=source.replace('  resize();startSimulation();raf=requestAnimationFrame(loop);',probe);
async function run(){
  fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    for(const fallback of [false,true]){
      const page=await browser.newPage({viewport:{width:1200,height:760},deviceScaleFactor:fallback?1.25:1});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.setContent(fallback?html.replace(probe,'window.WebGL2RenderingContext=undefined;'+probe):html);
      const click=selector=>page.locator(selector).click();
      const shot=name=>page.screenshot({path:path.join(dir,(fallback?'canvas-':'')+name+'.png')});
      const frame=async(n=1,x=.55,y=.425)=>{
        const f=await page.evaluate(args=>eye.frame(...args),[n,x,y]);
        assert(f.full&&f.opacity===255&&f.live!==fallback,JSON.stringify(f));
        assert.equal(f.year,'0');
        return f;
      };
      const wheel=(delta,x=.55,y=.425)=>page.evaluate(args=>eye.wheel(...args),[delta,x,y]);
      const orbit=await page.evaluate(()=>eye.orbit());
      await frame();await shot('01-sistema');
      await click('[data-body=earth]');await frame(36);
      await page.evaluate(()=>eye.point(38,8));
      const initial=await frame();
      await shot('02-terra');
      await wheel(-240);await wheel(-240);
      const midway=await frame(5);
      assert(midway.phase>0&&midway.phase<1);
      await wheel(240);await wheel(240);
      assert((await frame(2)).zoom<midway.zoom);
      await frame(32);
      let last=await frame();
      const phases=new Set();
      for(let i=0;i<8;i++){
        await wheel(-160);
        for(let j=0;j<6;j++){
          const f=await frame();
          assert(f.zoom>=last.zoom&&f.zoom/last.zoom<=Math.exp(.201));
          assert(Math.abs(f.lon-initial.lon)<.0001&&Math.abs(f.lat-initial.lat)<.0001,JSON.stringify([initial,f]));
          const step=Math.floor(f.phase*4);
          if(!phases.has(step)&&step>0&&step<4)await shot('0'+(step+2)+'-descida');
          phases.add(step);
          last=f;
        }
      }
      const landed=await frame(30);
      assert.equal(phases.size,5);
      assert(landed.ground&&landed.phase===1);
      assert.equal(landed.cell,initial.first);
      await shot('06-terreno');
      for(let i=0;i<6;i++)await wheel(-200);
      assert.equal((await frame(36)).local,64);
      await shot('07-detalhe');
      await page.keyboard.press('Escape');
      const ascending=await frame(16);
      assert(ascending.phase>0&&ascending.phase<1);
      const home=await frame(60);
      assert(!home.ground&&home.earth&&home.phase===0);
      await page.evaluate(()=>eye.point(179.9,0));
      await click('#surface');await frame(6);
      await page.setViewportSize({width:744,height:501});
      await page.waitForFunction(()=>space.clientWidth===744);
      const before=await frame(54);
      assert(before.ground&&before.center>1023);
      await page.keyboard.press('ArrowRight');
      assert((await frame()).center<1);
      await page.keyboard.press('ArrowLeft');assert((await frame()).center>1023);
      await click('#mini');
      for(const lat of [-88,88]){
        await click('#surface');await frame(60);
        await page.evaluate(v=>eye.point(0,v),lat);
        await click('#surface');const pole=await frame(55);
        assert(pole.ground&&(lat>0?pole.row<16:pole.row>496),JSON.stringify(pole));
      }
      for(let i=0;i<12;i++)await wheel(240,.5,.5);
      const system=await frame(85);
      assert(!system.ground&&system.selected===null&&system.zoom<1);
      assert.equal(await page.evaluate(()=>eye.orbit()),orbit);
      await click('[data-body=earth]');await frame(32);
      await click('#surface');await frame(5);
      await click('#reset');await click('#confirmReset');
      const reset=await frame();
      assert.equal(reset.zoom,1);assert.equal(reset.selected,null);
      assert.deepEqual(errors,[]);
      console.log('OK',fallback?'Canvas DPR 1,25':'WebGL2 DPR 1','— mesma célula',landed.cell,'na ida, percurso reversível, zoom 64×, polos, antimeridiano, janela compacta, órbitas, pausa e reinício.');
      await page.close();
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
const {_electron}=require('playwright-core');
const path=require('node:path'),assert=require('node:assert/strict');
async function run(){
  const root=path.resolve(__dirname,'..');
  const env={...process.env};
  delete env.GH_TOKEN;delete env.GITHUB_TOKEN;
  const binary=process.env.GENESIS_EXE;
  const app=await _electron.launch({executablePath:binary||require('electron'),args:binary?[]:[root],cwd:root,env});
  try{
    const launcher=await app.firstWindow(),opened=app.waitForEvent('window');
    await app.context().addInitScript(()=>{
      const raf=window.requestAnimationFrame.bind(window);
      const stats=window.samples={active:false,cpu:[],gpu:[],pending:[],invalid:0};
      window.requestAnimationFrame=fn=>fn.name!=='loop'?raf(fn):raf(stamp=>{
        if(!stats.active)return fn(stamp);
        const start=performance.now();
        fn(stamp);
        stats.cpu.push(performance.now()-start);
      });
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        const gl=original.call(this,type,...args);
        if(type!=='webgl2'||!gl||stats.renderer)return gl;
        const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
        const info=gl.getExtension('WEBGL_debug_renderer_info');
        stats.renderer=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'não identificado';
        if(!ext)return gl;
        const draw=gl.drawArrays.bind(gl);
        gl.drawArrays=(...args)=>{
          if(!stats.active)return draw(...args);
          const query=gl.createQuery();
          gl.beginQuery(ext.TIME_ELAPSED_EXT,query);
          draw(...args);
          gl.endQuery(ext.TIME_ELAPSED_EXT);
          stats.pending.push({query,frame:stats.cpu.length});
        };
        stats.poll=()=>{
          if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
            stats.invalid+=stats.pending.length;
            for(const q of stats.pending)gl.deleteQuery(q.query);
            stats.pending.length=0;
          }
          while(stats.pending.length&&gl.getQueryParameter(stats.pending[0].query,gl.QUERY_RESULT_AVAILABLE)){
            const {query,frame}=stats.pending.shift();
            stats.gpu[frame]=(stats.gpu[frame]||0)+gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6;
            gl.deleteQuery(query);
          }
        };
        return gl;
      };
    });
    await launcher.click('#play:enabled');
    const page=await opened;
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.waitForSelector('#space');
    await app.evaluate(({BrowserWindow})=>{
      const w=BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('/index.html'));
      w.show();w.focus();
    });
    await page.bringToFront();
    const dim=await page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,buffer:[space.width,space.height]}));
    console.log('Electron',await app.evaluate(()=>process.versions.electron),dim);
    const ids=process.argv.slice(2);
    for(const id of ids.length?ids:['sistema','earth','mercury','venus','mars','jupiter','saturn','uranus','neptune','sun']){
      if(id!=='sistema')await page.click('[data-body="'+id+'"]');
      await page.waitForTimeout(1100);
      await page.evaluate(()=>document.querySelector('#space').addEventListener('pointerdown',e=>window.dragId=e.pointerId,{once:true}));
      await page.mouse.move(dim.width/2,dim.height*.48);
      await page.mouse.down();
      const sample=await page.evaluate(async()=>{
        const canvas=document.querySelector('#space');
        const times=[];
        let last;
        for(let i=0;i<=420;i++){
          const stamp=await new Promise(requestAnimationFrame);
          if(document.hidden||!document.hasFocus())throw Error('Jogo perdeu o foco');
          if(i===60)samples.active=true;
          if(i>60)times.push(stamp-last);
          if(samples.poll)samples.poll();
          last=stamp;
          canvas.dispatchEvent(new PointerEvent('pointermove',{pointerId:window.dragId,buttons:1,
            clientX:innerWidth*(.5+.34*Math.sin(i*Math.PI/90)),clientY:innerHeight*(.48+.15*Math.sin(i*Math.PI/180))}));
        }
        samples.active=false;
        for(let n=0;n<90&&samples.pending.length;n++){
          await new Promise(requestAnimationFrame);
          samples.poll();
        }
        function distribution(data){
          if(!data.length)return null;
          const list=data.slice().sort((a,b)=>a-b);
          const pct=p=>+list[Math.ceil(list.length*p)-1].toFixed(5);
          return {n:list.length,mean:+(list.reduce((a,b)=>a+b,0)/list.length).toFixed(5),median:pct(.5),p95:pct(.95)};
        }
        const result={renderer:samples.renderer,msJS:distribution(samples.cpu),msGPU:distribution(samples.gpu.filter(Number.isFinite)),
          msFrame:distribution(times),disjoint:samples.invalid,pending:samples.pending.length};
        samples.cpu.length=samples.gpu.length=samples.invalid=0;
        return result;
      });
      await page.mouse.up();
      const processKiB=await app.evaluate(({app,BrowserWindow})=>{
        const game=BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('/index.html'));
        const pid=game.webContents.getOSProcessId();
        return app.getAppMetrics().find(p=>p.pid===pid).memory.workingSetSize;
      });
      assert.equal(sample.msJS.n,360);
      assert(sample.renderer);
      assert.equal(sample.disjoint+sample.pending,0);
      if(!process.env.GENESIS_BASELINE)assert.equal(sample.msGPU?.n,360);
      console.log(id,JSON.stringify({...sample,rendererMiB:+(processKiB/1024).toFixed(2)}));
    }
    assert.deepEqual(errors,[]);
  }finally{await app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

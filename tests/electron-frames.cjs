'use strict';
const {_electron}=require('playwright-core');
const path=require('node:path'),assert=require('node:assert/strict');
async function run(){
  const root=path.resolve(__dirname,'..');
  const env={...process.env};
  delete env.GH_TOKEN;delete env.GITHUB_TOKEN;
  const app=await _electron.launch({executablePath:require('electron'),args:[root],cwd:root,env});
  try{
    const launcher=await app.firstWindow(),opened=app.waitForEvent('window');
    await launcher.click('#play:enabled');
    const page=await opened;
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.waitForSelector('#space');
    await page.bringToFront();
    const dim=await page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,buffer:[space.width,space.height]}));
    console.log('Electron',await app.evaluate(()=>process.versions.electron),dim);
    for(const id of ['sistema','earth']){
      if(id==='earth')await page.click('[data-body="earth"]');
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
          if(i>60)times.push(stamp-last);
          last=stamp;
          canvas.dispatchEvent(new PointerEvent('pointermove',{pointerId:window.dragId,buttons:1,
            clientX:innerWidth*(.5+.34*Math.sin(i*Math.PI/90)),clientY:innerHeight*(.48+.15*Math.sin(i*Math.PI/180))}));
        }
        const sum=times.reduce((a,b)=>a+b,0);
        times.sort((a,b)=>a-b);
        const pct=f=>+times[Math.ceil(times.length*f)-1].toFixed(2);
        return {frames:times.length,meanMs:+(sum/times.length).toFixed(3),medianMs:pct(.5),p95Ms:pct(.95),maxMs:pct(1),fps:+(times.length*1000/sum).toFixed(1)};
      });
      await page.mouse.up();
      const processKiB=await app.evaluate(({app,BrowserWindow})=>{
        const game=BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('/index.html'));
        const pid=game.webContents.getOSProcessId();
        return app.getAppMetrics().find(p=>p.pid===pid).memory.workingSetSize;
      });
      console.log(id,JSON.stringify({...sample,rendererMiB:+(processKiB/1024).toFixed(2)}));
    }
    assert.deepEqual(errors,[]);
  }finally{await app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

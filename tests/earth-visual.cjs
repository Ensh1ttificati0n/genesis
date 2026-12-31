'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const dir=path.resolve(process.argv[2]||'dist/earth');
const probe=`
  resize();startSimulation();setRate(0,true);restoreOrbits();
  const camera=.75;
  const zero=(camera/TAU+geo.meridian/360)*48;
  const item={p:earth,x:W/2,y:H/2,r:W*4/9};
  function frame(seconds,latitude,yaw=camera){
    state.pitch=-latitude*TAU/360;
    state.yaw=yaw;
    earthSeconds=seconds;
    drawBackground();
    drawPlanet(item);
  }
  window.terra={
    status:()=>({gl:!!globe,failed:globeFailed,seconds:earthSeconds}),
    show:(lon,lat)=>{
      frame(zero+wrap(-lon,360)/360*48,lat);
      return canvas.toDataURL();
    },
    movie:t=>{
      frame(zero+48*t,12*Math.sin(t*TAU));
      return canvas.toDataURL();
    },
    play:()=>{
      startSimulation();focus(earth);setRate(0,true);
      for(let i=0;i<25;i++)drawFrame(.1);
      return canvas.toDataURL();
    },
    validate:()=>{
      function sample(){
        const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        return data;
      }
      function compare(a,b){
        let diff=0;
        for(let i=0;i<a.length;i++)diff+=Math.abs(a[i]-b[i]);
        return diff/a.length;
      }
      frame(zero,0);const base=sample();
      frame(zero,0,camera+TAU);const seam=compare(base,sample());
      frame(zero+48,0);const drift=compare(base,sample());
      frame(zero+12,0);const quarter=compare(base,sample());
      frame(zero+24,0);const half=compare(base,sample());
      const pos=earth.pos;
      earth.pos={x:-pos.x,y:pos.y,z:-pos.z};frame(zero,0);
      const solar=compare(base,sample());
      earth.pos=pos;
      frame(camera*48/TAU,0);
      const aligned=earthOffset(.2,.3);
      frame(zero,0);
      const savedTime=state.time;
      last=clockNow()-100000;advanceTime();
      const paused=earthSeconds===zero&&state.time===savedTime;
      setRate(2,true);last=clockNow()-100000;advanceTime();
      const spins=earthSeconds>zero;
      startSimulation();setRate(0,true);restoreOrbits();
      const reset=earthSeconds===0;
      frame(zero,0);const clean=compare(base,sample());
      return {seam,drift,quarter,half,solar,paused,spins,reset,clean,aligned};
    },
    epoch:(year,life,lon,lat)=>{
      startSimulation();setRate(0,true);restoreOrbits();
      if(life)state.seedTime=0n;
      simulateUntil(BigInt(year)*unitsPerYear);
      frame(zero+wrap(-lon,360)/360*48,lat);
      return canvas.toDataURL();
    }
  };`;
const html=source.replace('  resize();startSimulation();raf=requestAnimationFrame(loop);',probe);
const png=url=>Buffer.from(url.split(',')[1],'base64');
async function geography(page){
  const debug=html.replace("const gl=surface.getContext('webgl2'", "const gl=window.earthGL=surface.getContext('webgl2'")
    .replace('out vec4 color;', 'out vec4 color; bool crater=false;bool iced=false;')
    .replace('sea=water&&!ice;', 'iced=ice;sea=water&&!ice;')
    .replace('if(r<=1.){','if(r<=1.){crater=true;')
    .replace('color=vec4(floor(clamp(rgb,0.,1.)*29.+.26+grain)/29.,1.);',
      'color=vec4(float(xy.x&255),float(xy.y&255),float((xy.x>>8)+4*(xy.y>>8)+(iced?8:0)+(crater?16:0)),255.)/255.;')
    .replace('window.terra={',`window.checkCells=()=>{
      const gl=earthGL,pixel=new Uint8Array(352*352*4);
      let total=0,exact=0,maxError=0,iceErrors=0,craterErrors=0,impacts=0;
      const samples=[];
      for(const [year,lon,lat] of [[0,0,0],[0,90,0],[0,180,0],[0,270,0],[0,0,90],[0,0,-90],[1500000,-150,45],[4500000,-150,45],[8900000,-7,17]]){
        terra.epoch(year,false,lon,lat);
        gl.readPixels(0,0,352,352,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        const marks=state.sky.worlds.earth.marks.flatMap(hit=>points(hit).map(([x,y])=>({
          ...locate(diskIndex(x,y)),r:4+Math.round(hit.energy*.14)
        })));
        let ice=0;
        const pitch=-lat*TAU/360,cp=Math.cos(pitch),sp=Math.sin(pitch);
        for(let j=17;j<335;j+=3)for(let i=17;i<335;i+=3){
          const x=(i+.5-176)/160,y=(j+.5-176)/160;
          if(x*x+y*y>=.998)continue;
          const z=Math.sqrt(1-x*x-y*y);
          const ref=locate(geoIndex(lon+Math.atan2(x,y*sp+z*cp)*360/TAU,Math.asin(y*cp-z*sp)*360/TAU));
          const off=(j*352+i)*4,flags=pixel[off+2];
          const gx=pixel[off]+256*(flags&3),gy=pixel[off+1]+256*((flags>>2)&1);
          const dx=Math.abs(gx-ref.x),dy=Math.abs(gy-ref.y);
          if(!dx&&!dy)exact++;
          maxError=Math.max(maxError,Math.min(dx,1024-dx),dy);
          total++;
          if(!!(flags&8)!==frozen(gy*1024+gx,state.climate.shift))iceErrors++;
          if(flags&8)ice++;
          const hit=marks.some(m=>Math.hypot(Math.min(Math.abs(gx-m.x),1024-Math.abs(gx-m.x)),gy-m.y)<=m.r);
          if(!!(flags&16)!==hit)craterErrors++;
          if(hit)impacts++;
        }
        samples.push(ice);
      }
      return {total,exact,maxError,iceErrors,craterErrors,impacts,cold:samples[6],warm:samples[7]};
    };window.terra={`);
  await page.setContent(debug);
  const audit=await page.evaluate(()=>checkCells());
  console.log('Amostras na GPU',audit);
  assert(audit.exact/audit.total>.999&&audit.maxError<=1);
  assert(audit.iceErrors===0&&audit.cold>audit.warm);
  assert(audit.craterErrors===0&&audit.impacts>0);
}
async function run(){
  fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1080,height:1080}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='warning')console.log(m.text())});
    await page.setContent(html);
    assert((await page.evaluate(()=>terra.status())).gl,'WebGL2 indisponível');
    const results=await page.evaluate(()=>terra.validate());
    console.log(results);
    assert(results.seam<.05&&results.clean<.05);
    assert(results.drift>.2&&results.quarter>4&&results.half>4&&results.solar>15);
    assert(Math.abs(results.aligned.x-.2)<.004&&Math.abs(results.aligned.y-.3)<.004);
    assert(results.paused&&results.spins&&results.reset);
    for(const [name,lon,lat] of [['000',0,0],['090',90,0],['180',180,0],['270',270,0],['norte',0,90],['sul',0,-90]]){
      const data=await page.evaluate(([lon,lat])=>terra.show(lon,lat),[lon,lat]);
      fs.writeFileSync(path.join(dir,name+'.png'),png(data));
    }
    if(process.env.GENESIS_FFMPEG){
      const video=spawn(process.env.GENESIS_FFMPEG,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','png','-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,'Terra-360.mp4')],{stdio:['pipe','ignore','inherit']});
      const ended=once(video,'close');
      for(let i=0;i<720;i++){
        const data=png(await page.evaluate(t=>terra.movie(t),i/720));
        if(!video.stdin.write(data))await once(video.stdin,'drain');
      }
      video.stdin.end();assert.equal((await ended)[0],0);
      console.log('OK: 720 quadros em 1080 × 1080, 60 fps.');
    }
    const epoch=async(year,life,lon,lat)=>png(await page.evaluate(args=>terra.epoch(...args),[year,life,lon,lat]));
    const cold=await epoch(1500000,false,-150,45),warm=await epoch(4500000,false,-150,45);
    assert(!cold.equals(warm));
    fs.writeFileSync(path.join(dir,'gelo.png'),cold);
    fs.writeFileSync(path.join(dir,'degelo.png'),warm);
    const blue=await epoch(5000000,false,0,0),green=await epoch(5000000,true,0,0);
    assert(!blue.equals(green));
    fs.writeFileSync(path.join(dir,'plancton.png'),green);
    fs.writeFileSync(path.join(dir,'cratera.png'),await epoch(8900000,false,-7,17));
    await geography(page);
    await page.setViewportSize({width:1440,height:900});
    await page.setContent(html);
    await page.evaluate(()=>terra.play());
    await page.screenshot({path:path.join(dir,'jogo.png')});
    await page.setContent(html.replace('  resize();startSimulation();setRate(0,true);restoreOrbits();',
      '  HTMLCanvasElement.prototype.getContext=new Proxy(HTMLCanvasElement.prototype.getContext,{apply(fn,c,args){return args[0]==="webgl2"?null:Reflect.apply(fn,c,args)}});resize();startSimulation();setRate(0,true);restoreOrbits();'));
    await page.evaluate(()=>terra.play());
    assert(!(await page.evaluate(()=>terra.status())).gl);
    await page.screenshot({path:path.join(dir,'reserva.png')});
    assert.deepEqual(errors,[]);
    console.log('OK: Terra WebGL2, giro completo, iluminação solar, rotação, nuvens, pausa, reinício, gelo, degelo, plâncton e reserva Canvas.');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

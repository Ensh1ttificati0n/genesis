'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const dir=path.resolve(process.argv[2]||'dist/planetas');
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const probe=`
  resize();startSimulation();setRate(0,true);restoreOrbits();
  function pose(i){
    const yaw=i===0?.3:i===3?.75:(i===7||i===2||i===4?-2.31:-.87)-planets[i].track.phase;
    const pitch=[.22,.28,.13,.05,-.24,.16,.22,-.31,-.17][i];
    const seconds=[6,20,9,(.75/TAU+geo.meridian/360)*48,5,.64,4,2,5.1][i];
    return {yaw,pitch,seconds};
  }
  function paint(i,opts={}){
    const p=planets[i],v={...pose(i),...opts};
    state.pitch=v.pitch;state.yaw=v.yaw;earthSeconds=v.seconds;
    const r=W*[.316,.435,.435,.435,.435,.435,.224,.266,.435][i];
    drawBackground();drawPlanet({p,x:W/2,y:H/2,r});
    return r;
  }
  window.gallery={
    ids:planets.map(p=>p.id),
    capture(i,opts){
      paint(i,opts);
      if(!globe||globeFailed)throw Error('Sem WebGL2: '+planets[i].name);
      return canvas.toDataURL();
    },
    verify(i){
      const p=planets[i],v=pose(i);
      ctx.getImageData(0,0,1,1);
      const r=paint(i);
      const sample=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
      const base=sample();
      function change(opts){
        paint(i,opts);
        const data=sample();
        let sum=0;
        for(let j=0;j<data.length;j+=4)sum+=Math.abs(base[j]-data[j])+Math.abs(base[j+1]-data[j+1])+Math.abs(base[j+2]-data[j+2]);
        return +(sum/(12*Math.PI*r*r)).toFixed(5);
      }
      const seam=change({yaw:v.yaw+TAU});
      const quarter=change({yaw:v.yaw+TAU/4});
      const spin=change({seconds:v.seconds+rotations[i]*.25});
      const wrap=change({seconds:v.seconds+5520});
      const pos=p.pos;
      p.pos={x:-pos.x,y:0,z:-pos.z};
      const sun=change({});
      p.pos=pos;
      const poles=[-1,1].map(sign=>{
        paint(i,{pitch:sign*Math.PI/2});
        return Array.from(ctx.getImageData(canvas.width/2,canvas.height/2,1,1).data).slice(0,3).reduce((a,b)=>a+b);
      });
      let impact=null;
      if(i){
        const marks=state.sky.worlds[p.id].marks;
        const hit={x:.17,y:-.17,energy:73,kind:'Asteroide',at:0n,end:900n,duration:900n};
        marks.push(hit);
        const opts={pitch:0,yaw:0,seconds:i===3?geo.meridian/360*48:0};
        paint(i,opts);
        const offset=impactOffset(p,hit.x,hit.y);
        const x=canvas.width/2+2*r*offset.x,y=canvas.height/2+2*r*offset.y;
        const pixel=()=>Array.from(ctx.getImageData(x,y,1,1).data);
        const damaged=pixel();
        marks.pop();
        paint(i,opts);
        const clean=pixel();
        paint(i,{...opts,yaw:Math.PI});
        impact={delta:Math.max(...clean.map((n,j)=>Math.abs(n-damaged[j]))),hidden:impactOffset(p,hit.x,hit.y).depth<0};
      }
      return {seam,quarter,spin,wrap,sun,poles,impact};
    },
    batch(){
      const results=[];
      for(const r of [11,32,40]){
        const items=planets.map((p,i)=>({p,x:W*(1+2*(i%3))/6,y:H*(1+2*Math.floor(i/3))/6,r,opacity:i===6?.58:1}));
        const pixels=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
        window.tiles=[];
        drawBackground();drawBodies(items);
        const grouped=pixels();
        drawBackground();
        for(const item of items)drawPlanet(item);
        const single=pixels();
        if(tiles.length!==18)throw Error('Passes WebGL incompletos');
        let mismatch=0,changed=0;
        for(let j=0;j<9;j++){
          const a=tiles[j],b=tiles[j+9];
          if(a.length!==b.length)throw Error('Resoluções divergentes');
          for(let k=0;k<a.length;k++)if(a[k]!==b[k])mismatch++;
        }
        for(let i=0;i<single.length;i+=4){
          if(grouped[i]!==single[i]||grouped[i+1]!==single[i+1]||grouped[i+2]!==single[i+2])changed++;
        }
        results.push({r,mismatch,changed});
      }
      window.tiles=null;
      return results;
    },
    reset(){
      startSimulation();setRate(0,true);restoreOrbits();
      return earthSeconds===0;
    },
    fallback(){
      drawFrame(0);
      return !globe&&globeFailed&&sprites.size===9;
    }
  };`;
const html=source.replace('  resize();startSimulation();raf=requestAnimationFrame(loop);',probe);
async function run(){
  fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1080,height:1080}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.text().includes('Sistema em Canvas'))console.log(m.text())});
    await page.setContent(html);
    const ids=await page.evaluate(()=>gallery.ids);
    assert.equal(ids.length,9);
    for(const [i,id] of ids.entries()){
      const photo=await page.evaluate(i=>gallery.capture(i),i);
      fs.writeFileSync(path.join(dir,id+'.png'),Buffer.from(photo.split(',')[1],'base64'));
    }
    await page.setViewportSize({width:480,height:480});
    await page.setContent(html);
    for(const [i,id] of ids.entries()){
      const result=await page.evaluate(i=>gallery.verify(i),i);
      console.log(id,JSON.stringify(result));
      assert(result.seam<.05&&result.wrap<.05);
      assert(result.quarter>2&&result.spin>.5);
      assert(result.poles.every(l=>l>40));
      if(i){
        assert(result.sun>14);
        assert(result.impact.hidden&&result.impact.delta>5);
      }else assert(result.sun<.05);
    }
    assert(await page.evaluate(()=>gallery.reset()));
    await page.setContent(html.replace('gl.drawArrays(gl.TRIANGLES,0,3);',`gl.drawArrays(gl.TRIANGLES,0,3);
      if(window.tiles){
        const pixel=new Uint8Array(size*size*4);
        gl.readPixels(left,bottom,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        tiles.push(pixel);
      }`));
    const batch=await page.evaluate(()=>gallery.batch());
    console.log('Agrupamento, canais divergentes no WebGL e pixels diferentes no Canvas',batch);
    assert(batch.every(({mismatch,changed})=>mismatch===0&&changed<480*480*.001));
    const rings=html.replace("const gl=surface.getContext('webgl2'", "const gl=window.ringGL=surface.getContext('webgl2'")
      .replace('float light=dot(sun.xy,uv/max(d,.001));','return vec4(band.a,0.,0.,1.);float light=0.;')
      .replace('window.gallery={',`window.readRings=(i,sign)=>{
        paint(i,i===6?{yaw:0,pitch:sign*.36}:{yaw:sign*.33,pitch:0});
        const m=planetPose(i),x=m[1],y=m[4],k=m[7],len=Math.hypot(x,y);
        const gl=ringGL,buffer=new Uint8Array(4);
        const center=Math.ceil(160*ringScale(planets[i])),radius=center/ringScale(planets[i]);
        function alpha(u,v){
          gl.readPixels(Math.floor(center+radius*u),Math.floor(center+radius*v),1,1,gl.RGBA,gl.UNSIGNED_BYTE,buffer);
          return buffer[0];
        }
        const r=i===6?1.55:1.558;
        const along=(a,b)=>alpha((a*x-b*y)/len,(a*y+b*x)/len);
        return {near:along(-k*r,0),far:along(k*r,0),outer:along(0,r),gap:along(0,i===6?1.79:1.62)};
      };window.gallery={`);
    await page.setContent(rings);
    for(const i of [6,7])for(const sign of [-1,1]){
      const test=await page.evaluate(args=>readRings(...args),[i,sign]);
      console.log(ids[i],sign,test);
      assert(test.near>60&&test.far===0&&test.outer>60&&test.gap===0);
    }
    await page.setContent(html.replace(probe,'  const original=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(t,...args){return t==="webgl2"?null:original.call(this,t,...args)};'+probe));
    assert(await page.evaluate(()=>gallery.fallback()));
    assert.deepEqual(errors,[]);
    console.log('OK: nove corpos, giro, polos, iluminação, impactos, reinício e reserva Canvas.');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

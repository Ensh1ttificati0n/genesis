'use strict';
const { _electron: electron } = require('playwright-core');
const path = require('node:path');
const assert = require('node:assert/strict');
const pkg = require('../package.json');

async function test() {
  const [mode, file, from] = process.argv.slice(2);
  assert.ok(['offline','current','upgrade'].includes(mode));
  const legacy = mode === 'upgrade' && from === '0.1.4';
  const env = { ...process.env };
  if (!legacy) {
    for (const key of Object.keys(env)) if (/^(GH_TOKEN|GITHUB_TOKEN)$/i.test(key)) delete env[key];
  }
  const args = ['--disable-gpu'];
  if (mode === 'offline') args.push('--host-resolver-rules=MAP * ~NOTFOUND');
  const app = await electron.launch({ executablePath: path.resolve(file), env, args });
  let exited = false;
  app.once('close', () => { exited = true; });
  try {
    if (!legacy) {
      assert(await app.evaluate(() => !process.env.GH_TOKEN && !process.env.GITHUB_TOKEN));
      console.log('OK: launcher sem GH_TOKEN e GITHUB_TOKEN.');
    }
    const page = await app.firstWindow();
    const expected = mode === 'upgrade' ? from : pkg.version;
    await page.locator('#play:enabled').waitFor();
    assert.equal(await page.locator('#version').innerText(), 'ALPHA · v' + expected);
    const feed = pkg.build.publish[0];
    assert.equal(await page.locator('#repo').innerText(), feed.owner + '/' + feed.repo);
    async function phase(wanted, timeout = 45000) {
      await page.waitForFunction(value => [value, 'error'].includes(document.querySelector('#status').dataset.phase), wanted, { timeout });
      assert.equal(await page.locator('#status').getAttribute('data-phase'), wanted, await page.locator('#status').innerText());
      console.log('OK: v' + expected, wanted);
    }
    if (mode === 'upgrade') {
      await phase('available');
      assert.equal(await page.locator('#updateVersion').textContent(), 'Disponível: v' + pkg.version);
      assert((await page.locator('#news').innerText()).includes('v' + pkg.version));
      await page.locator('#update').click();
      await phase('downloaded', 180000);
      assert.equal(await page.locator('#update').innerText(), 'Instalar e reiniciar');
      const closed = app.waitForEvent('close', { timeout: 120000 });
      await page.locator('#update').click();
      await closed;
      return;
    }
    if (mode === 'offline') {
      await phase('error');
      assert.match(await page.locator('#status').innerText(), /jogar offline/);
      assert(await page.locator('#check').isEnabled());
    } else {
      await phase('current');
    }
    assert(await page.locator('#update').isHidden());
    const opened = app.waitForEvent('window');
    await page.locator('#play').click();
    const game = await opened;
    const errors=[];
    game.on('pageerror',error=>errors.push(error.message));
    await game.locator('#space').waitFor();
    assert.equal(await game.locator('#bodies button').count(), 9);
    await game.locator('[data-body="earth"]').click();
    await game.locator('#spark').click();
    await game.locator('#speed').press('End');
    await game.waitForFunction(() => Number(document.querySelector('#lifeState').dataset.life) > 0);
    await game.locator('#reset').click();
    const dialog = game.getByRole('dialog');
    await dialog.waitFor();
    assert.equal(await game.evaluate(() => document.activeElement.id), 'cancelReset');
    const frozen = await game.locator('#year').textContent();
    await game.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    assert.equal(await game.locator('#bodyName').textContent(), 'Terra');
    await game.waitForFunction(value => document.querySelector('#year').textContent !== value, frozen);
    await game.locator('#pause').click();
    await game.locator('#reset').click();
    await game.locator('#cancelReset').click();
    assert.equal(await game.locator('#rate').textContent(), 'Pausado');
    await game.locator('#reset').click();
    await game.locator('#confirmReset').click();
    assert.equal(await game.locator('#bodyName').textContent(), 'Sistema Solar');
    assert.equal(await game.locator('#year').textContent(), 'Ano 0');
    assert.equal(await game.locator('#rate').textContent(), '1 ano/s');
    await game.locator('[data-body="earth"]').click();
    await game.locator('#spark').waitFor();
    console.log('OK: confirmação, Esc, cancelamento em pausa, ano zero e nova faísca.');
    await game.locator('#pause').click();
    await game.locator('#movePlanet').click();
    await game.locator('#placement').waitFor();
    const paused=await game.locator('#year').textContent();
    await game.keyboard.down('Shift');
    const field=await game.locator('#space').boundingBox();
    const scale=Math.min(field.width/1370,field.height/1410);
    await game.mouse.move(field.width/2+200*scale,field.height*.48,{steps:5});
    await game.mouse.down();
    assert.match(await game.locator('#moveInfo').textContent(),/Terra · Elíptica/);
    await game.mouse.up();
    await game.keyboard.up('Shift');
    await game.locator('#undoOrbit').click();
    assert.equal(await game.locator('#year').textContent(),paused);
    await game.locator('[data-body="earth"]').click();
    console.log('OK: reposicionamento da Terra, elipse, pausa e restauração da órbita.');
    const surface=game.locator('#surface');
    const year=await game.locator('#year').innerText();
    await surface.click();
    await game.locator('#mini').waitFor();
    const map=game.locator('#space');
    const frame=()=>map.evaluate(canvas=>canvas.toDataURL());
    const before=await frame();
    const initialZoom=parseFloat(await game.locator('#zoomLabel').innerText());
    await game.mouse.move(520,320);
    await game.mouse.wheel(0,-160);
    await game.waitForFunction(z=>parseFloat(document.querySelector('#zoomLabel').innerText)>z*2,initialZoom);
    await game.locator('#mini').click({position:{x:78,y:45}});
    await game.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const enlarged=await frame();
    assert.ok(enlarged!==before);
    await game.mouse.move(520,320);
    await game.mouse.down();
    await game.mouse.move(420,300,{steps:5});
    await game.mouse.up();
    await game.waitForFunction(img=>document.querySelector('#space').toDataURL()!==img,enlarged);
    await game.keyboard.press('Escape');
    await game.locator('#mini').waitFor({state:'hidden'});
    assert.equal(await game.locator('#bodyName').innerText(),'Terra');
    await surface.click();
    await game.locator('#mini').waitFor();
    assert.equal(await game.locator('#year').innerText(),year);
    await game.locator('#spark').click();
    await game.locator('#speed').press('End');
    await game.waitForFunction(()=>document.querySelector('#lifeState').dataset.life==='1');
    await game.waitForFunction(()=>document.querySelector('#conditions').textContent.includes('Luz'));
    await game.locator('#pause').click();
    assert.ok(Number(await game.locator('#lifeState').getAttribute('data-life'))<0.5);
    assert.ok(await game.locator('#mini').isVisible());
    await surface.click();
    assert.equal(await game.locator('#bodyName').innerText(),'Terra');
    assert.ok(Number(await game.locator('#lifeState').getAttribute('data-life'))<0.5);
    console.log('OK: entrada, zoom, arrasto, saída, reentrada e impacto na superfície.');
    await game.locator('#showJournal').click();
    const impact=game.locator('.entry').filter({hasText:'Asteroide · Terra'}).first();
    assert.match(await impact.textContent(),/100% para 25%/);
    await impact.click();
    assert.equal(await game.locator('#bodyName').textContent(),'Terra');
    await game.locator('#pause').click();
    await game.waitForFunction(()=>document.querySelector('#lifeState').dataset.life==='1');
    assert.match(await game.locator('#conditions').textContent(),/dissipada/);
    console.log('OK: impacto de asteroide, plâncton 100% → 25% → 100%, histórico e recuperação.');
    assert.deepEqual(errors,[]);
    await game.close();
    console.log('OK: jogo, Canvas, nove corpos e retorno ao launcher.');
  } finally {
    if (!exited) await app.close();
  }
}
test().catch(error => { console.error(error); process.exitCode = 1; });

'use strict';
const { _electron: electron } = require('playwright-core');
const path = require('node:path');
const assert = require('node:assert/strict');
const pkg = require('../package.json');

async function test() {
  const [mode, file, from] = process.argv.slice(2);
  assert.ok(['offline','current','upgrade'].includes(mode));
  const env = { ...process.env };
  if (mode === 'offline') {
    delete env.GH_TOKEN;
    delete env.GITHUB_TOKEN;
  }
  const app = await electron.launch({ executablePath: path.resolve(file), env, args: ['--disable-gpu'] });
  let exited = false;
  app.once('close', () => { exited = true; });
  try {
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
      await page.locator('#update').click();
      await phase('downloaded', 180000);
      const closed = app.waitForEvent('close', { timeout: 120000 });
      await page.locator('#update').click();
      await closed;
      return;
    }
    await phase(mode === 'offline' && feed.private ? 'private' : 'current');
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
    const surface=game.locator('#surface');
    const year=await game.locator('#year').innerText();
    await surface.click();
    await game.locator('#mini').waitFor();
    const map=game.locator('#space');
    const frame=()=>map.evaluate(canvas=>canvas.toDataURL());
    const before=await frame();
    await game.mouse.move(520,320);
    await game.mouse.wheel(0,-160);
    await game.waitForFunction(()=>parseFloat(document.querySelector('#zoomLabel').innerText)>2);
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

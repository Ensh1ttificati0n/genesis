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
    await game.locator('#space').waitFor();
    assert.equal(await game.locator('#bodies button').count(), 9);
    await game.close();
    console.log('OK: jogo, Canvas, nove corpos e retorno ao launcher.');
  } finally {
    if (!exited) await app.close();
  }
}
test().catch(error => { console.error(error); process.exitCode = 1; });

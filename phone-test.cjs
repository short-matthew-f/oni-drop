// Run after node build.mjs with Playwright on NODE_PATH. CHROME can override the browser.
'use strict';
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function check(browser) {
  const portrait = {width:390, height:844}, landscape = {width:844, height:390};
  const page = await browser.newPage({viewport:portrait, isMobile:true, hasTouch:true, deviceScaleFactor:2});
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error); });
  await page.goto(pathToFileURL(join(__dirname, '_site/index.html')).href);
  console.log('Phone test ·', await page.locator('html').getAttribute('data-release'));

  const action = name => page.tap('[data-do="' + name + '"]');
  const position = async (selector, x=.5, y=.5) => {
    const rect = await page.locator(selector).boundingBox();
    return {x:rect.x + x*rect.width, y:rect.y + y*rect.height};
  };
  const point = (x,y) => position('#field', x/400, y/640);
  const tapBoard = async (x,y) => {
    const at = await point(x,y);
    await page.touchscreen.tap(at.x, at.y);
  };
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, at) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints:at ? [at] : []});
  const rotate = async size => {
    await page.setViewportSize(size);
    await page.waitForFunction(w => innerWidth === w &&
      field.width === Math.round(field.getBoundingClientRect().width * devicePixelRatio), size.width);
  };

  for (const [index,size,x] of [[2,portrait,48],[1,landscape,352],[0,portrait,48]]) {
    await rotate(size);
    await page.locator('.weapon').nth(index).tap();
    await tapBoard(x,205);
    assert.equal(await page.evaluate(() => p.weapon), index);
    assert.ok(Math.abs(await page.evaluate(() => aim) - x) < 3, 'Board aim after rotation');
  }
  // One thumb sweeps the board while the other switches weapons and fires Storm.
  const sweep = {...await point(201,305), id:1};
  const fingers = (type,...touchPoints) => cdp.send('Input.dispatchTouchEvent', {type,touchPoints});
  await fingers('touchStart',sweep);
  const secondThumb = async selector => {
    const at = {...await position(selector), id:2};
    await fingers('touchStart',sweep,at);
    await fingers('touchEnd',at);
  };
  await secondThumb('.weapon:nth-child(3)');
  assert.equal(await page.evaluate(() => p.weapon), 2, 'Switch weapons without lifting aim');
  await page.evaluate(() => { game.charge=100; });
  await secondThumb('#storm');
  assert.ok(await page.evaluate(() => game.charge < 100 && ptr !== null), 'Storm while aiming');
  await fingers('touchEnd');
  await page.tap('#pause');
  await action('help');
  await rotate(landscape);
  const help = page.locator('#sheet');
  assert.equal(await help.evaluate(el => el.scrollWidth <= el.clientWidth), true);
  assert.ok(await page.locator('.legend').first().evaluate(el => el.clientWidth > 180));
  await action('back');
  await rotate(portrait);
  const campaign = () => page.evaluate(() => ({aim, run:game.save(), book}));
  const before = await campaign();
  assert.equal(before.run.phase, 'live');
  const inView = async selector => {
    const bounds = await page.locator(selector).boundingBox();
    const dialog = await help.boundingBox();
    assert.ok(bounds.y >= dialog.y && bounds.y + bounds.height <= dialog.y + dialog.height, selector + ' clipped');
  };
  await action('hall');
  await action('view-3');
  await rotate(landscape);
  await inView('[data-do="trial"]');
  await rotate(portrait);
  for (const id of [3,2]) {
    await action('view-' + id);
    await action('trial');
    assert.equal(await page.evaluate(() => p.trial && p.path), id);
    await page.locator('.weapon').nth(2).tap();
    const untouched = async reason => assert.deepEqual(
      await page.evaluate(() => [game.phase, game.shots, game.towers.length, ptr, mode]),
      ['ready',0,0,null,''], reason);

    await touch('touchStart', await point(200,103));
    await rotate(landscape);
    await touch('touchEnd');
    await untouched('A rotation must cancel a held gesture');

    await touch('touchStart', await point(200,103));
    await touch('touchMove', await position('.weapon:first-child'));
    await touch('touchEnd');
    await untouched('Releasing over a control must cancel the gesture');

    await rotate(portrait);
    await tapBoard(200,103);
    if (id === 3) assert.deepEqual(await page.evaluate(() => game.towers.map(t => t.k)), [2]);
    else assert.ok(await page.evaluate(() => game.shots > 0), 'Next tap should launch a volley');
    await page.tap('#forge');
    assert.equal(await page.evaluate(() => mode), 'hall');
  }
  await action('back');
  assert.equal(await page.evaluate(() => mode), 'pause');
  assert.deepEqual(await campaign(), before, 'Trial changed a paused run');
  await page.tap('.gold[data-do="back"]');
  await page.waitForFunction(clock => !mode && game.clock > clock, before.run.clock);
  await page.tap('#forge');
  await action('bank');
  await rotate(landscape);
  await action('n24');
  await inView('.info');
  await inView('[data-do="retry"]');
  await action('map');
  await action('realm-6');
  await inView('.realmInfo');
  await inView('[data-do="latest"]');
  assert.deepEqual(errors, []);
  console.log('Rotation, two-thumb input, canceled gestures, mid-run trials and menus passed.');
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME});
  try { await check(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

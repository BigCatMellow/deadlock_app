// Opens the app in Chromium, plays through a match, then checks every screen fits.
//   npm i --no-save playwright && node tests/check.js [folder for screenshots]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), out = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(e ? '' : d); });
});

(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const problems = [];
  const open = async (w, h) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => problems.push('error: ' + e.message));
    p.on('response', (r) => r.status() >= 400 && problems.push('missing: ' + r.url()));
    p.on('request', (r) => r.url().startsWith(url) || problems.push('outside request: ' + r.url()));
    await p.goto(url);
    p.saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('deadlock-app-1')));
    p.tap = (name, exact = true) => p.getByRole('button', { name, exact }).last().click({ timeout: 4000 });
    return p;
  };
  // Nothing past the window edge, no text cut off sideways, no scroll bars.
  const fits = async (p, label) => {
    await p.waitForTimeout(40);
    const bad = await p.evaluate(() => {
      const r = [], app = document.querySelector('.app').getBoundingClientRect();
      for (const e of document.querySelectorAll('.app *')) {
        const b = e.getBoundingClientRect();
        if (e.matches('img,.he') || !b.width || (e.querySelector('img') && !e.textContent.trim())) continue; // art is cropped on purpose
        const text = e.textContent.trim().slice(0, 30);
        if (b.bottom > app.bottom + 1 || b.right > app.right + 1 || b.left < app.left - 1) r.push('outside: ' + text);
        if (e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflowY === 'auto') r.push('scrolls: ' + text);
        if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).display !== 'inline' && !e.querySelector('img,.he') && !e.matches('.nm')) r.push('too wide: ' + text);
      }
      // Siblings stacked in a column must not overlap.
      for (const c of document.querySelectorAll('.app div')) {
        if (getComputedStyle(c).flexDirection !== 'column' || getComputedStyle(c).display !== 'flex') continue;
        const k = [...c.children].filter((x) => getComputedStyle(x).position !== 'absolute').map((x) => x.getBoundingClientRect());
        for (let i = 1; i < k.length; i++) if (k[i].top < k[i - 1].bottom - 2) r.push('overlap: ' + c.children[i].textContent.trim().slice(0, 30));
        if (k.length && k[k.length - 1].bottom > c.getBoundingClientRect().bottom + 2) r.push('spills: ' + c.textContent.trim().slice(0, 30));
      }
      return [...new Set(r)].slice(0, 4);
    });
    if (bad.length) problems.push(label + ' ' + JSON.stringify(bad));
    if (out && !label.includes(' item ')) await p.screenshot({ path: path.join(out, label.replace(/\W+/g, '-') + '.png') });
  };

  // Play through
  const p = await open(1080, 1790);
  await fits(p, 'first run');
  await p.tap('Vyper');
  for (const n of ['Haze', 'Seven', 'Ivy', 'Abrams', 'Lash', 'Vindicta']) await p.tap(n);
  await p.tap('Done');
  let s = await p.saved();
  assert.equal(s.hero, 'vyper'); assert.equal(s.foes.length, 6);
  const first = s.build[0];
  const tiles = p.locator('.tile[aria-pressed]');
  const shown = await tiles.evaluateAll((l) => l.map((e) => [e.title, e.getAttribute('aria-label')]));
  const names = await p.evaluate((ids) => ids.map((i) => DLDATA.items.find((x) => x.id === i).n), s.build);
  assert.ok(names.every((n) => shown.some((x) => x[0] === n)), 'Match shows the whole build');
  for (const n of ['Haze', 'Seven', 'Ivy', 'Abrams', 'Lash', 'Vindicta']) assert.ok(shown.some((x) => /, against /.test(x[1]) && x[1].includes(n)), 'an item answers ' + n);
  assert.ok(shown.every((x) => names.includes(x[0]) || x[0] !== x[1]), 'every item outside the build says what it is for');
  await tiles.first().click();
  assert.deepEqual((await p.saved()).bought, [first]);
  await fits(p, 'bought');
  await tiles.first().click();
  assert.deepEqual((await p.saved()), s, 'a second click takes it back');
  await p.tap('Haze'); await p.tap('Remove enemy');
  assert.equal((await p.saved()).foes.length, 5);
  await p.keyboard.press('Escape');
  await p.tap('Items'); await p.tap('Weapon');
  const had = (await p.saved()).build.length;
  await p.locator('[title="Fleetfoot"]').click({ button: 'right' });
  assert.notEqual((await p.saved()).build.length, had);
  assert.equal(await p.getByText('Undo').count(), 0, 'no pop-up after a change');
  await p.tap('Match'); await p.tap('Search');
  await p.keyboard.type('hea', { delay: 40 });
  assert.equal(await p.inputValue('#q'), 'hea');
  await fits(p, 'search');
  await p.keyboard.press('Escape');
  const before = await p.saved();
  await p.reload();
  assert.deepEqual(await p.saved(), before, 'match survives a reload');
  // New game: a wrong press clears nothing; then your hero, the enemies and your team, with the picked ones lit up
  await p.tap('New game'); await p.keyboard.press('Escape');
  assert.deepEqual(await p.saved(), before, 'closing New game keeps the match');
  await p.tap('New game'); await fits(p, 'new game hero');
  assert.deepEqual(await p.locator('.tile.on').evaluateAll((l) => l.map((e) => e.ariaLabel)), ['Vyper']);
  await p.tap('Haze');
  s = await p.saved();
  assert.deepEqual([s.hero, s.foes, s.allies, s.bought, s.outside], ['haze', [], ['haze'], [], []]);
  for (const n of ['Seven', 'Ivy']) await p.tap(n);
  await p.mouse.move(1, 1);
  await p.waitForFunction(() => { const l = [...document.querySelectorAll('.tile.on .back')]; return l.length === 2 && l.every((e) => e.style.backgroundImage && getComputedStyle(e).opacity === '1'); });
  await p.tap('Ivy'); await p.waitForFunction(() => document.querySelectorAll('[role=dialog] .back[data-in]').length === 2 && [...document.querySelectorAll('[role=dialog] .back')].filter((e) => getComputedStyle(e).opacity === '1').length <= 2);
  await p.mouse.move(1, 1); await p.tap('Ivy'); await fits(p, 'new game enemies');
  await p.tap('Next: your team'); await p.tap('Abrams'); await fits(p, 'new game team'); await p.tap('Done');
  s = await p.saved();
  assert.deepEqual([s.hero, s.foes, s.allies, s.tab], ['haze', ['seven', 'ivy'], ['haze', 'abrams'], 'match']);
  await tiles.first().click(); await p.tap('New game'); await p.tap('Keep Haze');
  s = await p.saved();
  assert.deepEqual([s.hero, s.foes, s.allies, s.bought], ['haze', [], ['haze'], []]);
  await p.context().close();

  // Companion handoff: default on pick, then a live update with a purchase in progress.
  {
    const p = await open(1080, 1740), other = await p.context().newPage();
    await other.goto(url + 'manifest.webmanifest');
    const send = (hero, at, items) => other.evaluate(({ hero, at, items }) =>
      localStorage.setItem('deadlock-match-ready-v1', JSON.stringify({ v: 1, hero, builds: { [hero]: { at, items } } })), { hero, at, items });
    await send('haze', 1, ['glass-cannon', 'bad-id', 'extra-health']);
    await p.tap('Haze'); await p.tap('Done');
    assert.deepEqual((await p.saved()).build, ['glass-cannon', 'extra-health']);
    await fits(p, 'ready');
    await send('haze', 2, ['extra-health', 'glass-cannon']);
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('deadlock-app-1')).used.haze === 2);
    assert.deepEqual((await p.saved()).build, ['extra-health', 'glass-cannon']);
    await p.tap('Match menu'); await p.tap('Change build');
    assert.equal(await p.locator('.guide-option').getByText('Your build', { exact: true }).count(), 1);
    await fits(p, 'your builds'); await p.keyboard.press('Escape');
    await p.locator('[data-item="glass-cannon"]').click();
    await send('haze', 3, ['close-quarters', 'glass-cannon']);
    await p.getByText('Use updated build').waitFor({ timeout: 4000 });
    assert.deepEqual((await p.saved()).build, ['extra-health']);
    await fits(p, 'update'); await p.tap('Use updated build');
    assert.deepEqual((await p.saved()).bought, ['glass-cannon']);
    assert.deepEqual((await p.saved()).build, ['close-quarters']);
    await send('ivy', 4, ['extra-health']); await p.tap('Not now'); await p.reload();
    assert.equal((await p.saved()).hero, 'haze');
    assert.equal(await p.getByText('Not now').count(), 0);
    await p.context().close();
  }

  // A guide without a default list, switching both ways and editing during play.
  {
    const p = await open(1080, 1740);
    await p.tap('Haze'); await p.tap('Done');
    const update = (items) => p.evaluate((items) => {
      const guides = [{ name: 'vs spirit', items }, { name: 'Lane', items: ['extra-health', 'close-quarters'] }];
      for (let i = 2; i < 12; i++) guides.push({ name: i + '<img>'.repeat(50), items });
      localStorage.setItem('deadlock-match-ready-v1', JSON.stringify({ v: 1, guides: { haze: guides } }));
      document.dispatchEvent(new Event('visibilitychange'));
    }, items);
    await update(['glass-cannon', 'extra-health']);
    await p.tap('Choose build'); await fits(p, 'named guides');
    assert.equal(await p.locator('.guide-option').count(), 17);
    await p.tap('vs spirit'); await p.locator('[data-item="glass-cannon"]').click();
    await p.tap('Choose build'); await p.tap('Lane');
    assert.deepEqual((await p.saved()).bought, ['glass-cannon']);
    await p.tap('Choose build'); await p.tap('vs spirit');
    assert.deepEqual((await p.saved()).build, ['extra-health']);
    await update(['glass-cannon', 'close-quarters']);
    assert.deepEqual((await p.saved()).build, ['extra-health']);
    await p.tap('Use updated guide'); await p.reload();
    assert.deepEqual((await p.saved()).build, ['close-quarters']);
    assert.match(await p.locator('.next-buy').innerText(), /Close Quarters/);
    await fits(p, 'following guide');
    await p.tap('Choose build'); await p.tap('Lane'); await p.tap('Undo'); await p.tap('Skip');
    assert.deepEqual((await p.saved()).build, ['close-quarters', 'extra-health']);
    await p.context().close();
  }

  // The largest threat wins, ties follow Companion order, and a purchase covers the threat.
  {
    const p = await open(1080, 1740), advice = p.locator('.advice');
    await p.tap('Wraith'); await p.tap('Haze'); await p.tap('Abrams'); await p.tap('Done');
    assert.match(await advice.innerText(), /Bullet Resilience/);
    assert.equal(await advice.locator('.hd').count(), 2);
    await p.tap('Not now');
    assert.match(await advice.innerText(), /Healbane/);
    await p.tap('Buy next');
    assert.equal((await p.saved()).build[0], 'healbane');
    await p.locator('[data-item="healbane"]').click();
    assert.match(await advice.innerText(), /Warp Stone/);
    await p.tap('New game'); await p.tap('Keep Wraith'); await p.keyboard.press('Escape');
    assert.equal(await advice.count(), 0);
    await p.context().close();
  }

  // All six primary threats fit, and each card leads directly to Against.
  {
    const p = await open(1080, 1740);
    await p.tap('Wraith');
    for (const n of ['Bebop', 'Sinclair', 'Shiv', 'Haze', 'Abrams', 'Seven']) await p.tap(n);
    await p.tap('Done'); await p.tap('Watch out for');
    const rows = p.locator('.watch-row');
    assert.equal(await rows.count(), 6);
    assert.match(await rows.first().innerText(), /Stay behind cover/);
    await fits(p, 'watch-out');
    await rows.first().click();
    assert.equal(await p.locator('[role=dialog] .hue').filter({hasText:'Against'}).count(), 1);
    await p.keyboard.press('Escape'); await p.tap('Edit enemies'); await p.tap('Done');
    await p.context().close();
  }

  // A component is credited once, even when the upgrade is itself a component.
  {
    const p = await open(1080, 1740);
    await p.tap('Haze'); await p.tap('Done');
    await p.evaluate(() => {
      const items = ['extra-spirit', 'improved-spirit', 'boundless-spirit'];
      localStorage.setItem('deadlock-match-ready-v1', JSON.stringify({ v: 1, hero: 'haze', builds: { haze: { at: 1, items } } }));
    });
    await p.reload();
    const buy = (id) => p.locator('[data-item="' + id + '"]').click();
    await buy('extra-spirit');
    assert.match(await p.locator('.next-buy').innerText(), /800/);
    await buy('improved-spirit');
    assert.match(await p.locator('.next-buy').innerText(), /4800/);
    assert.match(await p.locator('[data-item="boundless-spirit"]').innerText(), /4800/);
    await buy('boundless-spirit');
    assert.equal(await p.locator('#spent').innerText(), '6,400');
    await p.tap('Undo');
    assert.equal(await p.locator('#spent').innerText(), '1,600');
    await p.context().close();
  }

  // With motion on: the splash plays and ends by itself, a hero from Heroes gets an introduction, an enemy does not
  {
    const ctx = await browser.newContext({ viewport: { width: 1080, height: 1790 } }), p = await ctx.newPage(), show = (k) => p.locator('.show.' + k);
    p.on('pageerror', (e) => problems.push('error: ' + e.message));
    p.on('response', (r) => r.status() >= 400 && problems.push('missing: ' + r.url()));
    const snap = async (n) => { if (out) await p.screenshot({ path: path.join(out, n + '.png') }); };
    const tap = (name) => p.getByRole('button', { name, exact: true }).last().click();
    await p.goto(url);
    await show('splash').waitFor(); await p.waitForTimeout(2300); await snap('show-splash');
    await show('splash').waitFor({ state: 'detached', timeout: 6000 });
    await tap('Vyper');
    await show('intro').waitFor(); await p.waitForTimeout(1800); await snap('show-intro');
    await show('intro').waitFor({ state: 'detached', timeout: 5000 });
    await tap('Haze'); await tap('Done');
    await p.locator('button', { hasText: 'Haze' }).first().click(); await p.waitForTimeout(700);
    assert.equal(await show('intro').count(), 0, 'enemies open without an introduction');
    await p.keyboard.press('Escape'); await tap('Heroes'); await tap('Haze');
    await show('intro').waitFor(); await p.keyboard.press('Escape');
    await show('intro').waitFor({ state: 'detached', timeout: 1000 });
    assert.equal(await p.getByRole('dialog').count(), 1, 'Esc skips the introduction, not the sheet');
    await ctx.close();
  }

  // Every screen, at full height, with browser bars, and in a wide window
  const close = async (p) => { while (await p.locator('[role=dialog]').count()) await p.keyboard.press('Escape'); };
  // Compare: every hero fits on the left (how to play) and on the right (how to beat).
  const compare = async () => {
    const p = await open(1080, 1640);
    await p.tap('Wraith'); await p.tap('Haze'); await p.tap('Done');
    const heroes = await p.evaluate(() => DLDATA.heroes.map((x) => x.name));
    await p.tap('More'); await p.tap('Compare heroes');
    for (const [i, a] of heroes.entries()) {
      const b = heroes[(i + 1) % heroes.length];
      for (const [k, n] of [a, b].entries()) { await p.locator('[aria-label^="Change "]').nth(k).click(); await p.tap(n); }
      assert.deepEqual(await p.locator('[aria-label^="Change "]').evaluateAll((x) => x.map((e) => e.ariaLabel)), ['Change ' + a, 'Change ' + b]);
      assert.equal(await p.locator('.duel .tip').count(), 3, `${a} against ${b} needs three tips`);
      await fits(p, `compare item ${a} ${b}`);
    }
    await close(p);
    // Opened from an enemy or from your own page, you are always on the left.
    for (const n of ['Haze', 'Wraith']) {
      await p.tap('Heroes'); await p.locator('.app > div').first().getByRole('button', { name: n, exact: true }).click(); await p.tap('Compare');
      assert.deepEqual(await p.locator('[aria-label^="Change "]').evaluateAll((x) => x.map((e) => e.ariaLabel)), ['Change Wraith', 'Change Haze']); await close(p);
    }
    await p.context().close();
  };
  await Promise.all([compare(), ...[[1080, 2337], [1080, 1920], [1080, 1740], [1080, 1640], [1920, 1080], [1250, 1050], [1250, 800], [2560, 1080]].map(async ([w, h]) => {
    const p = await open(w, h), at = `${w}x${h} `, close = () => p.keyboard.press('Escape');
    const wide = w >= h * 1.15, every = h === 1740 || w === 1920; // every hero and item once upright and once wide
    assert.equal(await p.locator('.app.wide').count(), wide ? 1 : 0, at + 'layout');
    if (wide) assert(await p.evaluate(() => { const a = document.querySelector('.app').getBoundingClientRect(), s = document.querySelector('.stage').getBoundingClientRect(), n = document.querySelector('.who .nm').getBoundingClientRect(), o = document.querySelector('.order').getBoundingClientRect(); return a.width > innerWidth * 0.9 && s.right <= o.left && Math.abs((n.left + n.right) - (s.left + s.right)) < 4; }), at + 'hero left with the name centred, build right, window filled');
    assert(await p.evaluate(() => innerHeight - document.querySelector('.app').getBoundingClientRect().bottom) < 2, at + 'empty strip under the app');
    await p.tap('Wraith');
    for (const n of ['Haze', 'Seven', 'Ivy', 'Abrams', 'Lash', 'Vindicta']) await p.tap(n);
    await fits(p, at + 'pick'); await p.tap('Done'); await fits(p, at + 'match');
    await p.tap('Haze'); await fits(p, at + 'against'); await close();
    await p.tap('Edit build'); await fits(p, at + 'build'); await close();
    for (const n of ['Heroes', 'Items', 'Team']) { await p.tap(n); await fits(p, at + n); }
    await p.tap('Edit team'); await fits(p, at + 'pick team');
    await p.locator('[role=dialog] [title*=" · "]').first().click(); assert.equal((await p.saved()).allies.length, 2); await p.tap('Done');
    await fits(p, at + 'Team of two');
    await p.locator('[title*=" · "]').first().click(); assert.equal((await p.saved()).allies.length, 3);
    await p.locator('[title^="Remove "]').last().click(); assert.equal((await p.saved()).allies.length, 2);
    for (let i = 2; i < 6; i++) await p.locator('[title*=" · "]').first().click();
    assert.equal(await p.locator('[title*=" · "]').count(), 0, 'a full team gets no suggestions'); await fits(p, at + 'Team full');
    await p.tap('More'); await fits(p, at + 'more'); await p.tap('Compare heroes'); await fits(p, at + 'compare');
    assert.deepEqual(await p.locator('.half .tag').allTextContents(), ['How to play', 'How to beat', 'As Wraith']); await close();
    await p.tap('More'); await p.tap('Settings'); await fits(p, at + 'settings'); await close();
    await p.tap('Heroes'); await p.tap('Filter'); await fits(p, at + 'filter'); await close();
    const heroes = await p.evaluate(() => DLDATA.heroes.map((x) => x.name));
    if (every) for (const n of heroes) {
      await p.locator('.app > div').first().getByRole('button', { name: n, exact: true }).click();
      for (const [i, t] of ['Abilities', 'Against', 'Builds'].entries()) if (n !== 'Wraith' || t !== 'Against') {
        await p.tap(t); await fits(p, `${at}hero ${n} ${t}`);
        if (i === 0) assert.ok(await p.locator('.kit').evaluate((e) => e.querySelector('.plan').textContent && e.querySelectorAll('.combo .ab').length > 2 && e.scrollHeight <= e.clientHeight + 1 && [...e.children].every((c, j, all) => !j || c.getBoundingClientRect().top >= all[j - 1].getBoundingClientRect().bottom + 8 * document.querySelector('.app').getBoundingClientRect().width / document.querySelector('.app').offsetWidth)), `${n}: plan and combo fit above the abilities`);
        if (i === 0) for (const k of [1, 2, 3]) { await p.locator('[role=dialog] [aria-pressed]').nth(k).click(); await fits(p, `${at}hero ${n} ability ${k + 1}`); }
      }
      await close();
    }
    await p.tap('Items');
    for (const c of ['Weapon', 'Vitality', 'Spirit']) {
      await p.tap(c); await fits(p, at + c);
      if (!every) continue;
      const items = p.locator('.app > div').first().locator('.tile[title]');
      for (let i = 0, n = await items.count(); i < n; i++) { const t = await items.nth(i).getAttribute('title'); await items.nth(i).click(); await fits(p, `${at}item ${t}`); await close(); }
    }
    for (const n of ['Resist damage', 'Stop healing', 'Move / escape', 'Remove debuffs', 'Control enemies', 'Stay alive', 'More damage', 'Kill tanks']) { await p.tap(n); await fits(p, at + n.replace(/\W+/g, ' ')); await close(); }
    await p.context().close();
  })]);
  await browser.close(); server.close();
  if (problems.length) { console.log([...new Set(problems)].join('\n')); process.exit(1); }
  console.log('All good');
})().catch((e) => { console.error(e); process.exit(1); });

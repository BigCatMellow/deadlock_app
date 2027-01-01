// Show pieces laid over the app: the startup splash, the hero introduction and the voice lines.
// Timings come from the full site. Nothing here changes app state; a click or key skips.
(() => {
  const prefs = { splash: true, intro: true, sound: true, still: false };
  const calm = () => prefs.still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const hero = (id) => window.DLDATA.heroes.find((h) => h.id === id);

  // ---- pictures
  const loaded = new Map();
  function load(url) {
    if (!loaded.has(url)) {
      const img = new Image();
      img.src = url;
      loaded.set(
        url,
        img.decode().catch(() => loaded.delete(url)),
      );
    }
    return loaded.get(url);
  }
  const layers = (id) => ['art/scenes/' + id + '.webp', 'art/figures/' + id + '.webp', 'art/names/' + id + '.svg'];
  const letters = new Map(); // the lettering as elements, for names.js
  const warm = (id) =>
    Promise.all([...layers(id).map(load), letters.get(id) || window.HeroNames.load(layers(id)[2]).then((l) => l && letters.set(id, l))]);
  const soon = (work, ms) => Promise.race([work, new Promise((ok) => setTimeout(ok, ms))]);

  // ---- the layer: same size and scale as the app, so everything inside uses design pixels
  let now = null;
  function open(kind, total, html) {
    close();
    const app = document.querySelector('.app');
    const el = document.createElement('div');
    el.className = 'show ' + kind;
    el.setAttribute('aria-hidden', 'true');
    ['left', 'width', 'height', 'transform'].forEach((k) => {
      el.style[k] = app.style[k];
    });
    if (app.classList.contains('wide')) el.classList.add('wide');
    el.innerHTML = html;
    document.body.append(el);
    const me = (now = { el, total, timer: 0 });
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      skip();
    });
    return me;
  }
  function close() {
    if (!now) return;
    clearTimeout(now.timer);
    now.el.remove();
    now = null;
  }
  function skip() {
    const me = now;
    if (!me || me.leaving) return;
    me.leaving = true;
    me.el.querySelector('.hero-letters')?.remove();
    me.el.style.pointerEvents = 'none';
    hush(title);
    me.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    setTimeout(() => now === me && close(), 200);
  }
  // Keys: [ms, style, easing to the next key]. Holds the first and last style at the ends.
  function run(me, what, keys) {
    const at = (ms) => Math.min(1, ms / me.total);
    const frames = keys.map(([ms, style, easing]) => ({ offset: at(ms), ...style, ...(easing ? { easing } : {}) }));
    if (keys[0][0] > 0) frames.unshift({ offset: 0, ...keys[0][1] });
    if (at(keys[keys.length - 1][0]) < 1) frames.push({ offset: 1, ...keys[keys.length - 1][1] });
    (typeof what === 'string' ? me.el.querySelector(what) : what).animate(frames, { duration: me.total, fill: 'both' });
  }
  const end = (me) => {
    me.timer = setTimeout(() => now === me && close(), me.total);
  };
  addEventListener(
    'keydown',
    (e) => {
      if (!now || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      if (e.key === 'Escape') e.stopImmediatePropagation();
      skip();
    },
    true,
  );
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      close();
      quiet();
    }
  });
  addEventListener('resize', close);

  const OUT = 'cubic-bezier(.16,.84,.3,1)',
    SOFT = 'cubic-bezier(.3,.6,.3,1)',
    BACK = 'cubic-bezier(.5,0,.75,.2)',
    GROW = 'cubic-bezier(.45,.05,.35,1)';

  // ---- hero introduction: the figure steps in, the scene grows from behind, then the name and tags
  let last = null;
  async function intro(id) {
    if (!prefs.intro || calm() || document.hidden || id === last) return;
    last = id;
    const ready = await soon(
      warm(id).then(() => true),
      900,
    );
    if (!ready || last !== id) return;
    const h = hero(id),
      HOLD = 2950,
      x = (ms) => HOLD + ms;
    const ink =
      parseInt(h.c.slice(1, 3), 16) * 0.299 + parseInt(h.c.slice(3, 5), 16) * 0.587 + parseInt(h.c.slice(5, 7), 16) * 0.114 > 118 ? '#141413' : '#fff';
    const [scene, figure, name] = layers(id);
    const me = open(
      'intro',
      HOLD + 1210,
      `<i class="scrim"></i><i class="ground"></i><img class="scene" src="${scene}" alt=""><img class="figure" src="${figure}" alt="">
      <div class="copy"><img class="name" src="${name}" alt=""><p class="tags">${h.gt.map((t) => `<b style="background:${h.c};color:${ink}">${t}</b>`).join('')}</p></div>`,
    );
    const wide = me.el.classList.contains('wide'),
      at = wide ? '50% 55%' : '540px 650px',
      far = wide ? me.el.offsetWidth / 2 + 590 : 1130;
    const none = { clipPath: `circle(0px at ${at})` },
      full = { clipPath: `circle(1700px at ${at})` };
    const move = (v) => ({ transform: `translateX(${v}px)` });
    run(me, '.scrim', [
      [0, { opacity: 0 }, OUT],
      [300, { opacity: 0.45 }, SOFT],
      [900, { opacity: 0.8 }],
      [x(420), { opacity: 0.8 }],
      [x(910), { opacity: 0.45 }],
      [x(1210), { opacity: 0 }],
    ]);
    run(me, '.figure', [
      [0, move(-far), OUT],
      [600, move(0)],
      [x(760), move(0), 'cubic-bezier(.3,0,.35,1)'],
      [x(910), move(-38), 'cubic-bezier(.42,0,.68,.32)'],
      [x(1210), move(far + 60)],
    ]);
    run(me, '.ground', [
      [450, none, GROW],
      [1050, full],
      [x(420), full, GROW],
      [x(880), none],
    ]);
    const off = { transform: 'translateX(43px) scale(1.06)', opacity: 0 },
      on = { transform: 'none', opacity: 1 };
    run(me, '.scene', [
      [600, off, OUT],
      [1150, on],
      [x(240), on, BACK],
      [x(620), off],
    ]);
    const hid = { clipPath: 'inset(-10% 100% -10% 0)', transform: 'translateX(-28px)' },
      shown = { clipPath: 'inset(-10% -2% -10% 0)', transform: 'none' };
    // The name comes in the hero's own way (names.js); once it has landed the untouched picture takes over. Otherwise it wipes in.
    const own = window.HeroNames.enter(id, letters.get(id), me.el.querySelector('.name'));
    const tags = own ? Math.max(1300, own.land + 60) : 1450;
    if (own) {
      const step = (o) => ({ ...shown, opacity: o });
      run(me, own.svg, [
        [own.land + 40, { opacity: 1 }],
        [own.land + 40, { opacity: 0 }],
      ]);
      run(me, '.name', [
        [own.land, step(0)],
        [own.land, step(1)],
        [x(0), step(1), BACK],
        [x(320), { ...hid, opacity: 1 }],
      ]);
    } else
      run(me, '.name', [
        [1000, hid, OUT],
        [1400, shown],
        [x(0), shown, BACK],
        [x(320), hid],
      ]);
    const up = { opacity: 0, transform: 'translateY(10px) scale(1.15)' };
    // The tags slam on one at a time once the name is there: one, two... and the third makes the point: a longer pause and a much harder hit.
    const shake = [];
    me.el.querySelectorAll('.tags b').forEach((tag, i, all) => {
      const hit = tags + (2500 - tags) * [0, 0.4, 1][Math.min(i, 2)], // the third one hits 2.5 s after the tap
        hard = i === all.length - 1;
      run(me, tag, [
        [hit - 110, { opacity: 0, scale: hard ? '3.6' : '1.9' }, 'cubic-bezier(.5,0,.9,.5)'],
        [hit, { opacity: 1, scale: '.92' }, 'ease-out'],
        [hit + 120, { opacity: 1, scale: '1' }],
      ]);
      shake.push([hit, { translate: '0 0' }], [hit + 35, { translate: `0 ${hard ? 22 : 5}px` }], [hit + (hard ? 110 : 140), { translate: hard ? '0 -7px' : '0 0' }], [hit + 220, { translate: '0 0' }]);
    });
    if (shake.length) run(me, '.copy', shake);
    run(me, '.tags', [
      [x(0), on, BACK],
      [x(320), up],
    ]);
    end(me);
  }

  // ---- startup splash: a random city, the emblem turning into place, the wordmark
  const CITIES = ['gothic', 'slums', 'skyline', 'times-square', 'plaza', 'monochrome'];
  let title = null;
  async function splash() {
    if (!prefs.splash || calm() || document.hidden) return;
    const city = 'art/splash/bg-' + pick(CITIES) + '.webp',
      emblem = 'art/splash/emblem.webp',
      word = 'art/splash/wordmark.svg';
    const HOLD = 3100,
      x = (ms) => HOLD + ms;
    const me = open('splash', HOLD + 1900, '');
    if (prefs.sound) {
      title = new Audio('audio/title.mp3');
      title.volume = 0.24;
      title.play().catch(() => {}); // browsers block sound until the page has been clicked once
      const t = title;
      setTimeout(() => t === title && hush(t), 4550);
    }
    await soon(Promise.all([city, emblem, word].map(load)), 900);
    if (now !== me || me.leaving) return;
    me.el.innerHTML = `<img class="city" src="${city}" alt=""><i class="shade"></i><div class="lock"><img class="emblem" src="${emblem}" alt=""><img class="word" src="${word}" alt=""><p class="line">Unofficial companion</p></div>`;
    const spin = (o, s, r) => ({ opacity: o, transform: `scale(${s}) rotate(${r}deg)` });
    run(me, '.city', [
      [0, { opacity: 0, transform: 'scale(1.1)' }, OUT],
      [700, { opacity: 1, transform: 'scale(1.06)' }],
      [x(850), { opacity: 1, transform: 'scale(1.01)' }, 'ease-in'],
      [x(1400), { opacity: 0, transform: 'scale(1)' }],
    ]);
    run(me, '.emblem', [
      [150, spin(0, 1.35, -75), OUT],
      [850, spin(1, 1, 0)],
      [x(550), spin(1, 1, 0), 'cubic-bezier(.55,0,.8,.45)'],
      [x(1000), spin(0.85, 3.4, -45), 'cubic-bezier(.3,.2,.6,1)'],
      [x(1450), spin(0, 11, -90)],
    ]);
    const wipe = (l, r, m) => ({ clipPath: `inset(-10% ${r}% -10% ${l}%)`, transform: `translateX(${m}px)` });
    run(me, '.word', [
      [500, wipe(0, 100, -18), GROW],
      [1500, wipe(0, -2, 0)],
      [x(100), wipe(0, -2, 0), GROW],
      [x(750), wipe(100, -2, 18)],
    ]);
    run(me, '.line', [
      [1350, { opacity: 0 }, SOFT],
      [1750, { opacity: 1 }],
      [x(0), { opacity: 1 }, SOFT],
      [x(220), { opacity: 0 }],
    ]);
    me.el.animate([{ opacity: 1 }, { opacity: 1, offset: (HOLD + 1450) / me.total, easing: 'cubic-bezier(.4,0,.6,1)' }, { opacity: 0 }], {
      duration: me.total,
      fill: 'both',
    });
    end(me);
  }

  // ---- sound: each hero has one recording; data/voices.js says where every line sits in it
  const VOLUME = 0.5,
    banks = new Map(),
    said = {};
  let ctx,
    gain,
    talk = 0,
    playing = [];
  function hush(track) {
    if (!track) return;
    const step = track.volume / 12,
      t = setInterval(() => {
        if (track.volume - step <= 0.001) {
          clearInterval(t);
          track.pause();
        } else track.volume -= step;
      }, 40);
  }
  function quiet() {
    talk++;
    playing.forEach((p) => {
      try {
        p.stop();
      } catch (e) {
        /* already over */
      }
    });
    playing = [];
    if (title) {
      title.pause();
      title = null;
    }
  }
  function bank(id) {
    let b = banks.get(id);
    if (!b) {
      b = fetch('audio/' + id + '.mp3')
        .then((r) => {
          if (!r.ok) throw new Error('no recording');
          return r.arrayBuffer();
        })
        .then((d) => ctx.decodeAudioData(d));
      b.catch(() => banks.delete(id));
      banks.set(id, b);
      if (banks.size > 3) banks.delete(banks.keys().next().value);
    }
    return b;
  }
  async function speak(lines) {
    quiet();
    if (!prefs.sound || !lines.length || document.hidden) return;
    const mine = talk;
    try {
      if (!ctx) {
        ctx = new AudioContext({ sampleRate: 22050 });
        gain = ctx.createGain();
        gain.gain.value = VOLUME;
        gain.connect(ctx.destination);
      }
      const [, ...clips] = await Promise.all([ctx.resume(), ...lines.map(([id]) => bank(id))]);
      if (mine !== talk || !prefs.sound) return;
      let at = ctx.currentTime + 0.015;
      lines.forEach(([, [from, long]], i) => {
        const s = ctx.createBufferSource();
        s.buffer = clips[i];
        s.connect(gain);
        s.start(at, from, long);
        at += long + 0.15;
        playing.push(s);
      });
    } catch (e) {
      /* no sound (offline file, blocked audio): the app works the same */
    }
  }
  // One of the hero's select lines, never the same twice running.
  function voice(id) {
    const all = (window.DLVOICES[id] || { select: [] }).select,
      line = pick(all.filter((l) => l !== said[id] || all.length < 2));
    said[id] = line;
    return speak(line ? [[id, line]] : []);
  }
  // Two heroes side by side greet each other when the game has lines for the pair.
  function greet(a, b) {
    const V = window.DLVOICES;
    return speak(
      [
        [a, b],
        [b, a],
      ]
        .filter(([p, q]) => p !== q && V[p] && V[p].openers[q])
        .map(([p, q]) => [p, V[p].openers[q]]),
    );
  }

  document.addEventListener('pointerover', (e) => {
    const t = prefs.intro && !calm() && e.target.closest && e.target.closest('[data-hero]');
    if (t && t.dataset.hero) warm(t.dataset.hero);
  });

  window.Show = {
    set(p) {
      Object.assign(prefs, p);
      if (!prefs.sound) quiet();
    },
    splash,
    greet,
    voice,
    // Meeting a hero: introduction and voice together.
    meet(id) {
      intro(id);
      voice(id);
    },
    replay() {
      splash();
    },
  };
})();

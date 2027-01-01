// Small moves on Match: what you buy lands, what helps against an enemy lights up, the paper strip slides to your tab.
// app.js calls before() and after() around every change. Nothing here changes the app's own state, and nothing waits for a move.
window.FX = (() => {
  const OUT = 'cubic-bezier(.16,.84,.3,1)', DROP = 'cubic-bezier(.5,0,.9,.5)', calmly = matchMedia('(prefers-reduced-motion: reduce)');
  const fx = { rate: 1, off: false };
  const calm = () => fx.off || calmly.matches || document.documentElement.classList.contains('still');
  const move = (e, frames, duration, delay = 0, easing = OUT) => {
    const a = e.animate(frames, { duration, delay, easing, fill: 'backwards', id: 'fx' });
    a.playbackRate = fx.rate;
    return a;
  };
  const all = (q) => [...document.querySelectorAll(q)];
  const tiles = () => new Map(all('.order [data-item]').map((e) => [e.dataset.item, e]));
  const mine = (e) => e.getAnimations().filter((a) => a.id === 'fx');
  const place = (e, k) => {
    const r = e.getBoundingClientRect();
    return { x: r.left / k, y: r.top / k, w: r.width / k };
  };
  let seen = null, // which enemies each item answered when Match was last in view
    foesSeen = [],
    spent = 0,
    ticking = 0,
    pressed = null;
  addEventListener('pointerdown', (e) => (pressed = e.target.closest?.('button')), true);

  // ---- point at a hero, on the Heroes page or where you pick one: the scene of their splash comes in behind them (loads the first time)
  let resting = 0;
  const load = (src) => new Promise((ok, no) => Object.assign(new Image(), { onload: () => ok(src), onerror: no, src }));
  async function behind(b) {
    const parts = [b.querySelector('.back'), b.querySelector('.front')].filter(Boolean), id = b.dataset.hero;
    if (!id || !parts[0] || parts[0].dataset.in === id) return;
    try {
      const art = await Promise.all(['scenes', 'faces'].slice(0, parts.length).map((d) => load(`art/${d}/${id}.webp`)));
      if (b.dataset.hero !== id) return;
      parts.forEach((e, i) => { e.style.backgroundImage = `url(${art[i]})`; e.dataset.in = id; });
    } catch {} // without them the banner stays as it was
  }
  addEventListener('pointerover', (e) => {
    clearTimeout(resting);
    const b = e.pointerType !== 'touch' && e.target.closest?.('.banner,.tile[data-hero]');
    if (b) resting = setTimeout(behind, 50, b); // not for every hero the mouse only passes
  });
  addEventListener('focusin', (e) => e.target.matches?.(':is(.banner,.tile[data-hero]):focus-visible') && behind(e.target));

  // ---- the strip of worn paper behind the tab you are on (paper.js, from the practice app)
  let at = null;
  function strip(first) {
    const slip = document.getElementById('slip'), on = slip?.parentNode.querySelector('[aria-current=page]');
    if (!on || on.dataset.tab === at) return;
    const from = at && slip.parentNode.querySelector(`[data-tab="${at}"]`), x = on.offsetLeft + 12, w = on.offsetWidth - 24, h = on.offsetHeight - 22, turn = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 1.1);
    const p = paperStrip(w, h), old = slip.style.transform;
    slip.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path class="near" d="${p.edge}"/><path class="edge" d="${p.edge}"/><path class="face" d="${p.face}"/><path class="marks" d="${p.marks}"/></svg>`;
    slip.style.transform = `translate(${x}px,11px) rotate(${turn}deg)`;
    if (from && !first && !calm()) {
      const over = Math.sign(on.offsetLeft - from.offsetLeft) * 9;
      move(slip, [{ transform: old }, { transform: `translate(${x + over}px,11px) rotate(${turn * 2.2}deg)`, offset: 0.7 }, { transform: slip.style.transform }], 260, 0, 'ease-out');
      move(on.firstElementChild, [{ transform: 'none' }, { transform: 'translateY(-7px)', offset: 0.4 }, { transform: 'none' }], 240, 110, 'ease-out');
    }
    at = on.dataset.tab;
  }

  // ---- souls spent, next to Edit build
  function count(to) {
    const e = document.getElementById('spent'), from = spent;
    if (!e) return;
    const show = (n) => (e.textContent = n ? Math.round(n).toLocaleString('en-US') : '');
    clearInterval(ticking);
    spent = to;
    if (calm() || from === to) return show(to);
    const start = performance.now(), wait = 110 / fx.rate, long = 260 / fx.rate;
    ticking = setInterval(() => {
      const t = Math.max(0, Math.min(1, (performance.now() - start - wait) / long));
      show(from + (to - from) * t);
      if (t === 1) clearInterval(ticking);
    }, 16);
    if (to > from) move(e, [{ transform: 'none', color: '#fff' }, { transform: 'scale(1.22)', offset: 0.45 }, { transform: 'none' }], 260, 160, 'ease-out');
  }

  fx.before = (k) => {
    const o = new Map();
    if (!calm()) tiles().forEach((e, id) => o.set(id, { ...place(e, k), top: e }));
    return o;
  };
  fx.after = (s, was, old, k, cost) => {
    strip(!was.tab);
    all('.tile.on[data-hero]').forEach(behind); // picked heroes keep their scene
    const total = s.bought.reduce((n, id) => n + cost(id), 0);
    if (total !== spent || !document.getElementById('spent')?.textContent) count(total);
    const now = tiles(), onMatch = s.tab === 'match' && !s.stack.length;

    // Bought: it lands at the front of its row and gets its tick; the others move over
    const got = was.bought && s.hero === was.hero ? s.bought.filter((id) => !was.bought.includes(id)) : [];
    if (!calm() && was.tab === 'match' && was.fit === s.fit && s.build !== was.build)
      now.forEach((e, id) => {
        const a = old?.get(id);
        if (!a) return;
        mine(e).forEach((x) => x.cancel());
        const b = place(e, k), from = `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.w / b.w})`, far = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 2;
        if (got.includes(id) && s.bought.length > was.bought.length) {
          e.style.zIndex = 2;
          move(e, [
            { transform: from, easing: 'ease-out' },
            { transform: 'translateY(-16px) scale(1.09)', offset: 0.55, easing: DROP },
            { transform: 'translateY(4px) scale(.965)', offset: 0.78, easing: 'ease-out' },
            { transform: 'none' },
          ], 330, 0, 'linear').onfinish = () => (e.style.zIndex = '');
          move(e, [{ opacity: 1 }, { opacity: 1, offset: 0.68 }, {}], 620, 0, 'linear'); // it dims once the tick is on it
          const tick = e.querySelector('.tick');
          if (tick) move(tick, [{ transform: 'scale(2.6) rotate(-24deg)', opacity: 0 }, { transform: 'scale(.9) rotate(4deg)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 150, 240, 'linear');
          // the thud: the row it lands in gives a little
          [...e.parentNode.children].forEach((x) => x !== e && move(x.firstElementChild, [{ transform: 'none' }, { transform: 'translateY(4px)', offset: 0.35 }, { transform: 'none' }], 130, 255, 'linear'));
        } else if (far) move(e, [{ transform: from, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], 230);
      });

    // Added on another page: the item drops onto the Match button, so you know where it went
    const news = was.build && s.hero === was.hero ? s.build.filter((id) => !was.build.includes(id) && !was.bought.includes(id)) : [];
    if (!calm() && news.length === 1 && s.build.length > was.build.length && (s.tab !== 'match' || s.stack.length)) {
      const pic = pressed?.isConnected && (pressed.querySelector('.it') || document.querySelector('[role=dialog] .it')), to = document.querySelector('[data-tab=Match]');
      const mark = pressed?.querySelector('.tick');
      if (mark) move(mark, [{ transform: 'scale(2.2) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.93)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], 170, 0, 'ease-in');
      if (pic && !s.stack.length && to) {
        const a = pic.getBoundingClientRect(), b = to.getBoundingClientRect(), c = pic.cloneNode(), color = getComputedStyle(pic.closest('.tile') || pic).backgroundColor;
        c.style.cssText += `;position:fixed;z-index:20;pointer-events:none;border-radius:4px;box-shadow:0 8px 20px #000a;margin:0;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;background-color:${color}`;
        document.body.append(c);
        const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height * 0.36 - a.top - a.height / 2;
        move(c, [{ transform: 'none', easing: 'ease-out' }, { transform: `translate(${x * 0.35}px,${y * 0.22 - 26 * k}px) scale(1.05)`, offset: 0.42, easing: 'ease-in' }, { transform: `translate(${x}px,${y}px) scale(.42)` }], 310, 0, 'linear').onfinish = () => c.remove();
        move(to.firstElementChild, [{ transform: 'none' }, { transform: 'translateY(6px) scale(1.12)', offset: 0.35 }, { transform: 'none' }], 200, 300, 'ease-out');
      } else if (pic) move(pic, [{ transform: 'none' }, { transform: 'scale(1.1)', offset: 0.35 }, { transform: 'scale(.96)', offset: 0.7 }, { transform: 'none' }], 240, 0, 'ease-out');
    }

    // A new enemy: their face pops in, then every item that helps against them lights up, one after the other
    if (onMatch) {
      const fresh = s.foes.filter((f) => !foesSeen.includes(f)), next = new Map([...now].map(([id, e]) => [id, e.dataset.vs || '']));
      if (seen && fresh.length && !calm()) {
        all('[data-foe]').filter((e) => fresh.includes(e.dataset.foe)).forEach((e, i) => move(e.firstElementChild, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.16)', opacity: 1, offset: 0.65 }, { transform: 'none', opacity: 1 }], 240, i * 45, 'ease-out'));
        [...now].filter(([, e]) => fresh.some((f) => (e.dataset.vs || '').split(' ').includes(f))).forEach(([, e], i) => {
          const wait = 190 + i * 75, badge = e.querySelector('.vs');
          move(e, [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.07)', filter: 'brightness(1.28)', offset: 0.3 }, { transform: 'none', filter: 'none' }], 380, wait, 'ease-out');
          if (badge) move(badge, [{ transform: 'translateY(-44px)' }, { transform: 'translateY(3px)', offset: 0.7 }, { transform: 'none' }], 210, wait, 'ease-out');
        });
      }
      seen = next;
      foesSeen = s.foes;
    }
  };
  return fx;
})();

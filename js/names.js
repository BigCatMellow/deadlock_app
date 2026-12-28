/* How each hero's name comes in during the hero introduction: one move per hero that fits who they are.
   Shared by the practice app (trainer/app/names.js), the companion and the match app. NAMES is an exact copy of the
   practice app's; its keys are the game's own hero ids. Change it there first, then copy it here. */
(function (root) {
'use strict';
const NAMES = {
  /** Vindicta, a ghost with a sniper rifle: pale and floating at first, then one shot goes through and the end breaks into the pieces Valve drew. */
  Hornet(name, move) {
    const shot = 1240, pale = '#8fd3e6', line = document.createElementNS(name.namespaceURI, 'rect');
    for (const [k, v] of Object.entries({ x: 0, y: 232, width: 1500, height: 8 })) line.setAttribute(k, v);
    name.prepend(line); move(line, [{ transform: 'translateX(-3200px)', opacity: 1 }, { transform: 'translateX(2300px)', opacity: 1, offset: .8 }, { transform: 'translateX(3600px)', opacity: 0 }], 200, shot - 100, 'linear');
    move(name, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: .5, transform: 'none' }], 420, 760, 'ease-out');
    const letters = name.querySelectorAll('path');
    for (const p of letters) move(p, [{ fill: pale }, { fill: '#fff' }], 40, shot, 'linear');
    move(name, [{ offset: 0 }, { opacity: 1, transform: 'translateX(7px)', offset: .12 }, { opacity: 1, transform: 'none' }], 320, shot, 'ease-out');
    for (const p of letters) { // whole at first: every piece sits a little to the left, against its neighbour
      const b = p.getBBox(), y = b.y + b.height / 2 - 215, far = (b.x + b.width / 2 - 1230) / 900, size = Math.max(b.width, b.height), tiny = size < 22, small = Math.min(1, 60 / size); if (far <= 0) continue;
      move(p, [{ transform: `translate(${-10 - 60 * far * (tiny ? 2.5 : .5)}px,${-y * .12 * far}px)`, opacity: tiny ? 0 : 1, easing: 'cubic-bezier(.1,.8,.3,1)' },
        { transform: `translate(${14 + 150 * far * small}px,${y * (.1 + .5 * small * far)}px) rotate(${y * .12 * small}deg)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.4,0,.2,1)' }, { transform: 'none', opacity: 1 }], 560, shot + far * 40, 'linear');
    }
  },

  /** Lash dives in with a Ground Strike: the A comes down alone, and the hit throws the other three up into their crooked places. */
  Lash(name, move) {
    const [h, a, l, s] = name.querySelectorAll('path'), hit = 1010;
    move(a, [{ transform: 'translateY(-1300px) scale(.86,1.25)', opacity: 0, easing: 'cubic-bezier(.6,0,1,.7)' }, { opacity: 1, offset: .1 }, { transform: 'none', offset: .5 }, { transform: 'translateY(22px) scale(1.12,.84)', offset: .62, easing: 'ease-out' }, { transform: 'none', opacity: 1 }], 320, hit - 160, 'linear');
    for (const [e, side, high] of [[l, -1, 120], [s, 1, 90], [h, 1.6, 150]])
      move(e, [{ transform: `translate(${-side * 70}px,230px) rotate(${-side * 16}deg) scale(.7)`, opacity: 0, easing: 'cubic-bezier(.1,.8,.4,1)' }, { opacity: 1, offset: .08 }, { transform: `translate(${side * 24}px,${-high}px) rotate(${side * 13}deg)`, opacity: 1, offset: .45, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: 'none', opacity: 1 }], 380 + 30 * Math.abs(side), hit, 'linear');
  },

  /** Yamato, a sword fighter: the halves pass each other along the cut and stop exactly right. No bounce; then a glint runs down the blade's path. */
  Yamato(name, move) {
    const whole = name.querySelector('path'), at = x => 244 - .0225 * x, part = clip => { const g = document.createElementNS(name.namespaceURI, 'g'); g.append(whole.cloneNode(true)); g.style.clipPath = `polygon(${clip}) view-box`; name.append(g); return g; };
    const top = part(`-50px -50px,1850px -50px,1850px ${at(1850)}px,-50px ${at(-50)}px`), low = part(`-50px ${at(-50)}px,1850px ${at(1850)}px,1850px 430px,-50px 430px`); whole.remove();
    const along = x => `translate(${x}px,${-.0225 * x}px)`;
    for (const [g, side] of [[top, 1], [low, -1]]) move(g, [{ transform: along(side * 1500), opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none', opacity: 1 }], 330, 850, 'cubic-bezier(.1,.9,.15,1)');
    const glint = document.createElementNS(name.namespaceURI, 'polygon'); glint.setAttribute('points', `0,${at(0)} 420,${at(420) - 5} 520,${at(520)} 420,${at(420) + 5}`); glint.setAttribute('fill', '#fff'); name.append(glint);
    move(glint, [{ transform: along(-700), opacity: 1 }, { transform: along(2300), opacity: 1, offset: .99 }, { transform: along(2300), opacity: 0 }], 260, 1080, 'linear');
  },

  /** Grey Talon's Charged Shot: the T is the arrow. It is drawn back, held, let go, and the name springs out to both sides like the bow. */
  Orion(name, move) {
    const all = [...name.querySelectorAll('path')], t = all[4], go = 1200;
    move(t, [{ transform: 'translateY(-20px)', opacity: 0 }, { transform: 'translateY(-150px)', opacity: 1, offset: .52, easing: 'linear' }, { transform: 'translateY(-160px)', opacity: 1, offset: .76, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'translateY(46px)', opacity: 1, offset: .87, easing: 'ease-out' }, { transform: 'none', opacity: 1 }], 480, 850, 'cubic-bezier(.2,.7,.4,1)');
    for (const e of all) { if (e === t) continue; const b = e.getBBox(), far = b.x + b.width / 2 - 1204;
      move(e, [{ transform: `translateX(${-far * .82}px) scale(.55,.9)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translateX(${far * .035}px)`, opacity: 1, offset: .6, easing: 'ease-in-out' }, { transform: 'none', opacity: 1 }], 330, go + 40, 'cubic-bezier(.1,.7,.3,1)'); }
  },

  /** Bebop's hook: the B stands there, throws out its arm, and reels in the rest of the name. */
  Bebop(name, move) {
    const [b, ...rest] = name.querySelectorAll('path'), out = 960, pull = 1090, arm = document.createElementNS(name.namespaceURI, 'rect');
    for (const [k, v] of Object.entries({ x: 170, y: 418, width: 1500, height: 16, fill: '#fff' })) arm.setAttribute(k, v); arm.style.cssText = 'transform-box:fill-box;transform-origin:0 50%'; name.prepend(arm);
    move(b, [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 110, 850, 'ease-out');
    move(arm, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1 }], pull - out, out, 'cubic-bezier(.1,.8,.4,1)');
    move(arm, [{ offset: 0 }, { transform: 'scaleX(.03)', opacity: 1, offset: .99 }, { transform: 'scaleX(0)', opacity: 0 }], 232, pull, 'cubic-bezier(.5,0,.9,.6)'); // its end stays on the E
    rest.forEach(e => move(e, [{ opacity: 0 }, { opacity: 1 }], 70, pull - 90, 'linear'));
    rest.forEach((e, i) => move(e, [{ transform: `translateX(${1430 + i * 60}px) skewX(-14deg)` }, { transform: 'translateX(-26px) skewX(9deg)', offset: .725, easing: 'ease-out' }, { transform: 'none' }].map((f, k) => k < 1 ? { ...f, easing: 'cubic-bezier(.5,0,.9,.6)' } : f), 320, pull + i * 38, 'linear'));
    move(b, [{ offset: 0 }, { transform: 'translateX(-30px) rotate(-3deg)', offset: .3 }, { transform: 'none' }], 200, pull + 215, 'ease-out');
  },

  /** Paradox bends time: her name is there the wrong way round, the hourglasses turn over, and every letter trades places with its opposite. */
  Chrono(name, move) {
    const all = [...name.querySelectorAll('path')].map(e => ({ e, b: e.getBBox() })).sort((p, q) => p.b.x - q.b.x), mid = ({ b }) => b.x + b.width / 2, back = 1040;
    all.forEach((l, i) => { const away = mid(all[all.length - 1 - i]) - mid(l), arc = Math.sign(away) * -(90 + Math.abs(away) * .12);
      move(l.e, [{ opacity: 0 }, { opacity: 1 }], 60, 850 + (6 - i) * 12, 'linear'); move(l.e, [{ fill: '#c7a4ff' }, { fill: '#c7a4ff', offset: .7 }, { fill: '#fff' }], 420, back, 'linear');
      move(l.e, [{ transform: `translateX(${away}px) rotate(180deg)` }, { transform: `translate(${away / 2}px,${arc}px) rotate(90deg) scale(.8)`, offset: .5 }, { transform: 'none' }].map((f, k) => ({ ...f, easing: k ? 'cubic-bezier(.2,.6,.3,1)' : 'cubic-bezier(.6,0,.8,.5)' })), 420, back, 'linear'); });
  },

  // McGinnis, a builder (this one and the next three by soma). The guides and the type share a path: sample narrow strips of the actual drawing.
  Forge(name, move) {
    const drawing = name.querySelector('g'), master = drawing.querySelector('path');
    const guides = document.createElementNS(name.namespaceURI, 'g');
    name.prepend(guides);
    function pencil(x, y, w, h, delay, duration) {
      const strip = document.createElementNS(name.namespaceURI, 'g');
      guides.append(strip);
      strip.append(master.cloneNode(false));
      const clip = (right, bottom) => `polygon(${x}px ${y}px, ${right}px ${y}px, ${right}px ${bottom}px, ${x}px ${bottom}px) view-box`;
      move(strip, [{ clipPath: w > h ? clip(x, y + h) : clip(x + w, y) },
        { clipPath: clip(x + w, y + h) }], duration, delay, 'ease-out');
    }
    pencil(0, 46, 1689, 8, 850, 235);
    pencil(0, 423, 1689, 6, 884, 245);
    [58, 324, 747, 1103, 1428].forEach((x, i) => pencil(x - 2, 0, 5, 479, 890 + 38 * i, 125));
    move(guides, [{ opacity: 1 }, { opacity: 0 }], 70, 1400, 'linear');
    const pass = x => `polygon(0% 0%, ${x + 7}% 0%, ${x}% 100%, 0% 100%) view-box`;
    move(drawing, [{ clipPath: pass(-8) }, { clipPath: pass(101) }], 412, 1058, 'cubic-bezier(.32,0,.22,1)');
  },

  // Graves, a necromancer: each broken piece reaches up, catches briefly, then hauls itself over the ground.
  Necro(name, move) {
    const ground = document.createElementNS(name.namespaceURI, 'g');
    name.append(ground);
    const floor = 'polygon(-20% -40%,120% -40%,120% 100%,-20% 100%) view-box';
    move(ground, [{ clipPath: floor }, { clipPath: 'polygon(-20% -40%,120% -40%,120% 140%,-20% 140%) view-box' }], 40, 1510, 'linear');
    name.querySelectorAll('path').forEach((p, i) => {
      const b = p.getBBox(), x = b.x + b.width / 2, side = x < 725 ? 1 : -1;
      const stagger = (i * 47 % 119) + Math.abs(x - 725) * .105;
      const reach = 358 - b.y, lean = side * (5 + i % 6);
      ground.append(p);
      move(p, [
        { transform: `translateY(${reach + 85}px) rotate(${lean}deg)`, easing: 'cubic-bezier(.13,.69,.18,1)' },
        { transform: `translateY(${reach * .61}px) rotate(${lean}deg)`, offset: .32, easing: 'ease-in' },
        { transform: `translateY(${reach * .55}px) rotate(${lean * .55}deg)`, offset: .49, easing: 'cubic-bezier(.15,.8,.29,1)' },
        { transform: 'translateY(-5px)', offset: .84 }, { transform: 'none' }
      ], 455, 850 + stagger, 'linear').effect.updateTiming({ fill: 'backwards' });
    });
  },

  // Haze, who enters dreams. A, Z and their halftone share a path. The loose dots arrive ahead of the dream.
  Haze(name, move) {
    name.querySelectorAll('path').forEach((p, i) => {
      const b = p.getBBox(), x = b.x / 1367, dot = b.width < 24;
      const drift = dot ? 44 + i * 41 % 160 : 14 + 19 * x;
      const rise = dot ? Math.sin(i * 2.4) * 70 : 9;
      move(p, [
        { transform: `translate(${-drift}px,${rise}px)`, opacity: 0, fill: '#ad99dd' },
        { transform: `translate(${-drift * .35}px,${rise * .3 - 8}px)`, opacity: dot ? .86 : .28, fill: '#d6cbf3', offset: .36 },
        { transform: 'none', opacity: 1, fill: '#fff' }
      ], dot ? 552 : 494, 850 + (dot ? i * 23 % 110 : 77 + 118 * x), 'cubic-bezier(.28,.05,.19,1)').effect.updateTiming({ fill: 'backwards' });
    });
  },

  // Kelvin: ice grows in facets from the solid feet to the hollow tips.
  Kelvin(name, move) {
    const ice = name.querySelector('g');
    const teeth = [0, 13, 7, 24, 11, 16, 5, 12, 2, 18, 10, 27, 6, 10, 0];
    function frost(y) {
      const edge = teeth.map((t, i) => `${100 * i / (teeth.length - 1)}% ${y - t}%`);
      return `polygon(0% 102%, ${edge.join(', ')}, 100% 102%) view-box`;
    }
    move(ice, [{ clipPath: frost(130) }, { clipPath: frost(64), offset: .48 },
      { clipPath: frost(54), offset: .61 }, { clipPath: frost(-2) }], 515, 850, 'linear');
    for (const p of ice.querySelectorAll('path')) {
      const delay = Math.round(67 * p.getBBox().x / 1496);
      move(p, [{ fill: '#84cff3' }, { fill: '#b8eeff', offset: .65 }, { fill: '#fff' }], 550, 885 + delay, 'ease-in-out');
    }
  },

  /** Abrams, hard-headed: the word charges in shoulder first, rams something you can't see, and the letters pile up behind the S. */
  Atlas(name, move) {
    const p = name.querySelectorAll('path'), hit = 1020;
    for (const [e, late, pile] of [[p[3], 0, 46], [p[0], 18, 96], [p[1], 38, 170], [p[2], 60, 240]]) {
      move(e, [{ transform: 'translateX(-2300px) skewX(-20deg)', opacity: 0 }, { opacity: 1, offset: .1 }, { transform: `translateX(${pile}px) skewX(-20deg)`, opacity: 1 }], hit + late - 850, 850, 'cubic-bezier(.5,.1,1,.8)');
      move(e, [{ offset: 0 }, { transform: `translateX(${pile * .9}px) skewX(9deg) scaleX(.86)`, offset: .25, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: 'none' }], 330, hit + late, 'ease-out');
    }
    p.forEach((e, i) => i > 3 && move(e, [{ opacity: 0 }, { opacity: 1 }], 60, 1400));
  },

  /** Apollo, captain of the fencing team: a salute with the long blade of the A, then the lunge along the crossbar pushes the rest out. */
  Fencer(name, move) {
    const [o, l, m, q, a, bar] = name.querySelectorAll('path'), lunge = 1130; a.style.transformOrigin = '12% 88%';
    move(a, [{ transform: 'rotate(-118deg)', opacity: 0 }, { transform: 'rotate(-80deg)', opacity: 1, offset: .2 }, { transform: 'rotate(7deg)', offset: .75 }, { transform: 'none', opacity: 1 }], 270, 850, 'cubic-bezier(.5,0,.3,1)');
    move(bar, [{ transform: 'translateX(-1100px)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translateX(70px)', opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], 260, lunge, 'cubic-bezier(.3,.7,.3,1)');
    [o, l, m, q].forEach((e, i) => move(e, [{ transform: `translateX(${-150 * (i + 1)}px) scaleX(.3)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translateX(${26 + i * 12}px)`, opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], 290, lunge + 90, 'cubic-bezier(.2,.8,.3,1)'));
  },

  /** Baba, the Pigeon Lady: the letters hop up like pigeons after crumbs, and the bird flutters down on top last. */
  Baba(name, move) {
    for (const e of name.querySelectorAll('path')) {
      const b = e.getBBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
      if (y < 45) { const n = Math.sin(x) * 14; // the bird and what flies around it
        move(e, [{ transform: `translate(${70 + n}px,-190px)`, opacity: 0 }, { transform: `translate(${-34 + n}px,-120px)`, opacity: 1, offset: .3 }, { transform: `translate(${24 + n / 2}px,-62px)`, offset: .6 }, { transform: `translate(${-8}px,-20px)`, offset: .82 }, { transform: 'none', opacity: 1 }], 480, 1080, 'ease-in-out'); continue; }
      if (x < 34 || x > 603) { move(e, [{ transform: `translateX(${x < 300 ? 60 : -60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 180, 1330, 'ease-out'); continue; }
      const i = x < 174 ? 0 : x < 325 ? 1 : x < 470 ? 2 : 3, side = i % 2 ? 1 : -1; // the eye goes with its A: only shifts, no turning
      move(e, [{ transform: `translate(${side * 90}px,30px)`, opacity: 0 }, { transform: `translate(${side * 62}px,-64px)`, opacity: 1, offset: .2 }, { transform: `translate(${side * 40}px,6px)`, offset: .4 }, { transform: `translate(${side * 18}px,-34px)`, offset: .6 }, { transform: 'translateY(7px)', offset: .82 }, { transform: 'none', opacity: 1 }], 420, 850 + i * 40, 'ease-in-out');
    }
  },

  /** Billy, a ball of rage: five posters slapped on the wall, each at its own wild angle, and every slap shakes the lot. */
  PunkGoat(name, move) {
    const box = name.querySelector('g'), all = [...box.querySelectorAll('path')], cut = [[-80, -80], [326, 365], [497, 502], [727, 744], [940, 925], [1400, 1400]], at = [850, 925, 985, 1060, 1130], turn = [-24, 21, -17, 26, -22];
    const parts = turn.map((r, i) => { const g = document.createElementNS(name.namespaceURI, 'g'), clip = document.createElementNS(name.namespaceURI, 'g'); all.forEach(p => (i === 4) === (p === all[1]) && clip.append(p.cloneNode()));
      if (i < 4) clip.style.clipPath = `polygon(${cut[i][0]}px -90px,${cut[i + 1][0]}px -90px,${cut[i + 1][1]}px 620px,${cut[i][1]}px 620px) view-box`; g.append(clip); g.style.transformOrigin = `${(cut[i][0] + cut[i + 1][0]) / 2}px 260px`; return g; });
    all.forEach(p => p.remove()); box.append(...parts);
    parts.forEach((g, i) => move(g, [{ transform: `translateY(-60px) rotate(${turn[i]}deg) scale(2.3)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `rotate(${-turn[i] * .3}deg) scale(.88)`, opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 170, at[i], 'cubic-bezier(.6,0,.9,.6)'));
    at.forEach((t, i) => move(box, [{ transform: 'none' }, { transform: `translate(${i % 2 ? 11 : -11}px,14px)`, offset: .3 }, { transform: 'none' }], 70, t + 100, 'linear'));
  },

  /** Drifter, an ancient vampire: three claws rake the name open, one after the other, and the wounds go from red to white. */
  Drifter(name, move) {
    const box = name.querySelector('g'), y = (k, x) => -60 + k * 270 - .2 * (x - 0) + 60;
    const claws = [0, 1, 2].map(k => { const g = box.cloneNode(true); name.append(g); return g; }); box.remove();
    claws.forEach((g, k) => { const to = x => `polygon(-60px ${y(k ? k : -3, -60)}px,${x}px ${y(k ? k : -3, x)}px,${x + 90}px ${y(k + .5, x)}px,${x}px ${y(k === 2 ? 6 : k + 1, x)}px,-60px ${y(k === 2 ? 6 : k + 1, -60)}px) view-box`;
      const t = 850 + [0, 95, 190][k]; move(g, [{ clipPath: to(-160) }, { clipPath: to(1640) }], 210, t, 'cubic-bezier(.5,0,.3,1)');
      for (const p of g.querySelectorAll('path')) move(p, [{ fill: '#e0283a' }, { fill: '#e0283a', offset: .4 }, { fill: '#fff' }], 520, t, 'linear'); });
  },

  /** Holliday, trick shooter: her letters are tossed up like tin cans, spin once in the air as if hit, and drop into line. */
  Astro(name, move) {
    [...name.querySelectorAll('path')].filter(e => e.getBBox().width > 30).forEach((e, i) => { const up = 330 + (i * 53) % 170, way = i % 2 ? 1 : -1;
      move(e, [{ transform: `translateY(520px) rotate(${-way * 40}deg)`, opacity: 0, easing: 'cubic-bezier(.1,.8,.4,1)' }, { opacity: 1, offset: .08 }, { transform: `translateY(${-up}px) rotate(${way * 90}deg)`, opacity: 1, offset: .45, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: `translateY(18px) rotate(${way * 360}deg)`, offset: .88, easing: 'ease-out' }, { transform: `rotate(${way * 360}deg)`, opacity: 1 }], 440, 850 + (i * 5 % 8) * 26, 'linear'); });
  },

  /** Ivy, a gargoyle: she drops as a grey statue, too heavy to bounce, trembles, and the stone comes to life. */
  Tengu(name, move) {
    const box = name.querySelector('g'), p = box.querySelectorAll('path'), hit = 1000;
    move(box, [{ transform: 'translateY(-1500px)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translateY(26px)', opacity: 1 }], hit - 850, 850, 'cubic-bezier(.6,0,1,.7)');
    move(box, [{ offset: 0 }, { transform: 'translateY(26px)', offset: .1 }, { transform: 'translateY(0)' }], 260, hit, 'ease-out');
    p.forEach((e, i) => { move(e, [{ fill: '#7d8480' }, { fill: '#7d8480', offset: .55 }, { fill: '#fff' }], 560, 850, 'linear'); const d = [9, -11, 13, -8, 22][i];
      move(e, [{ transform: 'none' }, { transform: `translate(${d}px,-5px) rotate(${d * .12}deg)` }, { transform: `translate(${-d}px,3px)` }, { transform: `translate(${d * .7}px,-3px) rotate(${-d * .1}deg)` }, { transform: `translate(${-d * .5}px,0)` }, { transform: 'none' }], 300, hit + 70, 'linear'); });
  },

  /** Mina, a vampire of high society: the name opens like a pair of wings, and then the two fangs bite. */
  VampireBat(name, move) {
    const p = [...name.querySelectorAll('path')], bite = 1190;
    p.forEach((e, i) => { e.style.transformOrigin = ['100% 40%', '100% 40%', '0% 40%', '0% 40%'][i]; const s = i < 2 ? -1 : 1;
      move(e, [{ transform: `translate(${-s * [560, 120, 0, 520][i]}px,-120px) scaleX(.02) skewY(${s * 34}deg)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `skewY(${-s * 7}deg)`, opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], 300, 850, 'cubic-bezier(.3,.6,.3,1)'); });
    const box = p[0].parentNode, clip = y => `polygon(-900px -900px,2900px -900px,2900px ${y}px,-900px ${y}px) view-box`;
    move(box, [{ clipPath: clip(566) }, { clipPath: clip(566), offset: .5 }, { clipPath: clip(900) }], 150, bite - 75, 'cubic-bezier(.7,0,.9,.6)');
    for (const e of [p[0], p[2]]) move(e, [{ fill: '#fff' }, { fill: '#e8203c', offset: .15 }, { fill: '#e8203c', offset: .4 }, { fill: '#fff' }], 330, bite, 'linear');
    move(box, [{ transform: 'none' }, { transform: 'translateY(46px)', offset: .3 }, { transform: 'none' }], 200, bite, 'ease-out');
  },

  /** Mo & Krill: big Mo bursts out of the floor with little Krill on his head, and Krill hops off into place. */
  Krill(name, move) {
    const p = name.querySelectorAll('path'), box = p[0].parentNode, mo = document.createElementNS(name.namespaceURI, 'g'), out = 1090;
    mo.append(p[6], p[0]); box.append(mo); mo.style.clipPath = 'polygon(-300px -900px,1700px -900px,1700px 478px,-300px 478px) view-box';
    for (const [e, d] of [[p[6], 0], [p[0], 24]]) move(e, [{ transform: `translateY(520px) rotate(${d ? 7 : -7}deg)` }, { transform: 'translateY(-74px)', offset: .5 }, { transform: 'translateY(12px)', offset: .8 }, { transform: 'none' }], 300, 850 + d, 'cubic-bezier(.3,.4,.4,1)');
    [7, 1, 2, 3, 4, 5].forEach((k, i) => { const x = p[k].getBBox().x, on = 120 + (x - 721) * .62 - x; // where it sits on Mo's head
      move(p[k], [{ transform: `translate(${on}px,130px) scale(.6)`, opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .36 }, { transform: `translate(${on}px,-420px) scale(.6)`, opacity: 1 }], out - 850, 850, 'cubic-bezier(.3,.4,.4,1)');
      move(p[k], [{ offset: 0 }, { transform: `translate(${on * .5}px,-470px) scale(.8) rotate(12deg)`, offset: .4, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: 'translateY(14px) scale(1.04,.94)', offset: .85, easing: 'ease-out' }, { transform: 'none' }], 300, out + (5 - i) * 16, 'ease-out'); });
  },

  /** Nurse Harrow: the needle goes in first, and the name swells out from where it pricked. */
  Nurse(name, move) {
    const p = [...name.querySelectorAll('path')], prick = 990;
    for (const e of [p[9], p[10]]) move(e, [{ transform: 'translate(-560px,-1050px)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translate(34px,64px)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], 190, 850, 'cubic-bezier(.7,0,.9,.8)');
    p.forEach((e, i) => { if (i > 8) return; const b = e.getBBox(), x = 1440 - b.x - b.width / 2, y = 880 - b.y - b.height / 2, far = Math.hypot(x, y) / 1300;
      move(e, [{ transform: `translate(${x * .55}px,${y * .55}px) scale(0)`, fill: '#86e0a4' }, { transform: 'scale(1.17)', fill: '#86e0a4', offset: .55 }, { transform: 'scale(.95)', offset: .78 }, { transform: 'none', fill: '#fff' }], 340, prick + far * 190, 'ease-in-out'); });
  },

  /** Pocket's suitcase: P and t are its two sides, shut tight. They click open, and what was inside springs up. */
  Synth(name, move) {
    const [p, o, c, k, e, t] = name.querySelectorAll('path'), open = 990;
    for (const [s, x] of [[p, 330], [t, -345]]) move(s, [{ transform: `translate(${x}px,40px)`, opacity: 0 }, { transform: `translateX(${x}px)`, opacity: 1, offset: .18 }, { transform: `translateX(${x * 1.05}px)`, opacity: 1, offset: .4, easing: 'cubic-bezier(.2,.9,.3,1)' }, { transform: `translateX(${-x * .1}px)`, offset: .75 }, { transform: 'none', opacity: 1 }], 350, 850, 'ease-out');
    [c, k, o, e].forEach((l, i) => { l.style.transformOrigin = '50% 100%'; const b = l.getBBox(); move(l, [{ transform: `translateX(${(448 - b.x - b.width / 2) * .9}px) scale(.3,0)`, opacity: 0 }, { opacity: 1, offset: .1 }, { transform: 'translateY(-70px) scale(.86,1.34)', opacity: 1, offset: .45 }, { transform: 'scale(1.1,.84)', offset: .72 }, { transform: 'none', opacity: 1 }], 360, open + i * 34, 'ease-out'); });
  },

  /** Shiv's knives: four letters thrown spinning up the slope. Each sticks and quivers. */
  Shiv(name, move) {
    const p = name.querySelectorAll('path');
    [p[2], p[1], p[3], p[0]].forEach((e, i) => { const at = 850 + i * 75, fly = 150;
      move(e, [{ transform: 'translate(-2100px,720px) rotate(-430deg) scale(.7)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: 'translate(16px,-6px)', opacity: 1 }], fly, at, 'linear');
      move(e, [{ offset: 0 }, { transform: 'rotate(7deg)', offset: .15 }, { transform: 'rotate(-5deg)', offset: .35 }, { transform: 'rotate(3deg)', offset: .55 }, { transform: 'rotate(-1.5deg)', offset: .75 }, { transform: 'none' }], 230, at + fly, 'linear'); });
  },

  /** Silver, bounty hunter and werewolf: SIL keeps itself together. VER twitches, and then the beast comes out. */
  Werewolf(name, move) {
    const p = [...name.querySelectorAll('path')], box = document.createElementNS(name.namespaceURI, 'g'), wild = [p[3], p[0], p[1], p[7], p[8], p[6]], turn = 1160;
    [p[2], p[5], p[4]].forEach((e, i) => move(e, [{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 130, 850 + i * 35, 'ease-out'));
    p[0].parentNode.append(box); box.append(...wild); box.style.transformOrigin = '430px 330px';
    move(box, [{ transform: 'translateY(26px) scale(.56)', opacity: 0 }, { transform: 'scale(.56)', opacity: 1 }], 130, 950, 'ease-out');
    move(box, [{ offset: 0 }, { transform: 'scale(.6,.52) rotate(-5deg)', offset: .2 }, { transform: 'scale(.55,.6) rotate(4deg)', offset: .4 }, { transform: 'scale(.62,.5) rotate(-3deg)', offset: .6 }, { transform: 'scale(.56)' }], 110, turn - 110, 'linear');
    move(box, [{ offset: 0 }, { transform: 'scale(1.3,1.36) rotate(5deg)', offset: .4 }, { transform: 'scale(.97) rotate(-1deg)', offset: .75 }, { transform: 'none' }], 300, turn, 'cubic-bezier(.2,.8,.4,1)');
    for (const e of wild) move(e, [{ fill: '#fff' }, { fill: '#ffd36b', offset: .2 }, { fill: '#fff' }], 420, turn, 'linear');
  },

  /** Solomon plays chess: every piece makes one straight, unhurried move. The rook goes last, along the top, and that is mate. */
  Chessmaster(name, move) {
    const p = [...name.querySelectorAll('path')], slide = (e, x, y, at, long = 210) => move(e, [{ transform: `translate(${x}px,${y}px)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], long, at, 'cubic-bezier(.45,0,.15,1)');
    [[1, -500, 0], [2, 0, 430], [0, 0, -430], [3, 500, 0]].forEach(([k, x, y], i) => slide(p[k], x, y, 850 + i * 30));
    [[7, 10, -800], [6, 9, 800], [5, 8, -800]].forEach(([a, b, y], i) => { slide(p[a], 0, y, 960 + i * 75); slide(p[b], 0, y, 960 + i * 75); });
    slide(p[4], 1580, 0, 1250, 260);
  },

  /** Venator's automatic crossbow: three shots, three parts of the name nailed to the wall, dead still. The bolt with his number comes last. */
  Priest(name, move) {
    const path = name.querySelector('path'), part = clip => { const g = document.createElementNS(name.namespaceURI, 'g'); g.append(path.cloneNode()); g.style.clipPath = `polygon(${clip}) view-box`; name.append(g); return g; };
    const low = 352, cuts = [[-20, -20], [353, 290], [862, 862], [1400, 1400]], shots = [0, 1, 2].map(i => part(`${cuts[i][0]}px -20px,${cuts[i + 1][0]}px -20px,${cuts[i + 1][1]}px ${low}px,${cuts[i][1]}px ${low}px`)), v = part(`160px ${low - 3}px,300px ${low - 3}px,300px 440px,160px 440px`), bolt = part(`500px ${low}px,1000px ${low}px,1000px 440px,500px 440px`); path.remove();
    [...shots, bolt].forEach((g, i) => { const at = 850 + i * 125; move(g, [{ transform: 'translateX(1700px)', opacity: 0 }, { opacity: 1, offset: .1 }, { transform: 'translateX(-20px)', opacity: 1, offset: .55 }, { transform: 'translateX(8px)', offset: .72 }, { transform: 'none', opacity: 1 }], 140, at, 'linear');
      shots.slice(0, i).forEach(s => move(s, [{ offset: 0 }, { transform: 'translateX(-9px)', offset: .3 }, { transform: 'none' }], 60, at + 78, 'linear')); });
    move(v, [{ opacity: 0 }, { opacity: 1 }], 10, 925, 'linear');
  },

  /** Warden's cage: the letters are its bars, down from above and up from below. They meet, squeeze and lock. */
  Warden(name, move) {
    [...name.querySelectorAll('path')].forEach((e, i) => { const y = i % 2 ? 1 : -1, x = (i - 2.5) * 46, at = 850 + [0, 40, 80, 80, 40, 0][i];
      move(e, [{ transform: `translate(${x}px,${y * 900}px)`, opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translate(${x}px,0)`, opacity: 1 }], 200, at, 'cubic-bezier(.6,0,.9,.7)');
      move(e, [{ offset: 0 }, { transform: `translateX(${x}px)`, offset: .3, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: `translateX(${-x * .22}px) scaleX(.93)`, offset: .62, easing: 'ease-out' }, { transform: 'none' }], 280, 1130, 'linear'); });
  },

  /** Wraith deals: the letters lie in a pack, fly out one by one and turn over. The one with the spade comes last. */
  Wraith(name, move) {
    const p = name.querySelectorAll('path');
    [0, 1, 2, 3, 4, 5].forEach((k, i) => { const e = p[k], b = e.getBBox(), last = k === 5, x = 90 - b.x - b.width / 2 + i * 14, at = 960 + i * 62 + (last ? 60 : 0);
      move(e, [{ transform: `translate(${x - 260}px,120px) rotate(${-50 + i * 7}deg) scale(.7,.8)`, opacity: 0 }, { transform: `translate(${x}px,0) rotate(${-24 + i * 9}deg) scale(.7,.8)`, opacity: 1 }], 100, 850, 'ease-out');
      move(e, [{ offset: 0 }, { transform: `translate(${x * .5}px,-70px) rotate(${-8 + i * 3}deg) scale(.02,1)`, offset: .45, fill: last ? '#b98cff' : '#fff' }, { transform: `translateX(${last ? 0 : 14}px) scale(1.06)`, offset: .82, fill: last ? '#b98cff' : '#fff' }, { transform: 'none', fill: '#fff' }], last ? 340 : 250, at, 'ease-out'); });
  },

  // The next seventeen are by soma.

  // Calico slips sideways through a narrow cat's pupil. The slit opens at the I.
  Nano(name, move) {
    const slit = r => `polygon(58% -20%,${58 + r * .7}% 12%,${58 + r}% 50%,${58 + r * .7}% 88%,58% 120%,${58 - r * .7}% 88%,${58 - r}% 50%,${58 - r * .7}% 12%) view-box`;
    move(name.querySelector('g'), [{ clipPath: slit(0) }, { clipPath: slit(5), offset: .24 },
      { clipPath: slit(8), offset: .4 }, { clipPath: slit(155) }], 480, 850, 'linear');
    for (const p of name.querySelectorAll('path')) {
      const b = p.getBBox(), x = b.x + b.width / 2;
      move(p, [{ transform: `translateX(${(610 - x) * .2}px) skewX(-9deg)`, fill: '#ae96e2' },
        { transform: 'translateX(24px) skewX(5deg)', fill: '#fff', offset: .76 }, { transform: 'none', fill: '#fff' }
      ], 393, 1000, 'ease-out');
    }
  },

  // Celeste's star opens first. A second bright edge races along the curved underline.
  Unicorn(name, move) {
    const star = name.querySelector('path'), sky = document.createElementNS(name.namespaceURI, 'g');
    name.append(sky);
    sky.append(star);
    const sparkle = r => {
      const points = Array.from({ length: 8 }, (_, i) => {
        const a = i * Math.PI / 4, d = i % 2 ? r * .21 : r;
        return `${165 + Math.cos(a) * d}px ${313 + Math.sin(a) * d}px`;
      });
      return `polygon(${points.join(',')}) view-box`;
    };
    move(sky, [{ clipPath: sparkle(0) }, { clipPath: sparkle(292), offset: .32 },
      { clipPath: sparkle(3100) }], 535, 850, 'cubic-bezier(.4,0,.46,1)');
    move(star, [{ fill: '#ffca66' }, { fill: '#fff' }], 455, 915, 'ease-out');
    const ribbon = document.createElementNS(name.namespaceURI, 'g'), shine = star.cloneNode(false);
    ribbon.append(shine);
    name.append(ribbon);
    const beam = x => `polygon(${x}% 60%,${x + 11}% 60%,${x + 4}% 100%,${x - 7}% 100%) view-box`;
    move(ribbon, [{ clipPath: beam(-12) }, { clipPath: beam(110) }], 315, 1140, 'ease-in-out');
    move(shine, [{ fill: '#ffd768' }, { fill: '#fff' }], 290, 1200, 'ease-in');
  },

  // Danny fires the jetpack. The title lifts as one piece, then sheds the printed sparks.
  Deadpack(name, move) {
    const title = name.querySelector('g');
    move(title, [{ opacity: 0, transform: 'translateY(220px) rotate(7deg)' },
      { opacity: 1, transform: 'translateY(98px) rotate(-4deg)', offset: .26 },
      { opacity: 1, transform: 'translate(4px,-49px) rotate(2deg)', offset: .58 },
      { opacity: 1, transform: 'none' }], 546, 850, 'cubic-bezier(.34,.25,.24,1)');
    for (const p of title.querySelectorAll('path')) {
      const b = p.getBBox();
      if (b.width > 34 || b.height > 46) continue;
      move(p, [{ opacity: 0, fill: '#ffaf45', transform: `translate(${(200 - b.x) * .55}px,52px) scale(.15)` },
        { opacity: 1, fill: '#ffcf61', transform: 'scale(1.7)', offset: .55 },
        { opacity: 1, fill: '#fff', transform: 'none' }], 327, 1010 + b.x * .24, 'ease-out');
    }
  },

  // The round hotel bell rings. The rest swings out from the left jamb.
  Doorman(name, move) {
    const door = document.createElementNS(name.namespaceURI, 'g');
    name.append(door);
    for (const p of name.querySelectorAll('path')) {
      const b = p.getBBox();
      if (b.x + b.width > 201) door.append(p);
      else move(p, [{ opacity: 0, transform: 'scale(.3)', fill: '#ffc672' },
        { opacity: 1, transform: 'scale(1.21)', offset: .49 },
        { opacity: 1, transform: 'none', fill: '#fff' }], 278, 850, 'ease-out');
    }
    door.style.transformOrigin = '178px 193px';
    move(door, [{ transform: 'scaleX(0) skewY(-9deg)' },
      { transform: 'scaleX(.76) skewY(-3deg)', offset: .51 },
      { transform: 'scaleX(1.015) skewY(1deg)', offset: .82 }, { transform: 'none' }
    ], 475, 988, 'cubic-bezier(.33,0,.3,1)');
  },

  // Singularity pulls the chalk letters into a point, then releases them under the radical.
  Dynamo(name, move) {
    const [bar, ...chalk] = name.querySelectorAll('path');
    move(bar, [{ opacity: 0, transform: 'scaleX(.01)' }, { opacity: 1, transform: 'none' }], 255, 1080, 'ease-out');
    for (const p of chalk) {
      const b = p.getBBox(), x = 930 - b.x - b.width / 2, y = 275 - b.y - b.height / 2;
      move(p, [{ opacity: 0, transform: `translate(${x * .45}px,${y + x * .32}px) rotate(48deg) scale(.65)` },
        { opacity: 1, transform: `translate(${x}px,${y}px) rotate(145deg) scale(.14)`, fill: '#7febff', offset: .39, easing: 'cubic-bezier(.12,.86,.26,1)' },
        { opacity: 1, transform: `translateX(${-x * .055}px) rotate(-4deg)`, fill: '#fff', offset: .78 },
        { opacity: 1, transform: 'none', fill: '#fff' }], 585, 850, 'linear');
    }
  },

  // Afterburn catches at each letter's foot. The hot stems stretch up and cool.
  Inferno(name, move) {
    [...name.querySelectorAll('path')].forEach((p, i) => {
      p.style.transformOrigin = '50% 100%';
      move(p, [{ transform: 'scaleY(0) skewX(17deg)', fill: '#fa522c' },
        { transform: 'scaleY(.24) skewX(17deg)', fill: '#ff752c', offset: .23 },
        { transform: `scaleY(${1.13 + .18 * (i % 2)}) skewX(-8deg)`, fill: '#ffda7e', offset: .52 },
        { transform: 'scaleY(.94) skewX(3deg)', fill: '#ffe8b8', offset: .74 },
        { transform: 'none', fill: '#fff' }], 389, 850 + i * 39, 'linear');
    });
  },

  // Soul Exchange. LADY gives up its colour and size to GEIST across the large G.
  Ghost(name, move) {
    for (const p of name.querySelectorAll('path')) {
      const b = p.getBBox(), lady = b.x < 750, x = 778 - b.x - b.width / 2;
      const drained = `translateX(${x * .58}px) scale(.42)`;
      move(p, [{ opacity: 0, transform: lady ? 'translateY(-65px)' : drained, fill: '#81e8ba' },
        { opacity: lady ? 1 : .15, transform: lady ? 'scale(1.12)' : drained, fill: lady ? '#fff' : '#72efac', offset: .28 },
        { opacity: lady ? .25 : 1, transform: lady ? 'scale(.78)' : 'scale(1.13)', fill: lady ? '#9fabb5' : '#72efac', offset: .62 },
        { opacity: 1, transform: 'none', fill: '#fff' }], 598, 850 + Math.abs(x) * .07, 'ease-in-out');
    }
  },

  // Dust Devil turns around the long curling g. Each stroke follows the curve.
  Mirage(name, move) {
    for (const p of name.querySelectorAll('path')) {
      const b = p.getBBox(), x = b.x + b.width / 2, a = (x / 1555) * Math.PI * 2;
      const orbit = t => `translate(${(780 - x + 495 * Math.cos(a + t)) * t / 4}px,${Math.sin(a + t) * 105 * t}px) rotate(${-t * 21}deg) scale(${1 - t * .18})`;
      move(p, [{ opacity: 0, transform: orbit(4), fill: '#f3bc72' },
        { opacity: 1, transform: orbit(2.3), offset: .34 },
        { opacity: 1, transform: orbit(.85), offset: .61 },
        { opacity: 1, transform: 'none', fill: '#fff' }], 535, 850 + x * .075, 'ease-out');
    }
  },

  // The illuminated P is the cover. The remaining pages fan open at the spine.
  Bookworm(name, move) {
    [...name.querySelectorAll('path')].forEach((p, i) => {
      const b = p.getBBox(), cover = i < 2;
      if (cover) {
        move(p, [{ opacity: 0, transform: 'scale(.67)', fill: '#ecc581' },
          { opacity: 1, transform: 'none', fill: '#fff' }], 285, 850 + i * 45, 'ease-out');
        return;
      }
      p.style.transformOrigin = `${465 - b.x}px 50%`;
      move(p, [{ opacity: 0, transform: 'scaleX(-.48) skewY(14deg)' },
        { opacity: .92, transform: 'scaleX(-.03) skewY(16deg)', offset: .32 },
        { opacity: 1, transform: 'scaleX(.55) skewY(-8deg)', offset: .58 },
        { opacity: 1, transform: 'none' }], 338, 930 + b.x * .18, 'ease-out');
    });
  },

  // The swarm scurries in from both sides. The crown drops on the last beat.
  RatKing(name, move) {
    [...name.querySelectorAll('path')].forEach((p, i) => {
      if (i === 6) {
        move(p, [{ opacity: 0, transform: 'translateY(-350px) rotate(-26deg)', fill: '#ffd16a' },
          { opacity: 1, transform: 'translateY(22px) rotate(9deg)', offset: .65 },
          { opacity: 1, transform: 'none', fill: '#fff' }], 245, 1240, 'ease-in-out');
        return;
      }
      const b = p.getBBox(), side = b.x < 770 ? -1 : 1;
      move(p, [{ opacity: 0, transform: `translate(${side * 840}px,180px) scale(.38)` },
        { opacity: 1, transform: `translate(${side * 390}px,125px) rotate(${side * 24}deg) scale(.66)`, offset: .33 },
        { opacity: 1, transform: `translate(${side * 204}px,197px) rotate(${side * -11}deg) scale(.73)`, offset: .5 },
        { opacity: 1, transform: 'translateY(-29px) scale(1.04)', offset: .79 },
        { opacity: 1, transform: 'none' }], 396, 850 + (i * 43 % 133), 'linear');
    });
  },

  // Rem tries to wake up. The eyelids droop almost shut once before opening.
  Familiar(name, move) {
    const lid = document.createElementNS(name.namespaceURI, 'g'), letters = name.querySelector('path');
    name.append(lid);
    lid.append(letters);
    const open = r => `polygon(-10% ${50 - r * .56}%,50% ${50 - r}%,110% ${50 - r * .56}%,110% ${50 + r * .56}%,50% ${50 + r}%,-10% ${50 + r * .56}%) view-box`;
    move(lid, [{ clipPath: open(0) }, { clipPath: open(41), offset: .29 },
      { clipPath: open(3), offset: .48 }, { clipPath: open(95) }], 655, 850, 'ease-in-out');
    move(letters, [{ transform: 'translateY(190px) rotate(-8deg)', fill: '#a39dda' },
      { transform: 'translateY(68px) rotate(4deg)', offset: .53 },
      { transform: 'none', fill: '#fff' }], 670, 850, 'ease-out');
  },

  // Seven's current jumps across five gaps. Each split stroke arcs from the opposite pole.
  Gigawatt(name, move) {
    for (const p of name.querySelectorAll('path')) {
      const b = p.getBBox(), cell = Math.min(4, Math.floor((b.x + b.width / 2) / 295));
      const dir = (b.y + b.height / 2 > 256 ? -1 : 1) * (cell % 2 ? -1 : 1);
      move(p, [{ opacity: 0, transform: `translateY(${195 * dir}px) skewX(25deg)`, fill: '#806bff' },
        { opacity: 1, transform: `translateY(${-38 * dir}px) skewX(-12deg)`, fill: '#9effff', offset: .19 },
        { opacity: .35, transform: `translateY(${24 * dir}px)`, fill: '#7589ff', offset: .29 },
        { opacity: 1, transform: 'none', fill: '#b6fcff', offset: .39 },
        { opacity: 1, transform: 'none', fill: '#fff' }], 292, 850 + 78 * cell, 'linear');
    }
  },

  // Sinclair's two ghosts bow in opposite directions, then share a single silhouette.
  Magician(name, move) {
    const original = name.querySelector('g'), other = original.cloneNode(true);
    name.prepend(other);
    for (const [g, dir] of [[original, 1], [other, -1]]) {
      g.style.transformOrigin = '960px 650px';
      move(g, [{ opacity: 0, transform: `translateX(${dir * 490}px) rotate(${dir * 19}deg) scale(.75)` },
        { opacity: .75, transform: `translateX(${dir * 177}px) rotate(${-dir * 9}deg) scale(.94)`, offset: .44 },
        { opacity: .82, transform: 'none', offset: .82 },
        { opacity: dir > 0 ? 1 : 0, transform: 'none' }], 608, 850, 'ease-in-out');
      for (const p of g.querySelectorAll('path'))
        move(p, [{ fill: dir > 0 ? '#ffc18d' : '#8de1f7' }, { fill: '#fff' }], 186, 1180, 'ease-in');
    }
  },

  // Shocking Reanimation. The mismatched type lies limp until one jolt snaps it upright.
  Frank(name, move) {
    [...name.querySelectorAll('path')].forEach((p, i) => {
      const lean = [-52, 24, -29, -21, 42, 66][i];
      const slump = `translateY(${100 + Math.abs(lean)}px) rotate(${lean}deg) scaleY(.51)`;
      move(p, [{ opacity: 0, transform: slump, fill: '#687f83' },
        { opacity: .7, transform: slump, fill: '#687f83', offset: .25 },
        { opacity: .7, transform: slump, fill: '#687f83', offset: .39 },
        { opacity: 1, transform: `translateY(${-70 - Math.abs(lean)}px) rotate(${-lean * .17}deg) scaleY(1.23)`, fill: '#adffb2', offset: .48 },
        { opacity: 1, transform: 'translateY(19px) scaleY(.91)', fill: '#fff', offset: .67 },
        { opacity: 1, transform: 'none', fill: '#fff' }], 558, 850 + i * 8, 'linear');
    });
  },

  // Violet signs the V down and back up, then flicks across the t.
  Artist(name, move) {
    const v = document.createElementNS(name.namespaceURI, 'g'), script = v.cloneNode(false);
    [...name.querySelectorAll('path')].forEach((p, i) => (i === 10 ? v : script).append(p));
    name.append(v, script);
    const nib = (x, y) => `polygon(-4% -5%,9% -5%,9% ${y}%,${x}% ${y}%,${x}% 105%,-4% 105%) view-box`;
    move(v, [{ clipPath: nib(-4, -5), opacity: 0 },
      { clipPath: nib(10, 95), opacity: 1, offset: .35 },
      { clipPath: nib(45, -5), opacity: 1 }], 239, 850, 'linear');
    const pen = x => `polygon(-5% -5%,${x + 9}% -5%,${x}% 105%,-5% 105%) view-box`;
    move(script, [{ clipPath: pen(-15) }, { clipPath: pen(16), offset: .18 },
      { clipPath: pen(66), offset: .83 }, { clipPath: pen(105) }], 405, 1060, 'linear');
  },

  // A puddle inflates into rounded type. The lower edge sags into hanging drops.
  Viscous(name, move) {
    const pool = name.querySelector('g'), goo = pool.querySelector('path');
    goo.style.transformOrigin = '50% 72%';
    const drip = d => {
      const bottom = Array.from({ length: 61 }, (_, i) =>
        `${110 - 2 * i}% ${d + 10 * Math.cos(i * .87) + 4 * Math.sin(i * .4)}%`);
      return `polygon(-10% -30%,100% -30%,${bottom.join(',')}) view-box`;
    };
    move(pool, [{ clipPath: drip(76) }, { clipPath: drip(71), offset: .57 }, { clipPath: drip(118) }], 550, 936, 'ease-in-out');
    move(goo, [{ opacity: 0, transform: 'scale(.34,.05)', fill: '#80f0a0' },
      { opacity: 1, transform: 'scale(1.19,.24)', fill: '#80f0a0', offset: .24 },
      { opacity: 1, transform: 'scale(.91,1.24)', fill: '#b9ffc6', offset: .54 },
      { opacity: 1, transform: 'scale(1.04,.94)', offset: .75 },
      { opacity: 1, transform: 'none', fill: '#fff' }], 646, 850, 'linear');
  },

  // Slither. A narrow S-shaped band winds through the word and widens in its wake.
  Viper(name, move) {
    const coil = name.querySelector('g');
    function wind(head, phase, width) {
      const rim = sign => Array.from({ length: 26 }, (_, i) => {
        const x = i * 4, wave = Math.sin(i * .46 + phase);
        const radius = Math.max(0, Math.min(width, (head - x) * .83));
        return `${x}% ${47 + 24 * wave + sign * radius}%`;
      });
      return `polygon(${rim(-1).concat(rim(1).reverse()).join(',')}) view-box`;
    }
    move(coil, [{ clipPath: wind(0, 0, 0), opacity: 0 },
      { clipPath: wind(58, -2, 14), opacity: 1, offset: .24 },
      { clipPath: wind(115, -4, 27), opacity: 1, offset: .49 },
      { clipPath: wind(164, -6, 52), opacity: 1, offset: .75 },
      { clipPath: wind(208, -7, 87), opacity: 1 }], 605, 850, 'linear');
    for (const p of coil.querySelectorAll('path'))
      move(p, [{ fill: '#c2f860' }, { fill: '#fff' }], 370, 1070, 'ease-in-out');
  },
};

const IDS = { abrams: 'Atlas', apollo: 'Fencer', baba: 'Baba', bebop: 'Bebop', billy: 'PunkGoat', calico: 'Nano', celeste: 'Unicorn', deadmandanny: 'Deadpack', drifter: 'Drifter', dynamo: 'Dynamo', graves: 'Necro', greytalon: 'Orion', haze: 'Haze', holliday: 'Astro', infernus: 'Inferno', ivy: 'Tengu', kelvin: 'Kelvin', ladygeist: 'Ghost', lash: 'Lash', mcginnis: 'Forge', mina: 'VampireBat', mirage: 'Mirage', mokrill: 'Krill', nurseharrow: 'Nurse', paige: 'Bookworm', paradox: 'Chrono', pocket: 'Synth', ratking: 'RatKing', rem: 'Familiar', seven: 'Gigawatt', shiv: 'Shiv', silver: 'Werewolf', sinclair: 'Magician', solomon: 'Chessmaster', thedoorman: 'Doorman', venator: 'Priest', victor: 'Frank', vindicta: 'Hornet', violet: 'Artist', viscous: 'Viscous', vyper: 'Viper', warden: 'Warden', wraith: 'Wraith', yamato: 'Yamato' };
const norm = id => String(id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const PLAIN = new Set(['svg', 'g', 'path', 'rect', 'defs', 'clippath']);

/** The lettering as elements, so its parts can move. Only plain shapes; null when it can't be read, and the name then simply wipes in. */
async function load(url) {
  try {
    const packed = /^data:image\/svg\+xml;base64,(.+)$/.exec(url);
    if (!packed && root.location.protocol === 'file:') return null; // a page opened from disk may not read its neighbours
    const text = packed ? new TextDecoder().decode(Uint8Array.from(atob(packed[1]), c => c.charCodeAt(0))) : await (await fetch(url)).text();
    const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    const parts = [svg, ...svg.querySelectorAll('*')];
    if (svg.localName !== 'svg' || !parts.every(e => PLAIN.has(e.localName.toLowerCase()) && ![...e.attributes].some(a => /^on|href$/i.test(a.name)))) return null;
    for (const e of parts) e.removeAttribute('clip-path'); // the frame around it would cut off what flies out
    svg.removeAttribute('width'); svg.removeAttribute('height');
    return svg;
  } catch { return null; }
}

/** Plays a hero's entrance on top of img, their finished name. Letters are due 850 ms after the call. Returns the moving
    lettering, its animations and when it has landed (ms); from then on show img, which is Valve's untouched picture. */
function enter(id, letters, img) {
  const own = NAMES[IDS[norm(id)]], box = [img.offsetLeft, img.offsetTop, img.offsetWidth, img.offsetHeight];
  if (!own || !letters || !box[2] || !box[3]) return null;
  const svg = document.importNode(letters, true), look = getComputedStyle(img), [x, y] = look.objectPosition.split(' ').map(parseFloat), third = v => v < 34 ? 'Min' : v > 66 ? 'Max' : 'Mid';
  svg.setAttribute('class', 'hero-letters'); svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('preserveAspectRatio', 'x' + third(x) + 'Y' + third(y));
  svg.style.cssText = 'position:absolute;margin:0;overflow:visible;pointer-events:none;fill:#fff;filter:' + look.filter + ';' + ['left', 'top', 'width', 'height'].map((k, i) => k + ':' + box[i] + 'px').join(';');
  for (const p of svg.querySelectorAll('path')) p.style.cssText = 'transform-box:fill-box;transform-origin:center';
  img.after(svg);
  const anims = []; let land = 0;
  try {
    own(svg, (e, frames, duration, delay = 0, easing = 'cubic-bezier(.16,.84,.3,1)') => { const a = e.animate(frames, { duration, delay, easing, fill: 'both' }); anims.push(a); land = Math.max(land, delay + duration); return a; });
  } catch { for (const a of anims) a.cancel(); svg.remove(); return null; }
  return { svg, anims, land };
}
root.HeroNames = { NAMES, IDS, load, enter };
})(typeof window !== 'undefined' ? window : globalThis);

// All app state and behaviour. renderVals() returns everything index.html shows.
const SAVE = 'deadlock-app-1';
const READY = 'deadlock-match-ready-v1';
const YOUR_BUILD = -1;
// Same tie order and answers as Companion's threat-answer.js. mix is [weapon, vitality, spirit].
const THREATS = [
  { id: 'heal', why: 'Cuts their healing', items: ['healbane', 'toxic-bullets', 'decay'],
    matches: (h) => h.tags.includes('Healing') || h.vs.items.some(([id]) => id === 'healbane') },
  { id: 'gun', why: 'Take less gun damage', items: ['bullet-resilience', 'metal-skin'], matches: (h) => h.mix[0] >= h.mix[2] },
  { id: 'spirit', why: 'Take less spirit damage', items: ['spirit-resilience', 'spellbreaker'], matches: (h) => h.mix[2] >= h.mix[0] },
  { id: 'stun', why: 'Shake off stuns and disables', items: ['dispel-magic', 'unstoppable'], matches: (h) => h.tags.includes('Control') },
  { id: 'dive', why: 'Get away when they jump you', items: ['warp-stone', 'extra-stamina'], matches: (h) => h.tags.includes('Assassin') },
];
const ADVICE_HEIGHT = 82;
const KEEP = ['dismissed', 'outside', 'guide', 'used', 'tab', 'hero', 'pn', 'foes', 'allies', 'build', 'bought', 'color', 'still', 'splash', 'intro', 'sound'];
const FULL_SITE = 'https://bigcatmellow.github.io/deadlock/';

class App extends View.Component {
  constructor(props) {
    super(props);
    const D = (this.D = window.DLDATA);
    this.HI = {};
    this.II = {};
    D.heroes.forEach((h, i) => {
      this.HI[h.id] = i;
    });
    D.items.forEach((x, i) => {
      this.II[x.id] = i;
    });
    this.shop = D.items.filter((x) => !x.lim && x.t <= 4);
    this.state = { outside: [], guide: null, used: {}, ...this.fresh(), ...this.load(), fit: this.fit() };
    Object.assign(this.state, this.readReady());
  }
  // First visit: choose your hero, then the enemies.
  fresh() {
    const hero = 'wraith';
    return {
      tab: 'match',
      hero,
      pn: 0,
      foes: [],
      dismissed: [],
      allies: [hero],
      build: this.plan(hero, 0),
      bought: [],
      stack: [{ type: 'pick', who: 'me', first: true }],
      menu: null,
      color: 'Orange',
      tag: null,
      q: '',
      abil: 0,
      still: false,
      splash: true,
      intro: true,
      sound: true,
    };
  }
  load() {
    let s;
    try {
      s = JSON.parse(localStorage.getItem(SAVE));
    } catch (e) {
      return {};
    }
    if (!s || this.HI[s.hero] === undefined) return {};
    const o = { stack: [] };
    KEEP.forEach((k) => {
      if (s[k] !== undefined) o[k] = s[k];
    });
    // Drop heroes or items that a game update removed.
    ['foes', 'allies'].forEach((k) => {
      o[k] = (o[k] || []).filter((x) => this.HI[x] !== undefined);
    });
    ['build', 'bought'].forEach((k) => {
      o[k] = (o[k] || []).filter((x) => this.II[x] !== undefined);
    });
    return o;
  }
  save() {
    const o = {};
    KEEP.forEach((k) => {
      o[k] = this.state[k];
    });
    try {
      localStorage.setItem(SAVE, JSON.stringify(o));
    } catch (e) {
      /* private window: still works, just not remembered */
    }
  }
  // Upright, the layout is 1080 wide. It scales to the window; spare or missing height goes to the hero art.
  // In a wide window the hero stands on the left (side) and everything else is on the right (css .wide).
  fit() {
    const w = innerWidth,
      hh = innerHeight;
    if (w >= hh * 1.15) {
      const W = Math.min(2800, Math.max(1800, Math.round((1180 * w) / hh))),
        k = Math.min(w / W, hh / 1180),
        h = Math.round(hh / k);
      return { wide: true, cls: 'wide', k, w: W, h, side: Math.round(W * 0.37), x: Math.round((w - W * k) / 2), sheet: h - 40 };
    }
    const k = Math.min(w / 1080, hh / 1740),
      h = Math.min(2400, Math.round(hh / k));
    return { wide: false, cls: '', k, w: 1080, h, side: 1080, x: Math.round((w - 1080 * k) / 2), sheet: h - 40 };
  }
  componentDidMount() {
    addEventListener('resize', (this.onResize = () => this.setState({ fit: this.fit() })));
    addEventListener(
      'keydown',
      (this.onKey = (e) => {
        if (e.key !== 'Escape') return;
        if (this.state.menu) this.setState({ menu: null });
        else if (this.state.stack.length) this.setState({ stack: this.state.stack.slice(0, -1) });
      }),
    );
    document.addEventListener('fullscreenchange', (this.onFull = () => this.forceUpdate()));
    this.onStorage = (e) => {
      if (e.key === READY || e.key === 'deadlock-enemy-team-v1' || e.key === null) this.setState(this.readReady());
    };
    this.onVisible = () => {
      if (document.hidden) clearTimeout(this.noticeTimer);
      else this.setState(this.readReady());
    };
    addEventListener('storage', this.onStorage);
    document.addEventListener('visibilitychange', this.onVisible);
    this.after({});
    FX.after(this.state, {}, null, this.state.fit.k, this.prices(this.state.bought));
    Show.splash();
  }
  componentWillUnmount() {
    clearTimeout(this.noticeTimer);
    removeEventListener('storage', this.onStorage);
    document.removeEventListener('visibilitychange', this.onVisible);
    removeEventListener('resize', this.onResize);
    removeEventListener('keydown', this.onKey);
    document.removeEventListener('fullscreenchange', this.onFull);
  }
  getSnapshotBeforeUpdate() {
    return FX.before(this.state.fit.k);
  }
  componentDidUpdate(props, was, places) {
    this.after(was);
    FX.after(this.state, was, places, this.state.fit.k, this.prices(this.state.bought));
  }
  after(was) {
    const s = this.state,
      top = s.stack[s.stack.length - 1],
      old = (was.stack || [])[(was.stack || []).length - 1];
    this.save();
    // Give the player time to see the sign after closing the picker or returning to Match.
    clearTimeout(this.noticeTimer);
    if (s.notice && !top && s.tab === 'match' && !document.hidden)
      this.noticeTimer = setTimeout(() => this.setState({ notice: false }), 4500);
    document.documentElement.classList.toggle('still', s.still);
    Show.set({ splash: s.splash, intro: s.intro, sound: s.sound, still: s.still });
    if (top && top.type === 'cmp' && (!old || old.a !== top.a || old.b !== top.b)) Show.greet(top.a, top.b);
    if (top && top.type === 'search' && (!old || old.type !== 'search')) document.getElementById('q').select();
    // Fetch this match's big pictures early so sheets open instantly.
    if (s.foes !== was.foes)
      s.foes.forEach((id) => {
        new Image().src = this.art('figures', id);
        new Image().src = this.art('scenes', id);
      });
  }
  art(dir, id) {
    return 'art/' + dir + '/' + id + '.webp';
  }
  fullscreen() {
    this.setState({ menu: null });
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  }
  // Only the Companion writes READY. Keep its lists separate from the live match.
  readReady() {
    const s = this.state, ready = {}, guides = {};
    const clean = (ids) => Array.isArray(ids)
      ? [...new Set(ids.filter((x) => typeof x === 'string' && Object.hasOwn(this.II, x) && !this.it(x).lim))]
      : [];
    try {
      this.enemyPrefs = JSON.parse(localStorage.getItem('deadlock-enemy-team-v1'));
    } catch {
      this.enemyPrefs = null;
    }
    let data;
    try {
      data = JSON.parse(localStorage.getItem(READY));
    } catch {
      return { ready, guides, latest: null, notice: false };
    }
    if (data?.v === 1) {
      for (const { id } of this.D.heroes) {
        const lists = data.guides?.[id];
        if (Array.isArray(lists)) {
          guides[id] = [];
          for (const entry of lists.slice(0, 12)) {
            const name = typeof entry?.name === 'string' && entry.name.trim();
            const items = clean(entry?.items);
            if (name && items.length && !guides[id].some((g) => g.name === name)) guides[id].push({ name, items });
          }
        }
        const b = data.builds?.[id];
        if (!Number.isSafeInteger(b?.at) || b.at < 1 || !Array.isArray(b.items)) continue;
        const items = clean(b.items);
        if (items.length) ready[id] = { items, at: b.at };
      }
    }
    const latest = typeof data?.hero === 'string' && Object.hasOwn(ready, data.hero) ? data.hero : null;
    const change = { ready, guides, latest, notice: !!(ready[s.hero] || s.guide) && s.notice };
    // A named guide has no timestamp. Compare the ordered ids with the last accepted or declined revision.
    if (s.guide) {
      const edit = this.guideEdit(guides);
      if (edit && !s.bought.length) Object.assign(change, this.personal(s.hero, edit));
      return change;
    }
    // On first launch Wraith is only a placeholder behind the picker.
    const own = ready[s.hero];
    if (own && own.at !== s.used[s.hero] && !s.bought.length && !s.stack.some((e) => e.first))
      Object.assign(change, this.personal(s.hero, own));
    return change;
  }
  guideLabel(name, width) {
    const ctx = this.measure ||= document.createElement('canvas').getContext('2d');
    ctx.font = '700 26px "Roboto Condensed", sans-serif';
    const chars = Array.from(name.slice(0, 120));
    if (name.length <= 120 && ctx.measureText(name).width <= width) return name;
    while (chars.length && ctx.measureText(chars.join('') + '\u2026').width > width) chars.pop();
    return chars.join('') + '\u2026';
  }
  guideEdit(guides) {
    const { hero, guide } = this.state;
    const live = guide && guides[hero]?.find((g) => g.name === guide.name);
    return live && live.items.join() !== guide.items.join() && live.items.join() !== guide.skipped ? live : null;
  }
  // Keep purchases from other guides visible, but never queue them here on undo.
  remaining(items, bought) {
    return {
      bought,
      outside: bought.filter((x) => !items.includes(x)),
      build: items.filter((x) => !bought.includes(x)),
    };
  }
  undoBuy(id) {
    const s = this.state;
    this.setState({
      bought: s.bought.filter((x) => x !== id),
      outside: s.outside.filter((x) => x !== id),
      build: s.outside.includes(id) ? s.build : [id, ...s.build],
    });
  }
  personal(id, list, reset = false) {
    const s = this.state, bought = !reset && id === s.hero ? s.bought : [];
    return {
      pn: YOUR_BUILD,
      ...this.remaining(list.items, bought),
      guide: list.name ? list : null,
      used: list.name ? s.used : { ...s.used, [id]: list.at },
      notice: !bought.length,
    };
  }
  // Explicit popular build choices still take precedence over the hero default.
  play(id, pn) {
    const s = this.state, list = s.ready[id], bought = id === s.hero ? s.bought : [];
    if (id !== s.hero || s.stack.some((e) => e.first)) Show.meet(id);
    return {
      hero: id,
      ...(pn === undefined && list
        ? this.personal(id, list)
        : { pn: pn ?? 0, guide: null, ...this.remaining(this.plan(id, pn ?? 0), bought), notice: false }),
      foes: s.foes.filter((x) => x !== id),
      allies: [id, ...s.allies.filter((x) => x !== s.hero && x !== id)].slice(0, 6),
    };
  }
  // New game: pick your hero, then the enemies, then your team. Nothing is cleared until you pick your hero, so a wrong press costs nothing.
  newGame(id) {
    const s = this.state, pn = Math.max(0, s.pn), saved = s.guide ? s.guides[id]?.find((g) => g.name === s.guide.name) || s.guide : s.pn === YOUR_BUILD && s.ready[id];
    this.apply({
      ...(id !== s.hero ? this.play(id) : saved ? this.personal(id, saved, true) : { pn, build: this.plan(id, pn), notice: false }),
      foes: [],
      allies: [id],
      dismissed: [],
      bought: [],
      outside: [],
      tab: 'match',
      stack: [{ type: 'pick', who: 'foes', fresh: true }],
    });
  }
  // Replay purchases in order. A consumed part cannot fund two upgrades.
  // For purchased items return what was paid, for others quote the current shop price.
  prices(order) {
    const owned = new Set(), paid = new Map();
    const parts = (id) => this.D.components[id] || [];
    const quote = (id) => parts(id).reduce((cost, part) => cost - (owned.has(part) ? this.it(part).cost : 0), this.it(id).cost);
    for (const id of order) {
      paid.set(id, quote(id));
      parts(id).forEach((part) => owned.delete(part));
      owned.add(id);
    }
    return (id) => paid.get(id) ?? quote(id);
  }
  it(id) {
    return this.D.items[this.II[id]] || { n: '', s: [] };
  }
  he(id) {
    return (
      this.D.heroes[this.HI[id]] ||
      this.D.heroes[0] || { ab: [], gt: [], builds: [], vs: { watch: [], items: [] }, play: { combo: [], tips: [] }, tags: [], mix: [], c: '#888888' }
    );
  }
  pos(i, c, r) {
    return ((i % c) * 100) / (c - 1) + '% ' + (Math.floor(i / c) * 100) / (r - 1) + '%';
  }
  ip(id) {
    return this.pos(this.II[id], 12, 15);
  }
  tint(id) {
    return { Orange: '#efcb98', Green: '#b9dfb0', Purple: '#d6c2f2' }[this.it(id).c] || '#e9dfcb';
  }
  ap(h, k) {
    return this.pos(this.HI[h] * 4 + k, 16, 11);
  }
  up(i) {
    return ((i % 8) * 100) / 7 + '% ' + (Math.floor(i / 8) * 100) / 10.111 + '%';
  }
  plan(hero, n) {
    const b = (this.he(hero).builds || [])[n];
    if (!b) return [];
    return b.items
      .filter((x) => this.II[x] !== undefined && !this.it(x).lim)
      .slice(0, 18)
      .map((x, i) => [this.it(x).t, i, x])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .map((x) => x[2]);
  }
  shade(c, k) {
    const n = [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k));
    return 'rgb(' + n.join(',') + ')';
  }
  ink(c) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    return r * 0.299 + g * 0.587 + b * 0.114 > 118 ? '#141413' : '#ffffff';
  }
  // The hero's colour, lightened until it reads as text on the dark sheet.
  lite(c) {
    const lum = (v) =>
      v.map((x) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((n, x, i) => n + x * [0.2126, 0.7152, 0.0722][i], 0);
    let v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    while (lum(v) < 0.24) v = v.map((x) => x + (255 - x) * 0.08);
    return 'rgb(' + v.map(Math.round).join(',') + ')';
  }
  // Colour theme as CSS variables; css/app.css (.themed, .hue) uses them.
  theme(h) {
    const on = this.ink(h.c);
    return `--c:${h.c};--on:${on};--lite:${this.lite(h.c)};--icon:${on === '#ffffff' ? 'brightness(0) invert(1)' : 'brightness(0)'}`;
  }
  // Make a change and close the open menu.
  apply(change) {
    this.setState({ ...change, menu: null });
  }
  push(e) {
    this.setState((s) => ({ stack: [...s.stack, e], abil: e.type === 'hero' ? e.abil || 0 : s.abil, menu: null }));
  }
  edit(p) {
    this.setState((s) => ({ stack: [...s.stack.slice(0, -1), { ...s.stack[s.stack.length - 1], ...p }] }));
  }
  // Into the build at the front of its price row, new or already there.
  first(id) {
    const s = this.state;
    if (!s.bought.includes(id)) this.apply({ build: [id, ...s.build.filter((x) => x !== id)] });
  }
  drop(id) {
    const s = this.state;
    this.apply({ outside: s.outside.filter((x) => x !== id), build: s.build.filter((x) => x !== id), bought: s.bought.filter((x) => x !== id) });
  }
  short(h) {
    return h.name.length < 11 ? h.name : h.name.split(' ').pop();
  }
  // One role per hero, by the first tag that defines it: [tag, what adding one brings].
  role(h) {
    return (
      [
        ['Healing', 'Brings a healer'],
        ['Tank / brawler', 'Brings a tank'],
        ['Assassin', 'Brings a diver'],
        ['Control', 'Brings control'],
        ['Gunplay', 'Brings a gunner'],
      ].find(([tag]) => h.tags.includes(tag)) || ['Spirit', 'Brings spirit burst']
    );
  }
  // Heroes to add to your team, with one short reason each. Same rules of thumb as the full site's Team builder:
  // fill what the team lacks, answer the enemy's two biggest threats, then bring a role nobody has.
  suggest() {
    const s = this.state,
      team = s.allies.map((id) => this.he(id)),
      free = this.D.heroes.filter((h) => !s.allies.includes(h.id) && !s.foes.includes(h.id)),
      found = new Map();
    if (team.length > 5) return [];
    const is = (tag) => (h) => h.tags.includes(tag);
    const note = (test, why) => free.filter(test).forEach((h) => found.set(h.id, [...new Set([...(found.get(h.id) || []), why])]));
    if (team.length > 1) {
      const guns = team.filter((h) => h.mix[0] >= 35).length,
        spirit = team.filter((h) => h.mix[2] >= 45).length,
        most = team.length - 1;
      if (!team.some(is('Healing'))) note(is('Healing'), 'Adds healing');
      if (guns >= most && spirit <= 1) note((h) => h.mix[2] >= 60, 'Adds spirit damage');
      else if (spirit >= most && guns <= 1) note((h) => h.mix[0] >= 50, 'Adds gun damage');
      if (!team.some(is('Control'))) note(is('Control'), 'Adds control');
      if (!team.some(is('Tank / brawler'))) note(is('Tank / brawler'), 'Adds a front line');
    }
    const answers = {
      dive: ['Control', 'Locks down their divers'],
      heal: ['Assassin', 'Bursts through healing'],
      gun: ['Tank / brawler', 'Soaks their gunfire'],
      spirit: ['Tank / brawler', 'Soaks their spirit'],
    };
    const count = {};
    s.foes.forEach((id) => this.kinds(this.he(id)).forEach((k) => (count[k] = (count[k] || 0) + 1)));
    Object.keys(answers)
      .filter((k) => count[k])
      .sort((a, b) => count[b] - count[a])
      .filter((k, i, all) => all.findIndex((x) => answers[x][0] === answers[k][0]) === i)
      .slice(0, 2)
      .forEach((k) => note(is(answers[k][0]), answers[k][1]));
    // Most reasons first; between equals, take turns so the row shows different reasons.
    const turns = {};
    const out = [...found]
      .map(([id, why]) => [id, why, (turns[why[0]] = (turns[why[0]] || 0) + 1)])
      .sort((a, b) => b[1].length - a[1].length || a[2] - b[2])
      .slice(0, 6);
    const have = team.map((h) => this.role(h)[0]);
    free.forEach((h) => {
      const [role, why] = this.role(h);
      if (out.length < 6 && !found.has(h.id) && !have.includes(role)) out.push([h.id, [why]]);
    });
    return out.map(([id, why]) => ({ id, why: why[0], all: why.join(' · ') }));
  }
  kinds(h) {
    const o = [],
      w = h.mix[0] || 0,
      p = h.mix[2] || 0;
    if (h.tags.includes('Healing') || h.vs.items.some((x) => x[0] === 'healbane')) o.push('heal');
    if (w >= p) o.push('gun');
    if (p >= w) o.push('spirit');
    if (h.tags.includes('Control')) o.push('stun');
    if (h.tags.includes('Assassin')) o.push('dive');
    return o;
  }
  tile(id, o) {
    const x = this.it(id),
      s = this.state,
      q = s.build.indexOf(id),
      got = s.bought.includes(id);
    return {
      n: x.n,
      p: this.ip(id),
      c: this.tint(id),
      o: 1,
      mark: got ? '✓' : q >= 0 ? 'In build' : null,
      look: () => this.push({ type: 'item', id }),
      quick: (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (got || q >= 0) this.drop(id);
        else this.first(id);
      },
      ...(o || {}),
    };
  }
  card(id, o) {
    const h = this.he(id),
      i = this.HI[id];
    return {
      id,
      name: h.name,
      dark: this.shade(h.c, 0.34),
      he: this.pos(i, 8, 6),
      nm: this.pos(i, 6, 8),
      hd: this.pos(i, 11, 4),
      ring: '2px ' + this.shade(h.c, 0.8),
      o: 1,
      mark: null,
      // Browsing to a hero plays their introduction. Enemies on Match and Team skip it: mid-match has to be instant.
      go: () => {
        this.push({ type: 'hero', id, view: 'kit' });
        Show.meet(id);
      },
      ...(o || {}),
    };
  }
  full(id) {
    const h = this.he(id);
    return { ...this.card(id), c: h.c, on: this.ink(h.c), gt: h.gt, scene: this.art('scenes', id), fig: this.art('figures', id), dark: this.shade(h.c, 0.16) };
  }
  // What to know when you face a hero: the Against tab and the right half of Compare.
  beat(id) {
    const h = this.he(id);
    return {
      plan: h.vs.plan,
      deep: [
        { n: 'When', x: h.vs.when },
        { n: 'They want', x: h.vs.want },
        { n: 'Your chance', x: h.vs.open },
      ],
      watch: h.vs.watch.map(([a, x]) => {
        const i = h.ab.findIndex((o) => o.id === a);
        return { n: (h.ab[i] || {}).n, x, p: this.ap(id, i) };
      }),
      ans: h.vs.items.map(([i, x]) => ({ ...this.tile(i), x })),
    };
  }
  // What hero `a` has against hero `b`: two answers to b's abilities, then the one of b's to look out for.
  // kit = [ability, what it can do, how]; weak = [what answers it, ability, verb, advice for the enemy, advice for the owner].
  matchup(a, b) {
    const A = this.he(a),
      B = this.he(b);
    const answers = (me, foe) =>
      foe.weak.flatMap(([tags, theirs, verb, act, own]) =>
        me.kit
          .map((k) => ({ mine: k[0], fit: k[1].findIndex((t) => tags.includes(t)), how: k[2], theirs, verb, act, own }))
          .filter((k) => k.fit >= 0)
          .sort((x, y) => x.fit - y.fit),
      );
    const all = answers(A, B),
      first = all[0],
      rest = all.filter((k) => k.mine !== first.mine),
      second = rest.find((k) => k.theirs !== first.theirs) || rest[0],
      back = answers(B, A)[0];
    return [
      ...[first, second].map((k) => ({
        n: `${A.ab[k.mine].n} ${k.verb} ${B.ab[k.theirs].n}`,
        x: `${k.act} ${k.how}`,
        p: this.ap(a, k.mine),
        q: this.ap(b, k.theirs),
        vars: this.theme(A),
        vars2: this.theme(B),
      })),
      {
        n: `${B.ab[back.mine].n} ${back.verb} your ${A.ab[back.theirs].n}`,
        x: `${back.how} ${back.own}`,
        p: this.ap(b, back.mine),
        q: this.ap(a, back.theirs),
        vars: this.theme(B),
        vars2: this.theme(A),
      },
    ];
  }
  // Compare always has you on the left. Without a hero to face, it takes the first enemy.
  versus(id) {
    const s = this.state,
      b = id && id !== s.hero ? id : s.foes[0] || (s.hero === 'paradox' ? 'haze' : 'paradox');
    this.push({ type: 'cmp', a: s.hero, b });
  }
  // Hero sheet: the whole figure stands in the space above the tabs. Wide, short figures sit higher so the name clears them.
  stand(h, sheet) {
    if (this.state.fit.wide) {
      // Beside the tabs: 720 wide, the whole height of the sheet.
      const k = Math.min(680 / h.fig[0], 800 / h.fig[1]),
        fw = Math.round(h.fig[0] * k),
        fh = Math.round(h.fig[1] * k);
      return { body: 790, fw, fh, fx: Math.round((720 - fw) / 2), fy: 150 + Math.round((800 - fh) * 0.4) };
    }
    const body = Math.max(740, Math.min(790, Math.round(sheet * 0.43))),
      room = sheet - body - 212,
      k = Math.min(1000 / h.fig[0], (room - 30) / h.fig[1]),
      fw = Math.round(h.fig[0] * k),
      fh = Math.round(h.fig[1] * k);
    return { body, fw, fh, fx: Math.round((1080 - fw) / 2), fy: Math.round((room - 30 - fh) * 0.6) };
  }
  advice(s, price) {
    if (!s.foes.length) return null;
    // Only honor a manual Companion priority for this same lineup.
    const prefs = this.enemyPrefs;
    const pin = Array.isArray(prefs?.team) && prefs.team.length === s.foes.length &&
      s.foes.every((id) => prefs.team.includes(id)) && prefs.pin;
    let best;
    for (const threat of THREATS) {
      if (s.dismissed.includes(threat.id) || threat.items.some((id) => s.bought.includes(id))) continue;
      const foes = s.foes.filter((id) => threat.matches(this.he(id)));
      if (!foes.length) continue;
      if (!best || foes.length > best.foes.length || threat.id === pin) best = { threat, foes };
      if (threat.id === pin) break;
    }
    if (!best) return null;
    const { threat, foes } = best, item = threat.items[0];
    return {
      ...this.tile(item),
      height: ADVICE_HEIGHT,
      why: threat.why,
      cost: price(item),
      faces: foes.map((id) => ({ name: this.he(id).name, p: this.card(id).hd })),
      queued: s.build[0] === item,
      canQueue: s.build[0] !== item,
      buy: () => this.first(item),
      skip: () => this.apply({ dismissed: [...s.dismissed, threat.id] }),
    };
  }
  // The whole build on Match, one row per price: with 1,600 souls you look at the 1600 row. Nothing has to be clicked
  // to keep it right. Counters carry "vs" and the faces they beat: any build item that does the job, then the fewest
  // extra items that leave no enemy unanswered. Space left over in a row shows what this hero's other builds buy there,
  // with an icon for what it adds. Tiles are as large as the window allows while the hero above keeps at least 330 px.
  order(s, hits, advice, price) {
    const mine = [...s.bought, ...s.build],
      beats = {},
      against = {};
    s.foes.forEach((f) => this.he(f).vs.items.forEach(([id]) => (beats[id] = [...(beats[id] || []), f])));
    let open = s.foes;
    const use = (id) => {
      against[id] = beats[id];
      open = open.filter((f) => !beats[id].includes(f));
    };
    mine.filter((id) => beats[id]).forEach(use);
    while (open.length) {
      const left = (id) => beats[id].filter((f) => open.includes(f)).length,
        best = Object.keys(beats).sort((a, b) => left(b) - left(a) || price(a) - price(b))[0];
      if (!best || !left(best)) break;
      use(best);
    }
    const extra = Object.keys(against).filter((id) => !mine.includes(id)),
      tier = (id) => Math.min(this.it(id).t, 4),
      rows = s.pn === YOUR_BUILD
        ? [{ cost: 'Buy', ids: s.build }, { cost: 'Vs', ids: extra }, { cost: 'Got', ids: s.bought }].filter((r) => r.ids.length)
        : [1, 2, 3, 4]
          .map((t) => ({ t, cost: [800, 1600, 3200, 6400][t - 1], ids: [...mine, ...extra].filter((id) => tier(id) === t) }))
          .filter((r) => r.ids.length);
    const room = s.fit.h - 124 - (s.fit.wide ? 42 : 330) - 122 - 18 * 3 - 72 - 20 - (advice?.height || 0),
      across = s.fit.wide ? s.fit.w - s.fit.side - 64 - 96 : 920,
      most = s.fit.wide ? 16 : 12;
    let cols = s.fit.wide ? Math.ceil((across + 10) / 186) : 5,
      wide,
      tall;
    for (; ; cols++) {
      wide = Math.floor((across - 10 * (cols - 1)) / cols);
      tall = wide + 44;
      const lines = rows.reduce((n, r) => n + Math.ceil(r.ids.length / cols), 0);
      if (cols === most || lines * (tall + 10) + rows.length * 4 <= room) break;
    }
    const votes = {};
    (this.he(s.hero).builds || []).forEach((b) => b.items.forEach((id) => (votes[id] = (votes[id] || 0) + b.m)));
    const liked = Object.keys(votes)
      .filter((id) => this.II[id] !== undefined && !this.it(id).lim && !mine.includes(id) && !extra.includes(id))
      .sort((a, b) => votes[b] - votes[a]);
    // What an optional item adds, and its picture on the icon sheet. Damage shows bullets or the spirit star.
    const WANT = [
      ['damage', 'more damage', 12, 23],
      ['survival', 'stay alive', 5],
      ['mobility', 'move faster', 2],
      ['control', 'slow or stop enemies', 4],
      ['shred', 'break armour', 7],
    ];
    const spirit = (id) => /\bspirit\b/i.test(this.it(id).tags) && !/\b(weapon|bullet|fire rate|headshot)\b/i.test(this.it(id).tags);
    const tile = (id, want) => {
      const got = s.bought.includes(id),
        vs = !got && against[id],
        face = vs ? Math.min(40, Math.floor((wide - 36 + 7 * (vs.length - 1)) / vs.length)) : 0;
      return this.tile(id, {
        id,
        price: s.pn === YOUR_BUILD && !got ? price(id) : null,
        vsIds: (vs || []).join(' '),
        got: got + '',
        o: got ? 0.28 : 1,
        c: want ? '#2b2926' : this.tint(id),
        ink: want ? '#e9dfcb' : '#191918',
        say: this.it(id).n + (got ? ', bought' : vs ? ', against ' + vs.map((f) => this.he(f).name).join(', ') : want ? ', ' + want[1] : ''),
        mark: got ? '✓' : null,
        vs: !!vs,
        faces: (vs || []).map((f, i) => ({ p: this.card(f).hd, w: face, gap: i ? -7 : 0 })),
        plus: !!want,
        icon: want ? this.up(want[3] && spirit(id) ? want[3] : want[2]) : null,
        ring: id === s.build[0] ? '4px #7fe0c4' : vs ? '3px #d99a3c' : want ? '1px #6d6759' : '0px transparent',
        cross: () => got ? this.undoBuy(id) : this.setState({
          bought: [...s.bought, id],
          outside: s.build.includes(id) ? s.outside : [...s.outside, id],
          build: s.build.filter((x) => x !== id),
        }),
      });
    };
    const items = ({ t, ids }) => {
      const out = ids.map((id) => tile(id)),
        used = [];
      if (!t) return out;
      WANT.forEach((want) => {
        const id = liked.find((x) => tier(x) === t && !used.includes(x) && hits(this.it(x), want[0]));
        if (!id || out.length % cols === 0 || used.length > 2) return;
        used.push(id);
        out.push(tile(id, want));
      });
      return out;
    };
    return {
      empty: !mine.length,
      cols,
      wide,
      tall,
      font: cols < 7 ? 19 : 16,

      rows: rows.map((r) => {
        const tiles = items(r);
        // A tier with different prices needs individual labels, not another row.
        if (r.t && tiles.some((t) => price(t.id) !== r.cost)) {
          tiles.forEach((t) => { t.price = price(t.id); });
          return { cost: 'T' + r.t, items: tiles };
        }
        return { cost: r.cost, items: tiles };
      }),
    };
  }
  renderVals() {
    const s = this.state,
      top = s.stack[s.stack.length - 1],
      cream = '#f1e4c8',
      wh = 'brightness(0) invert(.92)',
      bl = 'brightness(0)';
    const price = this.prices(s.bought);
    const soul = (n) => (n || 0).toLocaleString('en-US') + ' souls';
    const NEED = [
      ['defense', 'Resist damage', /\b(resistance(?! shred)|defense|parry)\b/i],
      ['antiheal', 'Stop healing', /\banti heal\b/i],
      ['mobility', 'Move / escape', /(?<!slow )\b(mobility|stamina|escape|stealth)\b/i],
      ['cleanse', 'Remove debuffs', /\b(cleanse|dispel|debuff resistance|crowd control immunity)\b/i],
      [
        'control',
        'Control enemies',
        /(?<!(resistance|barrier) )\b(crowd control|slow(?! resistance)|silence|disarm|stun|fire rate reduction|spirit power reduction)\b/i,
      ],
      ['survival', 'Stay alive', /\b(health(?! cost)|barrier|survival|invulnerability)\b/i],
      [
        'damage',
        'More damage',
        /\b(weapon damage|bullet damage|headshot|burst|area damage|spirit on hit)\b|\bfire rate\b(?! reduction)|\bspirit (damage|power)\b(?! reduction)/i,
      ],
      ['shred', 'Kill tanks', /\b(resistance shred|armor piercer)\b/i],
    ];
    const needOf = (id) => NEED.find((n) => n[0] === id),
      hits = (x, id) => needOf(id)[2].test(x.tags || '');
    const TH = [
      ['heal', 'Healing', ['healbane', 'toxic-bullets', 'decay']],
      ['gun', 'Gunfire', ['bullet-resilience', 'metal-skin']],
      ['spirit', 'Spirit', ['spirit-resilience', 'spellbreaker']],
      ['stun', 'Stuns', ['dispel-magic', 'unstoppable']],
      ['dive', 'Divers', ['warp-stone', 'extra-stamina']],
    ];
    const has = (id) => s.build.includes(id) || s.bought.includes(id);
    const rank = TH.map(([id, name, items]) => {
      const from = s.foes.filter((f) => this.kinds(this.he(f)).includes(id));
      return { id, name, from, item: items.find((x) => !s.bought.includes(x)) || items[0], done: items.some(has) };
    });
    const v = { fit: s.fit, q: s.q, setQ: (e) => this.setState({ q: e.target.value }), sheet: null, menu: null };
    const m = this.full(s.hero),
      mh = this.he(s.hero);
    v.me = {
      ...m,
      vars: this.theme(mh),
      off: -Math.max(0, Math.min((mh.y || 0) - 20, 440)),
      open: () => this.push({ type: 'hero', id: s.hero, view: 'kit' }),
      ab: mh.ab.map((a, k) => ({
        n: a.n,
        p: this.ap(s.hero, k),
        open: () => {
          this.push({ type: 'hero', id: s.hero, view: 'kit', abil: k });
        },
      })),
    };
    v.ic = { search: this.up(8) };
    ['Match', 'Heroes', 'Items', 'Team'].forEach((x) => {
      v['is' + x] = s.tab === x.toLowerCase();
    });
    v.foes = [0, 1, 2, 3, 4, 5].map((i) => {
      const id = s.foes[i];
      if (!id)
        return {
          id: null,
          short: 'Add',
          hd: '-9999px 0',
          he: '-9999px 0',
          nm: '-9999px 0',
          dark: '#201f1d',
          edge: '#6d6759',
          wn: '',
          wt: 'Add enemy',
          open: () => this.push({ type: 'pick', who: 'foes' }),
        };
      const h = this.he(id);
      return {
        ...this.card(id),
        banner: this.art('banners', id),
        logo: `art/names/${id}.svg`,
        short: this.short(h),
        edge: this.shade(h.c, 0.8),
        wt: h.vs.plan,
        wn: h.vs.peak,
        open: () => this.push({ type: 'hero', id, view: 'vs' }),
      };
    });
    v.pickFoes = () => this.push({ type: 'pick', who: 'foes' });
    v.hasEnemies = s.foes.length > 0;
    v.noEnemies = !v.hasEnemies;
    v.enemyRow = v.hasEnemies ? () => this.push({ type: 'watch' }) : v.pickFoes;
    v.rowLabel = v.hasEnemies ? 'Watch out for' : 'Edit enemies';
    v.rowWidth = v.hasEnemies ? 128 : 64;
    v.pickAllies = () => this.push({ type: 'pick', who: 'allies' });
    const pending = [s.latest, s.hero].find((id) => id && s.ready[id] && s.ready[id].at !== s.used[id]);
    const edit = this.guideEdit(s.guides);
    if (edit) {
      v.offer = {
        vars: this.theme(mh),
        label: 'Use updated guide',
        use: () => this.apply(this.personal(s.hero, edit)),
        skip: () => this.apply({ guide: { ...s.guide, skipped: edit.items.join() } }),
      };
    } else if (pending) {
      const h = this.he(pending);
      v.offer = {
        vars: this.theme(h),
        label: pending === s.hero ? 'Use updated build' : 'Use ' + h.name + ' build',
        use: () => this.apply(this.play(pending)),
        skip: () => this.apply({ used: { ...s.used, [pending]: s.ready[pending].at } }),
      };
    } else if (s.notice && !s.bought.length) v.notice = 'Your ' + mh.name + ' build is ready';
    const next = s.build[0], last = s.bought.at(-1);
    v.follow = {
      name: s.guide?.name || (s.pn === YOUR_BUILD ? 'Your build' : mh.builds[s.pn]?.n || 'Builds'),
      next: next && this.it(next).n,
      price: next && price(next),
      done: !next,
      skip: s.build.length > 1 && (() => this.setState({ build: [s.build[1], next, ...s.build.slice(2)] })),
      undo: last && (() => this.undoBuy(last)),
    };
    v.follow.short = this.guideLabel(v.follow.name, 308);
    v.advice = this.advice(s, price);
    v.order = this.order(s, hits, v.advice, price);
    v.openBuild = () => this.push({ type: 'build' });
    v.openBuilds = () => this.push({ type: 'guides' });
    v.goItems = () => this.setState({ tab: 'items', stack: [] });
    v.needs = NEED.map(([id, n], i) => ({ n, p: this.up(i), sheet: () => this.push({ type: 'grid', need: id }) }));
    v.roster = v.isHeroes
      ? this.D.heroes.map((h) =>
          this.card(h.id, {
            c: h.c,
            banner: this.art('banners', h.id),
            logo: `art/names/${h.id}.svg`,
            o: !s.tag || h.tags.includes(s.tag) ? 1 : 0.14,
            mark: h.id === s.hero ? 'You' : null,
          }),
        )
      : [];
    v.filterLabel = s.tag || 'Filter';
    v.filterCls = s.tag ? 'pri' : '';
    v.toggleFilter = () => this.setState({ menu: 'filter' });
    v.openCompare = () => this.versus();
    const COL = { Orange: ['Weapon', '#efa64a', '#5a3a12'], Green: ['Vitality', '#82c98a', '#1f4a2c'], Purple: ['Spirit', '#b495ed', '#41305f'] };
    v.colors = Object.keys(COL).map((c) => ({
      n: COL[c][0],
      bg: s.color === c ? COL[c][1] : '#2b2926',
      fg: s.color === c ? '#191918' : COL[c][1],
      edge: COL[c][1],
      pick: () => this.setState({ color: c }),
    }));
    // Wide: as few cards in a row as the height allows, so they are as big as they can be.
    v.itemCols = 7;
    if (v.isItems && s.fit.wide) {
      const counts = [1, 2, 3, 4].map((k) => this.shop.filter((x) => x.c === s.color && x.t === k).length);
      const needs = (c) => counts.reduce((n, x) => n + Math.ceil(x / c) * ((s.fit.w - 130 - 10 * (c - 1)) / c + 50), 24);
      while (v.itemCols < 20 && needs(v.itemCols) > s.fit.h - 124 - 24 - 14 - 68 - 90 - 24) v.itemCols++;
    }
    v.rosterCols = s.fit.wide ? (s.fit.w < 2000 ? 5 : 6) : 3;
    v.rosterRows = s.fit.wide ? Math.ceil(this.D.heroes.length / v.rosterCols) : 15;
    v.tiers = v.isItems
      ? [1, 2, 3, 4].map((k) => ({
          t: k,
          cost: [800, 1600, 3200, 6400][k - 1],
          items: this.shop.filter((x) => x.c === s.color && x.t === k).map((x) => this.tile(x.id)),
        }))
      : [];
    v.threats = rank.map((r) => ({
      name: r.name,
      count: r.from.length,
      item: this.it(r.item).n,
      p: this.ip(r.item),
      bg: this.tint(r.item),
      o: r.from.length ? 1 : 0.35,
      look: () => this.push({ type: 'item', id: r.item }),
    }));
    v.allies = [0, 1, 2, 3, 4, 5].map((i) =>
      s.allies[i]
        ? this.card(
            s.allies[i],
            s.allies[i] === s.hero ? { mark: 'You' } : { remove: () => this.setState({ allies: s.allies.filter((x) => x !== s.allies[i]) }) },
          )
        : { name: 'Add', dark: '#201f1d', he: '-9999px 0', nm: '-9999px 0', ring: '2px #6d6759', o: 1, mark: '+', go: v.pickAllies },
    );
    const tips = (top ? top.type === 'pick' && top.who === 'allies' : v.isTeam) ? this.suggest() : [];
    v.tips = tips.map(({ id, why, all }) => {
      const h = this.he(id),
        change = { allies: [...s.allies, id] };
      return {
        why,
        all: h.name + ' · ' + all,
        short: this.short(h),
        hd: this.card(id).hd,
        edge: this.shade(h.c, 0.8),
        add: () => {
          this.setState(change);
          if (!top) Show.voice(id);
        },
      };
    });
    v.hasTips = !!tips.length;
    const go = (tab) => () => this.setState({ tab, stack: [], menu: null }),
      hd = (id) => (id ? this.pos(this.HI[id], 11, 4) : null);
    // Heroes shows you; Team shows you first, then all your teammates, smaller and closer as it fills.
    const team = [s.hero, ...s.allies.filter((x) => x !== s.hero)].slice(0, 6),
      size = [56, 56, 56, 52, 48, 44][team.length - 1],
      crew = team.map((x, i) => ({ p: hd(x), w: size, m: i ? (team.length > 3 ? -12 : -18) : 0 }));
    v.dock = [
      ['Match', 'match', { ui: this.up(15) }],
      ['Heroes', 'heroes', { crew: [{ p: hd(s.hero), w: 56, m: 0 }] }],
      ['Items', 'items', { ui: this.up(12) }],
      ['Team', 'team', { crew }],
      ['More', 'more', { ui: this.up(16) }],
    ].map(([n, id, o]) => {
      const on = id === 'more' ? s.menu === 'more' : s.tab === id && s.menu !== 'more';
      return {
        n,
        ui: null,
        crew: [],
        ...o,
        cur: on ? 'page' : 'false',
        bg: 'transparent', // the paper strip (fx.js) lies behind it
        fg: on ? '#191918' : '#c9c1b0',
        f: on ? bl : wh,
        go: id === 'more' ? () => this.setState({ menu: s.menu === 'more' ? null : 'more', stack: [] }) : go(id),
      };
    });
    v.replay = () => Show.replay();
    v.closeMenu = () => this.setState({ menu: null });
    v.toggleMe = () => this.setState({ menu: 'me' });
    v.newGame = () => this.push({ type: 'pick', who: 'me', fresh: true });
    v.openSearch = () => this.push({ type: 'search' });
    const mi = (n, ui, f, on) => ({ n, ui: ui === null ? null : this.up(ui), go: f, bg: on ? cream : 'transparent', fg: on ? '#191918' : '#e9dfcb' }),
      site = (hash) => () => {
        this.setState({ menu: null });
        window.open(FULL_SITE + hash, '_blank', 'noopener');
      };
    if (s.menu === 'more')
      v.menu = {
        at: 'right:16px;bottom:136px',
        w: 380,
        cols: 1,
        items: [
          mi('Search', 8, v.openSearch),
          mi('Compare heroes', 22, v.openCompare),
          mi('Learn ↗', 10, site('#learn')),
          mi('Playtests ↗', 11, site('#tracker')),
          mi('Settings', 9, () => this.push({ type: 'settings' })),
        ],
      };
    if (s.menu === 'me')
      v.menu = {
        at: `left:${s.fit.side - 442}px;top:100px`,
        w: 400,
        cols: 1,
        items: [
          mi('Change hero', 14, () => this.push({ type: 'pick', who: 'me' })),
          mi('Change build', 12, v.openBuilds),
          mi('Clear purchases', 3, () => this.apply({ build: [...s.bought.filter((id) => !s.outside.includes(id)), ...s.build], bought: [], outside: [] })),
        ],
      };
    if (s.menu === 'filter') {
      const tags = [...new Set(this.D.heroes.flatMap((h) => h.tags))].sort();
      v.menu = {
        at: 'right:32px;top:98px',
        w: 560,
        cols: 2,
        items: ['All', ...tags].map((g) => mi(g, null, () => this.setState({ tag: g === 'All' ? null : g, menu: null }), g === (s.tag || 'All'))),
      };
    }
    v.closeAll = () => this.setState({ stack: [] });
    v.back = () => this.setState({ stack: s.stack.slice(0, -1) });
    if (!top) return v;
    const sh = (v.sheet = { key: s.stack.length + top.type + (top.id || top.who || top.need || ''), h: 1880, c: cream, title: null, x: true, done: false });
    const T = top.type,
      wide = s.fit.wide;
    if (T === 'watch') {
      Object.assign(sh, { watch: true, title: 'Watch out for', w: wide && s.foes.length > 1 ? 1700 : 1080, h: 128 + 258 * Math.ceil(s.foes.length / (wide && s.foes.length > 1 ? 2 : 1)) });
      v.editEnemies = () => this.edit({ type: 'pick', who: 'foes' });
      v.watch = v.foes.slice(0, s.foes.length).map((f) => ({
        ...f, vars: this.theme(this.he(f.id)), ability: this.beat(f.id).watch[0],
      }));
    }
    if (T === 'guides') {
      const remainingCost = (ids) => {
        const left = ids.filter((id) => !s.bought.includes(id));
        const projected = this.prices([...s.bought, ...left]);
        return left.reduce((sum, id) => sum + projected(id), 0);
      };
      const row = (name, ids, active, pick) => ({
        name, short: this.guideLabel(name, 470), active: String(active),
        price: s.bought.length ? remainingCost(ids).toLocaleString('en-US') + ' left' : soul(remainingCost(ids)),
        items: ids.slice(0, 4).map((id) => this.tile(id)),
        use: () => this.apply({ ...pick(), stack: [], tab: 'match' }),
      });
      const own = s.ready[s.hero];
      v.guides = [
        ...(own ? [row('Your build', own.items, !s.guide && s.pn === YOUR_BUILD, () => this.personal(s.hero, own))] : []),
        ...(s.guides[s.hero] || []).map((g) => row(g.name, g.items, s.guide?.name === g.name, () => this.personal(s.hero, g))),
        ...mh.builds.map((b, i) => row(b.n, this.plan(s.hero, i), s.pn === i, () => this.play(s.hero, i))),
      ];
      const height = Math.min(132, Math.floor((s.fit.sheet - 128) / v.guides.length));
      Object.assign(sh, { guides: true, title: mh.name + ' builds', c: mh.c, h: 128 + height * v.guides.length });
    }
    if (T === 'hero') {
      const id = top.id,
        h = this.he(id),
        f = this.full(id),
        mine = id === s.hero,
        foe = s.foes.includes(id),
        k = Math.min(s.abil, 3),
        a = h.ab[k] || { up: [], with: [] };
      Object.assign(sh, { hero: true, c: h.c, cls: 'themed hero-sheet', vars: this.theme(h), ...(wide ? { w: 1800, h: 1000 } : {}) });
      const tab = (n, view) => {
        const on = top.view === view;
        return { n, go: () => this.edit({ view }), cls: on ? 'hue' : '' };
      };
      v.H = {
        ...f,
        ...this.stand(h, s.fit.sheet),
        tabs: [tab('Abilities', 'kit'), ...(mine ? [] : [tab('Against', 'vs')]), tab('Builds', 'builds')],
        // The short version. The eight tips are for before a game, so they are in the Companion (owner, 2026-12-29).
        how: {
          plan: h.play.plan,
          combo: h.play.combo.map(([i, n], j) => ({ n, p: this.ap(id, i), next: j > 0 })),
          all: () => window.open('../deadlock/dist/web/#hero/' + id + '/play', '_blank', 'noopener'),
        },
        isKit: top.view === 'kit',
        isVs: top.view === 'vs',
        isBuilds: top.view === 'builds',
        ab: h.ab.map((x, i) => ({
          n: x.n,
          e: x.e,
          on: i === k ? 'true' : 'false',
          p: this.ap(id, i),
          sel: () => this.setState({ abil: i }),
        })),
        cur: { ups: a.up.map((x, i) => ({ t: 'T' + (i + 1), x })), pairs: (a.with || []).map(([x, gain]) => ({ ...this.tile(x), gain })) },
        ...this.beat(id),
        ans: h.vs.items.map(([i, x]) => ({
          ...this.tile(i),
          x,
          lab: s.bought.includes(i) ? '✓ Bought' : s.build.includes(i) ? 'In build' : 'Add to build',
          cls: s.build.includes(i) || s.bought.includes(i) ? '' : 'pri',
          add: () => (s.build.includes(i) || s.bought.includes(i) ? this.push({ type: 'item', id: i }) : this.first(i)),
        })),
        builds: [
          ...(s.ready[id] ? [{
            n: 'Your build',
            sub: 'From Companion',
            items: s.ready[id].items.slice(0, 4).map((x) => this.tile(x)),
            use: () => this.apply({ ...this.play(id), stack: [], tab: 'match' }),
          }] : []),
          ...h.builds.map((b, n) => ({
            n: b.n,
            sub: b.m.toLocaleString('en-US') + ' games · ' + b.w + '% wins',
            items: b.items
              .filter((x) => this.II[x] !== undefined && this.it(x).t > 2)
              .slice(0, 4)
              .map((x) => this.tile(x)),
            use: () => this.apply({ ...this.play(id, n), stack: [], tab: 'match' }),
          })),
        ],
        acts: [
          mine
            ? { n: 'Your hero ✓', cls: '', go: v.back }
            : foe
              ? null
              : { n: 'Play ' + h.name, cls: 'pri', go: () => this.apply({ ...this.play(id), stack: [], tab: 'match' }) },
          ...(mine
            ? []
            : [
                {
                  n: foe ? 'Remove enemy' : s.foes.length > 5 ? 'Enemies full' : 'Add enemy',
                  cls: '',
                  go: () =>
                    foe
                      ? this.apply({
                          foes: s.foes.filter((x) => x !== id),
                          stack: s.foes.length === 1 ? s.stack.filter((e) => e.type !== 'watch') : s.stack,
                        })
                      : s.foes.length > 5
                        ? null
                        : this.apply({ foes: [...s.foes, id], allies: s.allies.filter((x) => x !== id) }),
                },
              ]),
          { n: 'Compare', cls: '', go: () => this.versus(id) },
        ].filter(Boolean),
      };
    }
    if (T === 'item') {
      const x = this.it(top.id),
        id = top.id,
        q = s.build.indexOf(id),
        got = s.bought.includes(id),
        C = COL[x.c] || COL.Orange;
      const secs = x.s.map((e) => ({
        k: e.kind === 'innate' ? null : e.kind,
        text: e.text,
        stats: (e.stats || []).slice(0, 8).map((y) => ({ v: y[0], n: y[1] })),
      }));
      const need = secs.reduce(
        (n, e) => n + (e.k ? 36 : 0) + (e.text ? Math.ceil(e.text.length / 88) * 33 + 12 : 0) + Math.ceil(e.stats.length / 4) * 112 + 20,
        0,
      );
      Object.assign(sh, { item: true, c: C[1], h: Math.min(1800, 256 + 24 + need + 132 + 10) });
      v.I = {
        bg: this.tint(id),
        n: x.n,
        p: this.ip(id),
        c: C[1],
        dk: C[2],
        kind: C[0] + ' · Tier ' + x.t,
        cost: soul(price(id)),
        secs,
        acts: [
          ...(got || q >= 0 ? [{ n: 'Remove', cls: '', go: () => this.drop(id) }] : [{ n: 'Add to build', cls: 'pri', go: () => this.first(id) }]),
          ...(q >= 0 && (s.pn === YOUR_BUILD ? q > 0 : s.build.find((i) => this.it(i).t === x.t) !== id) ? [{ n: 'Buy earlier', cls: 'pri', go: () => this.first(id) }] : []),
        ],
      };
    }
    if (T === 'build') {
      const projected = this.prices([...s.bought, ...s.build]);
      const grp = (n, ids) => ({ n, cost: soul(ids.reduce((c, i) => c + projected(i), 0)), items: ids.map((i) => this.tile(i, { mark: null })) });
      const by = (a, b) => s.build.filter((i) => this.it(i).t >= a && this.it(i).t <= b);
      v.B = {
        groups: [
          ['Bought', s.bought],
          ...(s.pn === YOUR_BUILD ? [['Buy in order', s.build]] : [
            ['Lane', by(1, 2)],
            ['Mid', by(3, 3)],
            ['Late', by(4, 9)],
          ]),
        ]
          .filter((g) => g[1].length)
          .map((g) => grp(...g)),
      };
      Object.assign(sh, {
        build: true,
        title: mh.name + ' build',
        c: m.c,
        h: 96 + 130 + v.B.groups.reduce((n, g) => n + 58 + Math.ceil(g.items.length / (wide ? 12 : 7)) * 190, 0),
        ...(wide ? { w: 1800, cols: 12 } : {}),
      });
    }
    if (T === 'grid') {
      const l = this.shop.filter((x) => hits(x, top.need)).sort((a, b) => a.t - b.t || a.c.localeCompare(b.c));
      v.G = l.map((x) => this.tile(x.id));
      Object.assign(sh, { grid: true, title: needOf(top.need)[1], h: 96 + 30 + Math.ceil(l.length / (wide ? 14 : 8)) * 170, ...(wide ? { w: 1800, cols: 14 } : {}) });
    }
    if (T === 'pick') {
      const w = top.who,
        list = w === 'foes' ? s.foes : w === 'allies' ? s.allies : null;
      Object.assign(sh, {
        pick: true,
        h: wide ? 1137 : 1700,
        ...(wide ? { w: 1800, cols: 11, rows: Math.ceil(this.D.heroes.length / 11) } : { cols: 7, rows: 7 }),
        x: !list,
        done: !!list,
        title:
          (top.fresh ? { me: '1. ', foes: '2. ', allies: '3. ' }[w] : '') +
          (w === 'foes' ? 'Enemies ' + list.length + ' / 6' : w === 'allies' ? 'Your team ' + list.length + ' / 6' : top.fresh ? 'Your hero' : 'Choose a hero'),
        keep: top.fresh && w === 'me' ? { n: 'Keep ' + mh.name, go: () => this.newGame(s.hero) } : null,
        next:
          top.fresh && w === 'foes'
            ? { n: 'Next: your team', go: () => this.setState({ stack: [{ type: 'pick', who: 'allies', fresh: true }] }) }
            : { n: 'Done', go: v.back },
      });
      v.P = this.D.heroes.map((h) => {
        const n = list ? list.indexOf(h.id) : -1,
          on = n >= 0 || (w === 'me' && !top.first && h.id === s.hero),
          off = (w === 'foes' ? s.allies : w === 'allies' ? s.foes : []).includes(h.id);
        return this.card(h.id, {
          o: off ? 0.2 : 1,
          mark: n >= 0 ? n + 1 + '' : on ? 'You' : null,
          on: on ? 'on' : '',
          go: () => {
            if (list) {
              if (off || (w === 'allies' && h.id === s.hero) || (n < 0 && list.length > 5)) return;
              this.setState({ [w]: n >= 0 ? list.filter((x) => x !== h.id) : [...list, h.id] });
              return;
            }
            if (top.fresh) return this.newGame(h.id);
            if (w === 'me' && top.first) return this.setState({ ...this.play(h.id), stack: [{ type: 'pick', who: 'foes' }] });
            if (w === 'me') return this.apply({ ...this.play(h.id), stack: [], tab: 'match' });
            this.setState({ stack: [...s.stack.slice(0, -2), { ...s.stack[s.stack.length - 2], [w]: h.id }] });
          },
        });
      });
    }
    if (T === 'cmp') {
      const A = this.he(top.a),
        Z = this.he(top.b),
        tip = (id, [i, n, x]) => ({ n, x, p: this.ap(id, i) }),
        all = A.play.tips,
        firsts = all.filter((t, i) => all.findIndex((o) => o[0] === t[0]) === i),
        extra = all.filter((t) => !firsts.includes(t)).slice(0, 3);
      Object.assign(sh, { cmp: true, title: 'Compare', ...(wide ? { cls: 'cmp-sheet', w: 1800, h: 1240 } : {}) });
      v.C = {
        body: 1140,
        sides: ['a', 'b'].map((w) => ({
          ...this.full(top[w]),
          t: -Math.max(0, Math.min((this.he(top[w]).y || 0) * 0.7 - 30, 290)),
          flip: w === 'a' ? 'scaleX(-1)' : 'none',
          pick: () => this.push({ type: 'pick', who: w }),
        })),
        play: {
          vars: this.theme(A),
          plan: A.play.plan,
          combo: A.play.combo.map(([i, n], j) => ({ n, p: this.ap(top.a, i), next: j > 0 })),
          tips: all.filter((t) => firsts.includes(t) || extra.includes(t)).map((t) => tip(top.a, t)),
        },
        beat: { vars: this.theme(Z), ...this.beat(top.b), as: { n: A.name, vars: this.theme(A) }, tips: this.matchup(top.a, top.b) },
      };
    }
    if (T === 'search') {
      const q = s.q.trim().toLowerCase();
      Object.assign(sh, { search: true, title: 'Search', h: 1300 });
      v.QH = q
        ? this.D.heroes
            .filter((h) => h.name.toLowerCase().includes(q) || (q.length > 2 && h.ab.some((a) => a.n.toLowerCase().includes(q))))
            .slice(0, 14)
            .map((h) => this.card(h.id))
        : [];
      v.QI = q
        ? this.shop
            .filter((x) => x.n.toLowerCase().includes(q))
            .slice(0, 21)
            .map((x) => this.tile(x.id))
        : [];
    }
    if (T === 'settings') {
      Object.assign(sh, { settings: true, title: 'Settings', h: 672 });
      const sw = (n, on, go) => ({ n, on: on ? 'true' : 'false', bg: on ? cream : '#6d6759', j: on ? 'flex-end' : 'flex-start', go });
      v.S = [
        sw('Full screen', !!document.fullscreenElement, () => this.fullscreen()),
        sw('Startup splash', s.splash, () => this.setState({ splash: !s.splash })),
        sw('Hero intros', s.intro, () => this.setState({ intro: !s.intro })),
        sw('Voices and music', s.sound, () => this.setState({ sound: !s.sound })),
        sw('Reduce motion', s.still, () => this.setState({ still: !s.still })),
      ];
    }
    // A sheet taller than a wide window shrinks to fit. Upright it is as wide as the app and never shrinks.
    sh.w ||= 1080;
    sh.cols ||= T === 'grid' ? 8 : 7;
    sh.k = wide ? Math.min(1, s.fit.sheet / (sh.h + 3)) : 1; // 3: its coloured top line
    sh.max = Math.round(s.fit.sheet / sh.k);
    sh.x0 = Math.round((s.fit.w - sh.w) / 2);
    sh.label = sh.title || (sh.hero ? v.H.name : v.I.n);
    return v;
  }
}

View.mount(App, document.getElementById('app'), document.getElementById('root'));

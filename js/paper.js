// Clockwise paths in viewBox pixels. A seeded random function keeps a button's wear repeatable.
function paperStrip(w, h, random = Math.random) {
  const range = (a, b) => a + (b - a) * random();
  const menu = h <= 30, limit = menu ? 5 : 7, wear = random();
  const edge = [], face = [], marks = [];
  const point = (x, y) => +x.toFixed(2) + ' ' + +y.toFixed(2);
  const tornCorner = random() < .32 + .55 * wear ? Math.floor(random() * 4) : -1;
  const corners = Array.from({ length: 4 }, (_, i) => {
    const size = i === tornCorner ? limit : range(1.6, 2.8);
    return [size * range(.76, 1), size * range(.76, 1)];
  });

  for (let side = 0; side < 4; side++) {
    const length = side % 2 ? h : w;
    const depth = menu && side === 3 ? 3.1 : limit;
    const xy = (s, d) => {
      if (side === 0) return point(s, d);
      if (side === 1) return point(w - d, s);
      if (side === 2) return point(w - s, h - d);
      return point(d, h - s);
    };
    // Both layers share the same increasing positions, including inside a tear.
    // The reserved ends leave room for the adjacent side and its clipped corner.
    function add(s, d, rim = range(.68, 1.06), shift = 0) {
      edge.push(xy(s, d));
      face.push(xy(s + shift, Math.min(depth, d + rim)));
    }
    add(corners[side][1], .24, .97, .54);
    const margin = limit + 1.5;
    let cursor = margin;
    add(cursor, range(.12, .45));

    function straight(end) {
      const gap = end - cursor;
      if (gap > 14 && marks.length < 4 && random() < .12 + .32 * wear) {
        const start = cursor + range(1, gap - 11);
        marks.push('M' + xy(start, 2.1) + 'L' + xy(start + range(3, 6), 2.65)
          + 'L' + xy(start + range(7, 10), range(2.45, depth - .25)));
      }
      for (let s = cursor + range(9, 24); s < end - 4; s += range(10, 28))
        add(s, range(.08, .55));
      add(end, range(.12, .42));
      cursor = end;
    }

    // Give each nick its own interval, with a strip of intact paper on either side.
    const room = length - 2 * margin;
    const count = Math.floor(room / range(55, 90) * (.5 + .85 * wear) + random());
    const span = room / Math.max(1, count);
    for (let i = 0; i < count; i++) {
      const kind = random();
      const width = Math.min(span - 5, kind < .4 ? range(3, 7)
        : kind < .7 ? range(10, 21) : range(7, 15));
      const start = margin + i * span + range(2, span - width - 2);
      straight(start);
      const deep = (depth - 1.3) * range(.58, .88 + .12 * wear);
      function nick(t, amount) {
        add(start + width * t, .2 + deep * amount, range(1.12, 1.53));
      }
      if (kind < .4) {
        nick(range(.21, .8), 1);
      } else if (kind < .7) {
        nick(range(.1, .28), .32);
        nick(range(.37, .6), .54);
        nick(range(.68, .93), range(.2, .48));
      } else {
        const teeth = 3 + Math.floor(random() * 3);
        const peak = 1 + Math.floor(random() * teeth);
        for (let j = 1; j <= teeth; j++)
          nick((j + range(-.33, .33)) / (teeth + 1), j === peak ? 1 : j % 2 ? range(.42, .8) : range(.12, .34));
      }
      cursor = start + width;
      add(cursor, range(.12, .46));
    }
    straight(length - margin);
    add(length - corners[(side + 1) % 4][0], .24, .97, -.54);
  }
  const close = points => 'M' + points.join('L') + 'Z';
  return { edge: close(edge), face: close(face), marks: marks.join('') };
}


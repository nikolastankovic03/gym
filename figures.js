// Exercise pictures, drawn from joint positions.
//
// The drawing area is 200 wide and 160 high, with the floor at y = 150. Side views face right.
// A pose: hip [x, y], t = torso angle (0 upright, 90 lying forward, -90 lying back),
// hand and foot [x, y]. Elbows and knees are worked out from those.
// Optional: el = exact elbow, e = -1 flips the elbow, hand2 / foot2 = the far arm / leg, toe = foot direction.
// curl = a point the back bends towards, head = exact head position.
// a = start, b = finish. bg = bench or machine. cable = where the cable comes from.
// hold = what is in the hand. mark = where a pad or weight sits on the body.

const FIGURES = {
  legpress: { bg: 'M30 96L62 136H88M70 136V150', plate: true,
    a: { hip: [70, 125], t: -40, hand: [80, 126], foot: [101, 100], toe: [-6, -7] },
    b: { hip: [70, 125], t: -40, hand: [80, 126], foot: [121, 85], toe: [-6, -7] } },
  chestpress: { bg: 'M62 56V120H92M77 120V150', hold: 'grip',
    a: { hip: [75, 110], t: 0, hand: [90, 77], foot: [105, 147] },
    b: { hip: [75, 110], t: 0, hand: [120, 73], foot: [105, 147] } },
  row: { bg: 'M54 132H90M72 132V150M136 106V136M172 150V80', cable: [172, 100], hold: 'grip',
    a: { hip: [70, 122], t: 4, hand: [116, 92], foot: [128, 126], toe: [0, -10] },
    b: { hip: [70, 122], t: -4, hand: [84, 102], foot: [128, 126], toe: [0, -10] } },
  shoulder: { front: true, bg: 'M78 122H122M100 122V150', hold: 'db',
    a: { hip: [100, 112], sh: [100, 70], hand: [131, 56], foot: [122, 147], kn: [120, 120] },
    b: { hip: [100, 112], sh: [100, 70], hand: [114, 26], foot: [122, 147], kn: [120, 120] } },
  plank: { a: { hip: [95, 131], t: 80, hand: [158, 146], foot: [26, 141], toe: [2, 8] } },

  goblet: { hold: 'dbv',
    a: { hip: [95, 79.2], t: 0, hand: [110, 52], foot: [95, 147] },
    b: { hip: [70, 117], t: 25, hand: [104, 88], foot: [95, 147] } },
  pulldown: { front: true, bg: 'M78 122H122M100 122V150M80 0H120', cable: [100, 0], hold: 'widebar',
    a: { hip: [100, 112], sh: [100, 70], hand: [135, 29], foot: [122, 147], kn: [120, 120] },
    b: { hip: [100, 112], sh: [100, 70], hand: [135, 72], foot: [122, 147], kn: [120, 120], el: [138, 88] } },
  incline: { bg: 'M46 100L98 130H116M72 116V150M108 130V150', hold: 'db',
    a: { hip: [97, 118], t: -60, hand: [70, 78], foot: [130, 147] },
    b: { hip: [97, 118], t: -60, hand: [62, 52], foot: [130, 147] } },
  rdl: { hold: 'db',
    a: { hip: [95, 79.2], t: 0, hand: [102, 83], foot: [95, 147] },
    b: { hip: [76, 88], t: 70, hand: [110, 118], foot: [95, 147] } },
  deadbug: {
    a: { hip: [110, 138], t: -90, hand: [70, 93], hand2: [62, 93], foot: [144, 104], foot2: [138, 100], toe: [3, -9] },
    b: { hip: [110, 138], t: -90, hand: [24, 126], hand2: [66, 93], foot: [144, 104], foot2: [176, 128], toe: [3, -9] } },

  legcurl: { bg: 'M58 60L66 118H100M80 118V150', mark: 'foot',
    a: { hip: [75, 108], t: -10, hand: [92, 104], foot: [141, 113], toe: [2, -9] },
    b: { hip: [75, 108], t: -10, hand: [92, 104], foot: [98, 137], toe: [9, 3] } },
  split: {
    a: { hip: [95, 84], t: 0, hand: [101, 82], foot: [116, 147], foot2: [68, 142], toe2: [6, 5] },
    b: { hip: [93, 112], t: 0, hand: [99, 110], foot: [116, 147], foot2: [66, 142], toe2: [6, 5] } },
  dbrow: { bg: 'M34 125H146M46 125V150M134 125V150', hold: 'db',
    a: { hip: [75, 86], t: 80, hand: [108, 124], hand2: [130, 120], foot: [80, 147], foot2: [40, 119], toe2: [-9, 1] },
    b: { hip: [75, 86], t: 80, hand: [98, 93], hand2: [130, 120], foot: [80, 147], foot2: [40, 119], toe2: [-9, 1] } },
  lateral: { front: true, hold: 'db',
    a: { hip: [100, 84], sh: [100, 42], hand: [122, 86], foot: [113, 147], kn: [111, 115] },
    b: { hip: [100, 84], sh: [100, 42], hand: [159, 46], foot: [113, 147], kn: [111, 115] } },
  curl: { hold: 'db',
    a: { hip: [95, 79.2], t: 0, hand: [101, 84], foot: [95, 147] },
    b: { hip: [95, 79.2], t: 0, hand: [113, 49], foot: [95, 147] } },
  pushdown: { bg: 'M146 150V4H124', cable: [124, 6], hold: 'grip',
    a: { hip: [90, 79.2], t: 8, hand: [114, 51], foot: [90, 147] },
    b: { hip: [90, 79.2], t: 8, hand: [106, 83], foot: [90, 147] } },

  fly: { front: true, bg: 'M78 122H122M100 122V150', hold: 'grip',
    a: { hip: [100, 112], sh: [100, 70], hand: [158, 62], el: [138, 74], foot: [122, 147], kn: [120, 120] },
    b: { hip: [100, 112], sh: [100, 70], hand: [106, 76], el: [129, 80], foot: [122, 147], kn: [120, 120] } },
  facepull: { bg: 'M176 150V14', cable: [176, 26], hold: 'grip',
    a: { hip: [84, 79.2], t: 0, hand: [129, 36], foot: [84, 147] },
    b: { hip: [84, 79.2], t: -3, hand: [104, 27], el: [70, 32], foot: [84, 147] } },
  hammer: { hold: 'dbv',
    a: { hip: [95, 79.2], t: 0, hand: [101, 84], foot: [95, 147] },
    b: { hip: [95, 79.2], t: 0, hand: [113, 49], foot: [95, 147] } },
  overhead: { bg: 'M76 58V120H108M92 120V150', hold: 'dbv',
    a: { hip: [90, 110], t: 0, hand: [70, 52], foot: [120, 147] },
    b: { hip: [90, 110], t: 0, hand: [92, 24], foot: [120, 147] } },

  legext: { bg: 'M58 60L66 118H100M80 118V150', mark: 'foot',
    a: { hip: [75, 108], t: -10, hand: [92, 104], foot: [104, 138], toe: [9, 2] },
    b: { hip: [75, 108], t: -10, hand: [92, 104], foot: [142, 101], toe: [1, -9] } },
  calf: { bg: 'M100 146H124V150M136 150V20', mark: 'shoulder',
    a: { hip: [92, 80.3], t: 0, hand: [116, 52], foot: [92, 148], toe: [10, -4] },
    b: { hip: [96, 67.3], t: 0, hand: [116, 42], foot: [96, 135], toe: [7, 9] } },
  hipthrust: { bg: 'M30 116H68M38 116V150M60 116V150', mark: 'hip',
    a: { hip: [96, 128], t: -58, hand: [88, 118], foot: [136, 147] },
    b: { hip: [102, 107], t: -90, hand: [92, 97], foot: [136, 147] } },
  backext: { bg: 'M82 130L104 108M94 120V150M40 134L58 150H120',
    a: { hip: [98, 96], t: 135, hand: [108, 122], foot: [52, 142], toe: [7, 6] },
    b: { hip: [98, 96], t: 44, hand: [124, 84], foot: [52, 142], toe: [7, 6] } },
  crunch: { bg: 'M170 150V4H144', cable: [144, 6], hold: 'grip',
    a: { hip: [85, 112], t: 12, hand: [110, 58], foot: [56, 145], toe: [-9, 1] },
    b: { hip: [85, 112], t: 62, curl: [98, 74], head: [135, 104], hand: [143, 92], foot: [56, 145], toe: [-9, 1] } }
};

// Finds the elbow or knee between two points.
function joint(a, b, l1, l2, side) {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.max(Math.hypot(dx, dy), 0.1);
  dx /= d; dy /= d;
  if (d >= l1 + l2) return [a[0] + dx * d / 2, a[1] + dy * d / 2];
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * side;
  return [a[0] + dx * along - dy * out, a[1] + dy * along + dx * out];
}

function poseSvg(fig, p, ghost) {
  const line = (cls, ...pts) => `<polyline class="${cls}" points="${pts.map((q) => q.map((n) => Math.round(n * 10) / 10).join(',')).join(' ')}"/>`;
  const rad = (p.t || 0) * Math.PI / 180;
  const sh = p.sh || [p.hip[0] + 42 * Math.sin(rad), p.hip[1] - 42 * Math.cos(rad)];
  const up = [(sh[0] - p.hip[0]) / 42, (sh[1] - p.hip[1]) / 42];
  const head = p.head || [sh[0] + up[0] * 17, sh[1] + up[1] * 17];
  const arm = (from, hand, el, cls) => line(`f-limb ${cls}`, from, el || joint(from, hand, 24, 22, p.e || 1), hand);
  const leg = (from, foot, kn, toe, cls) => line(`f-limb ${cls}`, from, kn || joint(from, foot, 34, 34, -1), foot, [foot[0] + toe[0], foot[1] + toe[1]]);
  const flip = (q) => q && [200 - q[0], q[1]];
  let back = '', body = '', gear = '';

  if (fig.front) {
    const s = [sh[0] + 14, sh[1]], h = [p.hip[0] + 7, p.hip[1]];
    const el = p.el || joint(s, p.hand, 24, 22, 1), kn = p.kn || joint(h, p.foot, 34, 34, -1), toe = [p.foot[0] + 4, p.foot[1] + 2];
    body += line('f-body', [sh[0], sh[1] + 5], p.hip) + line('f-limb', flip(s), s);
    body += line('f-limb', s, el, p.hand) + line('f-limb', flip(s), flip(el), flip(p.hand));
    body += line('f-limb', h, kn, p.foot, toe) + line('f-limb', flip(h), flip(kn), flip(p.foot), flip(toe));
  } else {
    const toe = p.toe || [10, 1];
    if (p.foot2) back += leg(p.hip, p.foot2, null, p.toe2 || toe, 'f-far');
    if (p.hand2) back += arm(sh, p.hand2, null, 'f-far');
    body += (p.curl ? `<path class="f-body" d="M${sh}Q${p.curl} ${p.hip}"/>` : line('f-body', sh, p.hip)) + leg(p.hip, p.foot, null, toe, '') + arm(sh, p.hand, p.el, 'f-near');
  }
  body += `<circle class="f-head" cx="${head[0]}" cy="${head[1]}" r="9"/>`;
  if (ghost) return `<g class="f-ghost">${back}${body}</g>`;

  const hands = fig.front ? [p.hand, flip(p.hand)] : [p.hand];
  if (fig.cable) gear += line('f-cable', fig.cable, fig.hold === 'widebar' ? [100, p.hand[1]] : p.hand);
  if (fig.hold === 'widebar') gear += line('f-gear', [200 - p.hand[0] - 8, p.hand[1]], [p.hand[0] + 8, p.hand[1]]);
  for (const [x, y] of hands) {
    if (fig.hold === 'db') gear += line('f-gear', [x - 9, y], [x + 9, y]) + line('f-weight', [x - 9, y - 4], [x - 9, y + 4]) + line('f-weight', [x + 9, y - 4], [x + 9, y + 4]);
    if (fig.hold === 'dbv') gear += line('f-gear', [x, y - 9], [x, y + 9]) + line('f-weight', [x - 4, y - 9], [x + 4, y - 9]) + line('f-weight', [x - 4, y + 9], [x + 4, y + 9]);
    if (fig.hold === 'grip') gear += line('f-gear', [x, y - 8], [x, y + 8]);
  }
  if (fig.plate) gear += line('f-weight', [p.foot[0] - 7, p.foot[1] - 20], [p.foot[0] + 17, p.foot[1] + 11]);
  const at = { foot: p.foot, hip: [p.hip[0], p.hip[1] - 11], shoulder: [sh[0], sh[1] - 2] }[fig.mark];
  if (fig.mark === 'shoulder') gear += line('f-gear', at, [136, at[1]]);
  if (at) gear += `<circle class="f-pad" cx="${at[0]}" cy="${at[1]}" r="${fig.mark === 'hip' ? 9 : 6}"/>`;
  return back + body + gear;
}

function poseFrame(id, which) {
  const fig = FIGURES[id];
  const p = fig[which] || fig.a;
  return `<svg class="figure" viewBox="0 -6 200 162" aria-hidden="true"><path class="f-floor" d="M8 152H192"/>${fig.bg ? `<path class="f-bg" d="${fig.bg}"/>` : ''}${which === 'b' && fig.b ? poseSvg(fig, fig.a, true) : ''}${poseSvg(fig, p, false)}</svg>`;
}

// The full picture: start and finish side by side, or one frame for a hold.
function figure(id, name) {
  const frames = FIGURES[id].b ? [['a', 'Start'], ['b', 'Finish']] : [['a', 'Hold']];
  return `<div class="figures" role="img" aria-label="${name}: ${frames.map((f) => f[1].toLowerCase()).join(' and ')} position">${frames.map(([k, label]) => `<div>${poseFrame(id, k)}<span>${label}</span></div>`).join('')}</div>`;
}

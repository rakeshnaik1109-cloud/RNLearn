  var ERAS = [{ name: 'Borrowed from nature', color: '#16a34a' }, { name: 'At work', color: '#2563eb' }, { name: 'Surprises', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1975', icon: '🧬', era: 0, sec: 3, title: 'Genes in a computer', text: 'John Holland publishes a book about artificial systems that adapt like living things.' },
    { year: '1983', icon: '🔥', era: 0, sec: 4, title: 'Cooling slowly', text: 'Scott Kirkpatrick, Daniel Gelatt and Mario Vecchi turn the slow cooling of metal into a method for laying out computer chips.' },
    { year: '1995', icon: '🐦', era: 0, sec: 5, title: 'A swarm searches', text: 'James Kennedy and Russell Eberhart want to imitate flocks of birds and get a search method.' },
    { year: '2006', icon: '📡', era: 1, sec: 3, title: 'An antenna like a bent paper clip', text: 'Three NASA satellites fly with antennas that were bred in a computer.' },
    { year: '2015', icon: '🧩', era: 1, sec: 6, title: 'Flip every pixel', text: 'A group in Utah designs a splitter for light by switching one small square after another between silicon and air.' },
    { year: '2020', icon: '🤸', era: 2, sec: 3, title: 'The creatures that cheat', text: 'Dozens of researchers collect true stories of evolving programs that outwitted their makers.' }
  ];
/* figures */
  var NB = 24, TL = 45, WL = []; for (var wl = 420; wl <= 700; wl += 10) WL.push(wl);
  function stackOf(b) { var L = []; b.forEach(function (x) { var n = x ? 2.3 : 1.46; if (L.length && L[L.length - 1][0] === n) L[L.length - 1][1] += TL; else L.push([n, TL]); }); return L; }
  function meritB(b) { var L = stackOf(b), s = 0; WL.forEach(function (l) { var r = stackR(L, l, 1.52); s += l >= 510 && l <= 590 ? r * 19 / 9 : 1 - r; }); return s / 38; }
  function rbits(r) { var b = [], i; for (i = 0; i < NB; i++) b.push(r() < 0.5 ? 1 : 0); return b; }

  /* Figure: breed */
  mk('fig-sd4-breed', function (q) {
    var memo = {}, MU = [0, 1, 3, 10, 30];
    function run(m, two) { var k = m + '|' + two; if (memo[k]) return memo[k]; var r = warm(12), P = 40, p = [], G = [], i, g; for (i = 0; i < P; i++) { var b = rbits(r); p.push([b, meritB(b)]); } for (g = 0; g <= 40; g++) { p.sort(function (x, y) { return y[1] - x[1]; }); G.push(p); var n = p.slice(0, 2), pick = function () { var z = null, t, j; for (j = 0; j < 3; j++) { t = p[Math.floor(r() * P)]; if (!z || t[1] > z[1]) z = t; } return z[0]; }; while (n.length < P) { var x = pick(), y = two ? pick() : x, a = Math.floor(r() * NB), c = a + Math.floor(r() * (NB - a)), d = x.map(function (v, i) { var w = i >= a && i <= c ? y[i] : v; return r() < MU[m] / 100 ? 1 - w : w; }); n.push([d, meritB(d)]); } p = n; } return memo[k] = G; }
    fig(q, 'sd4-breed', { g: 0, m: 2, on: [1] }, [['s', 'g', 'Generation', 0, 40, 1, ''], ['s', 'm', 'Copying errors', 0, 4, 1, function (v) { return MU[v] + '%'; }], ['t', 'on', ['Two parents']]], function (s, out) {
      var G = run(s.m, s.on[0]), h = two(s, 300, 'Evolution of stacks', null, { x0: 0, x1: 40, y0: 0.3, y1: 1, xl: 'generation', yl: 'merit' }), o = h.A.o, c = Math.min((o.R - o.L) / NB, (o.B - o.T) / 20), cy = (o.B - o.T) / 40, x0 = o.L + (o.R - o.L - c * NB) / 2, kinds = {}; G[s.g].forEach(function (a, j) { kinds[a[0].join('')] = 1; a[0].forEach(function (v, i) { cell(h.svg, x0 + i * c, o.T + j * cy, c, cy, v ? '#1d4ed8' : '#dbeafe'); }); }); txt(h.svg, (o.L + o.R) / 2, o.B + 16, 'one row = one stack, best on top', { size: h.fs(10), fill: h.c.muted });
      pts(h.B, G.map(function (p, i) { return [i, p[0][1]]; }), GREEN, 3); pts(h.B, G.map(function (p, i) { return [i, sum(p.map(function (a) { return a[1]; })) / 40]; }), BLUE, 2.4, '6 4'); vline(h.svg, h.B.ax, h.B.o, s.g, AMBER); vleg(h.svg, [[GREEN, 'best'], [BLUE, 'average']], h.B.o.L + 12, h.B.o.T + 6, h.fs, h.c.ink2); var nk = Object.keys(kinds).length;
      say(out, 'Generation ' + s.g + ': best merit <strong>' + num(G[s.g][0][1], 3) + '</strong>, and ' + plural(nk, 'different stack') + ' among 40.<br>' + (s.m === 0 && s.g > 12 ? 'Without copying errors nothing new appears. Everybody is a copy of everybody.' : s.m === 4 && s.g > 5 ? 'With so many errors no good idea survives for long.' : s.g === 0 ? 'Pure chance at first. Move the generation slider.' : 'Good pieces spread from stack to stack.'), 'Stacks of 24 slices of 45 nm, dark = index 2.3, pale = 1.46. Wish: reflect 510 to 590 nm and let the rest of 420 to 700 nm pass. A perfect design would have merit 1.');
    });
  });

  /* Figure: cool */
  mk('fig-sd4-cool', function (q) {
    var f = function (x) { return 0.62 + 0.28 * Math.cos(x * 1.25 + 0.5) + 0.2 * Math.cos(x * 3.1) + 0.0035 * Math.pow(x - 6.4, 2) - 0.12 * Math.exp(-Math.pow((x - 7.1) / 0.45, 2)); }, N = 200, D = 10 / N, F = [], i, best = 0; for (i = 0; i <= N; i++) { F.push(f(i * D)); if (F[i] < F[best]) best = i; }
    fig(q, 'sd4-cool', { T: 0.15, n: 3 }, [['s', 'T', 'Heat at the start', 0, 0.4, 0.01, ''], ['s', 'n', 'Steps', 2, 5, 1, function (v) { return ['', '', '100', '1,000', '10,000', '50,000'][v]; }]], function (s, out) {
      var r = warm(7), K = 150, n = [0, 0, 100, 1000, 10000, 50000][s.n], H = new Float64Array(41), hit = 0, k, t; if (n > 9000) K = 60; for (k = 0; k < K; k++) { var x = Math.floor(r() * (N + 1)); for (t = 0; t < n; t++) { var T = s.T * (1 - t / n), y = x + (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 3)); if (y < 0 || y > N) continue; var d = F[y] - F[x]; if (d <= 0 || (T > 0.0005 && r() < Math.exp(-d / T))) x = y; } H[Math.floor(x / 5)]++; if (Math.abs(x - best) < 9) hit++; }
      var h = chart(s, 290, 'Where the hot walkers end', { x0: 0, x1: 10, y0: 0, y1: 1.4, xl: 'design', yl: 'error' }), m = maxOf(Array.from(H)); H.forEach(function (v, i) { if (v) box(h.g, h.ax.X(i * 0.25), h.ax.Y(0.55 * v / m), h.ax.X(0.25) - h.ax.X(0) - 1, h.ax.Y(0) - h.ax.Y(0.55 * v / m), AMBER, 0.55); }); crv(h, f, BLUE, 3); mark(h, best * D, F[best], GREEN);
      say(out, '<strong>' + Math.round(100 * hit / K) + '%</strong> of ' + K + ' walkers end in the deepest valley (green).<br>' + (s.T < 0.02 ? 'Without heat everyone rolls into the nearest valley.' : hit / K > 0.85 ? 'Hot enough to climb over the ridges, and cooled slowly enough.' : s.n === 2 ? 'Cooled too quickly: they froze where they were.' : 'More heat or more time would help.'), 'Invented landscape. A step upwards by d is accepted with the chance e^(−d/T), and the heat T falls evenly to zero. Amber: where the walkers ended.');
    });
  });

  /* Figure: swarm */
  mk('fig-sd4-swarm', function (q) {
    var M = null, nx = 50, memo = {}, f = function (x, y) { return band([[1.38, x], [2.3, y]], 420, 680, 14, 1.52); };
    function run(n, u) { var k = n + '|' + u; if (memo[k]) return memo[k]; var r = warm(31), P = [], T = [], i, t, gb = null; for (i = 0; i < n; i++) { var x = 400 * r(), y = 400 * r(), v = f(x, y); P.push({ x: x, y: y, u: 0, w: 0, b: [x, y, v] }); if (!gb || v < gb[2]) gb = [x, y, v]; } for (t = 0; t <= 60; t++) { T.push({ p: P.map(function (a) { return [a.x, a.y]; }), b: gb[2], at: [gb[0], gb[1]] }); P.forEach(function (a) { var c1 = 1.5, c2 = 2 * u; a.u = 0.7 * a.u + c1 * r() * (a.b[0] - a.x) + c2 * r() * (gb[0] - a.x); a.w = 0.7 * a.w + c1 * r() * (a.b[1] - a.y) + c2 * r() * (gb[1] - a.y); a.x = Math.max(0, Math.min(400, a.x + a.u)); a.y = Math.max(0, Math.min(400, a.y + a.w)); var v = f(a.x, a.y); if (v < a.b[2]) a.b = [a.x, a.y, v]; if (v < gb[2]) gb = [a.x, a.y, v]; }); } return memo[k] = T; }
    fig(q, 'sd4-swarm', { t: 0, n: 20, u: 0.7 }, [['s', 't', 'Time', 0, 60, 1, 'steps'], ['s', 'n', 'Birds', 3, 40, 1, ''], ['s', 'u', 'Trust in the best bird', 0, 1, 0.1, '']], function (s, out) {
      if (!M) { M = []; for (var i = 0; i < nx; i++) { M.push([]); for (var j = 0; j < nx; j++) M[i].push(f(400 * (i + 0.5) / nx, 400 * (j + 0.5) / nx)); } }
      var w = Math.min(390, (s._w.clientWidth || 400) - 50), c = w / nx, h = canvas(s, w + 46, 'Swarm over the landscape of two films'), x0 = Math.max(44, (h.W - w) / 2), y0 = 6, X = function (v) { return x0 + v / 400 * w; }, Y = function (v) { return y0 + w - v / 400 * w; }; pic(h.svg, x0, y0, nx, nx, c, function (i, j) { return glow(1 - Math.pow(M[i][nx - 1 - j] / 0.3, 0.45)); }); [0, 200, 400].forEach(function (v) { txt(h.svg, X(v), y0 + w + 15, String(v), { size: h.fs(10), fill: h.c.muted }); txt(h.svg, x0 - 6, Y(v) + 4, String(v), { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); }); txt(h.svg, x0 + w / 2, y0 + w + 33, 'upper film, nm (lower film upwards)', { size: h.fs(11), fill: h.c.ink2 });
      var T = run(s.n, s.u), a = T[s.t]; a.p.forEach(function (p) { dot(h.svg, X(p[0]), Y(p[1]), 4.5, BLUE, '#ffffff'); }); dot(h.svg, X(a.at[0]), Y(a.at[1]), 6, GREEN, '#ffffff');
      say(out, 'Best coat found: <strong>' + pc(a.b, 2) + '</strong> reflected, after ' + whole(s.n * (s.t + 1)) + ' calculations.<br>' + (a.b < 0.0082 ? 'That is the best valley on this map.' : s.t === 60 ? 'The swarm has settled in the wrong valley.' : 'The best place on this map has 0.80%.') + (s.u === 0 ? ' Without trust in others each bird searches alone.' : ''), 'The same real landscape as in Part 3. Each bird is pulled to the best place it has seen itself and to the best place of all (green).');
    });
  });

  /* Figure: fair */
  mk('fig-sd4-fair', function (q) {
    var N = [1, 10, 30, 50, 100, 200, 300, 500, 750, 1000, 1500, 2000, 2500, 3000], D = [
      ['blind trying', null, [[0.37, 0.485, 0.596], [0.605, 0.682, 0.74], [0.674, 0.736, 0.79], [0.712, 0.752, 0.798], [0.726, 0.781, 0.806], [0.745, 0.79, 0.817], [0.771, 0.791, 0.817], [0.784, 0.805, 0.827], [0.793, 0.811, 0.83], [0.801, 0.811, 0.83], [0.806, 0.82, 0.844], [0.808, 0.825, 0.855], [0.813, 0.828, 0.855], [0.815, 0.831, 0.855]]],
      ['flip and keep', GREEN, [[0.37, 0.485, 0.596], [0.57, 0.688, 0.762], [0.77, 0.8, 0.836], [0.791, 0.821, 0.852], [0.811, 0.837, 0.87], [0.831, 0.852, 0.873], [0.839, 0.856, 0.873], [0.848, 0.865, 0.876], [0.854, 0.868, 0.879], [0.857, 0.869, 0.881], [0.863, 0.872, 0.881], [0.864, 0.873, 0.881], [0.866, 0.875, 0.881], [0.869, 0.876, 0.881]]],
      ['evolution', BLUE, [[0.37, 0.485, 0.596], [0.605, 0.682, 0.74], [0.674, 0.736, 0.79], [0.712, 0.757, 0.791], [0.736, 0.79, 0.812], [0.792, 0.821, 0.838], [0.808, 0.833, 0.852], [0.832, 0.852, 0.866], [0.843, 0.86, 0.879], [0.845, 0.866, 0.881], [0.845, 0.867, 0.881], [0.845, 0.867, 0.881], [0.851, 0.868, 0.881], [0.852, 0.868, 0.881]]],
      ['cooling', RED, [[0.37, 0.485, 0.596], [0.545, 0.645, 0.763], [0.652, 0.753, 0.805], [0.71, 0.774, 0.813], [0.765, 0.801, 0.829], [0.796, 0.824, 0.847], [0.81, 0.829, 0.852], [0.826, 0.84, 0.863], [0.834, 0.85, 0.867], [0.836, 0.85, 0.87], [0.847, 0.867, 0.877], [0.858, 0.868, 0.879], [0.858, 0.868, 0.879], [0.858, 0.868, 0.879]]]];
    fig(q, 'sd4-fair', { i: 6, k: 1, on: [0] }, [['s', 'i', 'Calculations allowed', 1, 13, 1, function (v) { return whole(N[v]); }], ['p', 'k', ['Typical run', 'Unlucky run', 'Lucky run']]], function (s, out) {
      var J = [1, 0, 2][s.k], h = chart(s, 300, 'Four methods with equal effort', { x0: 1, x1: 3.48, y0: 0.55, y1: 0.9, xt: [[1, '10'], [2, '100'], [3, '1,000']], xl: 'calculations', yl: 'merit of the best stack' }); D.forEach(function (d) { pts(h, d[2].map(function (v, i) { return [Math.log10(N[i]), v[J]]; }).slice(1), d[1] || h.c.muted, 2.8, d[1] ? '' : '6 4'); mark(h, Math.log10(N[s.i]), d[2][s.i][J], d[1] || h.c.muted, 5); }); vline(h.svg, h.ax, h.o, Math.log10(N[s.i]), AMBER); vleg(h.svg, D.map(function (d) { return [d[1] || h.c.muted, d[0]]; }), h.o.R - 110, h.o.B - 72, h.fs, h.c.ink2);
      var S = D.map(function (d) { return [d[0], d[2][s.i][J]]; }).sort(function (a, b) { return b[1] - a[1]; });
      say(out, 'After ' + whole(N[s.i]) + ' calculations: ' + S.map(function (a, i) { return (i ? '' : '<strong>') + a[0] + ' ' + num(a[1], 3) + (i ? '' : '</strong>'); }).join(', ') + '.<br>' + (S[0][0] === 'flip and keep' ? 'The plainest method wins here.' : 'So early the differences are mostly chance.'), 'Each method ran 40 times on the 24 slices above. Typical: middle run. Unlucky and lucky: the limits of the middle 80%. Best value seen: 0.881.');
    });
  });

  quiz([
    ['When is breeding used instead of walking downhill?', 'When there is no slope, for instance with either-or choices', 'When the answer is known', 'When there is only one slider', 'When a formula gives the best design', 'A slice is this material or that one. Nothing lies in between.'],
    ['What does selection do in a genetic algorithm?', 'Good designs get more offspring', 'It removes all errors', 'It picks the lucky number', 'It makes designs smaller', 'Without it evolution would be blind trying.'],
    ['What happens without mutation?', 'Soon all designs are copies of each other', 'Evolution gets faster for ever', 'Nothing changes', 'All designs become random', 'Nothing new can appear any more.'],
    ['What is the idea of simulated annealing?', 'At first also accept worse steps, later hardly any', 'Heat the computer', 'Accept only better steps', 'Calculate at night', 'So one gets out of small valleys and settles in a deep one.'],
    ['What happens if one cools too quickly?', 'The search freezes in a poor valley', 'It finds the best design for sure', 'The metal melts', 'The landscape changes', 'As with glass that is cooled too fast and keeps its disorder.'],
    ['What pulls a bird in a swarm?', 'Its own best place and the best place of all', 'The slope', 'The nearest wall', 'The average of the map', 'The mixture decides between searching and settling.'],
    ['What is a fair comparison of search methods?', 'The same number of calculations, and many runs each', 'The best run of each', 'One run each', 'The prettiest picture', 'A single run shows mostly luck.'],
    ['Which method won in our contest with 24 slices?', 'Flip one slice, keep it if better, start again when stuck', 'Evolution', 'Blind trying', 'Cooling', 'That holds for this task, not for all.'],
    ['What was special about the antennas of three NASA satellites in 2006?', 'Their shape had been bred by a computer', 'They were made of glass', 'They were the largest in space', 'They had no wires', 'They look like bent paper clips.'],
    ['What is the lesson of the creatures that fall over instead of walking?', 'Evolution fulfils the wish as written', 'Computers are lazy', 'Walking is impossible', 'Tall creatures are fast', 'The wish was only to cover a distance quickly.']
  ]);

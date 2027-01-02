  var ERAS = [{ name: 'The symmetry', color: '#d97706' }, { name: 'Other fields first', color: '#2563eb' }, { name: 'Light', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1896', icon: '↔️', era: 0, sec: 3, title: 'There and back', text: 'Hendrik Lorentz shows for electromagnetic waves: source and receiver may be exchanged.' },
    { year: '1986', icon: '🧠', era: 1, sec: 6, title: 'Backwards through the network', text: 'David Rumelhart, Geoffrey Hinton and Ronald Williams make the training of neural networks with backpropagation popular.' },
    { year: '1988', icon: '✈️', era: 1, sec: 6, title: 'Wings', text: 'Antony Jameson designs the shape of wings with two calculations of the flow per step.' },
    { year: '2013', icon: '🔀', era: 2, sec: 5, title: 'A better fork', text: 'A group in Berkeley improves a fork for light on a chip and explains the method in simple words.' },
    { year: '2015', icon: '🌈', era: 2, sec: 5, title: 'Two colours, two exits', text: 'The group of Jelena Vučković at Stanford builds a colour splitter of 2.8 by 2.8 micrometres, designed in this way.' }
  ];
/* figures */
  var TX = 46, TY = 22, NC = DN * DM;
  function posts(k) { var d = new Float64Array(NC), i, j; if (k === 1) for (i = 3; i < 7; i++) for (j = 4; j < 10; j++) d[i * DM + j] = 1; if (k === 2) { d = new Float64Array(NC); for (i = 0; i < 8; i++) uphill(d, [[TX, TY]], 1.2, 0, 0.09); } return d; }
  function frame(h, x0, y0, c) { el('rect', { x: x0 + (DX - WP) * c, y: y0 + (DY - WP) * c, width: DN * c, height: DM * c, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, h.svg); el('circle', { cx: x0 + (TX - WP + 0.5) * c, cy: y0 + (TY - WP + 0.5) * c, r: 8, fill: 'none', stroke: '#4ade80', 'stroke-width': 2.5 }, h.svg); }
  function room2(s, label, extra) { var nx = WX - 2 * WP, ny = WY - 2 * WP, c = fit(s, nx, 12), h = canvas(s, ny * c + (extra || 30), label); h.c0 = c; h.x0 = (h.W - nx * c) / 2; h.y0 = 6; h.ny = ny; h.nx = nx; return h; }

  /* Figure: both */
  mk('fig-sd5-both', function (q) {
    var memo = {};
    fig(q, 'sd5-both', { k: 0, v: 2 }, [['p', 'v', ['1. Lamp', '2. Target shines back', '3. Advice']], ['p', 'k', ['Empty', 'One block', 'After 8 steps']]], function (s, out) {
      var m = memo[s.k]; if (!m) { var d = posts(s.k); m = memo[s.k] = { d: d, o: bright(d, TX, TY, true) }; } var h = room2(s, 'Waves and advice'), c = h.c0, x0 = h.x0, y0 = h.y0, F = s.v === 1 ? m.o.a : m.o.f, mx = 0, i; for (i = 0; i < F.r.length; i++) mx = Math.max(mx, Math.hypot(F.r[i], F.i[i]) * (s.v === 1 ? 0.35 : 0.8)); scene(h, x0, y0, c, F, s.v < 2 ? m.d : null, { wave: 1, mx: mx, ink: '#111827' });
      if (s.v === 2) { var g = m.o.g, gm = 0; for (i = 0; i < g.length; i++) gm = Math.max(gm, Math.abs(g[i])); for (i = 0; i < DN; i++) for (var j = 0; j < DM; j++) { var v = g[i * DM + j] / gm; cell(h.svg, x0 + (DX - WP + i) * c, y0 + (DY - WP + j) * c, c, c, v > 0 ? rgbmix([248, 250, 252], [22, 130, 60], Math.pow(v, 0.7)) : rgbmix([248, 250, 252], [190, 40, 40], Math.pow(-v, 0.7))); } }
      frame(h, x0, y0, c); txt(h.svg, x0, y0 + h.ny * c + 17, 'light comes from the left', { size: h.fs(10), fill: h.c.muted, anchor: 'start' }); txt(h.svg, x0 + h.nx * c, y0 + h.ny * c + 17, 'green ring: target', { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); var up = 0; m.o.g.forEach(function (x) { if (x > 0) up++; });
      say(out, ['First calculation: waves from the lamp run through the room.<br>At the target they reach a brightness of <strong>' + num(m.o.v, 2) + '</strong> (empty room: 1).', 'Second calculation: the target itself becomes a lamp.<br>Its waves show how well each place is <strong>heard</strong> at the target.', 'Both waves multiplied: green cells say “more glass here”, red cells say “less”.<br>In <strong>' + up + ' of 300 cells</strong> a little more glass would make the target brighter.'][s.v], 'Waves in two dimensions on 58 by 46 cells, 12 cells per wavelength. Dashed: the 300 cells that may be changed.');
    });
  });

  /* Figure: check */
  mk('fig-sd5-check', function (q) {
    var d = null, o, r = warm(3), I = [], memo = {}, ST = [0.01, 0.1, 0.3, 1];
    fig(q, 'sd5-check', { e: 0 }, [['p', 'e', ['1% glass', '10%', '30%', 'full block']]], function (s, out) {
      var i; if (!d) { d = posts(0); o = bright(d, TX, TY, true); for (i = 0; i < 18; i++) I.push(Math.floor(r() * NC)); } var P = memo[s.e]; if (!P) P = memo[s.e] = I.map(function (k) { var a = Float64Array.from(d); a[k] += ST[s.e]; return [o.g[k] * 100, 100 * (bright(a, TX, TY).v - o.v) / ST[s.e]]; });
      var m = 1.15 * Math.max.apply(null, P.map(function (p) { return Math.max(Math.abs(p[0]), Math.abs(p[1])); })), h = chart(s, 300, 'Advice compared with trying', { x0: -m, x1: m, y0: -m, y1: m, xl: 'advice from two calculations', yl: 'found by trying' }, 460); pts(h, [[-m, -m], [m, m]], h.c.muted, 1.6, '6 4'); P.forEach(function (p) { mark(h, p[0], p[1], BLUE, 5); }); var e = sum(P.map(function (p) { return Math.abs(p[1] - p[0]); })) / sum(P.map(function (p) { return Math.abs(p[0]); })), wrong = P.filter(function (p) { return p[0] * p[1] < 0; }).length;
      say(out, 'Average deviation: <strong>' + (e < 0.01 ? num(100 * e, 2) : num(100 * e, 0)) + '%</strong>. Wrong direction: ' + wrong + ' of 18 cells.<br>' + (s.e === 0 ? 'For small changes the advice is practically exact.' : s.e === 3 ? 'For a whole block it is only a hint. The block changes the waves themselves.' : 'The larger the change, the rougher the advice.'), 'For 18 cells chosen at random the change was really made and calculated. Change of brightness in %, scaled up to a full cell.');
    });
  });

  /* Figure: grow */
  mk('fig-sd5-grow', function (q) {
    var d = new Float64Array(NC), H = [], K = []; function need(n) { while (H.length <= n) { K.push(Float64Array.from(d)); H.push(uphill(d, [[TX, TY]], 1.2, 0, 0.09 * Math.pow(0.965, H.length)).v); } }
    fig(q, 'sd5-grow', { n: 2, v: 0 }, [['s', 'n', 'Steps', 0, 60, 1, ''], ['p', 'v', ['Brightness', 'Waves']]], function (s, out) {
      need(s.n); var h = room2(s, 'A lens that grows', 30), c = h.c0, f = bright(K[s.n], TX, TY).f; scene(h, h.x0, h.y0, c, f, K[s.n], s.v ? { wave: 1, mx: 1.6, ink: '#111827' } : { mx: 2.6 }); frame(h, h.x0, h.y0, c); txt(h.svg, h.x0, h.y0 + h.ny * c + 17, 'light comes from the left', { size: h.fs(10), fill: h.c.muted, anchor: 'start' });
      say(out, 'After ' + plural(s.n, 'step') + ' and <strong>' + whole(2 * s.n) + ' calculations</strong> the target is <strong>' + num(H[s.n], 2) + '</strong> times as bright as in the empty room.<br>Trying every cell in each step would have taken ' + whole(301 * s.n) + ' calculations.', 'Calculated while you move the slider. White: glass, also half glass. At the start the area is empty.');
    });
  });

  /* Figure: race */
  mk('fig-sd5-race', function (q) {
    var A = [1.02, 1.6, 1.83, 1.8, 1.85, 1.83, 1.86, 1.88, 1.9, 1.91, 1.94, 1.95, 1.99, 1.99, 2.02, 2.02, 2.05, 2.05, 1.56, 1.68, 1.77, 1.93, 1.95, 2.01, 1.95, 2.06, 2.01, 2.11, 2.05, 2.14, 2.09, 2.17, 2.13, 1.89, 1.83, 2, 1.88, 2.11, 1.99, 2.19, 2.04, 2.19, 2.1, 2.21, 2.14, 2.23, 2.17, 2.23, 2.15, 2.22, 1.83, 2.18, 1.94, 2.18, 2.13, 2.19, 2.15, 2.19, 2.17, 2.16], F = [0.42, 0.66, 0.88, 1.27, 1.42, 1.67, 1.8, 1.87, 1.88, 1.92, 1.94, 1.96, 1.96, 1.97, 1.98, 1.98, 1.98, 1.99, 1.99, 2, 2, 2, 2.01, 2.01, 2.03, 2.03, 2.03, 2.03, 2.03, 2.03, 2.03, 2.03, 2.04, 2.04, 2.04, 2.05, 2.05], R = [0.35, 1.26, 1.26, 1.26, 1.26, 1.26, 1.26, 1.38, 1.38, 1.38, 1.38, 1.38, 1.38, 1.39, 1.39, 1.39, 1.39, 1.39, 1.39, 1.39, 1.39, 1.39, 1.39, 1.39, 1.39, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5];
    fig(q, 'sd5-race', { b: 1.9 }, [['s', 'b', 'Wanted brightness', 1.2, 2.1, 0.05, 'times']], function (s, out) {
      var st = function (L) { return L.map(function (v, i) { return [i ? 25 * i : 1, v]; }); }, pa = A.map(function (v, i) { return [2 * i + 2, v]; }), a = st(F), b = st(R), h = chart(s, 300, 'Brightness against effort', { x0: 0, x1: 2.96, y0: 0.3, y1: 2.4, xt: [[0, '1'], [1, '10'], [2, '100'], [2.9, '800']], xl: 'calculations', yl: 'brightness at the target' }), lg = function (P) { return P.map(function (p) { return [Math.log10(p[0]), p[1]]; }); }; pts(h, lg(b), h.c.muted, 2.6, '6 4'); pts(h, lg(a), BLUE, 2.8); pts(h, lg(pa), RED, 2.8); mark(h, Math.log10(125), 2.09, RED, 6); hline(h.svg, h.ax, h.o, s.b, AMBER); key(h, [[RED, 'two-calculation trick'], [BLUE, 'flip and keep'], [h.c.muted, 'blind trying']]);
      var first = function (P) { for (var i = 0; i < P.length; i++) if (P[i][1] >= s.b) return whole(P[i][0]); return 'more than 900'; };
      say(out, 'Calculations needed for ' + num(s.b, 2) + ' times: trick <strong>' + first(pa) + '</strong>, flip and keep <strong>' + first(a) + '</strong>, blind trying <strong>' + first(b) + '</strong>.', 'One run of each on the 300 cells. On its way the trick may use half glass. The dips come from forcing it step by step to pure glass and air. The red dot is the finished pattern without half glass: 2.09.');
    });
  });

  quiz([
    ['What does the adjoint method deliver?', 'The slope for all cells at once', 'The best design at once', 'The price of the part', 'A picture of the chip', 'It tells for every cell whether more glass would help.'],
    ['How many calculations does one slope need?', 'Two, whatever the number of cells', 'One for each cell', 'A thousand', 'None', 'One from the lamp and one from the target.'],
    ['Where does the second wave start?', 'At the target', 'At the lamp', 'In the middle of the glass', 'At the edge of the picture', 'The target is made to shine backwards.'],
    ['Which symmetry makes this possible?', 'Source and receiver can be exchanged', 'Left and right are equal', 'Light has no mass', 'Glass is clear', 'This is called reciprocity.'],
    ['Why must the two waves be multiplied?', 'A cell matters only if light reaches it and is heard from it at the target', 'To make the picture brighter', 'Because there are two colours', 'To save memory', 'A cell in the dark is useless, and so is one that the target cannot hear.'],
    ['For which changes is the advice exact?', 'For very small ones', 'For large ones', 'For all', 'For none', 'A whole block changes the waves themselves.'],
    ['What is the same trick called in neural networks?', 'Backpropagation', 'Overfitting', 'Annealing', 'Crossover', 'The error is sent backwards through the network.'],
    ['What can the trick not do?', 'Get out of a local optimum', 'Handle many cells', 'Be checked', 'Work with waves', 'It gives a slope, and a slope leads to the nearest top.'],
    ['How does one check an adjoint program?', 'Change some cells a little and compare', 'By looking at the code only', 'By asking a friend', 'It cannot be checked', 'Small trial changes must agree to several digits.'],
    ['When does the simple trade of lamp and target fail?', 'In materials that treat there and back differently, such as magnets in optics', 'In the dark', 'In glass', 'In winter', 'Then one needs the calculation with the magnet turned round.']
  ]);

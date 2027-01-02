  var ERAS = [{ name: 'Seeing', color: '#d97706' }, { name: 'Calculating', color: '#2563eb' }, { name: 'Designing', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1704', icon: '🫧', era: 0, sec: 3, title: 'Colours of thin films', text: 'Isaac Newton describes the coloured rings between two pieces of glass in the book Opticks.' },
    { year: '1802', icon: '🌊', era: 0, sec: 3, title: 'Waves explain them', text: 'Thomas Young explains the colours of thin films by two waves that add up or cancel.' },
    { year: '1935', icon: '👓', era: 0, sec: 3, title: 'Coats for lenses', text: 'Olexander Smakula patents reflection-reducing films at Zeiss.' },
    { year: '1950', icon: '🔢', era: 1, sec: 4, title: 'One small table per layer', text: 'Florin Abelès publishes the matrix method. Each layer becomes a table of four numbers, and the stack is their product.' },
    { year: '1965', icon: '🖥️', era: 2, sec: 6, title: 'The computer stacks', text: 'J. A. Dobrowolski publishes a program that designs films automatically.' },
    { year: '1996', icon: '🪡', era: 2, sec: 6, title: 'The needle explained', text: 'Alexander Tikhonravov, Michael Trubetskov and Gary DeBell describe how very thin layers can be inserted where they help most.' }
  ];
/* figures */
  function pairs(m, hi, lo, lam, first) { var L = [], i; for (i = 0; i < m; i++) L.push([hi, lam / 4 / hi], [lo, lam / 4 / lo]); if (first) L.push([hi, lam / 4 / hi]); return L; }

  /* Figure: echo */
  mk('fig-sd2-echo', function (q) {
    fig(q, 'sd2-echo', { d: 60, n: 1.38, l: 550 }, [['s', 'd', 'Thickness', 0, 300, 1, 'nm'], ['s', 'n', 'Refractive index of the film', 1, 2.4, 0.02, ''], ['s', 'l', 'Colour', 420, 680, 10, 'nm']], function (s, out) {
      var h = two(s, 290, 'Two echoes', null, { x0: 0, x1: 300, y0: 0, y1: Math.max(6, Math.ceil(100 * stackR([[s.n, s.l / 4 / s.n]], s.l, 1.52) + 1)), xl: 'thickness, nm', yl: 'reflected, %' }), o = h.A.o, a = (1 - s.n) / (1 + s.n), b = (s.n - 1.52) / (s.n + 1.52), p = 4 * Math.PI * s.n * s.d / s.l, cy = (o.T + o.B) / 2 + 20, K = Math.min((o.R - o.L) * 0.8 / (Math.abs(a) + Math.abs(b) + 0.02), ((o.B - o.T) / 2 - 24) / Math.max(0.03, Math.abs(b)), 1300), cx = (o.L + o.R) / 2 - K * a / 2;
      el('circle', { cx: cx + K * a, cy: cy, r: K * Math.abs(b), fill: 'none', stroke: h.c.border, 'stroke-width': 1.5 }, h.svg); var x1 = cx + K * a, x2 = x1 + K * b * Math.cos(p), y2 = cy + K * b * Math.sin(p); if (Math.abs(a) > 0.004) arrow(h.svg, cx, cy, x1, cy, BLUE, 4, 10); if (Math.abs(b) > 0.004) arrow(h.svg, x1, cy, x2, y2, RED, 4, 10); var r = Math.hypot(x2 - cx, y2 - cy); if (r > 3) arrow(h.svg, cx, cy, x2, y2, AMBER, 3, 9); dot(h.svg, cx, cy, 4, h.c.ink2); vleg(h.svg, [[BLUE, 'echo from the front'], [RED, 'echo from the back'], [AMBER, 'both together']], o.L + 4, o.T + 6, h.fs, h.c.ink2);
      crv(h.B, function (x) { return 100 * stackR([[s.n, x]], s.l, 1.52); }, TEAL, 3); mark(h.B, s.d, 100 * stackR([[s.n, s.d]], s.l, 1.52), RED); var qd = s.l / 4 / s.n, R = stackR([[s.n, s.d]], s.l, 1.52);
      say(out, 'Reflected: <strong>' + pc(R, 2) + '</strong> (bare glass 4.26%).<br>The back echo lags behind by ' + num(2 * s.n * s.d / s.l, 2) + ' waves. A quarter wave in this film is ' + num(qd, 0) + ' nm thick.' + (Math.abs(s.d - qd) < 4 && s.n < 1.52 ? ' There and back that makes half a wave, and the echoes point against each other.' : ''), 'Left: two echoes as arrows, without the weak echoes of echoes. Right: exact calculation. The perfect index is the root of 1.52, which is 1.23.');
    });
  });

  /* Figure: mirror */
  mk('fig-sd2-mirror', function (q) {
    fig(q, 'sd2-mirror', { m: 4, k: 1, l: 550 }, [['s', 'm', 'Pairs of layers', 0, 15, 1, ''], ['p', 'k', ['1.46 and 1.65', '1.46 and 2.3']], ['s', 'l', 'Quarter wave for', 450, 650, 10, 'nm']], function (s, out) {
      var H = s.k ? 2.3 : 1.65, L = pairs(s.m, H, 1.46, s.l), h = chart(s, 290, 'Mirror made of clear layers', { x0: 400, x1: 750, y0: 0, y1: 100, xl: 'colour, nm', yl: 'reflected, %' }), x; for (x = 400; x < 750; x += 5) box(h.g, h.ax.X(x), h.ax.Y(100 * stackR(L, x, 1.52)), h.ax.X(x + 5) - h.ax.X(x) + 0.5, 400, waveCol(x + 2), 0.5); crv(h, function (x) { return 100 * stackR(L, x, 1.52); }, h.c.ink, 2.4, '', 350);
      var R = stackR(L, s.l, 1.52), w = 0; for (x = 350; x < 900; x++) if (stackR(L, x, 1.52) > 0.9) w++;
      say(out, 'At ' + s.l + ' nm the stack reflects <strong>' + (R > 0.999 ? num(100 * R, 3) : num(100 * R, 1)) + '%</strong>.<br>' + (s.m === 0 ? 'Bare glass.' : 2 * s.m + ' layers, together ' + num(sum(L.map(function (a) { return a[1]; })) / 1000, 2) + ' thousandths of a millimetre thick. ' + (w ? 'More than 90% over a width of ' + w + ' nm.' : '')), 'Every material here is as clear as glass. A mirror of silver reflects about 95 to 98% and swallows the rest.');
    });
  });
  function waveCol(l) { var h = l < 440 ? 0.76 : l < 490 ? 0.66 - (l - 440) / 50 * 0.12 : l < 580 ? 0.5 - (l - 490) / 90 * 0.33 : l < 650 ? 0.17 - (l - 580) / 70 * 0.17 : 0; return hsv(h); }

  /* Figure: room */
  mk('fig-sd2-room', function (q) {
    fig(q, 'sd2-room', { m: 4, d: 188 }, [['s', 'd', 'Thickness of the middle layer', 20, 600, 2, 'nm'], ['s', 'm', 'Pairs in each mirror', 1, 7, 1, '']], function (s, out) {
      var A = pairs(s.m, 2.3, 1.46, 550), M = A.slice(0, -1), L = M.concat([[1.46, s.d]], M.slice().reverse()), h = chart(s, 290, 'Light passing through two mirrors', { x0: 450, x1: 680, y0: 0, y1: 100, xl: 'colour, nm', yl: 'passing, %' }), T = function (x) { return 1 - stackR(L, x, 1.52); }, N = M.concat([[1.46, 94.2]], M.slice().reverse()); crv(h, function (x) { return 100 * (1 - stackR(A, x, 1.52)); }, h.c.muted, 1.8, '6 4', 300); var P = [], x, b = 0, bx = 0; for (x = 450; x <= 680; x += 0.1) { var t = T(x); P.push([x, 100 * t]); if (x > 500 && x < 610 && t > b) { b = t; bx = x; } } pts(h, P, RED, 2.6);
      var lo = bx, hi = bx; while (lo > 450 && T(lo) > b / 2) lo -= 0.05; while (hi < 680 && T(hi) > b / 2) hi += 0.05; vleg(h.svg, [[RED, 'two mirrors'], [h.c.muted, 'only one']], h.o.L + 0.62 * (h.o.R - h.o.L), h.o.T + 8, h.fs, h.c.ink2);
      say(out, b > 0.5 ? 'Between two mirrors that stop green light, <strong>' + num(bx, 1) + ' nm</strong> passes with ' + pc(b, 0) + '.<br>The line is ' + num(hi - lo, hi - lo < 1 ? 2 : 1) + ' nm wide. More pairs make it narrower.' : 'With this thickness <strong>nothing in the green</strong> gets through.<br>The room does not fit any of these waves.', 'Exact calculation. A room of half a wave (188 nm here) lets 550 nm pass.');
    });
  });

  /* Figure: needle */
  mk('fig-sd2-needle', function (q) {
    var B = []; for (var l = 420; l <= 680; l += 10) if ((l < 490 || l > 505) && (l < 595 || l > 610)) B.push(l); var W = function (l) { return l >= 510 && l <= 590 ? 1 : 0; };
    var cost = function (L) { var c = 0; B.forEach(function (l) { var e = stackR(L, l, 1.52) - W(l); c += e * e; }); return Math.sqrt(c / B.length); }, split = function (L, z, t) { var o = [], p = 0; L.forEach(function (a) { if (z > p && z < p + a[1]) { o.push([a[0], z - p], [a[0] > 2 ? 1.46 : 2.3, t], [a[0], p + a[1] - z]); } else o.push(a.slice()); p += a[1]; }); return o; };
    var miss = function (L) { return B.map(function (l) { return stackR(L, l, 1.52) - W(l); }); };
    var solve = function (A, b) { var n = b.length, i, j, k; for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { var f = A[j][i] / A[i][i]; for (k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } for (i = n - 1; i >= 0; i--) { for (k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; } return b; };
    var refine = function (L) { var c = cost(L), mu = 1e-4, k; for (k = 0; k < 120 && mu < 10; k++) { var r = miss(L), J = L.map(function (a) { a[1] += 0.01; var e = miss(L); a[1] -= 0.01; return e.map(function (x, i) { return (x - r[i]) / 0.01; }); }), A = J.map(function (p, i) { return J.map(function (q, j) { return sum(p.map(function (x, m) { return x * q[m]; })) + (i === j ? mu : 0); }); }), d = solve(A, J.map(function (p) { return -sum(p.map(function (x, m) { return x * r[m]; })); })), N = L.map(function (a, i) { return [a[0], Math.max(0, a[1] + Math.max(-15, Math.min(15, d[i])))]; }), e = cost(N); if (e < c) { L = N; c = e; mu *= 0.4; } else mu *= 3; } var o = []; L.forEach(function (a) { if (a[1] < 1.5) return; if (o.length && o[o.length - 1][0] === a[0]) o[o.length - 1][1] += a[1]; else o.push(a.slice()); }); return o; };
    var scan = function (L) { var T = sum(L.map(function (a) { return a[1]; })), c = cost(L), P = [], z; for (z = 2; z < T; z += T / 90) P.push([z, (cost(split(L, z, 1)) - c) * 1000]); return P; };
    fig(q, 'sd2-needle', { L: [[2.3, 900]], n: 0 }, [['a', ['Insert a layer', 'Start again'], function (s, i) { if (i) { s.L = [[2.3, 900]]; s.n = 0; } else if (s.n < 8) { var P = scan(s.L), b = P.reduce(function (a, p) { return p[1] < a[1] ? p : a; }); if (b[1] < -0.01) { s.L = refine(split(s.L, b[0], 2)); s.n++; } else s.stuck = 1; } }]], function (s, out) {
      var P = scan(s.L), T = sum(s.L.map(function (a) { return a[1]; })), m = Math.max(1, maxOf(P.map(function (p) { return Math.abs(p[1]); }))), h = two(s, 290, 'Needle method', { x0: 0, x1: T, y0: -m, y1: m, xl: 'place in the stack, nm', yl: 'change of the error' }, { x0: 420, x1: 680, y0: 0, y1: 100, xt: [[450, '450'], [550, '550'], [650, '650']], xl: 'colour, nm', yl: 'reflected, %' }), p = 0; h.A.g && s.L.forEach(function (a) { box(h.A.g, h.A.ax.X(p), h.A.o.T, h.A.ax.X(p + a[1]) - h.A.ax.X(p), h.A.o.B - h.A.o.T, a[0] > 2 ? BLUE : TEAL, a[0] > 2 ? 0.28 : 0.08); p += a[1]; }); hline(h.svg, h.A.ax, h.A.o, 0, h.c.muted); pts(h.A, P, RED, 2.4); var b = P.reduce(function (a, p) { return p[1] < a[1] ? p : a; }); mark(h.A, b[0], b[1], AMBER);
      box(h.B.g, h.B.ax.X(510), h.B.o.T, h.B.ax.X(590) - h.B.ax.X(510), h.B.o.B - h.B.o.T, AMBER, 0.15); crv(h.B, function (x) { return 100 * stackR(s.L, x, 1.52); }, RED, 2.6);
      say(out, '<strong>' + plural(s.L.length, 'layer') + '</strong>, ' + Math.round(T) + ' nm in all. Error: <strong>' + num(cost(s.L), 3) + '</strong>.<br>' + (b[1] < -0.01 ? 'The red curve says where a hair-thin layer of the other glass would help most. Amber marks the best place.' : 'No thin layer helps any more, wherever it is put.') + (s.n >= 8 ? ' Enough for today: each further layer brings less.' : ''), 'The wish: reflect 510 to 590 nm (amber), let the rest pass. Just beside the edges anything is allowed. After each needle all thicknesses are improved step by step. Blue: index 2.3, pale: 1.46.');
    });
  });

  quiz([
    ['How thick is a quarter wave of green light (550 nm) in a film of index 1.38?', 'About 100 nm', 'About 550 nm', 'About 138 nm', 'About 400 nm', '550 ÷ (4 × 1.38) = 99.6 nm.'],
    ['Why does a quarter wave remove the reflection?', 'The back echo travels half a wave further and cancels the front one', 'It swallows light', 'It slows light to a stop', 'It turns light into heat', 'There and back two quarters make a half.'],
    ['Where does the light go that is no longer reflected?', 'It passes through', 'It vanishes', 'It heats the film', 'It stays in the film for ever', 'Energy is conserved: less echo means more light in the glass.'],
    ['How do clear layers make a mirror?', 'Many weak echoes add up in step', 'They contain silver', 'They are rough', 'They glow', 'With quarter waves throughout all echoes agree.'],
    ['What makes the reflected band of such a mirror wider?', 'A greater difference between the two materials', 'A thicker glass plate', 'A brighter lamp', 'More pairs only', 'More pairs make it stronger, the contrast makes it wider.'],
    ['What is the matrix method?', 'Each layer is a small table of numbers, and the stack is their product', 'A way of gluing films', 'A kind of microscope', 'A film with holes', 'So a hundred layers are calculated in a flash.'],
    ['What passes through two mirrors with a small room between them?', 'Waves that fit into the room', 'Nothing at all', 'All colours', 'Only white light', 'It works like the pipe of an organ.'],
    ['How does one make such a line narrower?', 'With better mirrors', 'With a thinner room', 'With a weaker lamp', 'With thicker glass below', 'The light goes to and fro more often and becomes choosier.'],
    ['What does the needle method find?', 'The place where a hair-thin new layer helps most', 'A hole in the film', 'The colour of the lamp', 'The cheapest material', 'Then the new layer is allowed to grow.'],
    ['When does the needle method stop?', 'When no thin layer helps at any place', 'After exactly two layers', 'When the lamp is off', 'Never', 'Then the design is good in its neighbourhood, though perhaps not the best of all.']
  ]);

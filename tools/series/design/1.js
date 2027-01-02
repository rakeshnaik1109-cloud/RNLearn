  var ERAS = [{ name: 'Lucky finds', color: '#d97706' }, { name: 'Computers help', color: '#2563eb' }, { name: 'Computers draw', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1935', icon: '👓', era: 0, sec: 4, title: 'A coat for lenses', text: 'Olexander Smakula, working at Zeiss, patents thin films that keep lenses from reflecting.' },
    { year: '1938', icon: '🧼', era: 0, sec: 4, title: 'Glass one cannot see', text: 'Katharine Blodgett covers glass with soapy films, one layer of molecules at a time, until it hardly reflects.' },
    { year: '1965', icon: '🖥️', era: 1, sec: 4, title: 'Fully automatic', text: 'J. A. Dobrowolski describes a computer program that finds whole stacks of films without a person choosing the start.' },
    { year: '1988', icon: '🌉', era: 1, sec: 6, title: 'Where should the material go?', text: 'Martin Bendsøe and Noboru Kikuchi let a computer distribute material in a loaded part. The idea later moves to optics.' },
    { year: '2006', icon: '📡', era: 2, sec: 6, title: 'An evolved antenna in space', text: 'Three small NASA satellites start with antennas whose bent shape was bred by a computer.' },
    { year: '2015', icon: '🧩', era: 2, sec: 6, title: 'A splitter like a maze', text: 'Groups at Stanford and in Utah show silicon parts a few micrometres wide with patterns that no person drew.' }
  ];
/* figures */

  /* Figure: twins */
  mk('fig-sd1-twins', function (q) {
    fig(q, 'sd1-twins', { n: 2, r: 12 }, [['s', 'r', 'Wanted reflection of green', 1, 30, 1, '%'], ['s', 'n', 'Refractive index of the film', 1.3, 2.4, 0.1, '']], function (s, out) {
      var f = function (d) { return stackR([[s.n, d]], 550, 1.52); }, S = [], d, t = s.r / 100, lo = 1, hi = 0; for (d = 0; d < 1000; d += 1) { var a = f(d), b = f(d + 1); lo = Math.min(lo, a); hi = Math.max(hi, a); if ((a - t) * (b - t) < 0) S.push(d + (t - a) / (b - a)); }
      var h = two(s, 280, 'One wish, many films', { x0: 0, x1: 1000, y0: 0, y1: 32, xl: 'thickness of the film, nm', yl: 'green reflected, %' }, { x0: 420, x1: 700, y0: 0, y1: 32, xt: [[450, '450'], [550, '550'], [650, '650']], xl: 'colour, nm', yl: 'reflected, %' });
      crv(h.A, function (x) { return 100 * f(x); }, BLUE, 2.8, '', 500); hline(h.svg, h.A.ax, h.A.o, s.r, AMBER); var cs = [RED, TEAL, PURPLE]; S.forEach(function (x, i) { mark(h.A, x, s.r, i % 2 || i > 4 ? h.c.muted : cs[i / 2], 5); });
      S.filter(function (x, i) { return i % 2 === 0 && i < 5; }).forEach(function (x, i) { crv(h.B, function (l) { return 100 * stackR([[s.n, x]], l, 1.52); }, cs[i], 2.6); }); vline(h.svg, h.B.ax, h.B.o, 550, AMBER);
      say(out, S.length ? '<strong>' + S.length + ' films</strong> up to 1,000 nm thick fulfil the wish exactly.<br>Three of them on the right: the same in green, but different in all other colours.' : '<strong>No film</strong> of this material fulfils the wish.<br>It can reflect between ' + pc(lo) + ' and ' + pc(hi) + ' of green light, whatever the thickness.', 'Exact calculation for one film on glass (index 1.52), light from straight ahead, colours taken as equal in index.');
    });
  });

  /* Figure: wish */
  mk('fig-sd1-wish', function (q) {
    var D = [['one film', [[1.38, 99.6]], BLUE], ['two films', [[1.38, 129], [2.3, 12.5]], RED], ['three films', [[1.38, 99.6], [2.1, 131], [1.7, 80.9]], GREEN]];
    fig(q, 'sd1-wish', { k: 0, c: 550 }, [['p', 'k', ['Average of all colours', 'Worst colour', 'One colour only']], ['s', 'c', 'That one colour', 430, 670, 5, 'nm']], function (s, out) {
      var h = chart(s, 290, 'Three coats against reflections', { x0: 420, x1: 680, y0: 0, y1: 5, xl: 'colour, nm', yl: 'reflected, %' }), v = D.map(function (d) { return s.k === 0 ? vis(d[1], 53) : s.k === 1 ? worst(d[1]) : stackR(d[1], s.c, 1.52); }), b = v.indexOf(Math.min.apply(null, v));
      D.forEach(function (d, i) { crv(h, function (x) { return 100 * stackR(d[1], x, 1.52); }, d[2], i === b ? 4 : 1.8, i === b ? '' : '6 4'); }); hline(h.svg, h.ax, h.o, 4.26, h.c.muted); txt(h.svg, h.o.R - 4, h.ax.Y(4.26) - 6, 'bare glass', { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); if (s.k === 2) vline(h.svg, h.ax, h.o, s.c, AMBER); vleg(h.svg, D.map(function (d) { return [d[2], d[0]]; }), h.o.L + h.o.R * 0.32, h.o.T + 8, h.fs, h.c.ink2);
      say(out, 'Best for this wish: <strong>' + D[b][0] + '</strong>.<br>Merits: ' + D.map(function (d, i) { return d[0] + ' ' + pc(v[i], 2); }).join(', ') + '. Less is better.' + (s.k === 2 && b !== 2 ? ' Measured at one colour only, the coat that is best for the eye loses.' : ''), 'Coats on glass: film thicknesses in nanometres are 100; 129 and 12.5; 100, 131 and 81. The machine never sees the curves, only the number.');
    });
  });

  /* Figure: count */
  mk('fig-sd1-count', function (q) {
    fig(q, 'sd1-count', { n: 30, m: 2, v: 3 }, [['s', 'n', 'Things to choose', 1, 300, 1, ''], ['s', 'm', 'Possibilities for each', 2, 20, 1, ''], ['s', 'v', 'Calculations per second', 0, 9, 1, function (v) { return ['1', '10', '100', '1,000', '10,000', '100,000', '1 million', '10 million', '100 million', '1 billion'][v]; }]], function (s, out) {
      var L = s.n * Math.log10(s.m), yr = L - s.v - 7.499, h = chart(s, 290, 'How many designs there are', { x0: 0, x1: 300, y0: 0, y1: 200, yt: [[0, '1'], [50, '10⁵⁰'], [100, '10¹⁰⁰'], [150, '10¹⁵⁰'], [200, '10²⁰⁰']], xl: 'things to choose', yl: 'number of designs' });
      crv(h, function (x) { return x * Math.log10(s.m); }, BLUE, 3); [[80, 'atoms in the visible universe', AMBER], [17.64 + s.v, 'all that could be tried since the Big Bang', RED]].forEach(function (a) { hline(h.svg, h.ax, h.o, a[0], a[2]); txt(h.svg, a[0] === 80 ? h.o.L + 6 : h.o.R - 4, h.ax.Y(a[0]) + (a[0] === 80 ? -6 : 14), a[1], { size: h.fs(10), fill: a[2], anchor: a[0] === 80 ? 'start' : 'end' }); }); if (L <= 200) mark(h, s.n, L, BLUE);
      say(out, 'There are about <strong>10' + sup(Math.round(L)) + '</strong> designs.<br>Trying them all would take ' + (yr < -7.5 ? 'less than a second' : yr < -2.6 ? whole(Number(Math.pow(10, yr + 7.499).toPrecision(2))) + ' seconds' : yr < 0 ? (yr < -2.56 ? 'less than a day' : 'about ' + whole(Math.round(365 * Math.pow(10, yr))) + ' days') : yr < 4 ? whole(Number(Math.pow(10, yr).toPrecision(2))) + ' years' : 'about 10' + sup(Math.round(yr)) + ' years') + '. ' + (yr > 10.14 ? 'The universe is 10¹⁰ years old.' : yr < -5 ? 'Here one can simply try everything.' : ''), 'Possibilities multiplied by each other. The red line moves with the speed of the computer, but not by much.');
    });
  });

  /* Figure: play */
  mk('fig-sd1-play', function (q) {
    var M = null, nx = 52, ny = 34;
    fig(q, 'sd1-play', { n: 1.7, d: 60, on: [0] }, [['s', 'n', 'Refractive index', 1.1, 2.3, 0.01, ''], ['s', 'd', 'Thickness', 0, 300, 2, 'nm'], ['t', 'on', ['Show the whole map']]], function (s, out) {
      if (!M) { M = []; for (var i = 0; i < nx; i++) { M.push([]); for (var j = 0; j < ny; j++) M[i].push(vis([[1.1 + 1.2 * (j + 0.5) / ny, 300 * (i + 0.5) / nx]], 14)); } }
      var w = Math.min(560, (s._w.clientWidth || 600) - 60), c = w / nx, h = canvas(s, ny * c + 62, 'Map of all single films'), x0 = Math.max(46, (h.W - w) / 2), y0 = 8;
      if (s.on[0]) pic(h.svg, x0, y0, nx, ny, c, function (i, j) { return glow(1 - Math.pow(M[i][ny - 1 - j] / 0.16, 0.5)); }); else box(h.svg, x0, y0, w, ny * c, h.c.border, 0.5);
      var X = x0 + s.d / 300 * w, Y = y0 + (2.3 - s.n) / 1.2 * ny * c; dot(h.svg, X, Y, 8, BLUE, '#ffffff'); [0, 100, 200, 300].forEach(function (v) { txt(h.svg, x0 + v / 300 * w, y0 + ny * c + 16, String(v), { size: h.fs(10), fill: h.c.muted }); }); [1.2, 1.5, 1.8, 2.1].forEach(function (v) { txt(h.svg, x0 - 6, y0 + (2.3 - v) / 1.2 * ny * c + 4, v.toFixed(1), { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); }); txt(h.svg, x0 + w / 2, y0 + ny * c + 36, 'thickness, nm (index upwards)', { size: h.fs(11), fill: h.c.ink2 });
      var v = vis([[s.n, s.d]], 53), g = vis([], 5);
      say(out, 'On average this film reflects <strong>' + pc(v, 2) + '</strong> of visible light. Bare glass: ' + pc(g, 2) + '.<br>' + (v < 0.0025 ? 'This is as good as one film can be.' : v < 0.006 ? 'Very good. A little better is possible.' : v < g - 0.002 ? 'Better than nothing. Keep looking.' : v <= g + 0.002 ? 'Hardly any effect.' : 'Worse than no film at all.'), 'Average over 420 to 680 nm. Bright places on the map are good. The best film of all, with an index of 1.23, is not easy to find as a solid material.');
    });
  });

  quiz([
    ['What is the question in inverse design?', 'Which thing does what I want?', 'What does this thing do?', 'How much does this thing cost?', 'Who designed this thing?', 'The wanted effect is given, and the thing is unknown.'],
    ['What is a merit function?', 'A rule that turns a design into one number, good or bad', 'A list of materials', 'A prize for engineers', 'The speed of a computer', 'The machine compares designs only by this number.'],
    ['Why is the backward question harder than the forward one?', 'It can have many answers, or none', 'Light does not run backwards', 'Computers cannot divide', 'The formulas are secret', 'Forwards there is always exactly one answer.'],
    ['How many designs are there with 300 cells that can be full or empty?', '2³⁰⁰', '300²', '600', '300', 'The possibilities are multiplied.'],
    ['What helps little against such numbers?', 'A faster computer', 'A clever search', 'Knowledge about physics', 'A better question', 'A thousand times more speed buys ten more yes-or-no choices.'],
    ['What was the coat of Katharine Blodgett made of?', 'Soapy films', 'Silver', 'Paint', 'Ice', 'They were built up one layer of molecules at a time.'],
    ['A coat is best at exactly one colour. What did the wish forget?', 'All the other colours', 'The glass', 'The price of light', 'The name of the coat', 'The machine gives what was asked for, and nothing else.'],
    ['Which wish protects best against a bad surprise at one colour?', 'The worst colour is to be as good as possible', 'The average is to be good', 'Green is to be perfect', 'The coat is to be thin', 'An average can hide one bad colour.'],
    ['Two films reflect the same share of green. Do they look alike?', 'Not necessarily: other colours can differ', 'Yes, always', 'No, never', 'Only in the dark', 'One number does not fix a whole spectrum.'],
    ['What does a computer in inverse design not know?', 'What was not written into the wish', 'The thickness of the films', 'How to add', 'The order of the steps', 'Nobody tells it about scratches, cost or colour unless they are in the merit.']
  ]);

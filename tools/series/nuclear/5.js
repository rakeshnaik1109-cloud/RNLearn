  var ERAS = [{ name: 'Search', color: '#64748b' }, { name: 'Discovery', color: '#2563eb' }, { name: 'Reactors', color: '#d97706' }];
  var EVENTS = [
    { year: '1933', icon: '🚦', era: 0, sec: 4, title: 'At the traffic light', text: 'Leo Szilard thinks of the chain reaction.' },
    { year: '1934', icon: '🎯', era: 0, sec: 1, title: 'Neutrons on uranium', text: 'Fermi’s group in Rome splits nuclei without noticing it.' },
    { year: '1938', icon: '⚗️', era: 1, sec: 1, title: 'Barium', text: 'Hahn and Strassmann find what should not be there.' },
    { year: '1939', icon: '❄️', era: 1, sec: 1, title: 'In the snow', text: 'Meitner and Frisch explain the fission and give it its name.' },
    { year: '1942', icon: '🧱', era: 2, sec: 5, title: 'Chicago', text: 'The first controlled chain reaction.' },
    { year: '1945', icon: '🕊️', era: 2, sec: 5, title: 'Hiroshima and Nagasaki', text: 'Two bombs kill far more than 100,000 people.' },
    { year: '1954', icon: '💡', era: 2, sec: 6, title: 'Electricity', text: 'In Obninsk near Moscow a reactor feeds a power grid for the first time.' },
    { year: '1972', icon: '🌋', era: 2, sec: 7, title: 'Oklo', text: 'Traces of natural reactors are found in Gabon.' }
  ];
/* figures */
  /* Figure: lot */
  mk('fig-np5-lot', function (q) {
    var L = [], r = warm(77); function one() { var nu = 1 + Math.floor(r() * 2 + 0.95), T = 236 - nu, a = r() < 0.006 ? Math.round(118 + 6 * gauss(r)) : Math.round(95 + 5.6 * gauss(r)), z = Math.round(a * 92 / 236 + 0.45 * (a < 118 ? 1 : -1)); a = Math.max(72, Math.min(117, a)); z = Math.round(a * 92 / 236 + 0.4); return [a, z, T - a, 92 - z, nu]; }
    L.push([92, 36, 141, 56, 3]);
    fig(q, 'np5-lot', {}, [['a', ['Split one nucleus', 'Split 300', 'Start again'], function (s, i) { if (i === 2) L = [[92, 36, 141, 56, 3]]; else for (var k = 0; k < (i ? 300 : 1); k++) L.push(one()); }]], function (s, out) {
      var e = L[L.length - 1], H = {}, m = 1; L.forEach(function (x) { [x[0], x[2]].forEach(function (a) { a = Math.floor(a / 2) * 2; H[a] = (H[a] || 0) + 1; if (H[a] > m) m = H[a]; }); }); var h = two(s, 270, 'Fragments and their frequency', null, { x0: 70, x1: 165, y0: 0, y1: Math.max(4, m * 1.1), xt: [80, 100, 120, 140, 160].map(function (v) { return [v, v]; }), xl: 'nucleons in the fragment', yl: 'how often' }), o = h.A.o, cx = (o.L + o.R) / 2, cy = 110, r1 = 8 * Math.cbrt(e[0]), r2 = 8 * Math.cbrt(e[2]); for (var a in H) box(h.B.g, h.B.ax.X(+a), h.B.ax.Y(H[a]), h.B.ax.X(2) - h.B.ax.X(0) - 0.6, h.B.ax.Y(0) - h.B.ax.Y(H[a]), +a < 118 ? AMBER : BLUE, 0.8); dot(h.svg, cx - r1 - 12, cy, r1, AMBER); dot(h.svg, cx + r2 + 12, cy, r2, BLUE); txt(h.svg, cx - r1 - 12, cy + 5, ELEM[e[1]] + '-' + e[0], { size: 14, fill: '#fff', weight: 700 }); txt(h.svg, cx + r2 + 12, cy + 5, ELEM[e[3]] + '-' + e[2], { size: 15, fill: '#fff', weight: 700 }); for (var i = 0; i < e[4]; i++) { dot(h.svg, cx + (i - (e[4] - 1) / 2) * 26, cy + 66, 5, h.c.muted); } txt(h.svg, cx, cy + 92, e[4] + (e[4] === 1 ? ' neutron' : ' neutrons'), { size: h.fs(10.5), fill: h.c.muted }); var nn = sum(L.map(function (x) { return x[4]; })) / L.length; say(out, 'Uranium-235 + neutron → <strong>' + ELEM[e[1]] + '-' + e[0] + '</strong> + <strong>' + ELEM[e[3]] + '-' + e[2] + '</strong> + ' + e[4] + (e[4] === 1 ? ' neutron' : ' neutrons') + '.<br>' + plural(L.length, 'nucleus').replace('nucleuss', 'nuclei') + ' split so far, on average ' + nn.toFixed(1) + ' neutrons each.' + (L.length > 250 ? ' The two humps are easy to see.' : ''), 'Drawn by lot according to the measured distribution, somewhat simplified.');
    });
  });

  /* Figure: grow */
  mk('fig-np5-grow', function (q) {
    fig(q, 'np5-grow', { k: 100, n: 200 }, [['s', 'k', 'Multiplication factor k', 90, 110, 1, function (v) { return (v / 100).toFixed(2); }], ['s', 'n', 'Generations', 10, 1000, 10, '']], function (s, out) {
      var k = s.k / 100, lg = Math.log10, e = s.n * lg(k), h = chart(s, 270, 'Number of neutrons over generations', { x0: 0, x1: s.n, y0: -4, y1: 10, yt: [[-3, '1/1,000'], [0, 'start'], [3, 'a thousand'], [6, 'a million'], [9, 'a billion']], xl: 'generation' }); box(h.g, h.o.L, h.ax.Y(0), h.o.R - h.o.L, h.o.B - h.ax.Y(0), BLUE, 0.06); [0.99, 1.01].forEach(function (x) { crv(h, function (n) { return n * lg(x); }, h.c.muted, 1.3, '4 4'); }); crv(h, function (n) { return n * lg(k); }, k > 1 ? RED : k < 1 ? BLUE : GREEN, 3.4); var F = Math.pow(10, e), big = F > 1e4 ? '10<sup>' + Math.round(e) + '</sup>' : F < 0.001 ? 'less than a thousandth' : F.toPrecision(2) * 1; say(out, (k === 1 ? '<strong>Critical.</strong> The chain runs on evenly: that is how a power station works.' : k > 1 ? '<strong>The chain grows.</strong> After ' + s.n + ' generations there are ' + big + ' times as many neutrons.' : '<strong>The chain dies out.</strong> After ' + s.n + ' generations there is ' + (F < 0.001 ? big : big + ' times the number') + ' left.') + '<br>' + (k > 1 ? 'Doubling every ' + (Math.LN2 / Math.log(k)).toFixed(0) + ' generations.' : k < 1 ? 'Halving every ' + (Math.LN2 / Math.log(1 / k)).toFixed(0) + ' generations.' : 'One hundredth more or less changes everything.'), 'Logarithmic scale. Dashed: k = 0.99 and k = 1.01.');
    });
  });

  /* Figure: pile */
  mk('fig-np5-pile', function (q) {
    fig(q, 'np5-pile', { R: 5, f: 50, sd: 1 }, [['s', 'R', 'Size of the pile', 2, 14, 1, ''], ['s', 'f', 'Quality of the mixture', 20, 90, 5, '%'], ['a', ['New neutrons'], function (s) { s.sd++; }]], function (s, out) {
      function run(seed, N, draw) { var r = warm(seed), i, E = 0, A = 0, F = 0; for (i = 0; i < N; i++) { var a = 2 * Math.PI * r(), d = s.R * Math.sqrt(r()), x = d * Math.cos(a), y = d * Math.sin(a), P = [[x, y]], st = ''; for (var t = 0; t < 400; t++) { var l = -Math.log(1 - r()) * 1.2, b = 2 * Math.PI * r(); x += l * Math.cos(b); y += l * Math.sin(b); P.push([x, y]); if (x * x + y * y > s.R * s.R) { st = 'e'; E++; break; } if (r() < 0.13) { if (r() < s.f / 100) { st = 'f'; F++; } else { st = 'a'; A++; } break; } } if (draw) draw(P, st); } return [E / N, A / N, F / N]; }
      var h = canvas(s, 290, 'Neutrons in a pile'), cx = h.W * 0.42, cy = 145, u = 9.4, g = clipG(h.svg, 0, 2, h.W, 286); el('circle', { cx: cx, cy: cy, r: s.R * u, fill: h.c.muted, 'fill-opacity': 0.16, stroke: h.c.muted }, h.svg); run(s.sd * 13, 26, function (P, st) { var p = P.map(function (v) { return [cx + v[0] * u, cy + v[1] * u]; }), col = st === 'f' ? GREEN : st === 'e' ? RED : h.c.muted; polyline(g, p, { stroke: col, 'stroke-width': 1.3, fill: 'none', 'stroke-opacity': 0.8 }); dot(g, p[p.length - 1][0], p[p.length - 1][1], st === 'f' ? 5 : 3, col); }); var R = run(99, 6000), k = 2.43 * R[2]; vleg(h.svg, [[GREEN, 'causes a fission'], [RED, 'escapes'], [h.c.muted, 'is swallowed']], h.W - (h.W > 500 ? 170 : 120), 16, h.fs, h.c.ink2); say(out, Math.round(100 * R[0]) + '% escape, ' + Math.round(100 * R[1]) + '% are swallowed, <strong>' + Math.round(100 * R[2]) + '%</strong> cause a fission.<br>With 2.4 neutrons per fission that gives <strong>k = ' + k.toFixed(2) + '</strong>: ' + (k > 1.01 ? 'the chain would grow. A reactor needs such a reserve and holds it down with control rods.' : k > 0.985 ? '<strong>just critical.</strong>' : s.f < 42 ? 'with this mixture it will not run at any size.' : 'the chain dies out.'), 'A toy model with invented numbers in two dimensions. It shows the principle and is not suitable for any calculation.');
    });
  });

  /* Figure: slow */
  mk('fig-np5-slow', function (q) {
    var M = [['Hydrogen', 1, 'swallows some neutrons, needs enriched uranium'], ['Heavy hydrogen', 2, 'swallows hardly any, but is expensive'], ['Carbon', 12, 'swallows hardly any, but takes a lot of space'], ['Uranium', 238, 'useless as a brake: the neutron bounces off']];
    fig(q, 'np5-slow', { m: 0, sd: 1 }, [['p', 'm', M.map(function (m) { return m[0]; })], ['a', ['Another neutron'], function (s) { s.sd++; }]], function (s, out) {
      var A = M[s.m][1], al = Math.pow((A - 1) / (A + 1), 2), xi = A === 1 ? 1 : 1 + al * Math.log(al) / (1 - al), av = Math.log(2e6 / 0.025) / xi, r = warm(s.sd * 7 + s.m), E = 2e6, P = [[0, Math.log10(E)]], n = 0; while (E > 0.025 && n < 5000) { n++; E *= al + (1 - al) * r(); E = Math.max(E, 0.0085); P.push([n, Math.log10(E)]); } var h = chart(s, 270, 'Energy of a neutron after each collision', { x0: 0, x1: Math.max(n * 1.1, av * 1.2), y0: -2.2, y1: 6.8, yt: [[6, '1 MeV'], [3, '1 keV'], [0, '1 eV'], [-1.6, 'room temp.']], xl: 'collisions' }); crv(h, function (x) { return Math.max(-2.1, Math.log10(2e6) - x * xi / Math.LN10); }, h.c.muted, 1.6, '5 4'); if (A < 20) { var S = []; P.forEach(function (p, i) { if (i) S.push([p[0], P[i - 1][1]]); S.push(p); }); pts(h, S, BLUE, 2.2); } else pts(h, P, BLUE, 2.2); mark(h, n, P[n][1], RED, 6); say(out, 'This neutron is slow after <strong>' + plural(n, 'collision') + '</strong>. On average: <strong>' + Math.round(av) + '</strong>.<br>' + M[s.m][0] + ' ' + M[s.m][2] + '.', 'From 2 MeV down to 0.025 eV, collisions like billiard balls. Dashed: the average.');
    });
  });

  quiz([
    ['What did Hahn and Strassmann find in 1938?', 'Barium', 'Gold', 'Plutonium', 'Radium', 'With only 56 protons, far too light.'],
    ['Who explained it as fission?', 'Lise Meitner and Otto Robert Frisch', 'Enrico Fermi', 'Albert Einstein', 'Marie Curie', 'On a walk in the snow.'],
    ['How do the fragments usually look?', 'One with about 95 and one with about 140 nucleons', 'Two equal halves', 'Many tiny ones', 'Always the same', 'Shells make unequal parts more likely.'],
    ['Why are the fragments radioactive?', 'They have too many neutrons', 'They are too hot', 'They have too many protons', 'They are not', 'They get rid of them by beta decay.'],
    ['What does k = 1 mean?', 'The chain runs on evenly', 'It dies out', 'It explodes', 'It has not begun', 'Critical means: normal operation.'],
    ['Why can a small piece of uranium not run by itself?', 'Too many neutrons escape through its surface', 'It is too cold', 'It is too heavy', 'It has no electrons', 'Volume grows faster than surface.'],
    ['Which is the best brake for neutrons per collision?', 'Hydrogen', 'Lead', 'Uranium', 'Iron', 'Equal masses, as in billiards.'],
    ['Why slow neutrons down?', 'Slow ones split uranium-235 far more readily', 'To save energy', 'To cool the water', 'For safety in transport', 'Several hundred times more readily.'],
    ['Where was the first reactor built by people?', 'Under the stands of a sports ground in Chicago', 'In Berlin', 'In Oklo', 'In London', 'On 2 December 1942.'],
    ['What was found in Oklo?', 'Traces of a natural reactor', 'A buried power station', 'A new element', 'A meteorite', 'Two billion years old.']
  ]);

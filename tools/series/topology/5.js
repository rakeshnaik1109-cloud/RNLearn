  var ERAS = [{ name: 'Mathematics', color: '#2563eb' }, { name: 'Models', color: '#7c3aed' }, { name: 'Experiments', color: '#0d9488' }];
  var EVENTS = [
    { year: '1946', icon: '📐', era: 0, sec: 1, title: 'Chern', text: 'Shiing-Shen Chern finds whole numbers that describe twisted spaces.' },
    { year: '1976', icon: '🦋', era: 1, sec: 3, title: 'The butterfly', text: 'Douglas Hofstadter calculates electrons in a lattice with a magnetic field.' },
    { year: '1982', icon: '🔢', era: 1, sec: 4, title: 'The formula', text: 'Thouless and colleagues link the number to the Hall effect.' },
    { year: '1988', icon: '🧩', era: 1, sec: 4, title: 'Haldane’s crystal', text: 'A quantum Hall effect without a magnetic field on average.' },
    { year: '2013', icon: '🧫', era: 2, sec: 4, title: 'A magnetic film', text: 'The effect without a field is measured in Beijing.' },
    { year: '2013', icon: '🥪', era: 2, sec: 3, title: 'Butterfly in graphene', text: 'Twisted layers make the picture visible.' },
    { year: '2014', icon: '❄️', era: 2, sec: 4, title: 'Haldane’s model with atoms', text: 'In Zurich cold atoms follow the model in a shaken lattice of light.' }
  ];
/* figures */
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  // Harper’s equation for flux p/q at the two sets of waves that give the band edges
  function harper(p, Q) { return [0, 1].map(function (s) { if (Q === 1) return [s ? -4 : 4]; var H = zeros(Q), i, sg = s ? -1 : 1, off = s ? Math.PI / Q : 0; for (i = 0; i < Q; i++) { H[i][i] = 2 * Math.cos(2 * Math.PI * p * i / Q + off); var j = (i + 1) % Q, t = i === Q - 1 ? sg : 1; H[i][j] += t; if (i !== j) H[j][i] += t; } return eigs(H).e; }); }
  // two-band crystal d = (sin kx, sin ky, m + cos kx + cos ky)
  function dv(m, x, y) { var a = [Math.sin(x), Math.sin(y), m + Math.cos(x) + Math.cos(y)], E = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); return [a, E]; }
  function chernQ(m) { return Math.abs(m) >= 2 || m === 0 ? 0 : m > 0 ? 1 : -1; }

  /* Figure: wings */
  mk('fig-tp5-wings', function (q) {
    var k = 0, w = div('', q), FR = [], ctr = div('fig-controls', q), a, b, DATA = null; for (b = 2; b <= 13; b++) for (a = 1; a < b; a++) if (gcd(a, b) === 1) FR.push([a, b]); FR.sort(function (x, y) { return x[0] / x[1] - y[0] / y[1]; }); k = FR.findIndex(function (f) { return f[0] === 1 && f[1] === 3; }); sld(ctr, 'tp5-k', 'Flux per cell', 0, FR.length - 1, 1, k, '', function (v) { k = v; draw(); }); var out = readout(q);
    function draw() {
      if (!DATA) DATA = FR.map(function (f) { if (2 * f[0] > f[1]) return null; var h = harper(f[0], f[1]); return h[0].map(function (e, i) { return [Math.min(e, h[1][i]), Math.max(e, h[1][i])]; }); }); setVal(ctr, 'tp5-k', FR[k][0] + '/' + FR[k][1]); var get = function (i) { if (DATA[i]) return DATA[i]; var f = FR[i]; return DATA[FR.findIndex(function (g) { return g[1] === f[1] && g[0] === f[1] - f[0]; })]; }; var c = C(), S = newSVG(w, q, 340, 'Hofstadter butterfly'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 14, B: 294, x0: -4, x1: 4, y0: 0, y1: 1, xl: 'energy', yl: 'flux quanta per cell' }, S.W, 640, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-4, 4, 4), yt: [[0, '0'], [0.3333, '⅓'], [0.5, '½'], [0.6667, '⅔'], [1, '1']] })), d = ''; FR.forEach(function (f, i) { var y = ax.Y(f[0] / f[1]).toFixed(1); get(i).forEach(function (s) { d += 'M' + ax.X(s[0]).toFixed(1) + ' ' + y + 'H' + Math.max(ax.X(s[1]), ax.X(s[0]) + 0.8).toFixed(1); }); }); [0, 1].forEach(function (v) { line(svg, ax.X(-4), ax.Y(v), ax.X(4), ax.Y(v), PURPLE, 2); }); el('path', { d: d, stroke: PURPLE, 'stroke-width': 1.9, fill: 'none' }, svg); var B = get(k), y = ax.Y(FR[k][0] / FR[k][1]); B.forEach(function (s) { line(svg, ax.X(s[0]), y, Math.max(ax.X(s[1]), ax.X(s[0]) + 2), y, RED, 5); });
      var Q = FR[k][1], P = FR[k][0], g = function (r) { for (var s = 0; s <= Q / 2 + 1; s++) { if (((s * P - r) % Q + Q) % Q === 0) return s; if (((-s * P - r) % Q + Q) % Q === 0) return -s; } return 0; }, L = []; for (var r = 1; r < Q && r <= 6; r++) if (!(Q % 2 === 0 && r === Q / 2)) L.push(String(g(r)).replace('-', '−')); out.innerHTML = 'Flux ' + P + '/' + Q + ': the band has split into <strong>' + Q + '</strong>' + (Q % 2 === 0 ? ' (the two in the middle touch)' : '') + '.<br>' + (L.length ? 'Hall conductance in the gaps, from the left' + (Q > 7 ? ', the first ones' : '') + ': <strong>' + L.join(', ') + '</strong>.' : '') + NOTE + 'All fractions with denominators up to 13. One flux quantum per cell has the same effect as none. Narrow lines are narrow bands.</span>';
    }
    live(draw);
  });

  /* Figure: curve */
  mk('fig-tp5-curve', function (q) {
    var m = 120, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp5-m', 'Knob', -300, 300, 5, m, '', function (v) { m = v; draw(); }); var out = readout(q);
    function F(M, x, y) { var d = dv(M, x, y), a = d[0], E = d[1] || 1e-3, cx = Math.cos(x), cy = Math.cos(y); return -(a[2] * cx * cy + a[0] * Math.sin(x) * cy + a[1] * Math.sin(y) * cx) / (2 * E * E * E); }
    function draw() {
      var M = m / 100, c = C(), D = duo(w, q, 270, 'Berry curvature over the waves and Chern number against the knob'), S = D.S, svg = S.svg, fs = S.fs, o = D.a, n = 32, L = Math.min(o.R - o.L, o.B - o.T + 14), s = Math.floor(L / n), x0 = (o.L + o.R) / 2 - n * s / 2 - 10, i, j, V = [], tot = 0; setVal(ctr, 'tp5-m', num(M, 2)); for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var v = F(M, -Math.PI + 2 * Math.PI * (i + 0.5) / n, Math.PI - 2 * Math.PI * (j + 0.5) / n); V.push(v); } var mx = Math.max(0.5, maxOf(V.map(Math.abs))); V.forEach(function (v, k) { var t = v / mx; t = Math.sign(t) * Math.pow(Math.abs(t), 0.6); box(svg, x0 + (k % n) * s, o.T + Math.floor(k / n) * s, s, s, redblue(t)); }); el('rect', { x: x0, y: o.T, width: n * s, height: n * s, fill: 'none', stroke: c.ink2 }, svg); txt(svg, x0 + n * s / 2, o.T + n * s + 16, 'all waves, sideways and upwards', { size: fs(10), fill: c.muted });
      var ax = axes(svg, c, fs, lim(D.b, { x0: -3, x1: 3, y0: -1.5, y1: 3.2, xt: niceTicks(-3, 3, 6), yt: [[-1, '−1'], [0, '0'], [1, '1']], xl: 'knob', yl: 'Chern number, gap' })); fplot(svg, ax, D.b, function (x) { return 2 * Math.min(Math.abs(x), Math.abs(x + 2), Math.abs(x - 2)); }, { stroke: c.muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, 300); [[-3, -2, 0], [-2, 0, -1], [0, 2, 1], [2, 3, 0]].forEach(function (z) { line(svg, ax.X(z[0]), ax.Y(z[2]), ax.X(z[1]), ax.Y(z[2]), GREEN, 4); }); vline(svg, ax, D.b, M, RED); vleg(svg, [[GREEN, 'Chern number'], [c.muted, 'gap', '5 4']], D.b.L + 10, D.b.T + 8, fs, c.ink2);
      var closed = M === 0 || Math.abs(M) === 2, ch = chernQ(M); out.innerHTML = (closed ? '<strong>The gap is closed.</strong> Here the number is not defined, and here it jumps.' : 'Sum of the curvature: <strong>' + String(ch).replace('-', '−') + '</strong>, gap ' + (2 * Math.min(Math.abs(M), Math.abs(M + 2), Math.abs(M - 2))).toFixed(2) + '.') + '<br>' + (closed ? '' : ch ? 'The picture shifts with the knob, the sum does not.' : 'Blue and red cancel out exactly.') + NOTE + 'Left: blue is positive, red negative curvature of the lower band. A simple crystal with two bands. The strength of the colours is adjusted to each picture.</span>';
    }
    live(draw);
  });

  /* Figure: strip */
  mk('fig-tp5-strip', function (q) {
    var m = 120, k = -84, N = 12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp5-sm', 'Knob', -300, 300, 10, m, '', function (v) { m = v; L = null; draw(); }); sld(ctr, 'tp5-sk', 'Wave along the strip', -100, 100, 2, k, '', function (v) { k = v; draw(); }); var out = readout(q), L = null;
    function H(M, x) { var A = zeros(2 * N), y; for (y = 0; y < N; y++) { var a = 2 * y; A[a][a] = M + Math.cos(x); A[a + 1][a + 1] = -M - Math.cos(x); A[a][a + 1] = A[a + 1][a] = Math.sin(x); if (y < N - 1) { var b = a + 2; A[a][b] = A[b][a] = 0.5; A[a + 1][b + 1] = A[b + 1][a + 1] = -0.5; A[a][b + 1] = A[b + 1][a] = -0.5; A[a + 1][b] = A[b][a + 1] = 0.5; } } return A; }
    function edge(v) { var t = 0, b = 0, y; for (y = 0; y < N; y++) { var p = v[2 * y] * v[2 * y] + v[2 * y + 1] * v[2 * y + 1]; if (y < 3) t += p; if (y >= N - 3) b += p; } return [t, b]; }
    function draw() {
      var M = m / 100, c = C(), D = duo(w, q, 290, 'Energies of a strip and the chosen state'), S = D.S, svg = S.svg, fs = S.fs, n = 30, i; setVal(ctr, 'tp5-sm', num(M, 1)); setVal(ctr, 'tp5-sk', num(k / 100, 2) + ' π'); if (!L) { L = []; for (i = 0; i <= n; i++) { var R = eigs(H(M, -Math.PI + 2 * Math.PI * i / n)); L.push(R.e.map(function (e, j) { return [e].concat(edge(R.v[j])); })); } } var ax = axes(svg, c, fs, lim(D.a, { x0: -1, x1: 1, y0: -3.2, y1: 3.2, xt: [[-1, '−π'], [0, '0'], [1, 'π']], yt: niceTicks(-3, 3, 3), xl: 'wave along the strip', yl: 'energy' })), g = clipO(svg, D.a); for (i = 0; i < 2 * N; i++) poly(g, L.map(function (z, s) { return [-1 + 2 * s / n, z[i][0]]; }), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1 }); L.forEach(function (z, s) { z.forEach(function (e) { if (Math.abs(e[1] - e[2]) > 0.6) dot(g, ax.X(-1 + 2 * s / n), ax.Y(e[0]), 3.2, e[1] > e[2] ? RED : BLUE); }); });
      var Q = eigs(H(M, Math.PI * k / 100)), best = N - 1, v = Q.v[best], e = Q.e[best], p = [], y; for (y = 0; y < N; y++) p.push(v[2 * y] * v[2 * y] + v[2 * y + 1] * v[2 * y + 1]); vline(svg, ax, D.a, k / 100, AMBER); dot(g, ax.X(k / 100), ax.Y(e), 7, AMBER, c.surface); var b = D.b, h = (b.B - b.T + 20) / N, mx = Math.max(0.3, maxOf(p)); for (y = 0; y < N; y++) { box(svg, b.L, b.T + y * h, b.R - b.L, h - 2, c.muted, 0.08); box(svg, b.L, b.T + y * h, (b.R - b.L) * p[y] / mx, h - 2, AMBER, 0.85); } txt(svg, (b.L + b.R) / 2, b.B + 38, 'where the chosen state sits, from edge to edge', { size: fs(10), fill: c.muted });
      var ch = chernQ(M), ed = edge(v), E = Math.max(ed[0], ed[1]); out.innerHTML = (Math.abs(M) === 2 || M === 0 ? 'The gap is closed.' : ch ? '<strong>Chern number ' + String(ch).replace('-', '−') + ':</strong> one line for each edge crosses the gap, in opposite directions.' : '<strong>Chern number 0:</strong> the gap is empty.') + '<br>The chosen state (highest of the lower half) has ' + Math.round(100 * E) + '% of its weight in the outer three rows of one edge.' + NOTE + 'A strip of twelve rows. Red and blue: states at the upper and at the lower edge. The slope of a line is the speed.</span>';
    }
    live(draw);
  });

  /* Figure: border */
  mk('fig-tp5-border', function (q) {
    var a = 2, b = -1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp5-a', 'Chern number on the left', -3, 3, 1, a, '', function (v) { a = v; draw(); }); sld(ctr, 'tp5-b', 'Chern number on the right', -3, 3, 1, b, '', function (v) { b = v; draw(); }); var out = readout(q); function s(n) { return String(n).replace('-', '−'); }
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Lanes at the borders of two materials'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 60, 620), x0 = (S.W - W) / 2, H = 200, y0 = 34, mid = x0 + W / 2, col = function (n) { return n === 0 ? c.muted : n > 0 ? BLUE : RED; }, sp = 9; box(svg, x0, y0, W / 2, H, col(a), 0.06 + 0.06 * Math.abs(a)); box(svg, mid, y0, W / 2, H, col(b), 0.06 + 0.06 * Math.abs(b)); txt(svg, x0 + W / 4, y0 + H / 2 + 6, 'C = ' + s(a), { size: fs(17), fill: col(a), weight: 700 }); txt(svg, mid + W / 4, y0 + H / 2 + 6, 'C = ' + s(b), { size: fs(17), fill: col(b), weight: 700 });
      // positive numbers: lanes run clockwise round the area
      function loop(n, L, R, side) { for (var i = 0; i < Math.abs(n); i++) { var d = 5 + sp * i, T = y0 + d, B = y0 + H - d, X = side < 0 ? L + d : R - d, I = mid, cw = n > 0, cl = col(n); var P = side < 0 ? [[I, B], [X, B], [X, T], [I, T]] : [[I, T], [X, T], [X, B], [I, B]]; polyline(svg, P, { stroke: cl, 'stroke-width': 2.4 }); var ya = cw ? [T, B] : [T, B], dir = cw ? 1 : -1, mx = (I + X) / 2; arrow(svg, mx - 6 * dir, T, mx + 6 * dir, T, cl, 2.4, 11); arrow(svg, mx + 6 * dir, B, mx - 6 * dir, B, cl, 2.4, 11); } } loop(a, x0, mid, -1); loop(b, mid, x0 + W, 1); var d = a - b; for (var i = 0; i < Math.abs(d); i++) { var X = mid + sp * (i - (Math.abs(d) - 1) / 2); line(svg, X, y0 + 4, X, y0 + H - 4, GREEN, 3); arrow(svg, X, y0 + H / 2 - 10 * Math.sign(d), X, y0 + H / 2 + 10 * Math.sign(d), GREEN, 3, 13); } txt(svg, mid, y0 - 12, 'air: C = 0', { size: fs(10), fill: c.muted });
      out.innerHTML = 'At the border: |' + s(a) + ' − ' + (b < 0 ? '(' + s(b) + ')' : b) + '| = <strong>' + plural(Math.abs(d), 'lane') + '</strong>' + (d ? ', ' + (d > 0 ? 'downwards' : 'upwards') + '.' : '. The two belong together as if there were no border.') + '<br>At the outer edge: ' + plural(Math.abs(a), 'lane') + ' on the left, ' + Math.abs(b) + ' on the right. What arrives at each junction also leaves it.' + NOTE + 'Green: at the border. Blue: clockwise round a positive area, red: anticlockwise round a negative one. Each lane carries the conductance e²/h.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is a Chern number?', 'A whole number that describes the twist of a band', 'The number of atoms', 'A temperature', 'The size of a gap', 'It counts how often a ball is covered.'],
    ['How is it calculated?', 'By adding up the Berry curvature over all waves', 'By counting atoms', 'By weighing', 'By guessing', 'Divided by 2π.'],
    ['When can it change?', 'If the gap closes', 'If it gets warmer', 'If the crystal is bent', 'At any time', 'At this point a unit passes from one band to the other.'],
    ['What does Hofstadter’s butterfly show?', 'Energies of electrons in a lattice with a magnetic field', 'The flight of an insect', 'The weather', 'A molecule', 'It is a fractal.'],
    ['Into how many bands does a band split at flux 2/5?', '5', '2', '7', '10', 'The denominator counts.'],
    ['What did Haldane show in 1988?', 'A Hall effect is possible without an external field', 'The Hall effect is impossible', 'Graphene exists', 'Electrons are round', 'The field only has to vary within the cell.'],
    ['What do you see in the gap of a strip with Chern number 1?', 'One line for each edge', 'Nothing', 'Two bands', 'A hole', 'Together they connect the two bands.'],
    ['How many lanes are there between C = 2 and C = −1?', '3', '1', '2', '0', 'The difference counts.'],
    ['Why must there be something at the edge?', 'The twist must be undone somewhere', 'Edges are dirty', 'Electrons like edges', 'The magnet ends there', 'And this is only possible where the gap closes.'],
    ['What is still missing for applications?', 'A material for room temperature', 'A theory', 'Electrons', 'Edges', 'So far it must be very cold.']
  ]);

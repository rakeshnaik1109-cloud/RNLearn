  var ERAS = [{ name: 'Chemistry', color: '#16a34a' }, { name: 'Theory', color: '#2563eb' }, { name: 'Rebuilt', color: '#d97706' }];
  var EVENTS = [
    { year: '1976', icon: '🧪', era: 0, sec: 1, title: 'Jackiw and Rebbi', text: 'In particle physics, a twist in a field is found to bind a state at zero energy.' },
    { year: '1977', icon: '⚡', era: 0, sec: 1, title: 'Plastic that conducts', text: 'Shirakawa, MacDiarmid and Heeger make polyacetylene conduct.' },
    { year: '1979', icon: '🔗', era: 1, sec: 1, title: 'SSH', text: 'Su, Schrieffer and Heeger publish their chain.' },
    { year: '1983', icon: '🌀', era: 1, sec: 6, title: 'The pump', text: 'David Thouless predicts transport in whole numbers.' },
    { year: '2013', icon: '❄️', era: 2, sec: 4, title: 'Measured directly', text: 'With ultracold atoms in Munich the phase of the chain is measured.' },
    { year: '2016', icon: '🔩', era: 2, sec: 6, title: 'The pump runs', text: 'In Munich and Kyoto atoms are carried in whole steps.' },
    { year: '2017', icon: '💡', era: 2, sec: 7, title: 'A laser at the end', text: 'Light lases in the end state of a chain (Part 8).' }
  ];
/* figures */
  function ssh(n, v, w, rl, rs, on) { var N = 2 * n, H = zeros(N), i; for (i = 0; i < N - 1; i++) { var t = (i % 2 ? w : v) + (rl ? rl[i] : 0); H[i][i + 1] = H[i + 1][i] = t; } for (i = 0; i < N; i++) H[i][i] = (rs ? rs[i] : 0) + (on ? (i % 2 ? -on : on) : 0); return H; }
  function chainPic(svg, c, x0, W, y, psi, v, w, fs) { var N = psi.length, dx = W / N, i, X = function (i) { return x0 + dx * (i + 0.5); }, m = maxOf(psi.map(Math.abs)); for (i = 0; i < N - 1; i++) { var t = i % 2 ? w : v; line(svg, X(i), y, X(i + 1), y, i % 2 ? AMBER : GREEN, Math.max(0.6, 5 * t)); } for (i = 0; i < N; i++) { var a = psi[i] / (m || 1); if (Math.abs(a) > 0.02) line(svg, X(i), y, X(i), y - 46 * a, a > 0 ? RED : BLUE, Math.max(3, dx * 0.35)); dot(svg, X(i), y, Math.min(5, dx * 0.32), i % 2 ? c.ink2 : c.surface, c.ink2); } }

  /* Figure: chain */
  mk('fig-tp4-chain', function (q) {
    var v = 50, u = 100, k = 10, n = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp4-v', 'Link within a pair (green)', 0, 150, 1, v, '', function (x) { v = x; draw(); }); sld(ctr, 'tp4-w', 'Link between pairs (amber)', 0, 150, 1, u, '', function (x) { u = x; draw(); }); sld(ctr, 'tp4-k', 'State', 1, 20, 1, k, '', function (x) { k = x; draw(); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'tp4-v', (v / 100).toFixed(2)); setVal(ctr, 'tp4-w', (u / 100).toFixed(2)); var R = eigs(ssh(n, v / 100, u / 100)), c = C(), S = newSVG(w, q, 320, 'Energy levels and the chosen state'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 170, x0: 0.5, x1: 20.5, y0: -3, y1: 3, xl: 'state number', yl: 'energy' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [1, 5, 10, 15, 20].map(function (x) { return [x, x]; }), yt: niceTicks(-3, 3, 3) })); R.e.forEach(function (e, i) { var z = Math.abs(e) < 0.5 * Math.abs(u - v) / 100 && u > v; dot(svg, ax.X(i + 1), ax.Y(e), i + 1 === k ? 7 : 4.5, i + 1 === k ? RED : z ? GREEN : BLUE, c.surface); }); chainPic(svg, c, o.L - 10, o.R - o.L + 10, 262, R.v[k - 1], v / 100, u / 100, fs); var e = R.e[k - 1], p = R.v[k - 1].map(function (x) { return x * x; }), end = p[0] + p[1] + p[18] + p[19];
      out.innerHTML = 'State ' + k + ': energy <strong>' + num(Math.abs(e) < 5e-3 ? 0 : e, 2) + '</strong>, ' + Math.round(100 * end) + '% of it in the two outermost pairs.<br>' + (u > v ? 'The pairs hold on to their neighbours. States 10 and 11 are left over at the ends' + (u < v * 1.35 ? ', but still reach far inward.' : '.') : u === v ? 'Both links are equal: the gap is closed.' : 'Everybody has a partner. There is a gap and nothing in it.') + NOTE + 'Ten pairs. Below: the strength of the wave on each atom, up or down. An end state belongs half to each end, because both have the same energy.</span>';
    }
    live(draw);
  });

  /* Figure: loop */
  mk('fig-tp4-loop', function (q) {
    var v = 60, u = 100, k = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp4-lv', 'Link within a pair', 0, 150, 1, v, '', function (x) { v = x; draw(); }); sld(ctr, 'tp4-lw', 'Link between pairs', 0, 150, 1, u, '', function (x) { u = x; draw(); }); sld(ctr, 'tp4-lk', 'Wave', -100, 100, 1, k, '', function (x) { k = x; draw(); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'tp4-lv', (v / 100).toFixed(2)); setVal(ctr, 'tp4-lw', (u / 100).toFixed(2)); setVal(ctr, 'tp4-lk', (k / 100).toFixed(2) + ' π'); var D = duo(w, q, 270, 'The arrow for each wavelength and the two bands'), S = D.S, svg = S.svg, c = C(), fs = S.fs, o = D.a, cx = (o.L + o.R) / 2 - 20, cy = (o.T + o.B) / 2 + 8, s = Math.min((o.R - o.L) / 2, (o.B - o.T) / 2 + 8) / 2.6, V = v / 100, U = u / 100, a = Math.PI * k / 100, E = function (a) { return Math.sqrt(V * V + U * U + 2 * V * U * Math.cos(a)); }; s = s * 2.6 / Math.max(1.5, V + U) * 0.95; var X = function (x) { return cx + s * (x - 0.3); }, Y = function (y) { return cy - s * y; }; line(svg, o.L, Y(0), o.R, Y(0), c.border, 1); line(svg, X(0), o.T - 6, X(0), o.B + 20, c.border, 1); el('circle', { cx: X(V), cy: Y(0), r: s * U, fill: U > V ? GREEN : c.muted, 'fill-opacity': 0.08, stroke: BLUE, 'stroke-width': 2.8 }, svg); var tx = V + U * Math.cos(a), ty = U * Math.sin(a); arrow(svg, X(0), Y(0), X(tx), Y(ty), AMBER, 2.6, 10); dot(svg, X(0), Y(0), 7, RED, c.surface); dot(svg, X(V), Y(0), 3, BLUE); dot(svg, X(tx), Y(ty), 5, AMBER, c.surface);
      var ax = axes(svg, c, fs, lim(D.b, { x0: -1, x1: 1, y0: -3, y1: 3, xt: [[-1, '−π'], [0, '0'], [1, 'π']], yt: niceTicks(-3, 3, 3), xl: 'wave number', yl: 'energy' })); [1, -1].forEach(function (g) { fplot(svg, ax, D.b, function (x) { return g * E(Math.PI * x); }, { stroke: PURPLE, 'stroke-width': 2.6 }); dot(svg, ax.X(k / 100), ax.Y(g * E(a)), 5, AMBER, c.surface); }); out.innerHTML = 'Winding number <strong>' + (U > V ? '1' : U === V ? 'undefined' : '0') + '</strong>, gap ' + (2 * Math.abs(U - V)).toFixed(2) + '.<br>' + (U > V ? 'The circle goes round the red post: one state at each end.' : U === V ? 'The circle passes through the post, and the gap is closed.' : 'The post is outside: no states at the ends.') + NOTE + 'Left: the arrow for the chosen wave (amber). Its length is the energy. If the wave runs through all values, the tip goes round the blue circle once.</span>';
    }
    live(draw);
  });

  /* Figure: dirt */
  mk('fig-tp4-dirt', function (q) {
    var l = 30, s = 0, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp4-dl', 'Links uneven', 0, 100, 5, l, '%', function (x) { l = x; draw(); }); sld(ctr, 'tp4-ds', 'Atoms uneven', 0, 100, 5, s, '%', function (x) { s = x; draw(); }); acts(ctr, ['Other chains'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Levels of twelve disordered chains'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 232, x0: 0, x1: 12, y0: -2.4, y1: 2.4, xl: 'twelve chains, each with different disorder', yl: 'energy' }, S.W, 760, 50), ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(-2, 2, 4) })), g = clipO(svg, o), m, r = warm(sd * 5), dev = 0, far = 0, bw = ax.X(0.8) - ax.X(0); for (m = 0; m < 12; m++) { var rl = [], rs = [], i; for (i = 0; i < 24; i++) { rl.push((r() - 0.5) * l / 100 * 0.9); rs.push((r() - 0.5) * s / 100 * 1.4); } var R = eigs(ssh(12, 0.45, 1, rl, rs)); R.e.forEach(function (e, j) { var p = R.v[j], en = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[21] * p[21] + p[22] * p[22] + p[23] * p[23], z = en > 0.6; line(g, ax.X(m + 0.1), ax.Y(e), ax.X(m + 0.1) + bw, ax.Y(e), z ? RED : BLUE, z ? 2.6 : 1.3); if (z && Math.abs(j - 11.5) < 1) dev = Math.max(dev, Math.abs(e)); }); } hline(svg, ax, o, 0, c.muted);
      out.innerHTML = (dev < 0.02 ? '<strong>All end states lie at zero</strong>, although every chain is different.' : 'The end states wander by up to <strong>' + dev.toFixed(2) + '</strong>.') + '<br>' + (s === 0 ? 'Uneven links keep the symmetry between A and B.' : 'Uneven atoms break the symmetry. The states are still at the ends, but no longer at zero.') + NOTE + 'Red: states with more than 60% of their weight in the outermost atoms. Twelve pairs each, links 0.45 and 1 on average.</span>';
    }
    live(draw);
  });

  /* Figure: pump */
  mk('fig-tp4-pump', function (q) {
    var t = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp4-t', 'Cycle', 0, 200, 1, t, '', function (x) { t = x; draw(); }); var out = readout(q), n = 9, L = null;
    function par(t) { var a = 2 * Math.PI * t; return [0.5 * (1 + Math.cos(a)) + 0.05, 0.5 * (1 - Math.cos(a)) + 0.05, 0.9 * Math.sin(a)]; }
    // centre of an electron within its pair from the phase sum over all waves (Wannier centre)
    function centre(t) { var p = par(t), M = 60, re = 1, im = 0, la = null, fi = null, i; for (i = 0; i <= M; i++) { var k = 2 * Math.PI * i / M, hx = p[0] + p[1] * Math.cos(k), hy = p[1] * Math.sin(k), hz = p[2], E = Math.sqrt(hx * hx + hy * hy + hz * hz), u = hz > 0 ? [-(hx), hy, E + hz, 0] : [hz - E, 0, hx, hy], m = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2] + u[3] * u[3]); u = u.map(function (x) { return x / m; }); if (i === M) u = fi; if (la) { var R = la[0] * u[0] + la[1] * u[1] + la[2] * u[2] + la[3] * u[3], I = la[0] * u[1] - la[1] * u[0] + la[2] * u[3] - la[3] * u[2], z = [re * R - im * I, re * I + im * R], h = Math.hypot(z[0], z[1]) || 1; re = z[0] / h; im = z[1] / h; } else fi = u; la = u; } return -Math.atan2(im, re) / (2 * Math.PI); }
    function track() { if (L) return L; L = [0]; var i, a = centre(0), x = 0; for (i = 1; i <= 100; i++) { var b = centre(i / 100), d = b - a; d -= Math.round(d); x += d; a = b; L.push(x); } return L; }
    function draw() {
      setVal(ctr, 'tp4-t', (t / 100).toFixed(2)); var D = duo(w, q, 290, 'Levels during the cycle and the chain'), S = D.S, svg = S.svg, c = C(), fs = S.fs, T = track(), f = (t % 100) / 100, x = T[Math.round(f * 100)] + Math.floor(t / 100) * T[100], ax = axes(svg, c, fs, lim(D.a, { x0: 0, x1: 1, y0: -1.3, y1: 1.3, xt: [[0, '0'], [0.5, '½'], [1, '1']], yt: [[0, '0']], xl: 'cycle', yl: 'energy' })), i; if (!draw.lv) { draw.lv = []; for (i = 0; i <= 50; i++) { var p = par(i / 50), R = eigs(ssh(n, p[0], p[1], null, null, p[2])); draw.lv.push(R.e.map(function (e, j) { var v = R.v[j], l = v[0] * v[0] + v[1] * v[1], r = v[2 * n - 1] * v[2 * n - 1] + v[2 * n - 2] * v[2 * n - 2]; return [e, l, r]; })); } } for (i = 0; i < 2 * n; i++) poly(svg, draw.lv.map(function (z, k) { return [k / 50, z[i][0]]; }), ax.X, ax.Y, { stroke: c.muted, 'stroke-width': 1, 'stroke-opacity': 0.7 }); draw.lv.forEach(function (z, k) { z.forEach(function (e) { if (Math.abs(e[0]) < 0.97 && e[1] + e[2] > 0.55) dot(svg, ax.X(k / 50), ax.Y(e[0]), 2.6, e[1] > e[2] ? RED : BLUE); }); }); vline(svg, ax, D.a, f, AMBER);
      var b = D.b, P = par(t / 100), m = 5, dx = (b.R - b.L) / (2 * m), y = (b.T + b.B) / 2 + 6, X = function (i) { return b.L + dx * (i + 0.5); }; for (i = 0; i < 2 * m; i++) { var h = (i % 2 ? -1 : 1) * P[2] * 46; if (i < 2 * m - 1) { var h2 = -h; line(svg, X(i), y - h, X(i + 1), y - h2, i % 2 ? AMBER : GREEN, 0.5 + 6 * (i % 2 ? P[1] : P[0])); } } for (i = 0; i < 2 * m; i++) { h = (i % 2 ? -1 : 1) * P[2] * 46; dot(svg, X(i), y - h, 7, i % 2 ? c.ink2 : c.surface, c.ink2); } for (i = -1; i < m; i++) { var ex = b.L + dx * (2 * (i + x) + 1) ; if (ex > b.L - 4 && ex < b.R + 4) dot(svg, ex, b.B - 6, i === 0 ? 9 : 6, i === 0 ? RED : BLUE, c.surface); } txt(svg, (b.L + b.R) / 2, b.B + 24, 'centres of the electrons', { size: fs(10), fill: c.muted });
      out.innerHTML = 'The red electron has moved by <strong>' + num(x, 2) + ' pairs</strong>.<br>' + (t % 100 === 0 ? t ? 'The chain is as it was at the start, the electrons are not.' : 'Push the cycle forward.' : 'On the left a state runs along each end, from one band to the other.') + NOTE + 'Left: levels of a chain with ends. Red: state at the left end, blue: at the right end. Right: height shows the energy of the atoms, thickness the strength of the links.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is the SSH model?', 'A chain with alternating weak and strong links', 'A computer program for remote access', 'A magnet', 'A polymer factory', 'Named after Su, Schrieffer and Heeger.'],
    ['When are there states at the ends?', 'If the chain begins with the weak link', 'If it begins with the strong link', 'Always', 'If it is hot', 'Then the outermost atom has no partner.'],
    ['Where does their energy lie?', 'In the middle of the gap', 'At the top', 'At the bottom', 'At infinity', 'At zero, as long as the symmetry holds.'],
    ['How do you get from one chain to the other?', 'Only by closing the gap', 'By shaking', 'By cooling', 'Not at all', 'At the moment when both links are equal.'],
    ['What plays the part of the post here?', 'The origin in the plane of the arrows', 'The first atom', 'The magnet', 'The electron', 'There the gap would be zero.'],
    ['Against what are the zero energies protected?', 'Against uneven links', 'Against everything', 'Against uneven atoms', 'Against nothing', 'Uneven atoms break the symmetry.'],
    ['What does a Thouless pump do?', 'It moves a whole number of particles per cycle', 'It pumps water', 'It cools atoms', 'It makes light', 'Even if the cycle runs unevenly.'],
    ['What is time in the pump like?', 'A second dimension', 'An obstacle', 'A temperature', 'A mass', 'So it is related to the quantum Hall effect.'],
    ['From what was the pump built in 2016?', 'From ultracold atoms in light', 'From steel', 'From plastic', 'From water', 'In Munich and Kyoto.'],
    ['Does the chain only work with electrons?', 'No, with any kind of wave', 'Yes', 'Only with light', 'Only with sound', 'Even with pendulums.']
  ]);

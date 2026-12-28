  var ERAS = [{ name: 'The law of friction', color: '#2563eb' }, { name: 'Pipes and drops', color: '#0d9488' }, { name: 'Odd fluids', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1687', icon: '🍯', era: 0, sec: 1, title: 'One sentence by Newton', text: 'Isaac Newton assumes that friction in a fluid grows in proportion to the difference in speed.' },
    { year: '1839', icon: '🚰', era: 1, sec: 4, title: 'Hagen’s brass pipes', text: 'Gotthilf Hagen measures how water flows through narrow tubes.' },
    { year: '1840', icon: '🩸', era: 1, sec: 4, title: 'Poiseuille’s glass hairs', text: 'Jean Poiseuille finds the same law with tubes as fine as blood vessels.' },
    { year: '1851', icon: '⚪', era: 1, sec: 5, title: 'The sinking ball', text: 'George Stokes calculates the friction on a small ball.' },
    { year: '1922', icon: '🪥', era: 2, sec: 7, title: 'Solid, then liquid', text: 'Eugene Bingham’s book describes materials that flow only after a certain push.' },
    { year: '1930', icon: '⏳', era: 2, sec: 6, title: 'The funnel is opened', text: 'In Brisbane, Thomas Parnell’s pitch begins to drip. It is dripping still.' },
    { year: '2009', icon: '🏃', era: 2, sec: 7, title: 'Why starch hardens', text: 'Norman Wagner and John Brady sum up how dense suspensions thicken.' }
  ];
/* figures */
  /* Figure: start-up of shear flow */
  mk('fig-fl2-layers', function (q) {
    var F = [{ n: 'Water', v: 1e-6, c: BLUE }, { n: 'Air', v: 1.5e-5, c: TEAL }, { n: 'Honey', v: 7e-3, c: AMBER }], k = 0, t = 0.5, H = 0.01, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (f) { return f.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl2-t', 'Time: 10 to the … seconds', -4, 3, 0.05, t, '', function (v) { t = v; draw(); }); var out = readout(q);
    function u(z, a) { if (a < 0.02) return erfc((1 - z) / (2 * Math.sqrt(a))); var s = z, n; for (n = 1; n < 14; n++) s += 2 * (n % 2 ? -1 : 1) / (n * Math.PI) * Math.exp(-n * n * Math.PI * Math.PI * a) * Math.sin(n * Math.PI * z); return s; }
    function draw() {
      set(k); var c = C(), f = F[k], a = f.v * Math.pow(10, t) / (H * H), S = newSVG(w, q, 280, 'Speed of the layers between two plates'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 58, R: W - 16, T: 34, B: 236, x0: 0, x1: 1.05, y0: 0, y1: 10, xl: 'speed / speed of the plate', yl: 'height (mm)' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [5, '5'], [10, '10']] })), i, P = []; box(svg, o.L, o.T - 8, o.R - o.L, 8, c.ink2, 0.8); arrow(svg, o.R - 90, o.T - 18, o.R - 24, o.T - 18, RED, 2.4); box(svg, o.L, o.B, o.R - o.L, 4, c.ink2, 0.8); poly(svg, [[0, 0], [1, 10]], ax.X, ax.Y, { stroke: c.muted, 'stroke-dasharray': '4 4' }); for (i = 0; i <= 100; i++) P.push([Math.max(0, u(i / 100, a)), i / 10]); for (i = 5; i <= 100; i += 7) if (P[i][0] > 0.015) arrow(svg, o.L, ax.Y(P[i][1]), ax.X(P[i][0]), ax.Y(P[i][1]), f.c, 1.6, 6); poly(svg, P, ax.X, ax.Y, { stroke: f.c, 'stroke-width': 3 }); var d = 1.8 * Math.sqrt(a) * 10;
      out.innerHTML = f.n + ' after <strong>' + duration(Math.pow(10, t)) + '</strong>: ' + (a < 0.12 ? 'about <strong>' + p2(d) + ' mm</strong> below the plate the layers still move at a fifth of its speed. Further down there is less and less motion.' : a < 0.4 ? 'the motion has reached the lower plate. The profile is still a little bent.' : 'the profile is a <strong>straight line</strong> and will stay so. Each layer is a little slower than the one above it.') + NOTE + 'Gap 1 cm, calm flow. Dashed: the final state. It is as good as reached after ' + duration(0.4 * H * H / f.v) + '.</span>';
    }
    live(draw);
  });

  /* Figure: pipe flow */
  mk('fig-fl2-pipe', function (q) {
    var r = 4, p = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'fl2-r', 'Radius (percent)', 40, 140, 1, 80, ' %', function (v) { r = v / 20; draw(); }); sld(ctr, 'fl2-p', 'Pressure (percent)', 20, 400, 5, 100, ' %', function (v) { p = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 260, [1.2, 1]), S = newSVG(w, q, pn.H, 'Speed across a pipe, and flow against radius'), svg = S.svg, fs = S.fs, P0 = pn.P[0], cy = P0.y + 126, x0 = P0.x + 24, L = P0.w - 48, z = 15, R = r * z, v = p / 100 * r * r / 25, Q = v * r * r / 25, i, P = [], len0 = L * 0.24; box(svg, x0, cy - R, L, 2 * R, RED, 0.12); line(svg, x0, cy - R, x0 + L, cy - R, c.ink2, 4); line(svg, x0, cy + R, x0 + L, cy + R, c.ink2, 4); line(svg, x0, cy - 75, x0 + L, cy - 75, c.muted, 1.2, '4 4'); line(svg, x0, cy + 75, x0 + L, cy + 75, c.muted, 1.2, '4 4'); for (i = -20; i <= 20; i++) { var s = i / 20, xx = x0 + 30 + Math.min(L - 40, len0 * v * (1 - s * s)); P.push([xx, cy + s * R]); if (i % 4 === 0 && Math.abs(i) < 20 && xx > x0 + 34) arrow(svg, x0 + 30, cy + s * R, xx, cy + s * R, RED, 1.6, 6); } polyline(svg, P, { stroke: RED, 'stroke-width': 2.6 });
      var o = ext(pn.P[1], { x0: 40, x1: 140, y0: 0, y1: 4, xl: 'radius (%)', yl: 'flow' }), ax = axes(svg, c, fs, ext(o, { xt: [[50, '50'], [75, '75'], [100, '100'], [125, '125']], yt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']] })); fplot(svg, ax, o, function (x) { return p / 100 * Math.pow(x / 100, 4); }, { stroke: BLUE, 'stroke-width': 2.6 }); dot(svg, ax.X(r * 20), ax.Y(Math.min(4, Q)), 6, RED, c.surface); dot(svg, ax.X(100), ax.Y(1), 4, c.muted);
      out.innerHTML = 'At <strong>' + Math.round(r * 20) + ' %</strong> of the radius and <strong>' + p + ' %</strong> of the pressure, <strong>' + p2(100 * Q) + ' %</strong> of the original amount flows. In the middle the fluid moves at ' + p2(100 * v) + ' % of its former speed. ' + (r < 4.99 ? 'To restore the flow, one would need ' + num(Math.pow(5 / r, 4), 1) + ' times the original pressure.' : '') + NOTE + 'Calm flow, amount ∝ pressure × radius⁴. Blood behaves only roughly like this.</span>';
    }
    live(draw);
  });

  /* Figure: sinking grains */
  mk('fig-fl2-sink', function (q) {
    var F = [{ n: 'Air', r: 1.2, e: 1.8e-5, c: TEAL }, { n: 'Water', r: 1000, e: 1e-3, c: BLUE }, { n: 'Honey', r: 1400, e: 10, c: AMBER }], k = 0, d = -5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (f) { return f.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl2-d', 'Size of the grain: 10 to the … metres', -6, -2.5, 0.05, d, '', function (v) { d = v; draw(); }); var out = readout(q);
    function stokes(f, D) { return (2650 - f.r) * 9.81 * D * D / (18 * f.e); }
    function vel(f, D) { var lo = 0, hi = stokes(f, D), i; for (i = 0; i < 60; i++) { var m = (lo + hi) / 2, R = f.r * m * D / f.e; if (m * (1 + 0.15 * Math.pow(R, 0.687)) > stokes(f, D)) hi = m; else lo = m; } return lo; }
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 300, 'Sinking speed against grain size'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 66, R: W - 16, T: 14, B: 256, x0: -6, x1: -2.5, y0: -10, y1: 2, xl: 'size of the grain', yl: '' }, W, 680, 58), ax = axes(svg, c, fs, ext(o, { xt: [[-6, '1 µm'], [-5, '10 µm'], [-4, '0.1 mm'], [-3, '1 mm']], yt: [[-9, '1 nm/s'], [-6, '1 µm/s'], [-3, '1 mm/s'], [0, '1 m/s']] })); F.forEach(function (f, j) { fplot(svg, ax, o, function (x) { return Math.log10(stokes(f, Math.pow(10, x))); }, { stroke: f.c, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' }); fplot(svg, ax, o, function (x) { return Math.log10(vel(f, Math.pow(10, x))); }, { stroke: f.c, 'stroke-width': j === k ? 3 : 1.6, 'stroke-opacity': j === k ? 1 : 0.55 }, 80); txt(svg, ax.X(-5.9), ax.Y(Math.log10(vel(f, Math.pow(10, -5.9)))) - 12, f.n, { anchor: 'start', size: fs(10), fill: f.c, weight: 600 }); }); var f = F[k], D = Math.pow(10, d), v = vel(f, D), st = stokes(f, D); dot(svg, ax.X(d), ax.Y(Math.log10(v)), 6, f.c, c.surface);
      out.innerHTML = 'A grain of <strong>' + len(D) + '</strong> sinks through ' + f.n.toLowerCase() + ' at <strong>' + (v < 1e-6 ? p2(v * 1e9) + ' nm/s' : speed(v)) + '</strong>. For one metre it takes ' + duration(1 / v) + '. ' + (st / v > 1.3 ? 'Stokes’s formula (dashed) would give a value ' + p2(st / v) + ' times too high: here <strong>inertia</strong> joins in.' : 'Stokes’s formula fits.') + NOTE + 'Round grains of quartz, 2,650 kg per cubic metre, in fluid at rest. The curves include a common correction for faster grains.</span>';
    }
    live(draw);
  });

  /* Figure: non-Newtonian fluids */
  mk('fig-fl2-odd', function (q) {
    var F = [{ n: 'Oil', y: 0, K: 0.5, m: 1, c: AMBER }, { n: 'Paint', y: 0, K: 8, m: 0.4, c: BLUE }, { n: 'Ketchup', y: 20, K: 5, m: 0.45, c: RED }, { n: 'Starch', y: 0, K: 0.02, m: 1.9, c: PURPLE }], k = 2, s = 35, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (f) { return f.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl2-s', 'Push at the wall of the tube', 2, 60, 1, s, ' Pa', function (v) { s = v; draw(); }); var out = readout(q);
    function rate(f, x) { return x <= f.y ? 0 : Math.pow((x - f.y) / f.K, 1 / f.m); }
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 260, [1.1, 1]), S = newSVG(w, q, pn.H, 'Flow curves of four fluids and speed across a tube'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 60, y0: 0, y1: 120, xl: 'push (Pa)', yl: 'shear rate (1/s)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 60, 4), yt: [[0, '0'], [50, '50'], [100, '100']] })); F.forEach(function (f, j) { fplot(svg, ax, o, function (x) { return rate(f, x); }, { stroke: f.c, 'stroke-width': j === k ? 3.2 : 1.5, 'stroke-opacity': j === k ? 1 : 0.5 }); }); vline(svg, ax, o, s, c.muted); var f = F[k], ga = rate(f, s); if (ga < 120) dot(svg, ax.X(s), ax.Y(ga), 6, f.c, c.surface);
      var N = 200, V = [0], i; for (i = N - 1; i >= 0; i--) V.push(V[V.length - 1] + rate(f, s * (i + 0.5) / N) / N); V.reverse(); var mx = V[0], p = pn.P[1], cy = p.y + 122, R = 84, x0 = p.x + 30, L = p.w - 56, Q = 0; box(svg, x0, cy - R, L, 2 * R, f.c, 0.12); line(svg, x0, cy - R, x0 + L, cy - R, c.ink2, 4); line(svg, x0, cy + R, x0 + L, cy + R, c.ink2, 4); if (mx > 0) { var P = []; for (i = -N; i <= N; i += 4) { var a = Math.abs(i), xx = x0 + L * 0.8 * V[a] / mx; P.push([xx, cy + i / N * R]); if (i % 32 === 0 && xx > x0 + 5) arrow(svg, x0, cy + i / N * R, xx, cy + i / N * R, f.c, 1.6, 6); } polyline(svg, P, { stroke: f.c, 'stroke-width': 3 }); } else txt(svg, x0 + L / 2, cy + 5, 'at rest', { size: fs(13), fill: c.ink2, weight: 600 });
      var v2 = rate(f, s * 1.1), up = mx > 0 ? v2 / ga : 0; out.innerHTML = '<strong>' + f.n + '</strong> at ' + s + ' Pa: ' + (mx === 0 ? 'nothing moves. The push does not reach the yield stress of ' + f.y + ' Pa.' : 'it flows. With 10 % more push the layers slide past one another <strong>' + p2(100 * (up - 1)) + ' %</strong> faster. ' + (f.y ? 'The middle ' + Math.round(100 * f.y / s) + ' % of the tube slides through as a <strong>rigid plug</strong>, because the push there is too small.' : f.m < 1 ? 'The faster, the <strong>thinner</strong>. The profile is blunter than a parabola.' : f.m > 1 ? 'The faster, the <strong>thicker</strong>. The profile is more pointed.' : 'The profile is a parabola, as Newton’s rule requires.')) + NOTE + 'Typical values, simplified. Real starch can jam completely under a strong push. The arrows show the shape of the flow, scaled to the same length.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is viscosity?', 'Friction between layers of a fluid', 'The density of a fluid', 'The weight of a fluid', 'The colour of honey', 'It resists when layers slide past one another.'],
    ['How fast does a fluid move directly at a wall at rest?', 'Not at all', 'At full speed', 'At half speed', 'Backwards', 'It sticks to the wall.'],
    ['How does motion spread from a moving plate into still water?', 'Like heat, ever more slowly', 'At the speed of sound', 'At constant speed', 'Not at all', 'Twice the distance takes four times the time.'],
    ['How does the calm flow through a pipe depend on the radius?', 'With the fourth power', 'Proportionally', 'With the square root', 'Not at all', 'Twice as wide, sixteen times the flow.'],
    ['Why did Poiseuille study thin tubes?', 'He wanted to understand the flow of blood', 'He made thermometers', 'He sold glass', 'He built bridges', 'He was a doctor.'],
    ['Why do clouds stay up?', 'Their droplets are tiny and fall very slowly', 'Water vapour is magnetic', 'They weigh nothing', 'They are hot-air balloons', 'The slightest updraught is enough.'],
    ['How does the sinking speed of small grains change with twice the size?', 'It becomes four times as large', 'It doubles', 'It stays the same', 'It halves', 'It grows with the square of the size.'],
    ['What is a yield stress?', 'The push needed before a material begins to flow', 'The breaking point of glass', 'The pressure in a pipe', 'The weight of ketchup', 'Toothpaste and ketchup have one.'],
    ['What happens when you hit a mixture of starch and water?', 'It becomes hard', 'It becomes thinner', 'It boils', 'It becomes transparent', 'The densely packed grains jam.'],
    ['How does ketchup move through a tube?', 'As a plug with a thin sheared layer at the wall', 'As a parabola', 'Fastest at the wall', 'Not at all', 'In the middle the push is below the yield stress.']
  ]);

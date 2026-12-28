  var ERAS = [{ name: 'Fluids at rest', color: '#2563eb' }, { name: 'The weight of air', color: '#0d9488' }, { name: 'Fluids in motion', color: '#7c3aed' }];
  var EVENTS = [
    { year: '~250 BC', icon: '🛁', era: 0, sec: 7, title: 'The law of floating', text: 'Archimedes writes On Floating Bodies, the first book on the physics of fluids.' },
    { year: '1586', icon: '🏺', era: 0, sec: 5, title: 'Only depth counts', text: 'Simon Stevin shows that the shape of a vessel does not change the pressure at its bottom.' },
    { year: '1644', icon: '🌡️', era: 1, sec: 6, title: 'A sea of air', text: 'Evangelista Torricelli describes a tube of mercury held up by the air: the first barometer.' },
    { year: '1648', icon: '⛰️', era: 1, sec: 6, title: 'Up the mountain', text: 'Florin Périer carries a barometer up the Puy de Dôme for Blaise Pascal. The mercury falls.' },
    { year: '1757', icon: '✒️', era: 2, sec: 8, title: 'Flow without friction', text: 'Leonhard Euler publishes the equations of a frictionless fluid.' },
    { year: '1822', icon: '🌉', era: 2, sec: 8, title: 'Friction joins in', text: 'Claude-Louis Navier, a bridge builder, adds internal friction to the equations.' },
    { year: '1845', icon: '📐', era: 2, sec: 8, title: 'The equations stand', text: 'George Stokes derives them anew and more clearly. They have been used ever since.' }
  ];
/* figures */
  /* Figure: solid or fluid */
  mk('fig-fl1-slab', function (q) {
    var M = [{ n: 'Jelly', G: 150, c: GREEN }, { n: 'Honey', e: 10, c: AMBER }, { n: 'Pitch', e: 2.3e8, c: RED }, { n: 'Mantle rock', e: 1e21, c: PURPLE }], k = 0, t = 0, TAU = 50, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, M.map(function (m) { return m.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl1-t', 'Time: 10 to the … seconds', -3, 20, 0.1, t, '', function (v) { t = v; draw(); }); var out = readout(q);
    function lg(m, x) { return m.G ? Math.log10(TAU / m.G) : Math.log10(TAU / m.e) + x; }
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 260, [1, 1.25]), S = newSVG(w, q, pn.H, 'A slab pulled sideways, and its lean against time'), svg = S.svg, fs = S.fs, p = pn.P[0], m = M[k], L = lg(m, t), sh = Math.min(Math.pow(10, Math.min(3, L)), 30), hh = 84, bw = Math.min(120, p.w * 0.42), x0 = p.x + 26, y1 = p.y + 190, dx = Math.min(sh * hh, p.w - bw - 60), y0 = y1 - hh, i;
      shape(svg, [[x0, y1], [x0 + bw, y1], [x0 + bw + dx, y0], [x0 + dx, y0]], { fill: m.c, 'fill-opacity': 0.35, stroke: m.c }); for (i = 1; i < 5; i++) line(svg, x0 + bw * i / 5, y1, x0 + bw * i / 5 + dx, y0, m.c, 1); box(svg, x0 - 8, y1, bw + 16, 7, c.muted); box(svg, x0 + dx - 8, y0 - 7, bw + 16, 7, c.muted); arrow(svg, x0 + dx + bw / 2 - 22, y0 - 20, x0 + dx + bw / 2 + 26, y0 - 20, RED, 2.4); txt(svg, x0 + dx + bw / 2, y0 - 30, 'pull', { size: fs(10), fill: RED });
      var o = ext(pn.P[1], { x0: -3, x1: 20, y0: -6, y1: 3, xl: 'seconds', yl: 'lean' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '1'], [5, '10⁵'], [10, '10¹⁰'], [15, '10¹⁵'], [20, '10²⁰']], yt: [[-6, '10⁻⁶'], [-3, '0.001'], [0, '1'], [3, '1,000']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); M.forEach(function (n, j) { poly(g, [[-3, lg(n, -3)], [20, lg(n, 20)]], ax.X, ax.Y, { stroke: n.c, 'stroke-width': j === k ? 3 : 1.4, 'stroke-opacity': j === k ? 1 : 0.5 }); }); vline(svg, ax, o, t, c.muted); if (L > -6 && L < 3) dot(svg, ax.X(t), ax.Y(L), 6, m.c, c.surface);
      var s = Math.pow(10, L); out.innerHTML = 'After <strong>' + duration(Math.pow(10, t)).replace(' (longer than the age of the universe)', '') + '</strong> ' + (m.G ? 'the jelly leans over by a third of its height. It has done so from the start and will stay so: a <strong>solid</strong>.' : s < 0.01 ? m.n.toLowerCase() + ' has not moved visibly. If you know only this moment, you take it for a <strong>solid</strong>.' : s < 1 ? m.n.toLowerCase() + ' is leaning: by ' + p2(s) + ' times its height.' : m.n.toLowerCase() + ' has <strong>flowed</strong>: the plate has moved ' + (s < 1e4 ? p2(s) : '10' + sup(Math.round(L))) + ' times the height of the slab.') + NOTE + 'Pull: 50 newtons per square metre, about the weight of half a centimetre of water. The first instants, in which the slab picks up speed, are left out.</span>';
    }
    live(draw);
  });

  /* Figure: continuum */
  mk('fig-fl1-crowd', function (q) {
    var s = -7.6, wat = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Air', 'Water'], function (i) { wat = i; draw(); }); sld(ctr, 'fl1-s', 'Side of the cube: 10 to the … metres', -9, -4, 0.1, s, '', function (v) { s = v; draw(); }); var out = readout(q);
    function draw() {
      set(wat); var n = wat ? 3.34e28 : 2.5e25, N = n * Math.pow(10, 3 * s), c = C(), pn = panes(q, 2, 260, [1, 1.5]), S = newSVG(w, q, pn.H, 'Molecules in a small cube and repeated counts'), svg = S.svg, fs = S.fs, p = pn.P[0], r = warm(7), i, a = 170, x = p.x + (p.w - a) / 2, y = p.y + 30; box(svg, x, y, a, a, wat ? BLUE : TEAL, 0.07, c.muted); var show = Math.min(2600, poisson(N, r)), P = []; for (i = 0; i < show; i++) P.push([x + 2 + r() * (a - 6), y + 2 + r() * (a - 6)]); if (show < 200) P.forEach(function (u) { dot(svg, u[0], u[1], 3.2, wat ? BLUE : TEAL); }); else specks(svg, P, N > 2600 ? 2.4 : 2, wat ? BLUE : TEAL, 0.75); if (N > 1e5) box(svg, x, y, a, a, wat ? BLUE : TEAL, 0.35); txt(svg, x + a / 2, y + a + 18, len(Math.pow(10, s)), { size: fs(10.5), fill: c.ink2 });
      var o = ext(pn.P[1], { x0: 0, x1: 60, y0: 0, y1: 2, xl: 'count', yl: 'density / average' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 60, 4), yt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), D = []; for (i = 0; i < 60; i++) D.push([i + 0.5, poisson(N, r) / N]); hline(svg, ax, o, 1, AMBER); poly(g, D, ax.X, ax.Y, { stroke: wat ? BLUE : TEAL, 'stroke-width': 1.2, 'stroke-opacity': 0.5 }); D.forEach(function (d) { dot(g, ax.X(d[0]), ax.Y(d[1]), 2.8, wat ? BLUE : TEAL); }); var f = 100 / Math.sqrt(N);
      out.innerHTML = 'A cube of <strong>' + len(Math.pow(10, s)) + '</strong> holds ' + (N < 1 ? 'mostly no molecule at all' : 'about <strong>' + (N < 1e6 ? Number(N.toPrecision(2)).toLocaleString('en-GB') : sci(N, 2)) + '</strong> molecules') + '. ' + (N < 1 ? 'Here “density” has no meaning.' : 'From count to count the density varies by about <strong>' + (f < 0.001 ? 'less than a thousandth of a per cent' : p2(f) + ' %') + '</strong>. ' + (f > 20 ? 'It flickers too much to be a property of a place.' : f > 1 ? 'It flickers a little.' : 'As good as <strong>smooth</strong>.')) + NOTE + 'Counts as they would fall by chance for a gas. In water the molecules get in one another’s way and the number varies even less. At most 2,600 molecules are drawn.</span>';
    }
    live(draw);
  });

  /* Figure: hydrostatic pressure */
  mk('fig-fl1-depth', function (q) {
    var F = [{ n: 'Fresh water', r: 1000, c: BLUE }, { n: 'Dead Sea', r: 1240, c: TEAL }, { n: 'Mercury', r: 13534, c: '#6b7280' }], k = 0, d = 6, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (f) { return f.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl1-d', 'Depth', 0, 10, 0.1, d, ' m', function (v) { d = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 300, 'Three vessels of different shape with gauges at the same depth'), svg = S.svg, fs = S.fs, W = S.W, f = F[k], T = 34, B = 234, cw = Math.min(W, 720) / 3, ox = (W - 3 * cw) / 2, p = f.r * 9.81 * d / 1000, y = T + d / 10 * (B - T), u = cw * 0.2; [[1, 1], [2, 0.7], [0.55, 1.7]].forEach(function (v, i) { var x = ox + cw * (i + 0.5), a = u * v[0], b = u * v[1], P = [[x - a, T], [x + a, T], [x + b, B], [x - b, B]]; shape(svg, P, { fill: f.c, 'fill-opacity': 0.28 }); pts(svg, [[x - a + (b - a) * 0.07, T - 14], [x - b, B], [x + b, B], [x + a - (b - a) * 0.07, T - 14]], { stroke: c.ink2, 'stroke-width': 3 }); var h = 8 + 22 * Math.min(1, d / 10); [0, 1, 2, 3, 4, 5, 6, 7].forEach(function (j) { var t = j * Math.PI / 4; arrow(svg, x + (6 + h) * Math.cos(t), y + (6 + h) * Math.sin(t), x + 6 * Math.cos(t), y + 6 * Math.sin(t), RED, 1.3, 5); }); dot(svg, x, y, 4, RED, c.surface); txt(svg, x, B + 24, p2(p) + ' kPa', { size: fs(12), weight: 700, fill: RED }); }); line(svg, ox, y, ox + 3 * cw, y, c.muted, 1, '4 4'); txt(svg, W / 2, B + 46, 'pressure of the liquid alone', { size: fs(10), fill: c.muted });
      out.innerHTML = 'At a depth of <strong>' + num(d, 1) + ' m</strong> the liquid presses with <strong>' + p3(p) + ' kPa</strong> in all three vessels, equally from every side. With the air above it that makes ' + num((p + 101.3) / 101.3, 1) + ' atmospheres. On a hatch of one square metre rests the weight of <strong>' + p2(p / 9.81) + ' tonnes</strong> of liquid.' + NOTE + 'Pressure = density × 9.81 × depth. ' + f.n + ': ' + f.r.toLocaleString('en-GB') + ' kg per cubic metre.</span>';
    }
    live(draw);
  });

  /* Figure: floating block */
  mk('fig-fl1-float', function (q) {
    var F = [{ n: 'Fresh water', r: 1000, c: BLUE }, { n: 'Dead Sea', r: 1240, c: TEAL }, { n: 'Mercury', r: 13534, c: '#6b7280' }], k = 0, L = 2.85, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (f) { return f.n; }), function (i) { k = i; draw(); }); sld(ctr, 'fl1-r', 'Density of the block: 10 to the … kg/m³', 1.9, 4.3, 0.01, L, '', function (v) { L = v; draw(); }); var out = readout(q), MT = [[2.08, 'cork'], [2.65, 'pine'], [2.86, 'oak'], [2.96, 'ice'], [3.43, 'stone'], [3.9, 'steel'], [4.05, 'lead'], [4.286, 'gold']];
    function draw() {
      set(k); var c = C(), f = F[k], r = Math.pow(10, L), s = r / f.r, S = newSVG(w, q, 300, 'A block in a tank'), svg = S.svg, fs = S.fs, W = S.W, x0 = Math.max(16, W / 2 - 220), x1 = W - x0, T = 66, B = 218, a = 74, cx = (x0 + x1) / 2, top = s < 1 ? T - a * (1 - s) : B - a; box(svg, cx - a / 2, top, a, a, AMBER, 0.75, AMBER); box(svg, x0, T, x1 - x0, B - T, f.c, 0.32); line(svg, x0, T, x1, T, f.c, 2); pts(svg, [[x0, 40], [x0, B], [x1, B], [x1, 40]], { stroke: c.ink2, 'stroke-width': 3 }); var hw = Math.min(56, 14 + 10 * (L - 1.9) * 2), hb = s < 1 ? hw : Math.max(6, hw / s); arrow(svg, cx + a / 2 + 24, top + a / 2, cx + a / 2 + 24, top + a / 2 + hw, RED, 2.6); arrow(svg, cx - a / 2 - 24, top + a / 2, cx - a / 2 - 24, top + a / 2 - hb, GREEN, 2.6); txt(svg, cx + a / 2 + 34, top + a / 2 + 14, 'weight', { anchor: 'start', size: fs(10), fill: RED }); txt(svg, cx - a / 2 - 34, top + a / 2 - 4, 'buoyancy', { anchor: 'end', size: fs(10), fill: GREEN });
      function X(v) { return x0 + (v - 1.9) / 2.4 * (x1 - x0); } line(svg, x0, 254, x1, 254, c.muted, 1.2); MT.forEach(function (m, i) { line(svg, X(m[0]), 250, X(m[0]), 258, c.muted); txt(svg, X(m[0]), i % 2 ? 288 : 272, m[1], { size: fs(9.5), fill: c.ink2 }); }); dot(svg, X(L), 254, 5.5, AMBER, c.surface); line(svg, X(Math.log10(f.r)), 246, X(Math.log10(f.r)), 262, f.c, 3);
      out.innerHTML = 'Block: <strong>' + Number(r.toPrecision(3)).toLocaleString('en-GB') + ' kg/m³</strong>, ' + f.n.toLowerCase().replace('dead sea', 'Dead Sea') + ': ' + f.r.toLocaleString('en-GB') + '. ' + (s < 1 ? 'It <strong>floats</strong>, with ' + Math.round(100 * s) + ' % under the surface.' : 'It <strong>sinks</strong>. Buoyancy carries only ' + Math.round(100 / s) + ' % of its weight, so that is how much lighter it feels.') + NOTE + 'Below: the scale of densities. The thick mark is the fluid. Whatever lies to the left of it floats.</span>';
    }
    live(draw);
  });

  quiz([
    ['What does a fluid do when you push it sideways?', 'It moves for as long as you push', 'It bends and stops', 'It breaks', 'Nothing', 'A solid would stop at a certain angle.'],
    ['Which of these are fluids?', 'Liquids and gases', 'Only liquids', 'Only water', 'Only gases', 'Both flow and obey the same laws.'],
    ['What does the pitch drop experiment show?', 'That a brittle material can flow very slowly', 'That pitch evaporates', 'That glass flows', 'That tar is a gas', 'A drop falls about once in ten years.'],
    ['Why can we treat air as smooth?', 'Even tiny volumes hold huge numbers of molecules', 'It has no molecules', 'The molecules are at rest', 'It is transparent', 'The number then hardly varies.'],
    ['On what does the pressure in still water depend?', 'On the depth', 'On the width of the vessel', 'On the colour', 'On the shape of the walls', 'That is the hydrostatic paradox.'],
    ['By how much does the pressure rise for every 10 metres of water?', 'By about one atmosphere', 'By ten atmospheres', 'Not at all', 'By a hundredth of an atmosphere', '1,000 × 9.81 × 10 is nearly 100 kPa.'],
    ['What holds up the mercury in a barometer?', 'The air pressing on the bowl', 'Suction from the vacuum', 'Magnetism', 'The glass', 'Torricelli recognised this in 1644.'],
    ['How large is the buoyancy of a body?', 'As large as the weight of the displaced fluid', 'As large as its own weight', 'Always the same', 'As large as its surface', 'Archimedes’ law.'],
    ['Why does a steel ship float?', 'Its hull encloses air and displaces much water', 'Steel is lighter than water', 'Because it moves', 'Because the sea is salty', 'On average it is less dense than water.'],
    ['What does a hydraulic press gain?', 'Force, at the cost of distance', 'Energy', 'Time', 'Force and distance', 'Pressure times area is the force.']
  ]);

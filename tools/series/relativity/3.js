  var ERAS = [{ name: 'Guesses', color: '#d97706' }, { name: 'Theory', color: '#7c3aed' }, { name: 'Tests', color: '#0d9488' }];
  var EVENTS = [
    { year: '1889', icon: '📏', era: 0, sec: 6, title: 'A daring guess', text: 'George FitzGerald proposes that motion through the ether shortens things.' },
    { year: '1905', icon: '⏱️', era: 1, sec: 3, title: 'Time itself', text: 'Albert Einstein derives slow clocks and short rods from his two principles.' },
    { year: '1941', icon: '🏔️', era: 2, sec: 5, title: 'Muons in the mountains', text: 'Bruno Rossi and David Hall find that fast particles live longer.' },
    { year: '1961', icon: '🚪', era: 1, sec: 7, title: 'The paradox of the rod', text: 'Wolfgang Rindler publishes a puzzle about a rod that is too long and too short at once.' },
    { year: '1971', icon: '✈️', era: 2, sec: 4, title: 'Clocks with a ticket', text: 'Joseph Hafele and Richard Keating take atomic clocks round the world.' },
    { year: '1977', icon: '💫', era: 2, sec: 5, title: 'Muons in a ring', text: 'At CERN, circling muons live 29 times longer than muons at rest.' },
    { year: '2010', icon: '🚲', era: 2, sec: 4, title: 'At the pace of a bicycle', text: 'Two clocks of one atom each show the effect at less than 40 km/h.' }
  ];
/* figures */
  /* Figure: light clock */
  mk('fig-rl3-lightclock', function (q) {
    var b = 0.6, t = 3.2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl3-b', 'Speed of the moving clock (share of c)', 0, 0.98, 0.02, b, '', function (x) { b = x; draw(); }); sld(ctr, 'rl3-t', 'Time on your clock', 0, 6, 0.05, t, ' ticks', function (x) { t = x; draw(); }); var out = readout(q);
    function tri(u) { var f = u % 1; return f < 0.5 ? 2 * f : 2 - 2 * f; }
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'A light clock at rest and one flying past'), svg = S.svg, fs = S.fs, W = S.W, g = gam(b), h = Math.min(92, Math.max(62, (W - 90) / 12.4)), top = 30, yb = top + h, y2 = 168, y2b = y2 + h, x0 = 46, i, P = [], n = 300, tm = t / g; box(svg, 20, top - 5, 52, 5, c.ink2); box(svg, 20, yb, 52, 5, c.ink2); line(svg, x0, yb, x0, top, c.border, 2); dot(svg, x0, yb - tri(t) * h, 7, BLUE, c.surface); txt(svg, 90, top + h / 2 + 5, Math.floor(t + 1e-9) + (Math.floor(t + 1e-9) === 1 ? ' tick' : ' ticks'), { anchor: 'start', size: fs(15), fill: BLUE, weight: 700 }); line(svg, 10, y2b + 5, W - 10, y2b + 5, c.border, 1); var X = function (u) { return x0 + 2 * h * b * (u - Math.max(0, t - (W - 110) / (2 * h * Math.max(b, 0.01)))); }; for (i = 0; i <= n; i++) { var u = t * i / n; P.push([X(u), y2b - tri(u / g) * h]); } polyline(clipG(svg, 0, 0, W, 300), P, { stroke: RED, 'stroke-width': 2, 'stroke-opacity': 0.75 }); box(svg, X(t) - 26, y2 - 5, 52, 5, c.ink2); box(svg, X(t) - 26, y2b, 52, 5, c.ink2); dot(svg, X(t), y2b - tri(tm) * h, 7, RED, c.surface); txt(svg, 20, y2 - 14, Math.floor(tm + 1e-9) + (Math.floor(tm + 1e-9) === 1 ? ' tick' : ' ticks'), { anchor: 'start', size: fs(15), fill: RED, weight: 700 }); if (b) arrow(svg, X(t) + 32, y2 + h / 2, X(t) + 34 + 22 * b, y2 + h / 2, c.ink2, 2);
      out.innerHTML = 'Your clock (blue) shows <strong>' + num(t, 2) + '</strong>, the moving one (red) only <strong>' + num(tm, 2) + '</strong>. For you its light runs on a slant and needs <strong>' + num(g, 2) + ' times</strong> as long for each tick. ' + (b > 0.9 ? 'The light has hardly any speed left for going up.' : b === 0 ? 'At rest both run alike.' : '') + NOTE + 'Both flashes have the same speed along their paths. Whoever flies along sees red run straight up and down, and blue on a slant.</span>';
    }
    live(draw);
  });

  /* Figure: Lorentz factor */
  mk('fig-rl3-factor', function (q) {
    var Q = [['Motorway', 33 / 2.998e8], ['Airliner', 250 / 2.998e8], ['Space station', 7660 / 2.998e8], ['Solar probe', 1.9e5 / 2.998e8], ['Tube electron', 0.3], ['Muon', 0.9992], ['Proton at CERN', 1 - 1.06e-8]], k = 4, b = 0.3, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; b = Q[i][1]; draw(); }); sld(ctr, 'rl3-f', 'Speed (share of c)', 0, 0.99, 0.01, b, '', function (x) { b = x; k = -1; draw(); }); var out = readout(q);
    function gm1(b) { return b < 1e-3 ? b * b / 2 : gam(b) - 1; }
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 270, [1, 1]), S = newSVG(w, q, pn.H, 'Lorentz factor against speed, in two scales'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 1, y0: 1, y1: 8, xl: 'speed (share of c)', yl: 'factor γ' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1, 5), yt: niceTicks(1, 8, 7) })); vline(svg, ax, o, 1, c.muted); fplot(svg, ax, o, function (x) { return x < 0.9921 ? gam(x) : NaN; }, { stroke: PURPLE, 'stroke-width': 3 }, 500); dot(svg, ax.X(b), ax.Y(Math.min(8, 1 + gm1(b))), 6, RED, c.surface); var p = ext(pn.P[1], { x0: -8, x1: 0, y0: -16, y1: 4.2, xl: 'speed (share of c)', yl: '' }), a2 = axes(svg, c, fs, ext(p, { xt: [[-8, '10⁻⁸'], [-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '1 %'], [0, '1']], yt: [[-15, '10⁻¹⁵'], [-10, '10⁻¹⁰'], [-5, '10⁻⁵'], [0, '1'], [3, '1,000']] })); fplot(svg, a2, p, function (x) { return x > -1e-6 ? NaN : Math.log10(gm1(Math.pow(10, x))); }, { stroke: PURPLE, 'stroke-width': 3 }, 400); line(svg, a2.X(0), a2.Y(1), a2.X(0), a2.Y(4.2), PURPLE, 3); txt(svg, p.L + 8, p.T + 12, 'γ − 1', { anchor: 'start', size: fs(11), fill: PURPLE, weight: 700 }); Q.forEach(function (e) { dot(svg, a2.X(Math.log10(e[1])), a2.Y(Math.log10(gm1(e[1]))), 3.5, c.ink2); }); if (b > 1e-8) dot(svg, a2.X(Math.log10(b)), a2.Y(Math.log10(gm1(b))), 6, RED, c.surface); var g1 = gm1(b), yr = g1 / (1 + g1) * 3.156e7;
      out.innerHTML = (k >= 0 ? '<strong>' + Q[k][0] + '</strong>: ' : '') + (b < 0.01 ? speed(b * 2.998e8).replace(' m/s', '') + ' m/s' : b > 0.9999 ? '99.999999 % of the speed of light' : num(100 * b, b > 0.99 ? 2 : 0) + ' % of the speed of light') + '. The factor is <strong>' + (g1 < 1e-3 ? '1 + ' + sci(g1, 1) : g1 > 100 ? sig2(1 + g1) : num(1 + g1, g1 < 0.1 ? 3 : 2)) + '</strong>. In one of our years the moving clock loses <strong>' + duration(yr) + '</strong>.' + NOTE + 'First picture: ordinary scale. Second picture: how far γ lies above 1, in steps of powers of ten. Only motion, without the effect of gravity.</span>';
    }
    live(draw);
  });

  /* Figure: muons */
  mk('fig-rl3-muons', function (q) {
    var g = 20, r = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Without relativity', 'With relativity'], function (i) { r = i; draw(); }); sld(ctr, 'rl3-g', 'Factor γ of the muons', 2, 60, 1, g, '', function (x) { g = x; draw(); }); var out = readout(q);
    function draw() {
      set(r); var b = Math.sqrt(1 - 1 / g / g), l0 = b * 0.6595, l = r ? l0 * g : l0, c = C(), pn = panes(q, 2, 290, [1, 1.1]), S = newSVG(w, q, pn.H, 'Muons falling through the atmosphere, and how many are left'), svg = S.svg, fs = S.fs, p = pn.P[0], R = warm(12), N = 100, U = function (i) { return ((i * 37) % 100 + 0.5) / 100; }, T = p.y + 22, B = p.y + 250, i, hit = 0; box(svg, p.x + 6, T, p.w - 14, B - T, BLUE, 0.09); box(svg, p.x + 6, B, p.w - 14, 8, GREEN, 0.7); for (i = 0; i < N; i++) { var x = p.x + 14 + (p.w - 30) * (i + 0.5) / N, d = -Math.log(1 - U(i)) * l, e = Math.min(15, d), dx = (R() - 0.5) * 14; line(svg, x, T, x + dx * e / 15, T + (B - T) * e / 15, d > 15 ? RED : c.faint, 1.2); if (d > 15) { hit++; dot(svg, x + dx, B, 2.6, RED); } else dot(svg, x + dx * e / 15, T + (B - T) * e / 15, 1.8, c.muted); } txt(svg, p.x + 10, T - 7, '15 km up', { anchor: 'start', size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 15, y0: 0, y1: 1, xl: 'kilometres travelled', yl: 'still alive' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 15, 5), yt: [[0, '0'], [0.5, '50 %'], [1, '100 %']] })); [0, 1].forEach(function (m) { fplot(svg, ax, o, function (x) { return Math.exp(-x / (m ? l0 * g : l0)); }, { stroke: m ? RED : c.muted, 'stroke-width': m === r ? 3 : 1.4 }); }); var f = Math.exp(-15 / l);
      out.innerHTML = 'Muons at ' + num(100 * b, b > 0.999 ? 3 : 1) + ' % of the speed of light. ' + (r ? 'For us they live <strong>' + g + ' times</strong> longer and get ' + num(l, 1) + ' km on average. For them the 15 km are only <strong>' + Math.round(15000 / g) + ' m</strong>.' : 'Without slow clocks they would get only <strong>' + Math.round(l * 1000) + ' m</strong> on average.') + ' Arriving at the ground: <strong>' + (f > 0.001 ? num(100 * f, 1) + ' %' : sci(f, 1)) + '</strong>, here ' + hit + ' of 100.' + NOTE + 'Simplified: all with the same energy, straight down, without the energy they lose in the air. Real muons come with very different energies.</span>';
    }
    live(draw);
  });

  /* Figure: pole and barn */
  mk('fig-rl3-barn', function (q) {
    var k = 0, t = 50, b = 0.8, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['The farmer’s view', 'The runner’s view'], function (i) { k = i; draw(); }); sld(ctr, 'rl3-p', 'Time', 0, 100, 1, t, ' %', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var g = gam(b), c = C(), S = newSVG(w, q, 260, 'A pole passing through a barn with two doors'), svg = S.svg, fs = S.fs, W = S.W, z = (W - 30) / 30, X = function (x) { return W / 2 + x * z; }, y = 140, bl = k ? 8 / g : 8, pl = k ? 10 : 10 / g, T = k ? 16 : 12, s = -T + 2 * T * t / 100, bx = k ? -b * s : 0, px = k ? 0 : b * s, tIn = k ? g * b * 4 : 0, tOut = -tIn, eps = 0.8, inS = Math.abs(s - tIn) < eps, outS = Math.abs(s - tOut) < eps, G = clipG(svg, 0, 0, W, 260); shape(G, [[X(bx - bl / 2) - 8, y - 44], [X(bx), y - 92], [X(bx + bl / 2) + 8, y - 44]], { fill: RED, 'fill-opacity': 0.4 }); box(G, X(bx - bl / 2), y - 44, bl * z, 88, AMBER, 0.2, AMBER); [[bx - bl / 2, inS], [bx + bl / 2, outS]].forEach(function (d) { if (d[1]) box(G, X(d[0]) - 4, y - 44, 8, 88, c.ink); else { box(G, X(d[0]) - 4, y - 44, 8, 14, c.ink2); box(G, X(d[0]) - 4, y + 30, 8, 14, c.ink2); } }); box(G, X(px - pl / 2), y - 4, pl * z, 8, BLUE, 0.95); dot(G, X(px + pl / 2 - pl * 0.5), y + 14, 6, BLUE); line(svg, 0, y + 45, W, y + 45, c.muted, 1.5); line(svg, X(-2.5), 226, X(2.5), 226, c.ink2, 2.5); txt(svg, X(2.5) + 6, 230, '5 m', { anchor: 'start', size: fs(10), fill: c.ink2 }); if (k) arrow(svg, X(0) + 28, 206, X(0) - 28, 206, AMBER, 2.4); else arrow(svg, X(0) - 28, 206, X(0) + 28, 206, BLUE, 2.4);
      out.innerHTML = 'Barn <strong>' + num(bl, 1) + ' m</strong>, pole <strong>' + num(pl, 1) + ' m</strong>. ' + (inS && outS ? 'Both doors are <strong>closed at the same moment</strong>, and the pole is inside.' : outS ? 'The <strong>exit door</strong> closes for a moment, just in front of the tip. The entrance is open.' : inS ? 'Now the <strong>entrance door</strong> closes, behind the end of the pole. The exit has long been open again.' : k ? 'The barn is too short for the pole. The doors close <strong>one after the other</strong>.' : 'The pole fits in. Stop it in the middle.') + NOTE + 'At rest: pole 10 m, barn 8 m. Speed 80 % of c. For the runner the doors close ' + num(2 * g * b * 4 / 0.2998, 0) + ' billionths of a second apart.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why does a moving light clock tick more slowly for us?', 'Its light has a longer path at the same speed', 'The mirrors get dirty', 'The light tires', 'The air slows it', 'The path runs on a slant.'],
    ['How large is the factor at 60 % of the speed of light?', '1.25', '1.6', '0.6', '60', '1/√(1 − 0.36).'],
    ['Does a mechanical watch also run slow when it moves?', 'Yes, by the same factor', 'No, only light clocks', 'It runs faster', 'Only if it is old', 'Otherwise one could detect absolute motion.'],
    ['Why do muons reach the ground?', 'Because fast ones live longer for us', 'Because they are heavy', 'Because they are born at the ground', 'Because of the wind', 'By rights they would get only some 660 metres.'],
    ['How does the muon itself see it?', 'The atmosphere is flattened', 'It lives longer', 'It stands in the air', 'The Earth runs away', 'Slow clocks and short rods belong together.'],
    ['In which direction is a moving object shorter?', 'In the direction of motion', 'Across it', 'In all directions', 'In none', 'By the Lorentz factor.'],
    ['What squeezes the moving rod?', 'Nothing at all', 'The air', 'The ether', 'Its own weight', 'It is about what “at the same moment” means.'],
    ['What did Hafele and Keating do?', 'They flew atomic clocks round the world', 'They built a barn', 'They measured muons', 'They weighed light', 'In 1971, on scheduled flights.'],
    ['Why does the pole never strike a door for the runner?', 'For them the doors do not close at the same moment', 'The pole bends', 'The barn is large enough', 'They stop in time', 'The exit first, the entrance later.'],
    ['What is proper time?', 'What a clock shows that is carried along', 'The time at Greenwich', 'The time of the Sun', 'The most accurate time', 'Everyone agrees on it.']
  ]);

  var ERAS = [{ name: 'Ideas', color: '#d97706' }, { name: 'Theory', color: '#7c3aed' }, { name: 'Observations', color: '#0d9488' }];
  var EVENTS = [
    { year: '1784', icon: '⛪', era: 0, sec: 3, title: 'Dark stars', text: 'John Michell asks how large a star must be to hold back its own light.' },
    { year: '1916', icon: '✉️', era: 1, sec: 1, title: 'A solution from the front', text: 'Karl Schwarzschild’s solution of the field equations is published.' },
    { year: '1939', icon: '⬇️', era: 1, sec: 3, title: 'Collapse without end', text: 'J. Robert Oppenheimer and Hartland Snyder calculate how a star falls in on itself.' },
    { year: '1965', icon: '📐', era: 1, sec: 3, title: 'No way round it', text: 'Roger Penrose proves that a collapse leads to a singularity.' },
    { year: '1974', icon: '🌡️', era: 1, sec: 8, title: 'They glow', text: 'Stephen Hawking finds that black holes have a temperature.' },
    { year: '2019', icon: '📷', era: 2, sec: 7, title: 'The first picture', text: 'The Event Horizon Telescope shows the shadow of the black hole in M87.' },
    { year: '2022', icon: '🍩', era: 2, sec: 7, title: 'Our own', text: 'The picture of Sagittarius A* at the centre of the Milky Way follows.' }
  ];
/* figures */
  // how a ray of light aimed past a black hole runs; b in horizon radii; returns the points and the angle by which it is turned (NaN: swallowed)
  function rayPast(b, x0, keep) {
    var u, du, f, h = 0.02, n = 0, P = [], r0 = x0 ? Math.sqrt(x0 * x0 + b * b) : 1e9, f0 = x0 ? Math.atan2(b, x0) : 0; u = 1 / r0; du = Math.sqrt(Math.max(0, 1 / b / b - u * u + u * u * u)); f = f0; if (keep) P.push([r0, f]);
    while (n++ < 4000) { var a1 = du, c1 = -u + 1.5 * u * u, u2 = u + h / 2 * a1, a2 = du + h / 2 * c1, c2 = -u2 + 1.5 * u2 * u2, u3 = u + h / 2 * a2, a3 = du + h / 2 * c2, c3 = -u3 + 1.5 * u3 * u3, u4 = u + h * a3, a4 = du + h * c3, c4 = -u4 + 1.5 * u4 * u4, un = u + h / 6 * (a1 + 2 * a2 + 2 * a3 + a4), dn = du + h / 6 * (c1 + 2 * c2 + 2 * c3 + c4); if (un >= 1) { if (keep) P.push([1, f + h * (1 - u) / (un - u)]); return { P: P, a: NaN, turn: f - f0 }; } if (un <= 0) { var fe = f + h * u / (u - un); return { P: P, a: fe - Math.PI, turn: fe - f0, end: fe }; } u = un; du = dn; f += h; if (keep) P.push([1 / u, f]); }
    return { P: P, a: NaN, turn: f - f0 };
  }

  /* Figure: sizes */
  mk('fig-rl9-size', function (q) {
    var Q = [['Earth', Math.log10(3.003e-6)], ['Sun', 0], ['Cygnus X-1', Math.log10(21.2)], ['Our galactic centre', Math.log10(4.3e6)], ['M87', Math.log10(6.5e9)]], k = 1, l = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; l = Q[i][1]; setR(ctr, 'rl9-m', l); draw(); }); sld(ctr, 'rl9-m', 'Mass: 10 to the … Suns', -7, 10.5, 0.1, l, '', function (x) { l = x; k = -1; draw(); }); var out = readout(q), CM = [[-3, 'pinhead'], [-1.7, 'cherry'], [0, 'child'], [3.5, 'small town'], [6.8, 'Earth'], [8.84, 'Sun'], [10.8, 'orbit of Mercury'], [12.65, 'orbit of Neptune']];
    function draw() {
      set(k); setVal(ctr, 'rl9-m', num(l, 1)); var M = Math.pow(10, l), rs = 2953 * M, lr = Math.log10(rs), c = C(), S = newSVG(w, q, 300, 'Size of the event horizon against mass'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 74, R: W - 16, T: 14, B: 256, x0: -7, x1: 10.5, y0: -4, y1: 14.5, xl: 'mass (Suns); upwards: radius of the horizon', yl: '' }, W, 700, 70), ax = axes(svg, c, fs, ext(o, { xt: [[-6, '10⁻⁶'], [-3, '0.001'], [0, '1'], [3, '1,000'], [6, '10⁶'], [9, '10⁹']], yt: [[-3, '1 mm'], [0, '1 m'], [3, '1 km'], [6, '1,000 km'], [9, '10⁶ km'], [12, '10⁹ km']] })); CM.forEach(function (m) { line(svg, o.L, ax.Y(m[0]), o.R, ax.Y(m[0]), c.border, 1); txt(svg, o.R - 4, ax.Y(m[0]) - 3, m[1], { anchor: 'end', size: fs(9.5), fill: c.muted }); }); fplot(svg, ax, o, function (x) { return x + 3.47; }, { stroke: PURPLE, 'stroke-width': 3 }); Q.forEach(function (e, i) { dot(svg, ax.X(e[1]), ax.Y(e[1] + 3.47), 4, i === k ? RED : c.ink2, c.surface); }); dot(svg, ax.X(l), ax.Y(lr), 8, RED, c.surface); var rho = 1.846e19 / M / M, tide = 8.98755e16 * 2 / rs / rs / 9.81, T = 6.17e-8 / M;
      out.innerHTML = (k >= 0 ? '<strong>' + Q[k][0] + '</strong>: ' : '') + (rs < 1e6 ? len(rs) : rs < 1e10 ? sig2(rs / 1000) + ' km' : sig2(rs / 1e9) + ' million km') + ' radius. Average density inside: <strong>' + (rho > 1e4 ? sci(rho, 2) : sig2(rho)) + ' kg/m³</strong>' + (rho < 1.2 ? ', thinner than air' : rho < 1000 ? ', thinner than water' : '') + '. At the horizon your feet would be pulled harder than your head by <strong>' + (tide > 1e4 ? sci(tide, 2) : tide < 0.001 ? 'less than a thousandth' : sig2(tide)) + (tide < 0.001 ? ' of' : ' times') + '</strong> your weight' + (tide > 10 ? ', which is deadly.' : ', which is hardly noticeable.').replace(', which is hardly', tide > 1 ? ', which is very' : ', which is hardly') + ' Temperature according to Hawking: ' + sci(T, 2) + ' K.' + NOTE + 'For a hole that does not rotate. Head to feet: 2 metres.</span>';
    }
    live(draw);
  });

  /* Figure: two clocks */
  mk('fig-rl9-fall', function (q) {
    var MM = [['10 Suns', 10], ['Our galactic centre', 4.3e6], ['M87', 6.5e9]], k = 1, r = 1.6, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, MM.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'rl9-r', 'Distance from the centre (horizon radii)', 0, 5, 0.02, r, '', function (x) { r = x; draw(); }); var out = readout(q);
    function tau(x) { return 2 / 3 * (Math.pow(5, 1.5) - Math.pow(x, 1.5)); } function co(x) { var s = Math.sqrt(x); return -(2 / 3 * x * s + 2 * s + Math.log((s - 1) / (s + 1))); } function tt(x) { return x <= 1 ? Infinity : co(x) - co(5); }
    function draw() {
      set(k); var u = 9.85e-6 * MM[k][1], c = C(), S = newSVG(w, q, 300, 'Distance during a fall against two times'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 52, R: W - 16, T: 14, B: 256, x0: 0, x1: 20, y0: 0, y1: 5, xl: (w.clientWidth || 700) < 560 ? 'time (light time per horizon radius)' : 'time since the start (light time for one horizon radius)', yl: 'distance (horizon radii)' }, W, 680, 48), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 20, 5), yt: niceTicks(0, 5, 5) })), A = [], B = [], i; box(svg, o.L, ax.Y(1), o.R - o.L, o.B - ax.Y(1), c.ink, 0.14); txt(svg, o.R - 6, ax.Y(1) + 15, 'inside the horizon', { anchor: 'end', size: fs(10), fill: c.ink2 }); for (i = 0; i <= 300; i++) { var x = 5 * (1 - i / 300); A.push([tau(x), x]); } for (i = 0; i <= 400; i++) { var y = 1 + 4 * Math.pow(1 - i / 400, 4) + 1e-9, t = tt(y); if (t <= 20) B.push([t, y]); } B.push([20, 1]); poly(svg, B, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); poly(svg, A, ax.X, ax.Y, { stroke: RED, 'stroke-width': 3 }); dot(svg, ax.X(tau(r)), ax.Y(r), 7, RED, c.surface); if (r > 1.0001 && tt(r) < 20) dot(svg, ax.X(tt(r)), ax.Y(r), 7, BLUE, c.surface); legend(svg, [[RED, 'own watch'], [BLUE, 'reckoned from outside']], ax.X(W < 560 ? 4.2 : 9), ax.Y(4.5), fs, c); var left = 2 / 3 * u;
      out.innerHTML = 'At <strong>' + num(r, 2) + '</strong> horizon radii their own watch shows <strong>' + duration(tau(r) * u) + '</strong> since the start. ' + (r > 1 ? 'Reckoned from outside, ' + duration(tt(r) * u) + ' have passed.' + (r < 1.1 ? ' The two drift apart without limit.' : '') : r === 1 ? 'They are just crossing the horizon and notice nothing. Reckoned from outside this moment <strong>never</strong> comes.' : r > 0 ? 'They are <strong>inside</strong>. For this there is no time outside any more.' : 'The end.') + ' From the horizon to the centre it takes <strong>' + duration(left) + '</strong>.' + NOTE + 'Free fall from very far away; the clocks start at 5 horizon radii. The light by which one sees the fall needs additional time.</span>';
    }
    live(draw);
  });

  /* Figure: light rays */
  mk('fig-rl9-rays', function (q) {
    var b = 2.7, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl9-b', 'Aimed past the centre at (horizon radii)', 0.1, 6, 0.01, b, '', function (x) { b = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 340, 'Rays of light passing a black hole'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min(26, W / 17), cx = W / 2, cy = 170, X0 = cx / z + 1, G = clipG(svg, 0, 0, W, 340), i; function pt(p, s) { return [cx + z * p[0] * Math.cos(p[1]), cy - s * z * p[0] * Math.sin(p[1])]; } function drw(bb, col, wd, s) { var R = rayPast(bb, X0, true), P = R.P.map(function (p) { return pt(p, s); }); if (!isNaN(R.a)) { var L = P[P.length - 1]; P.push([L[0] + 900 * Math.cos(R.end), L[1] - s * 900 * Math.sin(R.end)]); } polyline(G, P, { stroke: col, 'stroke-width': wd }); return R; } for (i = 1; i <= 12; i++) { drw(i * 0.5, c.faint, 1.1, 1); drw(i * 0.5, c.faint, 1.1, -1); } el('circle', { cx: cx, cy: cy, r: 1.5 * z, fill: 'none', stroke: AMBER, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg); var R = drw(b, RED, 3, 1); dot(svg, cx, cy, z, '#000', c.muted); arrow(svg, W - 12, cy - b * z - 0, W - 40, cy - b * z, RED, 2.4);
      var turns = R.turn / 2 / Math.PI; out.innerHTML = isNaN(R.a) ? 'Aimed at <strong>' + num(b, 2) + '</strong>: the ray <strong>falls in</strong>' + (b > 2.45 ? ', after it has gone round for a while.' : '.') + ' Everything below 2.60 is lost. This is the size of the shadow.' : 'Aimed at <strong>' + num(b, 2) + '</strong>: the ray escapes and is turned by <strong>' + num(deg(R.a), 0) + ' degrees</strong>.' + (R.a > 2 * Math.PI ? ' It went right round the hole and more.' : R.a > Math.PI * 0.95 ? ' It goes back to where it came from, or further.' : b > 5 ? ' The simple formula for weak gravity would give ' + num(deg(2 / b), 0) + '.' : '');
      out.innerHTML += NOTE + 'Light comes from the right. Black: inside the horizon. Amber: at 1.5 horizon radii light can run in a circle.</span>';
    }
    live(draw);
  });

  /* Figure: the sky behind */
  mk('fig-rl9-look', function (q) {
    var k = 1, D = 30, TB = [], i, N = 500; for (i = 0; i <= N; i++) { var e = Math.pow(10, -4 + 5.2 * i / N), R = rayPast(2.5981 + e, 0, false); TB.push(R.a); }
    function defl(b) { if (b <= 2.5982) return NaN; var y = (Math.log10(b - 2.5981) + 4) / 5.2 * N; if (y >= N) return 2 / b; if (y < 0) y = 0; var j = Math.floor(y); return TB[j] + (TB[j + 1] - TB[j]) * (y - j); }
    var w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Without the hole', 'With the hole'], function (i) { k = i; draw(); }); sld(ctr, 'rl9-D', 'Your distance (horizon radii)', 15, 100, 1, D, '', function (x) { D = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), wd = w.clientWidth || 700, sz = Math.min(360, wd - 6), S = newSVG(w, q, sz + 8, 'A coloured sky seen past a black hole'), svg = S.svg, W = S.W, x0 = (W - sz) / 2, P = 260, F = 0.42; raster(svg, x0, 4, sz, sz, P, P, function (a, b) { var x = (a + 0.5) / P * 2 * F - F, y = F - (b + 0.5) / P * 2 * F, th = Math.sqrt(x * x + y * y), be = th; if (k) { var al = defl(D * Math.sin(th)); if (isNaN(al)) return [0, 0, 0]; be = th - al; } var u = x / th * be, v = y / th * be, wr = Math.cos(be) ; if (Math.abs(be) > Math.PI / 2) { u = x / th * Math.sin(be); v = y / th * Math.sin(be); } var gx = be < -0.75 ? 1 : Math.abs(u / 0.12 - Math.floor(u / 0.12) - 0.5), gy = be < -0.75 ? 1 : Math.abs(v / 0.12 - Math.floor(v / 0.12) - 0.5), col = u * v > 0 ? (u > 0 ? [190, 70, 60] : [50, 110, 190]) : (u > 0 ? [200, 150, 50] : [60, 150, 90]), g = 0.55 + 0.25 * Math.cos(6 * u) * Math.cos(6 * v); if (wr < 0) g *= 0.6; if (gx < 0.05 || gy < 0.05) return [240, 240, 240]; if (Math.sqrt(u * u + v * v) < 0.035 && wr > 0) return [255, 255, 255]; return [col[0] * g + 20, col[1] * g + 20, col[2] * g + 20]; });
      var sh = 2 * deg(Math.asin(2.598 / D)), ring = 2 * Math.sqrt(2 / D); out.innerHTML = k ? 'From <strong>' + D + '</strong> horizon radii away the shadow is <strong>' + num(sh, 1) + ' degrees</strong> across, as wide as ' + num(sh / 0.52, 0) + ' full Moons. The white spot lies exactly behind the hole. One sees it all the same, drawn out into a <strong>ring</strong>.' + (D < 40 ? '' : ' Move closer.') : 'The sky without the hole: four coloured fields, a grid and a white spot in the middle.'; out.innerHTML += NOTE + 'An invented sky, infinitely far away, for a hole that does not rotate and has no glowing gas. The picture is 48 degrees wide. Close to the shadow the grid is left out, because there the sky repeats too finely. Approximation for an observer not too close.</span>';
    }
    live(draw);
  });

  quiz([
    ['How small would one have to make the Sun for it to become a black hole?', 'Three kilometres in radius', 'As small as an atom', 'As large as the Earth', 'Nine millimetres', 'For the Earth it would be nine millimetres.'],
    ['Who first thought of dark stars?', 'John Michell in 1784', 'Albert Einstein in 1915', 'Stephen Hawking in 1974', 'Isaac Newton in 1687', 'With Newton’s theory.'],
    ['What is the event horizon?', 'The boundary from which nothing returns', 'A wall of fire', 'The surface of a star', 'The edge of the universe', 'There is no wall there and no sign.'],
    ['What does someone notice who crosses the horizon of a giant hole?', 'Nothing special', 'A heavy blow', 'Great heat', 'Time stands still', 'But from there on every path leads inwards.'],
    ['What do we see from outside when someone falls in?', 'They become slower, redder and fainter', 'They vanish with a flash', 'They turn round', 'They grow', 'They never quite seem to arrive.'],
    ['Which is thinner than air on average?', 'The giant hole in M87', 'A hole the mass of the Sun', 'A hole the mass of the Earth', 'None', 'The larger, the less dense.'],
    ['Where can light run in a circle?', 'At 1.5 horizon radii', 'At the horizon', 'In the centre', 'Nowhere', 'There one could see the back of one’s head.'],
    ['What revealed the hole at the centre of our galaxy?', 'The orbits of stars', 'A loud bang', 'Its colour', 'A space probe', 'Followed for decades by two teams.'],
    ['What does the picture of 2019 show?', 'Glowing gas and the shadow of the hole', 'The inside of the hole', 'A star', 'Our galactic centre', 'In the galaxy M87.'],
    ['What did Hawking find in 1974?', 'Black holes should glow faintly', 'There are no black holes', 'Black holes are cold as ice and stay so', 'Black holes are hollow', 'The smaller, the hotter.']
  ]);

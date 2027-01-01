  var ERAS = [{ name: 'Basics', color: '#2563eb' }, { name: 'Microwaves', color: '#7c3aed' }, { name: 'Light', color: '#d97706' }];
  var EVENTS = [
    { year: '1987', icon: '💎', era: 0, sec: 1, title: 'Photonic crystals', text: 'Eli Yablonovitch and Sajeev John propose gaps for light.' },
    { year: '2008', icon: '💡', era: 0, sec: 1, title: 'Haldane and Raghu', text: 'One-way edges for light are predicted.' },
    { year: '2009', icon: '📡', era: 1, sec: 3, title: 'Round the plate', text: 'Microwaves flow round a metal obstacle.' },
    { year: '2013', icon: '⭕', era: 2, sec: 4, title: 'Rings of silicon', text: 'Infrared light at the edge of a chip is photographed.' },
    { year: '2013', icon: '🌀', era: 2, sec: 5, title: 'Coiled fibres', text: 'Waveguides like corkscrews replace the magnet.' },
    { year: '2014', icon: '⏱️', era: 2, sec: 6, title: 'Reliable delay', text: 'Measurements on many chips compare edge and interior.' },
    { year: '2018', icon: '🔆', era: 2, sec: 7, title: 'Lasers at the edge', text: 'Topology and gain come together (Part 8).' }
  ];
/* figures */
  /* Figure: flow */
  mk('fig-tp7-flow', function (q) {
    var T = 24, op = [1, 1], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp7-T', 'Time', 1, 100, 1, T, '', function (v) { T = v; draw(); }); toggles(ctr, ['Magnet', 'Obstacle'], op, function () { cache = null; draw(); }); var out = readout(q), NX = 30, NY = 13, cache = null;
    function wall(x, y) { return x < 0 || y < 0 || x >= NX || y >= NY || (op[1] && x >= 13 && x <= 16 && y < 4); }
    // driven lattice: iψ' = Hψ + source, with flux ¼ per cell if the magnet is on; second-order differences in time
    function run() {
      var n = NX * NY, ph = op[0] ? Math.PI / 2 : 0, E = -1.85, dt = 0.12, a = new Float64Array(n), b = new Float64Array(n), a0 = new Float64Array(n), b0 = new Float64Array(n), x, y, t, L = [], cs = [], sn = [], ok = []; for (x = 0; x < NX; x++) { cs.push(Math.cos(ph * x)); sn.push(Math.sin(ph * x)); } for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) ok.push(wall(x, y) ? 0 : 1); cache = []; for (t = 0; t <= 1300; t++) { var A = new Float64Array(n), B = new Float64Array(n); for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) { var k = y * NX + x; if (!ok[k]) continue; var r = 0, i = 0; if (x > 0) { r -= a[k - 1]; i -= b[k - 1]; } if (x < NX - 1) { r -= a[k + 1]; i -= b[k + 1]; } if (y > 0) { r -= cs[x] * a[k - NX] - sn[x] * b[k - NX]; i -= cs[x] * b[k - NX] + sn[x] * a[k - NX]; } if (y < NY - 1) { r -= cs[x] * a[k + NX] + sn[x] * b[k + NX]; i -= cs[x] * b[k + NX] - sn[x] * a[k + NX]; } if (k === 4) { var s = Math.min(1, t / 80); r += s * Math.cos(E * t * dt); i -= s * Math.sin(E * t * dt); } A[k] = a0[k] + 2 * dt * i - 0.0016 * a0[k]; B[k] = b0[k] - 2 * dt * r - 0.0016 * b0[k]; } a0 = a; b0 = b; a = A; b = B; if (t % 13 === 0) cache.push(A.map(function (v, k) { return v * v + B[k] * B[k]; })); }
    }
    function draw() {
      if (!cache) run(); var c = C(), W0 = w.clientWidth || q.clientWidth || 700, s = Math.floor(Math.min(24, (W0 - 16) / NX)), S = newSVG(w, q, NY * s + 24, 'Intensity of light on a lattice'), svg = S.svg, x0 = Math.floor((S.W - NX * s) / 2), P = cache[T], x, y, m = 0.2, far = 0, all = 0; P.forEach(function (v) { if (v > m) m = v; all += v; }); for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) { var k = y * NX + x; if (wall(x, y)) { box(svg, x0 + x * s, 12 + y * s, s, s, c.ink2, 0.7); continue; } var v = Math.pow(Math.min(1, P[k] / (m * 0.6)), 0.6); box(svg, x0 + x * s, 12 + y * s, s, s, rgbmix([30, 27, 75], [253, 224, 71], v)); if (y > 2 && y < NY - 3 && x > 2 && x < NX - 3) far += P[k]; } el('circle', { cx: x0 + 4.5 * s, cy: 12 + 0.5 * s, r: s * 0.55, fill: 'none', stroke: RED, 'stroke-width': 2.5 }, svg);
      out.innerHTML = (op[0] ? '<strong>Magnet on:</strong> the light runs along the edge in one direction' + (op[1] ? ' and goes round the obstacle.' : '.') : '<strong>Magnet off:</strong> the same light spreads through the whole area' + (op[1] ? ' and is scattered.' : '.')) + '<br>In the interior, three places or more from the outer edge, there is ' + Math.round(100 * far / (all || 1)) + '% of the light.' + NOTE + 'Red circle: here light is fed in. A calculated lattice with a quarter of a flux quantum per cell. The frequency lies in a gap of the lattice with the magnet.</span>';
    }
    live(draw);
  });

  /* Figure: rings */
  mk('fig-tp7-rings', function (q) {
    var d = 80, l = 1550, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp7-d', 'Shift of the upper coupler', 0, 320, 5, d, 'nm', function (v) { d = v; draw(); }); sld(ctr, 'tp7-l', 'Wavelength', 1300, 1700, 10, l, 'nm', function (v) { l = v; draw(); }); var out = readout(q), dir = 0, set = buttons(ctr, ['Light to the right', 'Light to the left'], function (i) { dir = i; set(i); draw(); }); set(0);
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Four rings with couplers'), svg = S.svg, fs = S.fs, cx = S.W / 2, a = 92, r = 30, rc = 14.5, sh = d / 320 * 16, Y = [90, 90 + 2 * 62], X = [cx - a / 2 - 15, cx + a / 2 + 15], i, ph = 4 * Math.PI * 2.4 * d / l, fx = (ph / (2 * Math.PI)) % 1; var gapx = (X[1] - X[0]) / 2, rx = gapx - r - 3; function ring(x, y, rx, ry, col, ww) { el('rect', { x: x - rx, y: y - ry, width: 2 * rx, height: 2 * ry, rx: 9, fill: 'none', stroke: col, 'stroke-width': ww }, svg); } [0, 1].forEach(function (j) { [0, 1].forEach(function (i) { ring(X[i], Y[j], r, r, BLUE, 5); }); }); ring(cx, Y[0] - sh, rx, 20, AMBER, 4); ring(cx, Y[1], rx, 20, c.muted, 4); ring(X[0], (Y[0] + Y[1]) / 2, 20, 62 - r - 3, c.muted, 4); ring(X[1], (Y[0] + Y[1]) / 2, 20, 62 - r - 3, c.muted, 4); line(svg, cx - rx - 8, Y[0], cx + rx + 8, Y[0], c.muted, 1, '4 3'); var up = dir === 0, y = Y[0] - sh + (up ? -20 : 20), s = up ? 1 : -1; arrow(svg, cx - 14 * s, y, cx + 14 * s, y, RED, 4, 13); txt(svg, cx, 20, up ? 'this way the longer route, over the top' : 'this way the shorter route, underneath', { size: fs(11), fill: RED, weight: 600 }); el('circle', { cx: cx, cy: (Y[0] + Y[1]) / 2, r: 20, fill: 'none', stroke: c.border, 'stroke-width': 7 }, svg); var A = 2 * Math.PI * fx, P = []; for (i = 0; i <= 40; i++) P.push([cx + 20 * Math.sin(A * i / 40), (Y[0] + Y[1]) / 2 - 20 * Math.cos(A * i / 40)]); polyline(svg, P, { stroke: GREEN, 'stroke-width': 7 }); txt(svg, cx, (Y[0] + Y[1]) / 2 + 38, 'phase', { size: fs(9.5), fill: GREEN });
      out.innerHTML = 'There and back differ by ' + 2 * d + ' nm of silicon. Once round the four rings gives an extra phase of <strong>' + deg(ph).toFixed(0) + '°</strong>, or ' + (ph / (2 * Math.PI)).toFixed(2) + ' artificial flux quanta.<br>' + (fx > 0.2 && fx < 0.3 ? 'About a quarter: this is what was aimed for on the chip.' : d === 0 ? 'No shift, no magnet.' : 'The butterfly of Part 5 says what bands belong to this.') + NOTE + 'Blue: rings in which the light is stored. Amber: the shifted coupler, strongly exaggerated. Effective index 2.4. Light that circles the other way in the blue rings sees the opposite field.</span>';
    }
    live(draw);
  });

  /* Figure: coil */
  mk('fig-tp7-coil', function (q) {
    var R = 8, w = div('', q), ctr = div('fig-controls', q), z = 30; sld(ctr, 'tp7-R', 'Radius of the coil', 0, 20, 0.5, R, 'µm', function (v) { R = v; draw(); }); sld(ctr, 'tp7-z', 'Position along the glass', 0, 100, 1, z, '', function (v) { z = v; draw(); }); var out = readout(q);
    function J(n, x) { var s = 0, i; for (i = 0; i < 200; i++) { var t = Math.PI * (i + 0.5) / 200; s += Math.cos(n * t - x * Math.sin(t)); } return s / 200; }
    function draw() {
      // gauge field of a coiled honeycomb: A = k n R Ω a
      var K = 2 * Math.PI * 1.45 / 0.633e-6, Om = 2 * Math.PI / 0.01, a = 15e-6, f = function (r) { return K * r * 1e-6 * Om * a; }, g = function (r) { var x = J(1, f(r)); return x * x / 0.3386; }, c = C(), D = duo(w, q, 280, 'Coiled waveguides in a honeycomb and size of the gap'), S = D.S, svg = S.svg, fs = S.fs, o = D.a, i, j, p = 2 * Math.PI * z / 50, s = Math.min(26, (o.R - o.L) / 8.5), x0 = o.L - 20, y0 = o.T + 24; setVal(ctr, 'tp7-z', (z / 50).toFixed(2) + ' turns'); var g1 = clipG(svg, o.L - 40, o.T - 8, o.R - o.L + 50, o.B - o.T + 36), pr = s * R / 15; for (i = -1; i < 7; i++) for (j = -1; j < 6; j++) { [[0, 0], [0, 1]].forEach(function (b) { var X = x0 + s * 1.732 * (i + (j % 2 ? 0.5 : 0)), Y = y0 + s * (1.5 * j + b[1]); el('circle', { cx: X, cy: Y, r: pr, fill: 'none', stroke: c.border, 'stroke-width': 1 }, g1); var P = [], k; for (k = 0; k <= 24; k++) { var t = p - 1.6 * (1 - k / 24); P.push([X + pr * Math.cos(t), Y + pr * Math.sin(t)]); } polyline(g1, P, { stroke: AMBER, 'stroke-width': 2, 'stroke-opacity': 0.6 }); dot(g1, X + pr * Math.cos(p), Y + pr * Math.sin(p), 4.5, AMBER, c.surface); }); }
      var ax = axes(svg, c, fs, lim(D.b, { x0: 0, x1: 20, y0: 0, y1: 1.45, xt: niceTicks(0, 20, 4), yt: [[0, '0'], [1, 'largest']], xl: 'radius of the coil, µm', yl: 'gap' })); fplot(svg, ax, D.b, g, { stroke: GREEN, 'stroke-width': 2.8 }); fplot(svg, ax, D.b, function (r) { return Math.abs(J(0, f(r))); }, { stroke: BLUE, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }); dot(svg, ax.X(R), ax.Y(g(R)), 7, RED, c.surface); vleg(svg, [[GREEN, 'gap'], [BLUE, 'hopping between guides', '5 4']], D.b.L + 12, D.b.T + 6, fs, c.ink2);
      out.innerHTML = (R === 0 ? '<strong>Straight guides:</strong> no gap, no protected edge.' : '<strong>Gap at ' + Math.round(100 * g(R)) + '%</strong> of its largest value. At the edge light runs in one sense round the sample.') + '<br>' + (R > 14 ? 'Coiling too strongly also hinders the light in hopping from guide to guide.' : 'In the experiment of 2013 the radius was about 8 µm.') + NOTE + 'Left: cross-section. One turn per centimetre, guides 15 µm apart, light of 633 nm. Gap from the simplest approximation, valid for fast coils only.</span>';
    }
    live(draw);
  });

  /* Figure: luck */
  mk('fig-tp7-luck', function (q) {
    var N = 30, W = 50, los = 2, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tp7-N', 'Resonators', 5, 80, 5, N, '', function (v) { N = v; draw(); }); sld(ctr, 'tp7-W', 'Unevenness', 0, 100, 5, W, '%', function (v) { W = v; draw(); }); sld(ctr, 'tp7-ls', 'Loss per resonator', 0, 10, 1, los, '%', function (v) { los = v; draw(); }); acts(ctr, ['Other chips'], function () { sd++; draw(); }); var out = readout(q);
    // transmission of a chain of coupled resonators at the centre of its band, by recursion from the far lead
    function chain(r) { var a = [1, 0], b = [0, 1], i, t, L = los / 100; /* ψ(N+1) = 1, ψ(N+2) = i (outgoing wave) */ for (i = 0; i < N; i++) { var e = (r() - 0.5) * 2.4 * W / 100, g = L; t = [-(e * a[0] - g * a[1]) - b[0] * 1, -(e * a[1] + g * a[0]) - b[1]]; b = a; a = t; } var x = [(a[0] + b[1]) / 2, (a[1] - b[0]) / 2]; return Math.min(1, 1 / (x[0] * x[0] + x[1] * x[1])); }
    function draw() {
      var r = warm(sd * 23), A = [], B = [], i, j; for (i = 0; i < 200; i++) { A.push(chain(r)); var t = 1; for (j = 0; j < N; j++) t *= 1 - los / 100 * (0.8 + 0.4 * r()); B.push(t); } var c = C(), S = newSVG(w, q, 270, 'Light that gets through on two hundred chips'), svg = S.svg, fs = S.fs, ha = hist(A, 0, 1.0001, 25), hb = hist(B, 0, 1.0001, 25), o = wide({ L: 50, R: S.W - 14, T: 20, B: 220, x0: 0, x1: 1, y0: 0, y1: 200, xl: 'share of the light that comes through', yl: 'chips' }, S.W, 720, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), yt: niceTicks(0, 200, 4) })); bars(svg, ax, ha, 0, 1, 1, RED, 0.6); bars(svg, ax, hb, 0, 1, 1, GREEN, 0.6); vleg(svg, [[RED, 'ordinary chain'], [GREEN, 'topological edge']], o.L + 12, o.T + 6, fs, c.ink2); var m = function (a) { return sum(a) / a.length; }, s = A.slice().sort(function (x, y) { return x - y; });
      out.innerHTML = 'Ordinary chain: on average ' + pct(m(A), 0) + ', but anything between ' + pct(s[20], 0) + ' and ' + pct(s[179], 0) + ' depending on the chip. Edge: <strong>' + pct(m(B), 0) + '</strong> on every chip.<br>' + (W === 0 ? 'If all resonators were equal, nobody would need topology.' : los >= 5 ? 'Against losses topology does not help either.' : 'The edge cannot throw light back, so chance has no say.') + NOTE + 'The chain is calculated exactly for each chip. For the edge it is assumed that there is no way back, which holds as long as the unevenness is smaller than the gap. The middle 80% of chips are quoted.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why does the idea also work for light?', 'It only needs waves in a periodic structure', 'Light has a charge', 'Photons are electrons', 'Light is magnetic', 'Chern numbers belong to waves of any kind.'],
    ['What did the group at MIT use in 2009?', 'Ferrite rods in a magnet', 'A laser', 'Water', 'Mirrors', 'With microwaves.'],
    ['What did the wave do at the metal plate?', 'It flowed round it', 'It was reflected', 'It vanished', 'It melted the plate', 'There was no way back.'],
    ['Why not simply use ferrites for visible light?', 'Their magnetism is too weak at such frequencies', 'They are too expensive', 'They are black', 'They are too heavy', 'So other tricks are needed.'],
    ['How do rings imitate a magnetic field?', 'By a detour that is longer one way than back', 'By a small coil', 'By heat', 'By rotation of the chip', 'The extra phase is the same as for an electron in a field.'],
    ['What is the catch with the rings?', 'Light circling the other way sees the opposite field', 'They only work in the dark', 'They are too large', 'They need a magnet', 'A flaw can make it change roads.'],
    ['What replaces time in the coiled waveguides?', 'The distance along the glass', 'The temperature', 'The colour', 'The radius', 'The light sees a lattice moving in circles.'],
    ['Against what does topology not protect?', 'Losses', 'Turning back', 'Corners', 'Obstacles', 'Absorbed light is gone.'],
    ['When does a topological edge pay?', 'With many uneven resonators one after another', 'For any straight line', 'Never', 'Only in space', 'Then the result no longer depends on chance.'],
    ['What is always possible without a magnet or modulation?', 'The way back', 'Nothing', 'A perfect one-way road', 'Faster light', 'That follows from reciprocity.']
  ]);

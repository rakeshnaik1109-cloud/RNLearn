  var ERAS = [{ name: 'Metals', color: '#d97706' }, { name: 'Semiconductors', color: '#7c3aed' }, { name: 'High speeds', color: '#0d9488' }];
  var EVENTS = [
    { year: '1879', icon: '🧲', era: 0, sec: 7, title: 'A voltage across', text: 'Edwin Hall finds that a magnet pushes the current in gold leaf to one side.' },
    { year: '1900', icon: '🎱', era: 0, sec: 3, title: 'A gas of electrons', text: 'Paul Drude describes conduction by electrons that collide and drift.' },
    { year: '1905', icon: '🌫️', era: 0, sec: 5, title: 'Spreading and drifting', text: 'Albert Einstein links the spreading of particles with how easily they move.' },
    { year: '1949', icon: '💨', era: 1, sec: 6, title: 'A puff of holes', text: 'J. R. Haynes and William Shockley watch a cloud of holes drift, spread and fade.' },
    { year: '1952', icon: '🕳️', era: 1, sec: 6, title: 'Death at a flaw', text: 'Shockley and W. T. Read explain how flaws help electrons and holes to recombine.' },
    { year: '1963', icon: '📳', era: 2, sec: 4, title: 'Crystals that hum', text: 'J. B. Gunn reports gallium arsenide that oscillates by itself at microwave frequencies.' },
    { year: '1975', icon: '🚦', era: 2, sec: 4, title: 'The speed limit', text: 'A group in Modena measures how the drift speed in silicon levels off.' }
  ];
/* figures */
  /* Figure: zigzag of one electron */
  mk('fig-el2-drift', function (q) {
    var E = 4, n = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el2-E', 'Field', 0, 40, 1, E, 'kV/cm', function (x) { E = x; draw(); }); var b = btn('Another electron', ctr); b.addEventListener('click', function () { n++; draw(); }); var out = readout(q);
    // constant mean time between collisions; thermal speed 2.3e5 m/s, effective mass 0.26
    function draw() {
      var r = warm(n), tau = 1400e-4 * 0.26 * 9.109e-31 / 1.602e-19, x = 0, y = 0, P = [[0, 0]], i, k, mu = 1400e-4 / Math.sqrt(1 + Math.pow(1400 * E * 1e3 / 1e7, 2)), vd = mu * E * 1e5, N = 120, T = 0, h;
      for (i = 0; i < N; i++) { var t = -tau * Math.log(1 - r()), th = 2 * Math.PI * r(), v = 2.3e5; T += t; for (k = 1; k <= 3; k++) { h = t * k / 3; P.push([x + v * Math.cos(th) * h + vd / tau * h * h / 2, y + v * Math.sin(th) * h]); } x = P[P.length - 1][0]; y = P[P.length - 1][1]; }
      var c = C(), S = newSVG(w, q, 300, 'Zigzag path of an electron'), svg = S.svg, fs = S.fs, W = S.W, xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; }), mx = Math.min.apply(0, xs), Mx = Math.max.apply(0, xs), my = Math.min.apply(0, ys), My = Math.max.apply(0, ys), z = Math.min((W - 60) / Math.max(1e-7, Mx - mx), 210 / Math.max(1e-7, My - my)), ox = W / 2 - z * (mx + Mx) / 2, oy = 150 + z * (my + My) / 2;
      polyline(svg, P.map(function (p) { return [ox + z * p[0], oy - z * p[1]]; }), { stroke: BLUE, 'stroke-width': 1.4, 'stroke-opacity': 0.8 }); arrow(svg, ox, oy, ox + z * x, oy - z * y, RED, 2.6, 9); dot(svg, ox, oy, 5, GREEN, c.surface); dot(svg, ox + z * x, oy - z * y, 5, RED, c.surface); if (E > 0) { arrow(svg, 20, 24, 90, 24, AMBER, 2.2); txt(svg, 20, 42, 'push', { anchor: 'start', size: fs(10), fill: AMBER }); } var sb = [1e-7, 2e-7, 5e-7, 1e-6].filter(function (a) { return a * z > 40; })[0] || 1e-6; line(svg, W - 20 - sb * z, 278, W - 20, 278, c.ink2, 2.2); txt(svg, W - 20 - sb * z / 2, 295, len(sb), { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'In <strong>' + sci(T * 1e12, 2) + ' picoseconds</strong> and ' + N + ' collisions the electron has covered a path of <strong>' + len(2.3e5 * T) + '</strong>, but has moved only <strong>' + len(Math.hypot(x, y)) + '</strong> from its start. The field ' + (E ? 'accounts for about ' + len(vd * T) + ' of this, a drift of ' + sig2(vd / 1000) + ' km/s.' : 'is switched off: pure chance.') + NOTE + 'Green: start. Red: end. Simplified: random speed always 230 km/s, movement in a plane. In a lamp cable the field is millions of times smaller than on this slider.</span>';
    }
    live(draw);
  });

  /* Figure: drift speed against field */
  mk('fig-el2-velocity', function (q) {
    var F = [['Silicon', BLUE, function (E) { return 1400 * E / Math.sqrt(1 + Math.pow(1400 * E / 1.05e7, 2)); }], ['Silicon, holes', AMBER, function (E) { return 450 * E / (1 + 450 * E / 9e6); }], ['Gallium arsenide', GREEN, function (E) { var a = Math.pow(E / 4000, 4); return (8500 * E + 9e6 * a) / (1 + a); }]], k = 0, l = 3, L = 1.3, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, F.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'el2-l', 'Field: 10 to the … V/cm', 2, 6, 0.05, l, '', function (x) { l = x; draw(); }); sld(ctr, 'el2-L', 'Distance: 10 to the … nm', 1, 4, 0.1, L, '', function (x) { L = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 300, 'Drift speed against electric field'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 16, T: 14, B: 256, x0: 2, x1: 6, y0: 0, y1: 240, xl: 'field (volts per centimetre)', yl: 'drift speed (km/s)' }, W, 680, 54), ax = axes(svg, c, fs, ext(o, { xt: [[2, '100'], [3, '1,000'], [4, '10⁴'], [5, '10⁵'], [6, '10⁶']], yt: niceTicks(0, 240, 5) })); F.forEach(function (f, i) { fplot(svg, ax, o, function (x) { return f[2](Math.pow(10, x)) / 1e5; }, { stroke: f[1], 'stroke-width': i === k ? 3.4 : 1.6 }); }); var E = Math.pow(10, l), v = F[k][2](E); dot(svg, ax.X(l), ax.Y(v / 1e5), 7, F[k][1], c.surface); vleg(svg, F.map(function (f) { return [f[1], f[0]]; }), ax.X(4.5), o.T + 8, fs, c.ink2);
      var nm = Math.pow(10, L), t = nm * 1e-7 / v, V = E * nm * 1e-7; out.innerHTML = '<strong>' + F[k][0] + '</strong> at ' + (E >= 1e4 ? sci(E, 2) : sig2(E)) + ' V/cm: <strong>' + sig2(v / 1e5) + ' km/s</strong>. For ' + sig2(nm) + ' nm this carrier needs <strong>' + eng(t, 's') + '</strong>. The voltage across this distance is ' + eng(V, 'V') + '.' + (k === 2 && E > 4000 && E < 3e4 ? ' More field makes it <strong>slower</strong> here. This is what makes Gunn’s crystals oscillate.' : v > 0.85e7 && k === 0 ? ' More field hardly helps any more.' : E < 2000 ? ' Here the speed is still proportional to the field.' : '') + NOTE + 'Smoothed formulas for pure crystals at room temperature. Over very short distances electrons can briefly be faster than this.</span>';
    }
    live(draw);
  });

  /* Figure: Haynes–Shockley */
  mk('fig-el2-pulse', function (q) {
    var t = 60, E = 5, l = 200, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el2-t', 'Time', 2, 200, 2, t, 'µs', function (x) { t = x; draw(); }); sld(ctr, 'el2-F', 'Field', 0, 12, 0.5, E, 'V/cm', function (x) { E = x; draw(); }); sld(ctr, 'el2-tau', 'Average life', 10, 500, 10, l, 'µs', function (x) { l = x; draw(); }); var out = readout(q), mu = 1900, D = 49, X0 = 0.05, XN = 0.7;
    function n(x, s) { var v = 2 * D * (s + 2e-6), d = x - X0 - mu * E * s; return Math.exp(-s / (l * 1e-6)) / Math.sqrt(2 * Math.PI * v) * Math.exp(-d * d / 2 / v); }
    function draw() {
      var c = C(), pn = panes(q, 2, 270, [1.25, 1]), S = newSVG(w, q, pn.H, 'A cloud of holes in a germanium rod and the signal at the needle'), svg = S.svg, fs = S.fs, s = t * 1e-6, o = ext(pn.P[0], { x0: -0.1, x1: 1, y0: 0, y1: 12, xl: 'place along the rod (cm)', yl: 'holes' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1, 5), yt: [] })); [2, 20, 60, 120, 200].forEach(function (a) { if (a < t) fplot(svg, ax, o, function (x) { return n(x, a * 1e-6); }, { stroke: c.faint, 'stroke-width': 1.2 }); }); fplot(svg, ax, o, function (x) { return n(x, s); }, { stroke: BLUE, 'stroke-width': 3 }); line(svg, ax.X(XN), o.T + 14, ax.X(XN), o.B, RED, 2, '4 3'); txt(svg, ax.X(XN), o.T + 8, 'needle', { size: fs(10), fill: RED });
      var u = ext(pn.P[1], { x0: 0, x1: 200, y0: 0, y1: 5, xl: 'time (µs)', yl: 'signal at the needle' }), a2 = axes(svg, c, fs, ext(u, { xt: niceTicks(0, 200, 4), yt: [] })), mx = 0, tm = 0, i; for (i = 1; i <= 200; i++) { var v = n(XN, i * 1e-6); if (v > mx) { mx = v; tm = i; } } fplot(svg, a2, u, function (x) { return x <= 0 ? 0 : n(XN, x * 1e-6); }, { stroke: RED, 'stroke-width': 2.6 }); dot(svg, a2.X(t), a2.Y(Math.min(5, n(XN, s))), 6, RED, c.surface);
      out.innerHTML = 'After <strong>' + t + ' µs</strong> the middle of the cloud has moved ' + (E ? num(mu * E * s, 2) + ' cm' : 'nowhere') + ', it is about <strong>' + num(2 * Math.sqrt(2 * D * (s + 2e-6)), 2) + ' cm</strong> wide, and <strong>' + Math.round(100 * Math.exp(-s / (l * 1e-6))) + '%</strong> of the holes are still alive. ' + (mx < 0.15 ? 'At the needle hardly anything ever arrives.' : tm >= 200 ? 'The peak has not yet reached the needle after 200 µs.' : 'The peak passes the needle after ' + tm + ' µs.') + (E ? '' : ' Without a field it only spreads.') + NOTE + 'Holes in germanium: mobility 1,900 cm²/Vs, diffusion 49 cm²/s. Grey: earlier moments.</span>';
    }
    live(draw);
  });

  /* Figure: Hall effect */
  mk('fig-el2-hall', function (q) {
    var k = 0, B = 0.3, I = 1, l = 16, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['n-type (electrons)', 'p-type (holes)', 'Copper'], function (i) { k = i; draw(); }); sld(ctr, 'el2-B', 'Magnetic field', -1, 1, 0.05, B, 'T', function (x) { B = x; draw(); }); sld(ctr, 'el2-I', 'Current', 0.1, 5, 0.1, I, 'mA', function (x) { I = x; draw(); }); sld(ctr, 'el2-n', 'Density: 10 to the …', 14, 19, 0.1, l, '', function (x) { l = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var n = k === 2 ? 8.5e28 : Math.pow(10, l + 6), V = I * 1e-3 * B / (n * 1.602e-19 * 1e-4) * (k === 1 ? 1 : -1), c = C(), S = newSVG(w, q, 250, 'A strip with current in a magnetic field'), svg = S.svg, fs = S.fs, W = S.W, bw = Math.min(440, W - 90), x0 = (W - bw) / 2, y0 = 74, h = 96, i, up = B > 0, th = Math.abs(B) < 0.01 ? 0 : 1, col = k === 1 ? RED : BLUE, r = warm(5), nb = Math.max(1, Math.round(9 * Math.abs(B)));
      box(svg, x0, y0, bw, h, c.raised, 1, c.muted); for (i = 0; i < nb * 3; i++) { var px = x0 + bw * ((i % (nb)) + 0.5) / nb, py = y0 + 16 + 32 * Math.floor(i / nb); if (!th) break; el('circle', { cx: px, cy: py, r: 6, fill: 'none', stroke: c.faint, 'stroke-width': 1.3 }, svg); if (up) dot(svg, px, py, 1.8, c.faint); else { line(svg, px - 4, py - 4, px + 4, py + 4, c.faint, 1.3); line(svg, px - 4, py + 4, px + 4, py - 4, c.faint, 1.3); } }
      for (i = 0; i < 9; i++) { var x = x0 + bw * (i * 0.86 + (k === 1 ? 0.3 : 1.3) + 0.4 * r()) / 9, y = y0 + 18 + (h - 36) * r(), dn = up ? 1 : -1, bend = th * dn * Math.min(22, 8 + 20 * Math.abs(B)); y = Math.max(y0 + 14, Math.min(y0 + h - 14, y)); var dx = k === 1 ? 26 : -26, y2 = Math.max(y0 + 9, Math.min(y0 + h - 9, y + bend)); el('path', { d: 'M' + x + ' ' + y + 'q' + dx * 0.6 + ' 0 ' + dx + ' ' + (y2 - y), fill: 'none', stroke: col, 'stroke-width': 1.6 }, svg); dot(svg, x + dx, y2, 6.5, col); txt(svg, x + dx, y2 + 4, k === 1 ? '+' : '−', { size: 11, weight: 700, fill: '#fff' }); }
      if (th) { var lo = k === 1 ? '+ + + + +' : '− − − − −', hi = k === 1 ? '− − − − −' : '+ + + + +'; txt(svg, W / 2, y0 - 8, up ? hi : lo, { size: fs(13), weight: 700, fill: (k === 1) === up ? BLUE : RED }); txt(svg, W / 2, y0 + h + 18, up ? lo : hi, { size: fs(13), weight: 700, fill: (k === 1) === up ? RED : BLUE }); } arrow(svg, x0 + 10, 30, x0 + 120, 30, AMBER, 2.4); txt(svg, x0 + 126, 34, 'current', { anchor: 'start', size: fs(10.5), fill: AMBER }); txt(svg, W / 2, 236, !th ? 'no magnet' : up ? 'field points towards you' : 'field points away from you', { size: fs(10), fill: c.muted });
      out.innerHTML = 'Voltage of the bottom against the top: <strong>' + (th ? (V > 0 ? '+' : '') + eng(V, 'V') : '0 V') + '</strong>. ' + (!th ? 'Without a magnet nobody is pushed aside.' : (k === 1 ? 'The holes' : 'The electrons') + ' are pushed ' + (up ? 'down' : 'up') + ' and pile up there.' + (k === 2 ? ' Copper has so many electrons that they need only creep. Hall’s effect is tiny in metals.' : ' With the other type the sign would be the opposite.')) + NOTE + 'Strip 0.1 mm thick, density in carriers per cm³. The compass in a telephone has to detect 0.00005 tesla. The slider for the carriers has no effect on copper.</span>';
    }
    live(draw);
  });

  quiz([
    ['How fast do electrons drift in the cable of a lamp?', 'Less than a millimetre per second', 'At the speed of light', 'At the speed of sound', 'At walking pace', 'Yet the lamp comes on at once, because the push is fast.'],
    ['What is mobility?', 'Drift speed divided by the field', 'The number of electrons', 'The speed without a field', 'The resistance', 'In silicon about 1,400 cm²/Vs for electrons.'],
    ['What happens to electrons in silicon in very strong fields?', 'Their speed levels off', 'They become faster without limit', 'They stop', 'They turn into holes', 'At about 100 km/s.'],
    ['What drives diffusion?', 'Differences in concentration', 'A voltage', 'A magnet', 'Gravity', 'Like ink in water.'],
    ['What did Einstein’s relation link?', 'Drifting and spreading', 'Mass and energy', 'Light and heat', 'Current and magnetism', 'The factor is 26 millivolts at room temperature.'],
    ['What did Haynes and Shockley watch?', 'A cloud of holes that drifts, spreads and fades', 'The first laser', 'A solar cell', 'A magnet', 'In a rod of germanium.'],
    ['Where do electrons and holes usually recombine in silicon?', 'At flaws', 'Only in the light', 'At the contacts of the battery', 'In the vacuum', 'The flaw holds on to an electron until a hole comes by.'],
    ['What does the sign of the Hall voltage show?', 'Whether electrons or holes carry the current', 'The temperature', 'The colour of the crystal', 'The age of the sample', 'The magnet pushes both to the same side.'],
    ['Why is the Hall effect tiny in copper?', 'There are so many electrons that they only creep', 'Copper is not magnetic', 'Copper has holes', 'Copper is too hot', 'The fewer carriers, the larger the voltage.'],
    ['Where is there a Hall sensor?', 'In the compass of a telephone', 'In a candle', 'In a mechanical watch', 'In a thermos flask', 'It measures magnetic fields.']
  ]);

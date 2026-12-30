  var ERAS = [{ name: 'Polarised light', color: '#2563eb' }, { name: 'Liquid crystals', color: '#0d9488' }, { name: 'First displays', color: '#d97706' }];
  var EVENTS = [
    { year: '1808', icon: '🏛️', era: 0, sec: 3, title: 'Glare from a palace', text: 'Malus finds that reflected light is polarised and writes down the cos² law.' },
    { year: '1888', icon: '🥕', era: 1, sec: 1, title: 'Two melting points', text: 'Reinitzer finds a compound that melts into a cloudy liquid.' },
    { year: '1889', icon: '🔬', era: 1, sec: 1, title: 'Flowing crystals', text: 'Lehmann sees that the cloudy liquid bends light like a crystal.' },
    { year: '1911', icon: '🌀', era: 1, sec: 5, title: 'Guided light', text: 'Mauguin finds that a twisted layer guides the polarisation of light.' },
    { year: '1929', icon: '🕶️', era: 0, sec: 3, title: 'Sheet polariser', text: 'Edwin Land makes polarising sheets that are cheap and large.' },
    { year: '1968', icon: '📟', era: 2, sec: 5, title: 'First LCD', text: 'Heilmeier’s team at RCA shows displays based on dynamic scattering.' },
    { year: '1970', icon: '🇨🇭', era: 2, sec: 5, title: 'The twisted cell', text: 'Schadt and Helfrich invent the twisted nematic cell.' },
    { year: '1973', icon: '⌚', era: 2, sec: 6, title: 'Watches and calculators', text: 'Gray’s stable liquid crystals; Sharp’s LCD calculator; Seiko’s twisted nematic watch.' }
  ];
/* figures */
  function planck(l) { var x = 1.4388e7 / (l * 6500); return 1 / (Math.pow(l / 560, 5) * (Math.exp(x) - 1)); }
  // colour of white light (6500 K) after a transmission T(λ); full transmission gives white
  function transCol(T) { var W = spec2xyz(planck), X = spec2xyz(function (l) { return planck(l) * T(l); }); return css(fit(xyz2lin(X.map(function (v) { return v / W[1]; })), false)); }

  /* Figure: malus */
  mk('fig-ds5-malus', function (q) {
    var a = 30, mid = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds5-a', 'Angle of the second filter', 0, 180, 1, a, '°', function (v) { a = v; draw(); }); toggles(ctr, ['Add a filter at half the angle in between'], [mid], function () { mid = mid ? 0 : 1; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 200, 'Light passing through polarising filters'), svg = S.svg, fs = S.fs, F = mid ? [0, a / 2, a] : [0, a], n = F.length, I = [1, 0.5], k;
      for (k = 1; k < n; k++) I.push(I[I.length - 1] * Math.pow(Math.cos(rad(F[k] - F[k - 1])), 2));
      var x0 = 30, x1 = S.W - 30, step = (x1 - x0) / (n + 1), cy = 95;
      for (k = 0; k <= n; k++) { var xa = x0 + k * step, xb = xa + step; box(svg, xa + 12, cy - 12, step - 24, 24, '#facc15', clamp(I[k], 0.03, 1)); }
      F.forEach(function (f, k) { var x = x0 + (k + 1) * step, r = Math.min(46, step * 0.4); el('circle', { cx: x, cy: cy, r: r, fill: c.raised, stroke: c.ink2, 'stroke-width': 2, 'fill-opacity': 0.8 }, svg); for (var j = -3; j <= 3; j++) { var dx = Math.cos(rad(f)), dy = -Math.sin(rad(f)), ox = -dy * j * r / 4, oy = dx * j * r / 4, L = Math.sqrt(Math.max(0, r * r - (j * r / 4) * (j * r / 4))); line(svg, x + ox - dx * L, cy + oy - dy * L, x + ox + dx * L, cy + oy + dy * L, c.ink2, 1.2); } txt(svg, x, cy + r + 16, f + '°', { size: fs(10), fill: c.ink2 }); });
      txt(svg, x0 + step / 2, cy - 22, 'lamp light', { size: fs(9.5), fill: c.muted }); txt(svg, x0 + (n + 0.5) * step, cy - 22, Math.round(100 * I[n]) + '%', { size: fs(13), weight: 700, fill: c.ink });
      out.innerHTML = 'The first filter passes half the lamp light. ' + (mid ? 'Each of the next two passes cos² ' + (a / 2) + '° = ' + p2(Math.pow(Math.cos(rad(a / 2)), 2)) + ' of what reaches it' : 'The second passes cos² ' + a + '° = ' + p2(Math.pow(Math.cos(rad(a)), 2)) + ' of what reaches it') + '. In the end <strong>' + Math.round(100 * I[n]) + '%</strong> gets through.' + (a === 90 && mid ? ' With a filter in between, crossed filters let light through.' : a === 90 ? ' Crossed filters block everything.' : '') + NOTE + 'Ideal filters. Real sheet polarisers pass about 42 to 45% of unpolarised light and leave a faint leak when crossed.</span>';
    }
    live(draw);
  });

  /* Figure: biref */
  mk('fig-ds5-biref', function (q) {
    var G = 450, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds5-g', 'Retardation (thickness × Δn)', 0, 2000, 5, G, 'nm', function (v) { G = v; draw(); }); var out = readout(q), strip = null;
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Colours of a birefringent layer between crossed polarisers'), svg = S.svg, fs = S.fs, x0 = 40, x1 = S.W - 20, k;
      if (!strip) { strip = []; for (k = 0; k <= 2000; k += 10) strip.push(transCol((function (g) { return function (l) { return Math.pow(Math.sin(Math.PI * g / l), 2); }; })(k))); }
      strip.forEach(function (col, i) { box(svg, x0 + (x1 - x0) * i / 200, 14, (x1 - x0) / 200 + 0.8, 34, col); });
      [0, 500, 1000, 1500, 2000].forEach(function (v) { txt(svg, x0 + (x1 - x0) * v / 2000, 62, v + ' nm', { size: fs(9), fill: c.muted }); });
      var xm = x0 + (x1 - x0) * G / 2000; shape(svg, [[xm, 12], [xm - 6, 2], [xm + 6, 2]], { fill: c.ink });
      var T = function (l) { return Math.pow(Math.sin(Math.PI * G / l), 2); }, o = { L: x0 + 10, R: S.W < 560 ? x1 : S.W * 0.68, T: 84, B: 230, x0: 400, x1: 700, y0: 0, y1: 1.05, xl: 'wavelength (nm)', yl: 'passes', xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700']], yt: [[0.5, '0.5'], [1, '1']] }, ax = axes(svg, c, fs, o);
      rainbow(svg, ax.X, 400, 700, o.B + 2, 5); fplot(svg, ax, o, T, { stroke: c.ink, 'stroke-width': 2.2 });
      var col = transCol(T); if (S.W >= 560) { box(svg, S.W * 0.74, 100, S.W * 0.22, 110, col, 1, c.border); txt(svg, S.W * 0.85, 228, 'what you see', { size: fs(9.5), fill: c.muted }); }
      out.innerHTML = 'Retardation <strong>' + G + ' nm</strong>: one direction of vibration falls ' + p2(G / 550) + ' wavelengths of green light behind the other. ' + (G < 150 ? 'Too little delay: the layer looks grey.' : G > 1600 ? 'Many orders: the colours wash out towards white.' : 'Some colours are turned through the second polariser and others are not, so the layer looks <span style="display:inline-block;width:1.2em;height:0.8em;background:' + col + ';vertical-align:-1px;border:1px solid var(--border);"></span> coloured.') + NOTE + 'Layer at 45° to crossed polarisers, lit with white light. The strip shows the colours from 0 to 2000 nm, the sequence geologists call the Michel-Lévy chart.</span>';
    }
    live(draw);
  });

  /* Figure: twist */
  mk('fig-ds5-twist', function (q) {
    var dn = 0.48, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds5-d', 'Retardation of the cell (d × Δn)', 0.05, 2, 0.01, dn, 'µm', function (v) { dn = v; draw(); }); var out = readout(q);
    function T(l) { var u = 2 * dn * 1000 / l; return 1 - Math.pow(Math.sin(Math.PI / 2 * Math.sqrt(1 + u * u)), 2) / (1 + u * u); }
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Light passing a twisted cell between crossed polarisers'), svg = S.svg, fs = S.fs, st = S.W < 560, k;
      var bx = 20, bw = st ? S.W - 40 : S.W * 0.3, by = 20; for (k = 0; k <= 8; k++) { var ang = rad(90 * k / 8), cx = bx + bw * (k + 0.5) / 9, L = Math.min(30, bw / 9 * 1.4), dx = L / 2 * Math.cos(ang) * 0.35, dy = L / 2 * Math.sin(ang) + 0; line(svg, cx - dx, by + 40 + dy, cx + dx, by + 40 - dy, TEAL, 5).setAttribute('stroke-linecap', 'round'); if (k === 0 || k === 8) txt(svg, cx, by + 70, k ? 'back plate' : 'front plate', { size: fs(9), fill: c.muted }); }
      txt(svg, bx + bw / 2, by + 82, 'molecules turn through 90° across the cell', { size: fs(9.5), fill: c.ink2 });
      var o = { L: st ? 46 : S.W * 0.38, R: S.W - 14, T: st ? 110 : 14, B: st ? 240 : 220, x0: 400, x1: 700, y0: 0, y1: 1.05, xl: 'wavelength (nm)', yl: 'passes', xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700']], yt: [[0.5, '0.5'], [1, '1']] }, ax = axes(svg, c, fs, o);
      rainbow(svg, ax.X, 400, 700, o.B + 2, 5); fplot(svg, ax, o, T, { stroke: c.ink, 'stroke-width': 2.2 });
      var col = transCol(T); if (!st) { box(svg, bx + bw * 0.2, 120, bw * 0.6, 80, col, 1, c.border); txt(svg, bx + bw / 2, 218, 'the cell, switched off', { size: fs(9.5), fill: c.muted }); }
      var l, avg = 0; for (l = 450; l <= 650; l += 10) avg += T(l) / 21;
      out.innerHTML = 'Retardation <strong>' + dn.toFixed(2) + ' µm</strong>: on average ' + Math.round(100 * avg) + '% of the light is guided through the 90° twist. ' + (Math.abs(dn - 0.48) < 0.03 ? 'This is the <strong>first Gooch–Tarry minimum</strong>: green is guided perfectly, red and blue nearly so.' : dn < 0.3 ? 'The layer is too thin to guide the light: little passes, and the cell is dim.' : dn > 1.2 ? 'A thick cell guides all colours well, as Mauguin found, but it switches slowly.' : 'Some colours are guided better than others, so the bright state is tinted.') + NOTE + 'Gooch–Tarry formula for a 90° twisted cell between crossed polarisers, normalised so that 1 means all the light the first polariser passes. Cells are about 4 µm thick.</span>';
    }
    live(draw);
  });

  /* Figure: volts */
  mk('fig-ds5-volts', function (q) {
    var M = [['5CB', 6.2, 3.9, 8.2, 11.5], ['E7 mixture', 11.1, 6.5, 17.1, 13.8]], mi = 0, V = 1.5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, M.map(function (m) { return m[0]; }), function (i) { mi = i; set(i); draw(); }); set(0); sld(ctr, 'ds5-v', 'Voltage', 0, 5, 0.05, V, 'V', function (v) { V = v; draw(); }); var out = readout(q);
    function vth() { var m = M[mi], K = (m[1] + (m[3] - 2 * m[2]) / 4) * 1e-12; return Math.PI * Math.sqrt(K / (8.854e-12 * m[4])); }
    function Tr(v) { var t = vth(); return v <= t ? 1 : 1 / (1 + Math.pow((v - t) / (0.7 * t), 2)); }
    function tilt(v) { return deg(Math.acos(Math.pow(Tr(v), 1 / 3))); }
    function draw() {
      var t = vth(), c = C(), S = newSVG(w, q, 270, 'Light through a twisted cell against voltage'), svg = S.svg, fs = S.fs, st = S.W < 560, o = { L: 52, R: st ? S.W - 14 : S.W * 0.62, T: 14, B: 220, x0: 0, x1: 5, y0: 0, y1: 1.05, xl: 'voltage (V)', yl: 'light passed', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], yt: [[0.5, '0.5'], [1, '1']] }, ax = axes(svg, c, fs, o);
      fplot(svg, ax, o, Tr, { stroke: c.ink, 'stroke-width': 2.4 }); vline(svg, ax, o, t, RED); txt(svg, ax.X(t) + 4, o.T + 12, 'threshold', { size: fs(9.5), fill: RED, anchor: 'start' }); dot(svg, ax.X(V), ax.Y(Tr(V)), 6, AMBER, c.surface);
      if (!st) { var x0 = S.W * 0.68, x1 = S.W - 20, tl = tilt(V); line(svg, x0, 30, x1, 30, c.muted, 3); line(svg, x0, 200, x1, 200, c.muted, 3); for (var i = 0; i < 6; i++) for (var j = 0; j < 7; j++) { var f = Math.sin(Math.PI * (j + 0.5) / 7), a = rad(tl * f), cx = x0 + (x1 - x0) * (i + 0.5) / 6, cy = 30 + 170 * (j + 0.5) / 7, L = 10; line(svg, cx - L * Math.cos(a), cy - L * Math.sin(a), cx + L * Math.cos(a), cy + L * Math.sin(a), TEAL, 4).setAttribute('stroke-linecap', 'round'); } txt(svg, (x0 + x1) / 2, 222, 'side view of the cell', { size: fs(9.5), fill: c.muted }); }
      out.innerHTML = 'Threshold of ' + M[mi][0] + ': <strong>' + t.toFixed(2) + ' V</strong>. At ' + V.toFixed(2) + ' V the molecules in the middle tilt by <strong>' + Math.round(tilt(V)) + '°</strong> and the cell passes <strong>' + Math.round(100 * Tr(V)) + '%</strong> of its full light.' + (V < t ? ' Below the threshold nothing moves.' : '') + NOTE + 'Threshold from Fréedericksz’s formula with published elastic constants and Δε. The shape above it is simplified; real curves depend on the cell. The molecules near the plates stay anchored.</span>';
    }
    live(draw);
  });

  quiz([
    ['What did Reinitzer notice in 1888?', 'A compound with two melting points', 'A crystal that glowed', 'Light that vibrates in one direction', 'A transistor', 'Cloudy at 145.5 °C, clear at 178.5 °C.'],
    ['What is special about a nematic liquid crystal?', 'Its molecules flow but point in the same direction', 'It is a solid', 'It conducts electricity', 'It gives off light', 'Like matchsticks floating downstream.'],
    ['Two ideal polarisers are at 60°. What fraction of unpolarised light passes?', '12.5%', '50%', '25%', '0%', '0.5 × cos² 60° = 0.125.'],
    ['Why can an LCD use at most half the light of its lamp?', 'The first polariser removes the other half', 'The liquid crystal absorbs half', 'Half the pixels are off', 'The glass reflects half', 'Only one direction of vibration passes.'],
    ['What is birefringence?', 'Two refractive indices for two directions of vibration', 'Light that bends twice', 'Two colours from one lamp', 'A kind of polariser', 'Δn is about 0.1 to 0.2 in liquid crystals.'],
    ['What does a twisted nematic cell do to polarised light when switched off?', 'It turns its polarisation by 90°', 'It absorbs it', 'It reflects it', 'It changes its colour to red', 'Mauguin’s waveguiding.'],
    ['What happens when a voltage is applied to the twisted cell?', 'The molecules stand up and the twist disappears', 'The molecules melt', 'The polarisers turn', 'The cell glows', 'Between crossed polarisers it goes dark.'],
    ['About how large is the threshold voltage of a twisted cell?', 'About one volt', 'About 1000 volts', 'About a millivolt', 'About 100 volts', 'It does not depend on the thickness.'],
    ['What did George Gray make in 1973?', 'Stable liquid crystals for room temperature', 'The first LCD TV', 'The polariser', 'A blue LED', 'The cyanobiphenyls.'],
    ['Why could LCD watches run for years on a battery?', 'The twisted cell needs only microwatts', 'They were solar powered', 'They had no polarisers', 'They switched off at night', 'No current flows, only a field.']
  ]);

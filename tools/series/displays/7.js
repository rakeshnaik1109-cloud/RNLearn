  var ERAS = [{ name: 'Backlights', color: '#d97706' }, { name: 'Quantum dots', color: '#7c3aed' }, { name: 'Dimming', color: '#0d9488' }];
  var EVENTS = [
    { year: '1981', icon: '🟠', era: 1, sec: 4, title: 'Coloured glass', text: 'Alexei Ekimov sees the colour of tiny crystals in glass change with their size.' },
    { year: '1983', icon: '🧪', era: 1, sec: 4, title: 'Dots in a liquid', text: 'Louis Brus finds the size effect in colloidal crystals and explains it.' },
    { year: '1993', icon: '🔵', era: 0, sec: 1, title: 'Bright blue', text: 'Shuji Nakamura makes bright blue LEDs. Bawendi’s group makes dots of one size.' },
    { year: '1996', icon: '⚪', era: 0, sec: 1, title: 'White LED', text: 'Nichia puts a yellow phosphor on a blue LED.' },
    { year: '2004', icon: '🌗', era: 2, sec: 6, title: 'LED grids', text: 'Seetzen, Whitehead and colleagues show an LCD with a dimmable LED grid behind it.' },
    { year: '2013', icon: '📺', era: 1, sec: 5, title: 'Dots in TVs', text: 'Sony sells TVs with a quantum-dot tube in the backlight.' },
    { year: '2019', icon: '🔲', era: 2, sec: 6, title: 'Mini-LEDs', text: 'TVs with thousands of tiny LEDs in the backlight go on sale.' },
    { year: '2023', icon: '🏅', era: 1, sec: 4, title: 'Nobel Prize', text: 'Bawendi, Brus and Ekimov receive the Nobel Prize in Chemistry.' }
  ];
/* figures */
  function gs(l, c, f) { var s = f / 2.3548; return Math.exp(-0.5 * (l - c) * (l - c) / (s * s)); }
  var LAMPS = [
    ['Fluorescent tube', function (l) { return 0.6 * gs(l, 450, 50) + 0.3 * gs(l, 436, 3) + 1.0 * gs(l, 543, 10) + 0.1 * gs(l, 490, 10) + 1.0 * gs(l, 611, 5) + 0.15 * gs(l, 590, 8); }],
    ['White LED (yellow phosphor)', function (l) { return gs(l, 450, 20) + 0.45 * gs(l, 560, 120); }],
    ['LED with KSF red', function (l) { return gs(l, 450, 20) + 0.45 * gs(l, 535, 55) + 0.8 * gs(l, 631, 6) + 0.25 * gs(l, 613, 5) + 0.3 * gs(l, 647, 5); }],
    ['Quantum-dot film', function (l) { return gs(l, 450, 20) + 0.6 * gs(l, 530, 30) + 0.6 * gs(l, 630, 30); }]];
  var FILT = [function (l) { return 0.92 / (1 + Math.exp(-(l - 600) / 7)) + 0.005; }, function (l) { return 0.85 * Math.exp(-0.5 * Math.pow((l - 530) / 30, 2)) + 0.005; }, function (l) { return 0.9 * Math.exp(-0.5 * Math.pow((l - 450) / 30, 2)) + 0.005; }];

  /* Figure: spectra */
  mk('fig-ds7-spectra', function (q) {
    var li = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, LAMPS.map(function (x) { return x[0]; }), function (i) { li = i; set(i); draw(); }); set(1); var out = readout(q);
    function draw() {
      var S0 = LAMPS[li][1], c = C(), st = (w.clientWidth || q.clientWidth || 700) < 640, A = newSVG(w, q, st ? 600 : 330, 'Backlight spectrum, colour filters and the resulting gamut'), svg = A.svg, fs = A.fs, W = A.W, cols = [RED, GREEN, BLUE];
      var o = { L: 50, R: st ? W - 14 : W * 0.5, T: 14, B: 250, x0: 400, x1: 700, y0: 0, y1: 1.1, xl: 'wavelength (nm)', yl: 'light', xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700']], yt: [[0.5, '0.5'], [1, '1']] }, ax = axes(svg, c, fs, o), m = 0, l;
      for (l = 400; l <= 700; l++) m = Math.max(m, S0(l));
      FILT.forEach(function (F, k) { fplot(svg, ax, o, F, { stroke: cols[k], 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }); });
      rainbow(svg, ax.X, 400, 700, o.B + 2, 5); fplot(svg, ax, o, function (x) { return S0(x) / m; }, { stroke: c.ink, 'stroke-width': 2.2 }, 600);
      var P = FILT.map(function (F) { return xy(spec2xyz(function (x) { return S0(x) * F(x); })); });
      var sz = st ? Math.min(W - 70, 300) : Math.min(W * 0.42, 300), L2 = st ? (W - sz * 0.85) / 2 + 10 : W * 0.55, T2 = st ? 300 : 12, o2 = { L: L2, R: L2 + sz * 0.85, T: T2, B: T2 + sz * 0.95 * 0.9 / 0.85 * 0.85 }, a2 = cieDiagram(svg, c, fs, o2, false);
      triangle(svg, a2, GAMUTS.srgb.p, c.ink, 1.4, '4 3'); triangle(svg, a2, GAMUTS.r2020.p, '#be123c', 1.4, '4 3'); triangle(svg, a2, P, c.ink, 2.6);
      P.forEach(function (p, k) { dot(svg, a2.X(p[0]), a2.Y(p[1]), 4.5, cols[k], '#fff'); });
      var r = triArea(P) / triArea(GAMUTS.r2020.p), r7 = triArea(P) / triArea(GAMUTS.srgb.p);
      out.innerHTML = '<strong>' + LAMPS[li][0] + '</strong>: the three primaries span a triangle with <strong>' + Math.round(100 * r) + '%</strong> of the area of Rec. 2020 and ' + Math.round(100 * r7) + '% of sRGB.<br>' + (li === 1 ? 'The broad yellow hump leaks into both the green and the red filter, so both primaries are pale.' : li === 3 ? 'Narrow bands sit inside each filter, so each primary is almost a pure colour.' : li === 2 ? 'The KSF lines give a deep red; the green is still a fairly broad band.' : 'Narrow phosphor lines, but some mercury blue and extra lines spoil the purity a little.') + NOTE + 'Model spectra and filters, not measurements of a real product. Dashed triangles: sRGB (black) and Rec. 2020 (red).</span>';
    }
    live(draw);
  });

  /* Figure: qd */
  mk('fig-ds7-qd', function (q) {
    var D = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds7-d', 'Diameter', 1.8, 8, 0.1, D, 'nm', function (v) { D = v; draw(); }); var out = readout(q);
    function brus(d) { var R = d / 2, E = 1.74 + 0.376 / (R * R) * (1 / 0.13 + 1 / 0.45) - 1.8 * 1.44 / (10.6 * R); return 1240 / E; }
    function emp(d) { var lo = 430, hi = 680, k; function Dd(l) { return 1.6122e-9 * Math.pow(l, 4) - 2.6575e-6 * Math.pow(l, 3) + 1.6242e-3 * l * l - 0.4277 * l + 41.57; } for (k = 0; k < 40; k++) { var m = (lo + hi) / 2; if (Dd(m) < d) lo = m; else hi = m; } return (lo + hi) / 2 + 12; }
    function draw() {
      var le = emp(D), lb = brus(D), c = C(), S = newSVG(w, q, 270, 'Colour of a quantum dot against its diameter'), svg = S.svg, fs = S.fs, st = S.W < 560, o = { L: 54, R: st ? S.W - 14 : S.W * 0.62, T: 14, B: 220, x0: 1.5, x1: 8.5, y0: 400, y1: 700, xl: 'diameter (nm)', yl: 'colour of the light (nm)', xt: [[2, '2'], [4, '4'], [6, '6'], [8, '8']], yt: [[450, '450'], [550, '550'], [650, '650']] }, ax = axes(svg, c, fs, o), k;
      for (k = 400; k < 700; k += 3) box(svg, o.L - 8, ax.Y(k + 3), 5, ax.Y(k) - ax.Y(k + 3) + 0.5, lamCol(k + 1.5));
      fplot(svg, ax, o, function (d) { return d >= 1.9 ? emp(d) : NaN; }, { stroke: c.ink, 'stroke-width': 2.4 }); fplot(svg, ax, o, brus, { stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '5 3' });
      dot(svg, ax.X(D), ax.Y(le), 6, lamCol(le), c.ink); vleg(svg, [[c.ink, 'measured sizes (Yu et al.)'], [PURPLE, 'Brus formula', '5 3']], o.L + 120, o.T + 8, fs, c.ink2);
      if (!st) { var cx = S.W * 0.81, cy = 110, R = 12 * D, n = Math.round(D * 2.6), i, j; el('circle', { cx: cx, cy: cy, r: R + 10, fill: lamCol(le), opacity: 0.35 }, svg); el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, stroke: c.ink2 }, svg); for (i = -n; i <= n; i++) for (j = -n; j <= n; j++) { var x = cx + i * R / n * 0.95, y = cy + j * R / n * 0.95; if (Math.hypot(x - cx, y - cy) < R - 3) dot(svg, x, y, 1.6, (i + j) % 2 ? '#a16207' : '#64748b'); } txt(svg, cx, cy + 108, 'about ' + Math.round(36.6 * Math.PI / 6 * D * D * D) + ' atoms', { size: fs(10), fill: c.ink2 }); }
      out.innerHTML = 'A cadmium selenide dot <strong>' + D.toFixed(1) + ' nm</strong> across glows at about <strong>' + nm(le) + '</strong> <span style="display:inline-block;width:1.2em;height:0.8em;background:' + lamCol(le) + ';vertical-align:-1px;"></span>. Brus’s simple formula gives ' + nm(lb) + '.' + (D < 3 ? ' Small dots: the formula overestimates the squeeze.' : '') + NOTE + 'Measured curve: the first absorption peak from Yu et al. (2003) plus about 12 nm, the usual shift to emission. The drawing is not to scale; atoms are only hinted at.</span>';
    }
    live(draw);
  });

  /* Figure: dimming */
  mk('fig-ds7-dimming', function (q) {
    var Z = 8, cr = 1, on = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds7-z', 'Zones across the screen', 1, 64, 1, Z, '', function (v) { Z = v; draw(); }); var CR = [1000, 5000], set = buttons(ctr, ['IPS panel 1000:1', 'VA panel 5000:1'], function (i) { cr = i; set(i); draw(); }); set(1); toggles(ctr, ['Local dimming'], [on], function () { on = on ? 0 : 1; draw(); }); var out = readout(q);
    var N = 256, tgt = []; (function () { var r = warm(3), i; for (i = 0; i < N; i++) { var v = 0.00002; if (Math.abs(i - 170) < 10) v = 1; if (i > 214) v = 0.002; tgt.push(v); } [26, 58].forEach(function (k) { tgt[k] = 0.25 + 0.2 * r(); }); })();
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Brightness along one line of a night scene, wanted and shown'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 14, T: 30, B: 230, x0: 0, x1: N, y0: -6, y1: 0.2, xl: 'position across the screen', yl: 'brightness', xt: [], yt: logT(-6, 0) }, S.W), ax = axes(svg, c, fs, o), zw = N / Z, BL = [], i, k;
      for (k = 0; k < Z; k++) { var m = 0; for (i = Math.floor(k * zw); i < Math.floor((k + 1) * zw); i++) m = Math.max(m, tgt[i]); BL.push(on ? m : 1); }
      var bl = [], sp = zw * 0.45; for (i = 0; i < N; i++) { var s = 0, ws = 0; for (k = 0; k < Z; k++) { var d = (i - (k + 0.5) * zw) / Math.max(sp, 0.5), wt = Math.exp(-0.5 * d * d); s += BL[k] * wt; ws += wt; } bl.push(Math.max(s / ws, 1e-6)); }
      var shown = tgt.map(function (t, i) { var tr = clamp(t / bl[i], 1 / CR[cr], 1); return bl[i] * tr; });
      for (k = 0; k < Z; k++) box(svg, ax.X(k * zw) + 1, o.T - 22, Math.max(1, ax.X(zw) - ax.X(0) - 2), 12, css([BL[k], BL[k], BL[k]].map(function (v) { return Math.pow(v, 0.5); })), 1, c.border);
      txt(svg, o.L - 6, o.T - 12, 'zones', { size: fs(9), fill: c.muted, anchor: 'end' });
      poly(svg, tgt.map(function (t, i) { return [i, Math.log10(t)]; }), ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 4 }); poly(svg, shown.map(function (t, i) { return [i, Math.log10(t)]; }), ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2 });
      legend(svg, [[c.faint, 'wanted'], [AMBER, 'shown']], o.L + 8, ax.Y(-5.5), fs, c);
      var halo = shown[185], far = shown[110], pw = BL.reduce(function (a, b) { return a + b; }, 0) / Z;
      out.innerHTML = 'Sky far from the moon: <strong>' + sci(far, 2) + '</strong> of full white (wanted 0.00002). Sky beside the moon, in its zone: <strong>' + sci(halo, 2) + '</strong>' + (halo > 0.0001 ? ', a grey <strong>halo</strong>.' : '.') + (far > 0.0001 ? ' The whole sky looks grey instead of black.' : '') + '<br>The backlight uses <strong>' + Math.round(100 * pw) + '%</strong> of full power.' + NOTE + 'One line of a made-up scene: a bright moon, two stars and a dark landscape on the right. Each zone’s LEDs follow the brightest pixel in the zone; light spreads a little into neighbouring zones. Logarithmic scale.</span>';
    }
    live(draw);
  });

  quiz([
    ['What lit most LCDs before LEDs?', 'Fluorescent tubes', 'Light bulbs', 'Lasers', 'Daylight', 'Cold-cathode fluorescent lamps.'],
    ['How does a white LED make white?', 'A yellow phosphor converts part of the blue light', 'It mixes red, green and blue chips', 'It glows hot', 'With a white filter', 'Blue plus yellow looks white.'],
    ['Why did early LED backlights give duller colours?', 'Their broad yellow light leaked through two colour filters', 'They were too dim', 'They flickered', 'They had no blue', 'Green and red both took slices of the same hump.'],
    ['What makes a quantum dot glow bluer?', 'Being smaller', 'Being larger', 'Being hotter', 'More current', 'A smaller box means higher energy.'],
    ['Why is the light of a batch of quantum dots so pure?', 'All dots have almost the same size', 'They are filtered', 'They are lasers', 'They are very cold', 'Bawendi’s group made uniform dots.'],
    ['What do quantum dots in a “QLED” TV do?', 'Turn blue backlight into red and green', 'Make the whole picture', 'Replace the liquid crystal', 'Filter out blue', 'The picture is still made by an LCD.'],
    ['Why did makers move from cadmium to indium phosphide dots?', 'Cadmium is toxic and restricted', 'Indium is brighter', 'Cadmium is too expensive', 'Cadmium dots are blue only', 'EU rules restrict cadmium.'],
    ['What is local dimming?', 'Dimming the backlight behind dark parts of the picture', 'Dimming the whole screen at night', 'Turning off pixels', 'A cheaper polariser', 'Each zone follows its brightest pixel.'],
    ['What causes a halo around a bright object on a dimmed screen?', 'Its zone must be fully lit, and the LCD leaks', 'The quantum dots', 'The colour filters', 'Reflections in the room', 'A zone is much larger than a pixel.'],
    ['Who shared the 2023 Nobel Prize in Chemistry for quantum dots?', 'Bawendi, Brus and Ekimov', 'Akasaki, Amano and Nakamura', 'Maxwell, Young and Helmholtz', 'Tang, Van Slyke and Forrest', 'For the discovery and synthesis of quantum dots.']
  ]);

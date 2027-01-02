  var ERAS = [{ name: 'Blood in the spectrum', color: '#dc2626' }, { name: 'Light in the body', color: '#d97706' }, { name: 'For everybody?', color: '#0d9488' }];
  var EVENTS = [
    { year: '1862', icon: '🩸', era: 0, sec: 3, title: 'Two dark bands', text: 'Felix Hoppe-Seyler sees two dark bands in the spectrum of light that has passed through blood.' },
    { year: '1864', icon: '🌬️', era: 0, sec: 3, title: 'Oxygen changes the colour', text: 'George Stokes takes away the oxygen and gives it back. The colour changes each time.' },
    { year: '1942', icon: '✈️', era: 1, sec: 3, title: 'A clip on the ear', text: 'Glenn Millikan builds a device that warns pilots of a lack of oxygen.' },
    { year: '1977', icon: '🧠', era: 1, sec: 4, title: 'Through the window', text: 'Frans Jöbsis shines near-infrared light through a head and sees blood and oxygen change.' },
    { year: '1996', icon: '💙', era: 1, sec: 6, title: 'Why are veins blue?', text: 'Alwin Kienle and colleagues measure and calculate an everyday puzzle.' },
    { year: '2013', icon: '📈', era: 1, sec: 4, title: 'All values in one place', text: 'Steven Jacques collects absorption and scattering of the tissues of the body.' },
    { year: '2020', icon: '⚖️', era: 2, sec: 5, title: 'Not the same for everybody', text: 'A study shows that finger clips miss a lack of oxygen more often in Black patients.' }
  ];
/* figures */
  /* Figure: spectra */
  mk('fig-bt2-spectra', function (q) {
    fig(q, 'bt2-spectra', { l: 660, on: [1, 1, 1, 1] }, [['t', 'on', ['Blood with oxygen', 'Blood without', 'Melanin grains', 'Water']], ['s', 'l', 'Wavelength', 400, 1700, 10, 'nm']], function (s, out) {
      var h = chart(s, 310, 'Absorption of blood, melanin and water', { x0: 400, x1: 1700, y0: -3, y1: 4, xt: [400, 700, 1000, 1300, 1600].map(function (v) { return [v, whole(v)]; }), yt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1,000']], xl: 'wavelength, nm', yl: 'swallowed, per cm' });
      box(h.g, h.ax.X(650), h.o.T, h.ax.X(950) - h.ax.X(650), h.o.B - h.o.T, GREEN, 0.12); txt(h.svg, h.ax.X(800), h.o.T + 13, 'window', { size: h.fs(11), fill: GREEN, weight: 700 }); for (var l = 400; l < 700; l += 10) box(h.svg, h.ax.X(l), h.o.B - 6, h.ax.X(l + 10) - h.ax.X(l) + 0.5, 6, wcol(l + 5));
      var F = [function (l) { return aBlood(l, 1); }, function (l) { return aBlood(l, 0); }, aMel, aWater], K = [RED, BLUE, '#92400e', TEAL]; F.forEach(function (f, i) { if (!s.on[i]) return; var P = []; for (var l = 400; l <= (i < 2 ? 1000 : 1700); l += 4) P.push([l, Math.log10(f(l))]); pts(h, P, K[i], 2.8); }); vline(h.svg, h.ax, h.o, s.l, h.c.ink); F.forEach(function (f, i) { if (s.on[i] && (i > 1 || s.l <= 1000)) mark(h, s.l, Math.log10(f(s.l)), K[i], 5); });
      var a = aBlood(s.l, 1), b = aBlood(s.l, 0), L = s.l < 400 ? '' : s.l < 600 ? 'Here blood swallows almost everything. Light stays near the surface.' : s.l < 650 ? 'At the edge: blood with oxygen is already clear, blood without it still swallows a lot.' : s.l <= 950 ? 'Inside the window. ' + (Math.abs(a / b - 1) < 0.15 ? 'Here both kinds of blood swallow the same.' : a < b ? 'Blood without oxygen swallows ' + p2(b / a) + ' times as much.' : 'Blood with oxygen swallows ' + p2(a / b) + ' times as much.') : s.l < 1150 ? 'Water begins to swallow. Around 1,100 there is a second, smaller gap.' : s.l > 1600 ? 'A third small gap between two bands of water.' : 'Water swallows too much for a deep look.';
      say(out, '<strong>' + whole(s.l) + ' nm:</strong> ' + (s.l <= 1000 ? 'blood with oxygen ' + p2(a) + ', without ' + p2(b) + ', ' : '') + 'melanin grains ' + p2(aMel(s.l)) + ', water ' + p2(aWater(s.l)) + ' per cm.<br>' + L, 'Red: with oxygen. Blue: without. Brown: melanin grains. Teal: water. Whole blood with 150 g haemoglobin per litre. Blood is shown up to 1,000 nm.');
    });
  });

  /* Figure: depth */
  mk('fig-bt2-depth', function (q) {
    var T = ['skin', 'brain', 'breast'], N = ['Skin', 'Brain', 'Breast'];
    fig(q, 'bt2-depth', { t: 1, l: 800 }, [['p', 't', N], ['s', 'l', 'Wavelength', 450, 1000, 10, 'nm']], function (s, out) {
      var t = T[s.t], k = function (l) { return 10 / fade(aTis(t, l), sTis(t, l)); }, d = k(s.l), mx = 1; for (var l = 450; l <= 1000; l += 10) mx = Math.max(mx, k(l)); var top = Math.ceil(mx / 2) * 2, h = two(s, 270, 'Light against depth and depth against colour', { x0: 0, x1: 40, y0: -6, y1: 0, yt: [[0, '100%'], [-2, '1%'], [-4, '0.01%'], [-6, '1 in 10⁶']], xl: 'depth, mm', yl: 'light left' }, { x0: 450, x1: 1000, y0: 0, y1: top, xt: [500, 700, 900].map(function (v) { return [v, v]; }), xl: 'wavelength, nm', yl: 'falls to ⅓ in, mm' });
      crv(h.A, function (x) { return -x / d / Math.LN10; }, BLUE, 3); box(h.B.g, h.B.ax.X(650), h.B.o.T, h.B.ax.X(950) - h.B.ax.X(650), h.B.o.B - h.B.o.T, GREEN, 0.12); var P = []; for (l = 450; l <= 1000; l += 5) P.push([l, k(l)]); pts(h.B, P, AMBER, 3); mark(h.B, s.l, d, RED);
      say(out, N[s.t] + ' at ' + s.l + ' nm: every <strong>' + num(d, 1) + ' mm</strong> the light falls to about a third. At 1 cm deep ' + (Math.exp(-10 / d) < 1e-6 ? 'less than a millionth is' : Math.exp(-10 / d) < 1e-3 ? 'one part in ' + whole(Number((Math.exp(10 / d)).toPrecision(2))) + ' is' : p2(100 * Math.exp(-10 / d)) + '% is') + ' left.<br>' + (d < 0.7 ? 'This light only sees the surface.' : d < 2.2 ? 'A few millimetres, no more.' : 'Deep enough to look a centimetre or more inside.'), 'Typical values: 1% blood in skin and breast, 4% in the brain. The law holds a little below the surface.');
    });
  });

  /* Figure: skin */
  mk('fig-bt2-skin', function (q) {
    fig(q, 'bt2-skin', { f: 6 }, [['s', 'f', 'Melanin in the outer layer', 1, 40, 1, '%']], function (s, out) {
      var L = [[450, 'blue'], [525, 'green'], [660, 'red'], [940, 'infrared']], t = function (l) { return Math.exp(-2 * aMel(l) * s.f / 100 * 0.006); }, h = chart(s, 270, 'Share of light left after two passes through the outer layer', { x0: 0, x1: 4.7, y0: 0, y1: 1.1, xt: L.map(function (l, i) { return [i + 0.5, l[0] + ' nm']; }), yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), yl: 'comes back' }, 620);
      L.forEach(function (l, i) { var y = t(l[0]), w = h.ax.X(1) - h.ax.X(0); box(h.g, h.ax.X(i) + w * 0.18, h.ax.Y(y), w * 0.64, h.o.B - h.ax.Y(y), i === 3 ? '#7f1d1d' : wcol(l[0]), 0.85); txt(h.svg, h.ax.X(i + 0.5), h.ax.Y(y) - 7, Math.round(100 * y) + '%', { size: h.fs(12), weight: 700, fill: h.c.ink }); });
      var c = function (l) { return 0.72 * back(aTis('skin', l), sTis('skin', l)) * t(l) + 0.02; }; box(h.svg, h.ax.X(4.05), h.o.T + 20, h.ax.X(0.6) - h.ax.X(0), 46, rgb(1.15 * c(610), 1.15 * c(545), 1.25 * c(460)), 1, h.c.muted);
      say(out, 'Of red light <strong>' + Math.round(100 * t(660)) + '%</strong> survives both passes, of infrared <strong>' + Math.round(100 * t(940)) + '%</strong>, of blue ' + Math.round(100 * t(450)) + '%.<br>' + (s.f < 8 ? 'Light skin: the layer hardly disturbs.' : s.f < 18 ? 'Blue and green already suffer badly, red only a little.' : 'The red signal is much weaker than the infrared one. A device that was only tested on light skin can now show wrong values.'), 'Outer layer 0.06 mm thick. The patch on the right shows roughly the skin colour that results.');
    });
  });

  /* Figure: vein */
  mk('fig-bt2-vein', function (q) {
    fig(q, 'bt2-vein', { d: 1 }, [['s', 'd', 'Depth of the vein', 0.1, 3, 0.1, 'mm']], function (s, out) {
      var L = [610, 540, 450], a = function (l) { return 0.006 * aBlood(l, 0.65) + 0.65 * aWater(l); }, R0 = function (l) { return back(a(l), sTis('skin', l)) * Math.exp(-2 * aMel(l) * 0.03 * 0.006); }, R = function (l) { return R0(l) * (1 - (1 - Math.exp(-aBlood(l, 0.5) * 0.25)) * Math.exp(-2 * s.d / 10 * fade(a(l), sTis('skin', l)))); }, n = L.map(R0), v = L.map(R), u = 0.78 / n[0], h = two(s, 260, 'Skin with a vein, and how much light comes back', null, { x0: 0, x1: 3, y0: 0, y1: 1, xt: [[0.5, 'red'], [1.5, 'green'], [2.5, 'blue']], yt: [0, 0.5, 1].map(function (x) { return [x, 100 * x + '%']; }), yl: 'comes back' }), o = h.A.o, x = o.L - 30, w = o.R - x, y = o.T, hh = (o.B - o.T) * 0.55, f = function (k) { return rgb(u * k[0], u * k[1], u * k[2]); };
      box(h.svg, x, y, w, hh, f(n)); for (var i = -12; i <= 12; i++) { var e = Math.exp(-i * i / 50); box(h.svg, x + w / 2 + i * 2 - 1.2, y, 2.6, hh, f(n.map(function (q, j) { return q + (v[j] - q) * e; }))); } txt(h.svg, x + 6, y + 15, 'from above', { size: h.fs(10.5), fill: '#1f2937', anchor: 'start' }); var y2 = y + hh + 10, h2 = o.B + 40 - y2; box(h.svg, x, y2, w, h2, '#f5c9a8'); dot(h.svg, x + w / 2, y2 + 14 + s.d * (h2 - 34) / 3, 11, '#6b1230'); txt(h.svg, x + 6, y2 + 15, 'cut open', { size: h.fs(10.5), fill: '#1f2937', anchor: 'start' });
      L.forEach(function (l, i) { var X = h.B.ax.X, w1 = X(1) - X(0), c = [RED, GREEN, BLUE][i]; [[n[i], 0.14, 0.35], [v[i], 0.52, 0.9]].forEach(function (k) { box(h.B.g, X(i) + w1 * k[1], h.B.ax.Y(k[0]), w1 * 0.34, h.B.o.B - h.B.ax.Y(k[0]), c, k[2]); }); }); txt(h.svg, h.B.o.L + 8, h.B.o.T + 10, 'pale: beside the vein, strong: above it', { size: h.fs(9.5), fill: h.c.ink2, anchor: 'start' });
      var lr = 100 * (1 - v[0] / n[0]), lb = 100 * (1 - v[2] / n[2]);
      say(out, 'Above the vein <strong>' + Math.round(lr) + '%</strong> of the red light is missing and <strong>' + Math.round(lb) + '%</strong> of the blue.<br>' + (lb > 25 ? 'So near the surface blue and green are missing as well: the vessel looks reddish or violet.' : lr > 12 ? 'Red is missing, blue is not. Beside the warm colour of the skin the line looks bluish.' : 'Too deep: hardly any difference is left to see.') + ' In both places more red than blue comes back.', 'Simplified model with three colours. The effect of depth is an estimate, not a full calculation.');
    });
  });

  quiz([
    ['Which substances swallow most light in the body?', 'Haemoglobin, melanin and water', 'Protein and sugar', 'Fat and bone', 'Salt and air', 'Protein and sugar hardly touch visible light.'],
    ['Where is the optical window?', 'At about 650 to 950 nanometres', 'At 400 to 500', 'At 1,400 to 1,500', 'Between the ribs', 'There neither blood nor water swallows much.'],
    ['What closes the window on the long side?', 'Water', 'Blood', 'Melanin', 'Bone', 'From about 950 nanometres on.'],
    ['What happens at 800 nanometres?', 'Blood with and without oxygen swallow the same', 'Light turns round', 'Water is black', 'Nothing gets through', 'The two curves cross there.'],
    ['On what does the depth of light depend?', 'On absorption and scattering together', 'Only on absorption', 'Only on the lamp', 'On the time of day', 'Wandering makes the path longer.'],
    ['Where does melanin sit?', 'In the outermost layer of skin', 'In the blood', 'In the bones', 'In the muscles', 'A layer about a twentieth of a millimetre thick.'],
    ['Why does melanin count twice in a measurement?', 'Light has to go in and out again', 'There are two kinds', 'Devices have two lamps', 'It does not', 'The losses multiply.'],
    ['What did the study of 2020 show?', 'Finger clips miss a lack of oxygen more often in Black patients', 'Finger clips are useless', 'Blood is blue', 'Light damages skin', 'Devices must be tested on everybody.'],
    ['Why do veins look blue?', 'Above them red light is missing, and the eye compares', 'The blood is blue', 'The wall of the vein is blue', 'Oxygen is blue', 'Blue light does not even get down to them.'],
    ['What can happen to swallowed light?', 'It becomes heat, a glow or chemistry', 'It disappears', 'It turns into sound only', 'It stays stored forever', 'All three are used in medicine.']
  ]);

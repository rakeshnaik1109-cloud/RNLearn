  var ERAS = [{ name: 'E-paper', color: '#64748b' }, { name: 'MicroLED', color: '#2563eb' }, { name: 'Headsets', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1973', icon: '🧪', era: 0, sec: 3, title: 'Moving pigments', text: 'Ota and colleagues at Matsushita show an electrophoretic display.' },
    { year: '1977', icon: '⚫', era: 0, sec: 3, title: 'Gyricon', text: 'Sheridon’s rotating balls at Xerox PARC.' },
    { year: '1997', icon: '💊', era: 0, sec: 3, title: 'Microcapsules', text: 'Jacobson’s group seals the ink into capsules; E Ink is founded.' },
    { year: '2001', icon: '🔹', era: 1, sec: 4, title: 'MicroLED displays', text: 'Jiang and Lin build microdisplays from tiny gallium nitride LEDs.' },
    { year: '2007', icon: '📚', era: 0, sec: 3, title: 'Kindle', text: 'An e-reader with E Ink becomes a bestseller.' },
    { year: '2012', icon: '📺', era: 1, sec: 4, title: 'Crystal LED', text: 'Sony shows a 55-inch microLED TV.' },
    { year: '2018', icon: '🧱', era: 1, sec: 4, title: 'The Wall', text: 'Samsung shows a 146-inch modular microLED screen.' },
    { year: '2024', icon: '🥽', era: 2, sec: 6, title: 'Micro-OLED headset', text: 'A headset with 23 million pixels on two tiny OLED-on-silicon screens.' }
  ];
/* figures */
  /* Figure: ink */
  mk('fig-ds11-ink', function (q) {
    var V = 15, d = 30, white = 1, pos = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds11-v', 'Voltage', 5, 30, 1, V, 'V', function (x) { V = x; draw(); }); sld(ctr, 'ds11-d', 'Capsule size', 10, 60, 1, d, 'µm', function (x) { d = x; draw(); }); acts(ctr, ['Switch to black', 'Switch to white'], function (i) { var tgt = i ? 1 : 0; if (tgt === white) return; white = tgt; var T = time(), from = pos; motion(Math.min(4, T * 2 + 0.2), function (t) { pos = from + (white - from) * clamp(t / (T * 2), 0, 1); draw(); }); }); var out = readout(q);
    var r = warm(4), PT = []; for (var i = 0; i < 70; i++) PT.push([r(), r(), i % 2]);
    function time() { return d * d * 1e-12 / (2e-10 * V); }
    function draw() {
      var c = C(), S = newSVG(w, q, 220, 'A microcapsule with black and white particles'), svg = S.svg, fs = S.fs, R = 80, cx = S.W / 2, cy = 110, T = time();
      line(svg, cx - 140, cy - R - 12, cx + 140, cy - R - 12, '#94a3b8', 4); line(svg, cx - 140, cy + R + 12, cx + 140, cy + R + 12, '#94a3b8', 4); txt(svg, cx - 146, cy - R - 8, 'viewer side', { size: fs(9.5), fill: c.muted, anchor: 'end' });
      el('circle', { cx: cx, cy: cy, r: R, fill: '#e2e8f0', 'fill-opacity': 0.5, stroke: c.ink2 }, svg);
      PT.forEach(function (p) { var top = p[2] ? pos : 1 - pos, yy = cy - R * 0.8 + (1 - top) * R * 1.6 * 0.82 + p[1] * R * 0.3, xx = cx - R * 0.8 + p[0] * R * 1.6; if (Math.hypot(xx - cx, yy - cy) < R - 6) dot(svg, xx, yy, 5, p[2] ? '#f8fafc' : '#111827', '#64748b'); });
      out.innerHTML = 'The page looks <strong>' + (pos > 0.5 ? 'white' : 'black') + '</strong>. At ' + V + ' V across ' + d + ' µm the particles need about <strong>' + Math.round(1000 * T) + ' ms</strong> to cross. Halving the capsule makes it four times faster.<br>Once there, they <strong>stay</strong>: no power is needed to keep the picture.' + NOTE + 'Crossing time = d²/(μV) with an effective mobility μ = 2 × 10⁻¹⁰ m²/(V·s), chosen to match real switching times. The animation runs slower than real time.</span>';
    }
    live(draw);
  });

  /* Figure: size */
  mk('fig-ds11-size', function (q) {
    var ld = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds11-s', 'Size of the LED', 0, 2.5, 0.01, ld, '', function (x) { ld = x; draw(); }); var out = readout(q);
    var M = [['blue/green (gallium nitride)', 3e3, BLUE], ['red (aluminium gallium indium phosphide)', 3e4, RED]], A = 1e7, B = 1e-11, Cc = 1e-30, n = 2e18;
    function iqe(dum, s) { var d = dum * 1e-4, a = A + 4 * s / d; return B * n * n / (a * n + B * n * n + Cc * n * n * n); }
    function draw() {
      var d = Math.pow(10, ld), c = C(), S = newSVG(w, q, 250, 'Efficiency of an LED against its size'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 14, B: 200, x0: 0, x1: 2.5, y0: 0, y1: 0.7, xl: 'width of the LED (µm, logarithmic)', yl: 'share turned into light', xt: [[0, '1'], [1, '10'], [2, '100']], yt: [[0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6']] }, S.W), ax = axes(svg, c, fs, o);
      M.forEach(function (m) { fplot(svg, ax, o, function (x) { return iqe(Math.pow(10, x), m[1]); }, { stroke: m[2], 'stroke-width': 2.4 }); dot(svg, ax.X(ld), ax.Y(iqe(d, m[1])), 5, m[2], c.surface); });
      vline(svg, ax, o, ld, c.muted); setVal(ctr, 'ds11-s', p2(d) + ' µm');
      out.innerHTML = 'At <strong>' + p2(d) + ' µm</strong>: blue/green keeps <strong>' + Math.round(100 * iqe(d, M[0][1])) + '%</strong>, red <strong>' + Math.round(100 * iqe(d, M[1][1])) + '%</strong> of electron–hole pairs as light inside the chip.' + (d < 10 ? ' Phone and watch pixels need chips this small.' : '') + NOTE + 'Illustrative ABC model with sidewall losses 4s/d: typical textbook coefficients, and surface recombination velocities of about 10³ cm/s for gallium nitride and 3 × 10⁴ cm/s for the phosphide. Real chips can be improved with surface treatments.</span>';
    }
    live(draw);
  });

  /* Figure: transfer */
  mk('fig-ds11-transfer', function (q) {
    var SCR = [['Watch', 450 * 450], ['Phone', 2556 * 1179], ['4K TV', 3840 * 2160], ['8K TV', 7680 * 4320]], si = 2, MET = [['One at a time', 2e4], ['Stamp', 3.6e6], ['Laser', 1e8]], mi = 1, ly = 5, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, SCR.map(function (s) { return s[0]; }), function (i) { si = i; set(i); draw(); }); set(2); var set2 = buttons(ctr, MET.map(function (m) { return m[0]; }), function (i) { mi = i; set2(i); draw(); }); set2(1); sld(ctr, 'ds11-y', 'Chips that work', 2, 7, 0.1, ly, '', function (x) { ly = x; draw(); }); var out = readout(q);
    function draw() {
      var N = SCR[si][1] * 3, y = 1 - Math.pow(10, -ly), dead = N * (1 - y), hrs = N / MET[mi][1], c = C(), S = newSVG(w, q, 200, 'Dead subpixels on a microLED screen'), svg = S.svg, fs = S.fs, ww = Math.min(S.W - 40, 400), hh = ww * 9 / 16 * 0.8, x0 = (S.W - ww) / 2, r = warm(si * 31 + Math.round(ly * 10)), k;
      setVal(ctr, 'ds11-y', (100 * y).toFixed(Math.min(7, Math.ceil(ly))).replace(/0+$/, '') + '%');
      box(svg, x0, 10, ww, hh, '#1e293b', 1, c.border); var shown = Math.min(2000, Math.round(dead)); for (k = 0; k < shown; k++) dot(svg, x0 + r() * ww, 10 + r() * hh, 1.6, '#f87171');
      txt(svg, S.W / 2, 10 + hh + 18, 'red dots: dead subpixels' + (dead > 2000 ? ' (only 2,000 drawn)' : ''), { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'A ' + SCR[si][0] + ' needs <strong>' + Math.round(N).toLocaleString('en-GB') + '</strong> chips. With ' + (100 * y).toFixed(Math.min(7, Math.ceil(ly))).replace(/0+$/, '') + '% working, about <strong>' + Math.round(dead).toLocaleString('en-GB') + '</strong> are dead and must be found and replaced.<br>Placing them ' + MET[mi][0].toLowerCase() + ' takes about <strong>' + (hrs < 1 ? Math.round(hrs * 60) + ' minutes' : hrs < 48 ? p2(hrs) + ' hours' : p2(hrs / 24) + ' days') + '</strong>.' + NOTE + 'Rough placing rates: 20,000 chips an hour for a pick-and-place machine, 3.6 million for a stamp that moves 10,000 every 10 seconds, 100 million for laser transfer.</span>';
    }
    live(draw);
  });

  /* Figure: vac */
  mk('fig-ds11-vac', function (q) {
    var dv = 0.4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds11-o', 'Distance of the virtual object', 0.2, 5, 0.05, dv, 'm', function (x) { dv = x; draw(); }); var out = readout(q), df = 1.5;
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Eyes pointing at a near object while focusing at the screen distance'), svg = S.svg, fs = S.fs, x0 = 40, x1 = S.W - 30, Xm = function (m) { return x0 + (x1 - x0) * m / 5.2; }, ey = [80, 140], cy = 110, mis = 1 / dv - 1 / df, col = Math.abs(mis) <= 0.5 ? GREEN : Math.abs(mis) <= 1 ? AMBER : RED;
      ey.forEach(function (y) { el('circle', { cx: Xm(0), cy: y, r: 12, fill: '#fff', stroke: c.ink2, 'stroke-width': 2 }, svg); line(svg, Xm(0), y, Xm(dv), cy, BLUE, 2); });
      dot(svg, Xm(dv), cy, 7, BLUE, c.surface); txt(svg, Xm(dv), cy - 14, 'virtual object', { size: fs(9.5), fill: BLUE });
      line(svg, Xm(df), 40, Xm(df), 180, PURPLE, 2, '5 3'); txt(svg, Xm(df), 196, 'focus of the headset', { size: fs(9.5), fill: PURPLE });
      [0, 1, 2, 3, 4, 5].forEach(function (m) { txt(svg, Xm(m), 222, m + ' m', { size: fs(9), fill: c.muted }); });
      out.innerHTML = 'The eyes point at <strong>' + p2(dv) + ' m</strong> but must focus at ' + df + ' m. The mismatch is <strong>' + p2(Math.abs(mis)) + ' dioptres</strong>: ' + (Math.abs(mis) <= 0.5 ? 'inside the zone of comfort.' : Math.abs(mis) <= 1 ? 'near the edge of comfort; long viewing may tire the eyes.' : 'well outside the zone of comfort; most people find this tiring.') + NOTE + 'Dioptres are 1/metres. A focus distance of 1.5 m is typical of headsets. The comfort zone of about ±0.5 D is from Shibata et al. (2011).</span>';
      void col;
    }
    live(draw);
  });

  quiz([
    ['Why does e-paper need no power to keep a picture?', 'Its particles stay where they are without a voltage', 'It has a battery in each pixel', 'It is printed ink', 'It uses sunlight', 'It is bistable.'],
    ['What did Jacobson’s group add to electrophoretic displays in 1997?', 'Microcapsules that hold the particles', 'Colour filters', 'A backlight', 'Transistors', 'The capsules stop the particles clumping.'],
    ['Why is e-paper easy to read in sunshine?', 'It reflects light like paper', 'It is very bright', 'It has a polariser', 'It uses quantum dots', 'More light makes it look better.'],
    ['Why is e-paper too slow for video?', 'Particles take hundreds of milliseconds to move through liquid', 'It has too few pixels', 'It needs too much power', 'It cannot show black', 'Switching time grows with the gap squared.'],
    ['What is a microLED screen?', 'A screen whose every subpixel is a tiny crystal LED', 'An LCD with a mini-LED backlight', 'An OLED', 'A projector', 'No liquid crystal at all.'],
    ['Why do very small LEDs lose efficiency?', 'Their sidewalls waste a larger share of electrons and holes', 'They get too cold', 'They are too bright', 'Small crystals are blue', 'The perimeter-to-area ratio grows.'],
    ['Which colour of microLED suffers most when small?', 'Red', 'Blue', 'Green', 'White', 'Phosphide red LEDs lose most at their edges.'],
    ['About how many chips does a 4K microLED screen need?', 'About 25 million', 'About 8 thousand', 'About 1 billion', 'About 100', '3840 × 2160 × 3.'],
    ['What is the vergence–accommodation conflict?', 'The eyes point at one distance but must focus at another', 'Two screens showing different colours', 'A delay in the picture', 'Reflections in the lens', 'It can make headsets tiring.'],
    ['What do all the screens in this series have in common?', 'They fool the eye with three colours', 'They use liquid crystals', 'They use electrons in a vacuum', 'They need a backlight', 'As Maxwell did in 1861.']
  ]);

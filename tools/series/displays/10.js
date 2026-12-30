  var ERAS = [{ name: 'Motion', color: '#2563eb' }, { name: 'Flicker', color: '#d97706' }, { name: 'Brightness', color: '#dc2626' }];
  var EVENTS = [
    { year: '1912', icon: '🧠', era: 0, sec: 1, title: 'Apparent motion', text: 'Max Wertheimer shows that the brain sees motion between two still flashes.' },
    { year: '1929', icon: '🎞️', era: 0, sec: 1, title: '24 frames', text: 'Sound films settle on 24 frames a second, each flashed two or three times.' },
    { year: '1953', icon: '📺', era: 0, sec: 4, title: '3:2 pulldown', text: 'Films are fitted to 60 Hz television by repeating frames three and two times.' },
    { year: '2001', icon: '🌫️', era: 0, sec: 3, title: 'Hold blur explained', text: 'Engineers show that holding frames, not slow pixels, blurs motion on LCDs.' },
    { year: '2013', icon: '📈', era: 2, sec: 6, title: 'PQ', text: 'Dolby derives a curve for brightness from the limits of the eye.' },
    { year: '2014', icon: '📏', era: 2, sec: 6, title: 'ST 2084', text: 'SMPTE standardises the PQ curve up to 10,000 nits.' },
    { year: '2015', icon: '💡', era: 1, sec: 5, title: 'IEEE 1789', text: 'Recommendations for safe flicker of LED lighting are published.' },
    { year: '2016', icon: '🌅', era: 2, sec: 6, title: 'BT.2100', text: 'The ITU combines PQ, Hybrid Log-Gamma and wide colours for HDR television.' }
  ];
/* figures */
  /* Figure: blur */
  mk('fig-ds10-blur', function (q) {
    var v = 960, hz = 60, duty = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds10-v', 'Speed of the object', 0, 2400, 60, v, 'px/s', function (x) { v = x; draw(); }); var R = [60, 120, 240], set = buttons(ctr, R.map(function (r) { return r + ' Hz'; }), function (i) { hz = R[i]; set(i); draw(); }); set(0); sld(ctr, 'ds10-d', 'Time each frame is lit', 10, 100, 5, duty, '%', function (x) { duty = x; draw(); }); var out = readout(q);
    function draw() {
      var bw = v / hz * duty / 100, c = C(), S = newSVG(w, q, 200, 'A moving sign as seen by an eye that follows it'), svg = S.svg, fs = S.fs, x0 = S.W / 2 - 110, n = Math.max(1, Math.min(40, Math.round(bw / 1.5))), k;
      [['still', 40], ['moving, as your eye sees it', 120]].forEach(function (r, j) {
        txt(svg, S.W / 2, r[1] - 32, r[0], { size: fs(10), fill: c.muted });
        var g = el('g', {}, svg), m = j ? n : 1;
        for (k = 0; k < m; k++) { var dx = j ? (k / Math.max(1, m - 1) - 0.5) * bw : 0; var gg = el('g', { transform: 'translate(' + dx.toFixed(1) + ',0)', opacity: (1 / m * (j ? 1.6 : 1)).toFixed(3) }, g); box(gg, x0, r[1] - 22, 220, 44, '#facc15'); txt(gg, x0 + 110, r[1] + 8, 'RNLearn', { size: 26, weight: 800, fill: '#111827' }); }
      });
      out.innerHTML = 'Each frame stays lit for ' + p2(1000 / hz * duty / 100) + ' ms. In that time a following eye moves <strong>' + p2(bw) + ' pixels</strong>, and that is how wide the blur is. ' + (duty < 50 ? 'The screen is ' + Math.round(100 - duty) + '% dimmer unless the light is driven harder.' : '') + NOTE + 'One pixel here equals one pixel of a typical screen. A CRT lit each spot for about a millisecond, which is like 6% at 60 Hz.</span>';
    }
    live(draw);
  });

  /* Figure: pull */
  mk('fig-ds10-pull', function (q) {
    var mode = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['3:2 pulldown on 60 Hz', '5:5 on 120 Hz', 'Invented frames'], function (i) { mode = i; set(i); draw(); }); set(0); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Position of a panning shot against time'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 14, B: 200, x0: 0, x1: 250, y0: 0, y1: 6, xl: 'time (ms)', yl: 'film frame shown', xt: [[0, '0'], [50, '50'], [100, '100'], [150, '150'], [200, '200'], [250, '250']], yt: [[0, '0'], [2, '2'], [4, '4'], [6, '6']] }, S.W), ax = axes(svg, c, fs, o), P = [], t, i;
      poly(svg, [[0, 0], [250, 6]], ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
      if (mode === 0) { var seq = [], f = 0; for (i = 0; i < 16; i++) { seq.push(f); if ((f % 2 === 0 && seq.filter(function (x) { return x === f; }).length === 3) || (f % 2 === 1 && seq.filter(function (x) { return x === f; }).length === 2)) f++; } seq.forEach(function (fr, k) { P.push([k * 1000 / 60, fr], [(k + 1) * 1000 / 60, fr]); }); }
      if (mode === 1) for (i = 0; i < 30; i++) { var fr2 = Math.floor(i / 5); P.push([i * 1000 / 120, fr2], [(i + 1) * 1000 / 120, fr2]); }
      if (mode === 2) for (i = 0; i < 15; i++) { var x = i * 24 / 60; P.push([i * 1000 / 60, x], [(i + 1) * 1000 / 60, x]); }
      poly(svg, P.filter(function (p) { return p[0] <= 250; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 });
      out.innerHTML = ['Frames are shown for <strong>50 ms, 33 ms, 50 ms, 33 ms</strong>: the steps of the pan are uneven, which the eye sees as judder.', 'Each film frame is shown five times, <strong>41.7 ms</strong> each: even steps, the same as in the cinema.', 'The TV invents in-between pictures: smooth steps of <strong>16.7 ms</strong>. Motion looks fluid, but many people find that films lose their look.'][mode] + NOTE + 'The dashed line is the true, smooth motion of the camera. Film frames are numbered on the left.</span>';
    }
    live(draw);
  });

  /* Figure: pwm */
  mk('fig-ds10-pwm', function (q) {
    var lf = Math.log10(240), duty = 30, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds10-f', 'Switching frequency', 1.78, 3.7, 0.01, lf, '', function (x) { lf = x; draw(); }); sld(ctr, 'ds10-u', 'Brightness (time on)', 5, 100, 5, duty, '%', function (x) { duty = x; draw(); }); var out = readout(q);
    function draw() {
      var f = Math.pow(10, lf), c = C(), S = newSVG(w, q, 260, 'Light of a screen dimmed by switching, and the trail it leaves during an eye movement'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 14, B: 120, x0: 0, x1: 20, y0: 0, y1: 1.1, xl: 'time (ms)', yl: 'light', xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], yt: [[0, '0'], [1, '1']] }, S.W), ax = axes(svg, c, fs, o), P = [], t, per = 1000 / f;
      setVal(ctr, 'ds10-f', Math.round(f) + ' Hz');
      for (t = 0; t <= 20; t += Math.min(per / 40, 0.01)) P.push([t, ((t % per) / per) < duty / 100 ? 1 : 0]); poly(clipG(svg, o.L, o.T - 2, o.R - o.L, o.B - o.T + 4), P, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 1.6 });
      var y = 200, x0 = o.L, x1 = o.R, n = Math.round(f * 0.02), k; box(svg, x0, y - 18, x1 - x0, 36, '#0b1020');
      if (duty >= 100) box(svg, x0, y - 3, x1 - x0, 6, '#fde68a'); else for (k = 0; k < Math.min(n, 400); k++) { var a = x0 + (x1 - x0) * k / n, b = a + (x1 - x0) / n * duty / 100; box(svg, a, y - 3, Math.max(0.8, b - a), 6, '#fde68a'); }
      txt(svg, (x0 + x1) / 2, y + 34, 'a small light painted across the retina in a 20 ms eye jump', { size: fs(9.5), fill: c.muted });
      var mod = duty >= 100 ? 0 : 100, low = f < 90 ? 0.025 * f : f <= 1250 ? 0.08 * f : Infinity;
      out.innerHTML = 'At <strong>' + Math.round(f) + ' Hz</strong> the light is on ' + duty + '% of each cycle. ' + (mod === 0 ? 'No switching at all: no flicker.' : 'During a quick eye movement it leaves <strong>' + n + ' separate images</strong> instead of a smooth streak. ' + (mod <= low ? 'IEEE 1789 rates full on–off switching at this frequency as low risk.' : 'IEEE 1789 recommends at most ' + p2(low) + '% modulation here, so full on–off switching is above its low-risk limit.')) + NOTE + 'Simplified: real screens may also dim partly by current. IEEE 1789-2015 low-risk limits: 0.025 × f % below 90 Hz, 0.08 × f % up to 1250 Hz, none above.</span>';
    }
    live(draw);
  });

  /* Figure: pq */
  mk('fig-ds10-pq', function (q) {
    var bits = 10, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['8 bits', '10 bits', '12 bits'], function (i) { bits = [8, 10, 12][i]; set(i); draw(); }); set(1); var out = readout(q);
    var m1 = 2610 / 16384, m2 = 2523 / 4096 * 128, c1 = 3424 / 4096, c2 = 2413 / 4096 * 32, c3 = 2392 / 4096 * 32;
    function pqL(e) { var p = Math.pow(e, 1 / m2); return 10000 * Math.pow(Math.max(p - c1, 0) / (c2 - c3 * p), 1 / m1); }
    function gL(e, peak) { return peak * Math.pow(e, 2.4); }
    function draw() {
      var n = Math.pow(2, bits) - 1, c = C(), S = newSVG(w, q, 290, 'Size of brightness steps against brightness for two coding curves'), svg = S.svg, fs = S.fs, o = wide({ L: 58, R: S.W - 14, T: 14, B: 230, x0: -3, x1: 4, y0: -1, y1: 2, xl: 'brightness (cd/m², logarithmic)', yl: 'jump to the next step', xt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10,000']], yt: [[-1, '0.1%'], [0, '1%'], [1, '10%'], [2, '100%']] }, S.W), ax = axes(svg, c, fs, o);
      function curve(L) { var P = [], k; for (k = 1; k < n; k++) { var a = L(k / n), b = L((k + 1) / n); if (a > 0.0008 && b > a) P.push([Math.log10(a), clamp(Math.log10(100 * (b - a) / a), -1.2, 2.2)]); } return P; }
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      poly(g, curve(pqL), ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.4 }); poly(g, curve(function (e) { return gL(e, 100); }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 }); poly(g, curve(function (e) { return gL(e, 1000); }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '5 3' });
      fplot(svg, ax, o, function (x) { var L = Math.pow(10, x); return Math.log10(0.5 + 3 / Math.pow(L, 0.5)); }, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '2 3' });
      legend(svg, [[RED, 'PQ to 10,000'], [BLUE, 'gamma 2.4 to 100'], [BLUE, 'gamma to 1000', '5 3']], o.L + 8, o.T + 14, fs, c);
      var at = function (L, target) { var best = 1e9, k; for (k = 1; k < n; k++) { var a = L(k / n), b = L((k + 1) / n); if (Math.abs(Math.log10(a / target)) < 0.05) best = Math.min(best, 100 * (b - a) / a); } return best < 1e8 ? p2(best) + '%' : '—'; };
      out.innerHTML = 'With <strong>' + bits + ' bits</strong>, near 1 cd/m² one step of PQ jumps by <strong>' + at(pqL, 1) + '</strong>, of gamma stretched to 1000 cd/m² by ' + at(function (e) { return gL(e, 1000); }, 1) + '. Near 1000 cd/m², PQ jumps by ' + at(pqL, 1000) + '.<br>PQ spreads its steps so that they stay close to the dotted line, a rough guide to the smallest visible step.' + NOTE + 'The dotted line is only a rough sketch of the eye’s limits, which depend on the picture; PQ itself was fitted to Barten’s model. Gamma 2.4 to 100 cd/m² cannot show anything brighter than 100.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why did film projectors flash each frame two or three times?', 'To avoid flicker at 24 frames a second', 'To make motion faster', 'To save film', 'To make colour', '48 or 72 flashes a second.'],
    ['What causes most motion blur on LCD and OLED screens?', 'Each frame is held while the eye keeps moving', 'Slow liquid crystals', 'Too few pixels', 'The backlight', 'Sample-and-hold blur.'],
    ['How wide is the hold blur at 1200 px/s on a 60 Hz screen?', '20 pixels', '1200 pixels', '2 pixels', '60 pixels', '1200/60.'],
    ['What reduces hold blur besides a higher refresh rate?', 'Lighting each frame for only part of the time', 'More pixels', 'Brighter colours', 'Thicker glass', 'Strobing or black frames.'],
    ['What is 3:2 pulldown?', 'Showing film frames alternately for three and two TV fields', 'A way of compressing video', 'A kind of HDR', 'A touch gesture', 'It fits 24 into 60.'],
    ['Why do 120 Hz screens show films without judder?', '120 is a multiple of 24', 'They invent frames', 'They are brighter', 'They use OLED', 'Each frame is shown five times.'],
    ['What is the phantom array?', 'Separate images of a flickering light during an eye movement', 'A kind of pixel layout', 'A TV standard', 'A reflection in glass', 'Seen with PWM dimming.'],
    ['What does PQ code?', 'Absolute brightness from 0 to 10,000 cd/m²', 'Colour only', 'Sound', 'Frame rate', 'SMPTE ST 2084.'],
    ['Why was a new curve needed for HDR?', 'The gamma curve stretched to high brightness would show steps in the shadows', 'Gamma is too slow', 'Gamma needs too many pixels', 'It was not needed', 'PQ matches the eye’s smallest visible steps.'],
    ['What is Hybrid Log-Gamma designed for?', 'HDR broadcasts that ordinary TVs can still show', 'Cinema projectors', 'Phone touchscreens', 'E-paper', 'Developed by the BBC and NHK.']
  ]);

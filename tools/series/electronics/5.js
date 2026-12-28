  var ERAS = [{ name: 'Tubes', color: '#d97706' }, { name: 'Feedback', color: '#7c3aed' }, { name: 'Transistors', color: '#0d9488' }];
  var EVENTS = [
    { year: '1906', icon: '💡', era: 0, sec: 1, title: 'The grid', text: 'Lee de Forest puts a third electrode into the vacuum tube.' },
    { year: '1915', icon: '☎️', era: 0, sec: 1, title: 'Across a continent', text: 'With tube amplifiers along the line, the first telephone call goes from New York to San Francisco.' },
    { year: '1920', icon: '🐌', era: 0, sec: 4, title: 'The price of gain', text: 'John Miller shows how gain multiplies the capacitance at the input.' },
    { year: '1927', icon: '⛴️', era: 1, sec: 5, title: 'On the ferry', text: 'Harold Black sketches negative feedback on a newspaper.' },
    { year: '1932', icon: '🌀', era: 1, sec: 6, title: 'When it howls', text: 'Harry Nyquist finds the rule for stable feedback.' },
    { year: '1947', icon: '🔺', era: 2, sec: 3, title: 'The transistor', text: 'John Bardeen and Walter Brattain amplify speech with a crystal.' },
    { year: '1954', icon: '📻', era: 2, sec: 7, title: 'Radio in the pocket', text: 'The first transistor radio goes on sale in the United States.' }
  ];
/* figures */
  // total distortion of one period of samples: root of the power of all overtones, over the fundamental
  function thd(P) { var n = P.length, m = 0, a = 0, b = 0, e = 0; P.forEach(function (v) { m += v / n; }); P.forEach(function (v, i) { a += 2 / n * (v - m) * Math.cos(2 * Math.PI * i / n); b += 2 / n * (v - m) * Math.sin(2 * Math.PI * i / n); e += (v - m) * (v - m) / n; }); var f = (a * a + b * b) / 2; return f < 1e-9 ? 0 : Math.sqrt(Math.max(0, e - f) / f); }

  /* Figure: one transistor stage */
  mk('fig-el5-stage', function (q) {
    var B = 2.1, a = 250, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el5-B', 'Resting point', 0.6, 3, 0.05, B, 'V', function (x) { B = x; draw(); }); sld(ctr, 'el5-a', 'Input swings by', 10, 1000, 10, a, 'mV', function (x) { a = x; draw(); }); var b = btn('Listen', ctr), out = readout(q), VD = 10, R = 4;
    // current in mA: (v − 1)² when saturated; R in kilohms
    function vo(v) { var u = v - 1; if (u <= 0) return VD; var s = VD - R * u * u; if (s >= u) return s; var p = 1 + 2 * R * u, d = p * p - 4 * R * VD; return (p - Math.sqrt(Math.max(0, d))) / 2 / R; }
    b.addEventListener('click', function () { var g = 1 / 5, m = vo(B); play(function (t) { return (vo(B + a / 1000 * Math.sin(2 * Math.PI * 262 * t)) - m) * g; }, 1.2); });
    function draw() {
      var c = C(), pn = panes(q, 2, 290, [1, 1.2]), S = newSVG(w, q, pn.H, 'Transfer curve and output of a transistor stage'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 4, y0: 0, y1: 10.5, xl: 'gate voltage (V)', yl: 'output (V)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 4, 4), yt: niceTicks(0, 10, 5) })), A = a / 1000, i, P = [], n = 240; for (i = 0; i < n; i++) P.push(vo(B + A * Math.sin(2 * Math.PI * i / n))); box(svg, ax.X(Math.max(0, B - A)), o.T, ax.X(Math.min(4, B + A)) - ax.X(Math.max(0, B - A)), o.B - o.T, AMBER, 0.15); fplot(svg, ax, o, vo, { stroke: BLUE, 'stroke-width': 3 }); dot(svg, ax.X(B), ax.Y(vo(B)), 7, RED, c.surface);
      var u = ext(pn.P[1], { x0: 0, x1: 2, y0: 0, y1: 10.5, xl: 'time', yl: 'output (V)' }), a2 = axes(svg, c, fs, ext(u, { xt: [], yt: niceTicks(0, 10, 5) })), g = (vo(B + 0.001) - vo(B - 0.001)) / 0.002; hline(svg, a2, u, vo(B), c.faint); fplot(svg, a2, u, function (x) { return vo(B) + g * A * Math.sin(2 * Math.PI * x); }, { stroke: c.muted, 'stroke-dasharray': '4 4', 'stroke-width': 1.4 }); poly(svg, P.concat(P).map(function (v, j) { return [j / n, v]; }), a2.X, a2.Y, { stroke: RED, 'stroke-width': 3 });
      var d = thd(P), top = Math.max.apply(0, P) > 9.999, bot = Math.min.apply(0, P) < 1.25; out.innerHTML = Math.abs(g) < 0.01 && d === 0 ? 'The transistor is <strong>closed</strong>. Nothing gets through.' : 'Gain at the resting point: <strong>' + num(g, 1) + '</strong> (the minus sign means upside down). Distortion: <strong>' + (d > 0.995 ? 'over 100' : num(100 * d, 1)) + '%</strong>. ' + (top && bot ? 'Cut off at the top <strong>and</strong> at the bottom.' : top ? 'Cut off at the top: the transistor closes in between.' : bot ? 'Cut off at the bottom: the transistor is fully open and can do no more.' : d < 0.03 ? 'A faithful copy.' : 'No peak is cut off, but the curve is bent, and so is the copy.'); out.innerHTML += NOTE + 'Amber: range of the input. Dashed: what a perfect amplifier would do. The current grows with the square of the voltage above the threshold of 1 V. Tone: 262 hertz.</span>';
    }
    live(draw);
  });

  /* Figure: chain of stages */
  mk('fig-el5-chain', function (q) {
    var G0 = 60, n = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el5-G', 'Gain needed', 10, 80, 5, G0, 'dB', function (x) { G0 = x; draw(); }); sld(ctr, 'el5-n', 'Number of stages', 1, 20, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q), GB = 1e9;
    function bw(m, g) { return GB / Math.pow(10, g / 20 / m) * Math.sqrt(Math.pow(2, 1 / m) - 1); }
    function draw() {
      var c = C(), pn = panes(q, 2, 270, [1.3, 1]), S = newSVG(w, q, pn.H, 'Gain against frequency for a chain of stages'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 3, x1: 10, y0: 0, y1: 90, xl: 'frequency', yl: 'gain (dB)' }), ax = axes(svg, c, fs, ext(o, { xt: [[3, '1 kHz'], [6, '1 MHz'], [9, '1 GHz']], yt: niceTicks(0, 80, 4) })), f = function (m) { return function (x) { var fs1 = GB / Math.pow(10, G0 / 20 / m), r = Math.pow(10, x) / fs1; return G0 - 10 * m * Math.log10(1 + r * r); }; }, i, best = 1; for (i = 1; i <= 20; i++) if (bw(i, G0) > bw(best, G0)) best = i; [1, 2, 3, 5, 8, 14].forEach(function (m) { if (m !== n) fplot(svg, ax, o, f(m), { stroke: c.border, 'stroke-width': 1.5 }); }); fplot(svg, ax, o, f(n), { stroke: BLUE, 'stroke-width': 3.2 }); var fb = bw(n, G0); dot(svg, ax.X(Math.log10(fb)), ax.Y(G0 - 3), 7, RED, c.surface);
      var u = ext(pn.P[1], { x0: 0.3, x1: 20.7, y0: 3, y1: 9, xl: 'stages (bars: usable up to)', yl: '' }), a2 = axes(svg, c, fs, ext(u, { xt: [[1, '1'], [4, '4'], [8, '8'], [12, '12'], [16, '16'], [20, '20']], yt: [[3, '1 kHz'], [5, '100 kHz'], [7, '10 MHz'], [9, '1 GHz']] })); for (i = 1; i <= 20; i++) { var h = Math.max(3, Math.log10(bw(i, G0))); box(svg, a2.X(i - 0.38), a2.Y(h), a2.X(i + 0.38) - a2.X(i - 0.38), u.B - a2.Y(h), i === n ? RED : i === best ? GREEN : c.faint, 0.75); }
      out.innerHTML = '<strong>' + n + ' stage' + (n > 1 ? 's' : '') + '</strong> with a gain of ' + sig2(Math.pow(10, G0 / 20 / n)) + (n > 1 ? ' each' : '') + ' make ' + sig2(Math.pow(10, G0 / 20)) + ' in all, up to <strong>' + eng(fb, 'Hz') + '</strong>. ' + (n === best ? 'This is the <strong>best</strong> number of stages.' : n < best ? 'More stages would be faster' + (n > 4 ? ', but only a little' : '') + '. The best number is ' + best + '.' : 'Now each further stage costs more speed than it brings. The best number is ' + best + '.') + NOTE + 'Each stage has the same product of gain and speed: 1 GHz. Limit of use: where 3 decibels, 30 per cent of the voltage, are missing.</span>';
    }
    live(draw);
  });

  /* Figure: feedback */
  mk('fig-el5-feedback', function (q) {
    var l = 2.5, k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['New amplifier', 'Old: half as strong'], function (i) { k = i; draw(); }); sld(ctr, 'el5-l', 'Surplus gain: factor 10 to the …', 0, 4, 0.1, l, '', function (x) { l = x; draw(); }); var out = readout(q);
    // raw stage: bends and leans; slope 1 at zero, limits about ±12
    function raw(u) { return 12 * (Math.tanh(u / 12 + 0.35) - Math.tanh(0.35)) / (1 - Math.pow(Math.tanh(0.35), 2)); }
    function draw() {
      set(k); var F = Math.pow(10, l), A = 10 * (1 + F) * (k ? 0.5 : 1), bt = F / (10 * (1 + F)), plain = function (x) { return raw(10 * (k ? 0.5 : 1) * x); }, fb = function (x) { var lo = -40, hi = 40, i, y; for (i = 0; i < 45; i++) { y = (lo + hi) / 2; if (raw(A * (x - bt * y)) > y) lo = y; else hi = y; } return y; }, c = C(), pn = panes(q, 2, 280, [1, 1.25]), S = newSVG(w, q, pn.H, 'Amplifier with and without feedback'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: -1, x1: 1, y0: -12, y1: 12, xl: 'input (V)', yl: 'output (V)' }), ax = plotAxes(svg, c, fs, ext(o, { xt: niceTicks(-1, 1, 4), yt: niceTicks(-10, 10, 4) })); fplot(svg, ax, o, function (x) { return 10 * x; }, { stroke: c.muted, 'stroke-dasharray': '4 4', 'stroke-width': 1.4 }); fplot(svg, ax, o, plain, { stroke: AMBER, 'stroke-width': 2.4 }); fplot(svg, ax, o, fb, { stroke: BLUE, 'stroke-width': 3 }, 160);
      var u = ext(pn.P[1], { x0: 0, x1: 2, y0: -12, y1: 12, xl: 'time', yl: 'output (V)' }), a2 = plotAxes(svg, c, fs, ext(u, { xt: [], yt: niceTicks(-10, 10, 4) })), P = [], Q = [], i; for (i = 0; i < 160; i++) { var s = 0.7 * Math.sin(2 * Math.PI * i / 160); P.push(plain(s)); Q.push(fb(s)); } fplot(svg, a2, u, function (x) { return 7 * Math.sin(2 * Math.PI * x); }, { stroke: c.muted, 'stroke-dasharray': '4 4', 'stroke-width': 1.4 }); [[P, AMBER, 2.2], [Q, BLUE, 3]].forEach(function (z) { poly(svg, z[0].concat(z[0]).map(function (v, j) { return [j / 160, v]; }), a2.X, a2.Y, { stroke: z[1], 'stroke-width': z[2] }); }); legend(svg, [[AMBER, 'without'], [BLUE, 'with feedback']], u.L + 8, u.T + 4, fs, c);
      var g = (fb(0.01) - fb(-0.01)) / 0.02, dq = thd(Q); out.innerHTML = 'The amplifier is <strong>' + sig2(1 + F) + ' times</strong> too strong and gives it away. Gain with feedback: <strong>' + num(g, 2) + '</strong> instead of 10, without: ' + num((plain(0.01) - plain(-0.01)) / 0.02, 2) + '. Distortion: <strong>' + (dq < 1e-4 ? 'less than 0.01' : num(100 * dq, dq < 0.01 ? 2 : 1)) + '%</strong> instead of ' + num(100 * thd(P), 1) + '%.' + (k ? ' The old amplifier has lost half its strength. With feedback you hardly notice.' : '') + NOTE + 'Dashed: a perfect tenfold amplifier. Feedback cannot help where the supply voltage ends: above about 9 volts this amplifier can do no more.</span>';
    }
    live(draw);
  });

  /* Figure: amplifier classes */
  mk('fig-el5-classes', function (q) {
    var k = 1, a = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Class A', 'Class B', 'Class AB', 'Class D'], function (i) { k = i; draw(); }); sld(ctr, 'el5-v', 'Loudness (share of full swing)', 2, 100, 1, a, '%', function (x) { a = x; draw(); }); var b = btn('Listen', ctr), out = readout(q), VM = 20, RL = 8;
    function f(v) { if (k === 1) return v > 0.6 ? v - 0.6 : v < -0.6 ? v + 0.6 : 0; if (k === 2) return v * (1 - 0.03 * Math.exp(-v * v / 1.5)); return v; }
    b.addEventListener('click', function () { var A = VM * a / 100; play(function (t) { return f(A * Math.sin(2 * Math.PI * 220 * t)) / Math.max(4, A) * 1.4; }, 1.2); });
    function draw() {
      set(k); var A = VM * a / 100, P = [], i; for (i = 0; i < 400; i++) P.push(f(A * Math.sin(2 * Math.PI * i / 400))); var pl = 0; P.forEach(function (v) { pl += v * v / RL / 400; }); var Iq = VM / RL, sup1 = k === 0 ? 2 * VM * Iq : 0; if (k === 1 || k === 2) { P.forEach(function (v) { sup1 += Math.abs(v) / RL * VM / 400; }); if (k === 2) sup1 += 2 * VM * 0.05; } if (k === 3) sup1 = pl / 0.92 + 0.4; var c = C(), pn = panes(q, 2, 270, [1.4, 1]), S = newSVG(w, q, pn.H, 'Output of an amplifier class and its heat'), svg = S.svg, fs = S.fs, ym = Math.max(1.5, A * 1.15), o = ext(pn.P[0], { x0: 0, x1: 2, y0: -ym, y1: ym, xl: 'time', yl: 'at the loudspeaker (V)' }), ax = plotAxes(svg, c, fs, ext(o, { xt: [], ny: 4 }));
      if (k === 3) { var D = [], N = 26; for (i = 0; i < 2 * N; i++) { var t0 = i / N, dc = 0.5 + 0.5 * a / 100 * Math.sin(2 * Math.PI * (t0 + 0.5 / N)); D.push([t0, -ym * 0.97], [t0 + (1 - dc) / 2 / N, -ym * 0.97], [t0 + (1 - dc) / 2 / N, ym * 0.97], [t0 + (1 + dc) / 2 / N, ym * 0.97], [t0 + (1 + dc) / 2 / N, -ym * 0.97]); } poly(svg, D, ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 0.9 }); }
      fplot(svg, ax, o, function (x) { return A * Math.sin(2 * Math.PI * x); }, { stroke: c.muted, 'stroke-dasharray': '4 4', 'stroke-width': 1.4 }); poly(svg, P.concat(P).map(function (v, j) { return [j / 400, v]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); var R1 = pn.P[1], L = R1.L - 20, wd = (R1.R - L) * 0.72, mx = 100, ht = Math.max(0, sup1 - pl); [['to the loudspeaker', pl, GREEN], ['lost as heat', ht, RED]].forEach(function (z, i) { var y = R1.T + 30 + i * 76; txt(svg, L, y, z[0], { anchor: 'start', size: fs(10.5), fill: c.ink2 }); box(svg, L, y + 8, Math.max(1.5, wd * z[1] / mx), 24, z[2], 0.75); txt(svg, L + Math.max(1.5, wd * z[1] / mx) + 6, y + 25, eng(z[1], 'W'), { anchor: 'start', size: fs(11), weight: 700, fill: c.ink }); });
      var d = thd(P); out.innerHTML = '<strong>' + ['Class A', 'Class B', 'Class AB', 'Class D'][k] + '</strong>: efficiency <strong>' + num(100 * pl / Math.max(1e-9, sup1), 0) + '%</strong>, distortion <strong>' + (pl < 1e-6 ? '–' : d < 1e-3 ? 'practically 0' : num(100 * d, 1)) + '%</strong>. ' + ['The transistor draws its full current even in the pauses. It is hottest when it is quiet.', A < 0.6 ? 'So quiet that neither transistor opens. You hear nothing at all.' : 'At each passage through zero there is a dead zone of 0.6 volts. The quieter, the worse.', 'A small resting current closes the gap. The standard for decades.', 'Pulses of full voltage. The coil and the loudspeaker average them out.'][k] + NOTE + 'Supply ±20 volts, loudspeaker 8 ohms. Simplified, without feedback, which would reduce the distortion much further. In class D the pulses are drawn far too slow. Tone: 220 hertz.</span>';
    }
    live(draw);
  });

  quiz([
    ['Where does the energy of the amplified signal come from?', 'From the supply', 'From the input signal', 'From the transistor', 'From nowhere', 'The transistor is only a tap.'],
    ['Why does a transistor stage need a resting point?', 'So that both halves of the swing get through', 'So that it cools', 'So that it is louder', 'To save electricity', 'The signal is lifted into the middle of the range.'],
    ['What happens if the input is too strong?', 'The peaks are cut off', 'The tone becomes higher', 'The amplifier becomes faster', 'Nothing', 'Guitarists do it on purpose.'],
    ['What do you pay for more gain?', 'Speed', 'Colour', 'Weight', 'Nothing', 'The product of the two stays about the same.'],
    ['How many decibels are a factor of 1,000 in voltage?', '60', '3', '1,000', '30', '20 for every factor of ten.'],
    ['What was Harold Black’s idea?', 'Subtract part of the output from the input', 'Use larger tubes', 'Cool the amplifier', 'Leave out the amplifier', 'It came to them on a ferry.'],
    ['Why does feedback make amplifiers precise?', 'The gain then depends only on resistors', 'It makes them stronger', 'It filters out the bass', 'It saves transistors', 'And resistors are honest.'],
    ['When does feedback start to howl?', 'When the correction comes half a swing late', 'When it is cold', 'When the gain is zero', 'Always', 'Nyquist found the exact rule.'],
    ['What is the weakness of class B?', 'A gap at the passage through zero', 'It gets very hot when quiet', 'It works only with tubes', 'It amplifies only bass', 'Quiet passages scratch.'],
    ['Why does class D stay cool?', 'Its transistors are only fully on or fully off', 'It has a fan', 'It has no transistors', 'It is always quiet', 'A closed switch loses hardly anything, and an open one doesn’t either.']
  ]);

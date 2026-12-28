  var ERAS = [{ name: 'Discoveries', color: '#7c3aed' }, { name: 'Oscillators', color: '#d97706' }, { name: 'In every pocket', color: '#0d9488' }];
  var EVENTS = [
    { year: '1880', icon: '💎', era: 0, sec: 5, title: 'Voltage from pressure', text: 'Jacques and Pierre Curie discover the piezoelectric effect.' },
    { year: '1922', icon: '🎼', era: 0, sec: 5, title: 'The crystal as a leader', text: 'Walter Cady describes the quartz resonator.' },
    { year: '1926', icon: '💓', era: 1, sec: 3, title: 'Fill and tip', text: 'Balthasar van der Pol describes relaxation oscillations.' },
    { year: '1927', icon: '🕰️', era: 1, sec: 5, title: 'The quartz clock', text: 'Warren Marrison and Joseph Horton build the first one.' },
    { year: '1932', icon: '🔗', era: 1, sec: 6, title: 'On the lead', text: 'Henri de Bellescize publishes a receiver that locks on to the transmitter.' },
    { year: '1969', icon: '⌚', era: 2, sec: 5, title: 'On the wrist', text: 'Seiko sells the first quartz wristwatch, the Astron.' },
    { year: '1971', icon: '🔲', era: 2, sec: 3, title: 'The 555', text: 'Hans Camenzind designs the timer chip.' }
  ];
/* figures */
  /* Figure: relaxation oscillator */
  mk('fig-el7-relax', function (q) {
    var r = 1.5, k = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el7-r', 'Resistor', 0, 3, 0.02, r, '', function (x) { r = x; draw(); }); sld(ctr, 'el7-c', 'Capacitor', 0, 4, 0.02, k, '', function (x) { k = x; draw(); }); var b = btn('Listen', ctr), out = readout(q);
    function per() { return 2 * Math.LN2 * Math.pow(10, r + 3) * Math.pow(10, k - 9); }
    b.addEventListener('click', function () { var f = 1 / per(); if (f < 40 || f > 8000) return; play(function (t) { return (t * f) % 1 < 0.5 ? 0.6 : -0.6; }, 1); });
    function draw() {
      var T = per(), f = 1 / T, c = C(); setVal(ctr, 'el7-r', eng(Number(Math.pow(10, r + 3).toPrecision(2)), 'Ω')); setVal(ctr, 'el7-c', eng(Number(Math.pow(10, k - 9).toPrecision(2)), 'F')); var win = Math.pow(10, Math.ceil(Math.log10(T * 2.2))), S = newSVG(w, q, 320, 'Charging and discharging of a capacitor'), svg = S.svg, fs = S.fs, W = S.W, n, i; if (win / T > 11) win /= 2; if (win / T > 11) win /= 2.5; var o = wide({ L: 50, R: W - 16, T: 16, B: 176, x0: 0, x1: win, y0: 0, y1: 5, xl: '', yl: 'capacitor (V)' }, W, 740, 50), ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(0, 5, 5) })), P = [], Q = [[0, 1]]; hline(svg, ax, o, 5 / 3, AMBER); hline(svg, ax, o, 10 / 3, AMBER); n = Math.ceil(win / T); for (i = 0; i <= n * 60; i++) { var t = i * T / 60, p = (i % 60) / 60, v = p < 0.5 ? 5 - 10 / 3 * Math.exp(-p * 2 * Math.LN2) : 10 / 3 * Math.exp(-(p - 0.5) * 2 * Math.LN2); P.push([t, v]); } for (i = 0; i < n; i++) Q.push([(i + 0.5) * T, 1], [(i + 0.5) * T, 0], [(i + 1) * T, 0], [(i + 1) * T, 1]); poly(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 3 }); var u = ext(o, { T: 206, B: 278, y0: 0, y1: 1.15, xl: 'time', yl: 'output' }), a2 = axes(svg, c, fs, ext(u, { xt: niceTicks(0, win, 5).map(function (a) { return [a[0], eng(a[0], 's')]; }), yt: [] })); poly(clipG(svg, u.L, u.T - 4, u.R - u.L, u.B - u.T + 8), Q, a2.X, a2.Y, { stroke: RED, 'stroke-width': 2.6 });
      out.innerHTML = 'It tips <strong>' + (f < 1 ? 'every ' + eng(T, 's') : eng(f, '') + ' times per second').replace('  ', ' ') + '</strong>. ' + (f < 25 ? 'You could watch it blink.' : f < 40 ? 'Too fast for the eye, too slow for the ear.' : f <= 8000 ? 'That is a tone. Press <strong>Listen</strong>.' : f < 20000 ? 'Only young ears could hear that.' : 'No ear can hear that.') + NOTE + 'The capacitor swings between a third and two thirds of the supply. Neither the supply voltage nor the transistor occurs in the formula: 0.72/(R × C).</span>';
    }
    live(draw);
  });

  /* Figure: loop gain */
  mk('fig-el7-loop', function (q) {
    var A = 1.15, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el7-A', 'Gain once round the loop', 0.6, 4, 0.01, A, '', function (x) { A = x; draw(); }); var out = readout(q), d = 0.25;
    function draw() {
      var y = [0.05, 0], dt = 0.05, P = [], i, n = Math.round(2 * Math.PI * 40 / dt), f = function (z) { return [z[1], -z[0] - d * z[1] + d * A * Math.tanh(z[1])]; }; for (i = 0; i <= n; i++) { P.push([i * dt / 2 / Math.PI, y[1]]); y = rk4(f, y, 0, dt); } var m = 0, tl = P.slice(-Math.round(2 * Math.PI * 4 / dt)); tl.forEach(function (p) { m = Math.max(m, Math.abs(p[1])); }); var ym = Math.max(0.06, 1.15 * Math.max(m, 0.05)), c = C(), pn = panes(q, 2, 260, [2, 1]), S = newSVG(w, q, pn.H, 'How an oscillation grows or dies'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 40, y0: -ym, y1: ym, xl: 'swings since switching on', yl: 'signal' }), ax = plotAxes(svg, c, fs, ext(o, { xt: niceTicks(0, 40, 4), ny: 4 })); poly(svg, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.6 });
      var u = ext(pn.P[1], { x0: 38, x1: 40, y0: -ym, y1: ym, xl: 'the last two', yl: '' }), a2 = plotAxes(svg, c, fs, ext(u, { xt: [], yt: [] })); poly(svg, P.filter(function (p) { return p[0] >= 38; }), a2.X, a2.Y, { stroke: RED, 'stroke-width': 2.8 }); var tt = null; for (i = 0; i < P.length; i++) if (Math.abs(P[i][1]) > 0.9 * m) { tt = P[i][0]; break; }
      out.innerHTML = 'Gain <strong>' + num(A, 2) + '</strong>. ' + (A < 0.995 ? 'Every trip weakens the signal. The murmur <strong>dies away</strong>.' : A < 1.02 ? 'On the edge. It grows so slowly that it would not have started yet, or it just hangs there.' : 'The murmur grows until the amplifier can do no more. After about <strong>' + Math.round(tt) + ' swings</strong> it has reached its size and stays there.' + (A > 2.5 ? ' But the amplifier is driven hard, and the current it supplies is almost a square wave.' : A < 1.4 ? ' A clean start and a pure tone.' : '')) + NOTE + 'Resonator with a low quality of 4, so that one can see something. A quartz needs thousands of swings to get going. The height on the left adapts.</span>';
    }
    live(draw);
  });

  /* Figure: ladder of clocks */
  mk('fig-el7-quartz', function (q) {
    var K = [['Timer 555', 1e-2], ['Mechanical', 6e-5], ['Quartz watch', 1e-5], ['Compensated quartz', 5e-7], ['Quartz in an oven', 1e-8], ['Caesium', 1e-13]], k = 2, T = 25, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, K.map(function (a) { return a[0]; }), function (i) { k = i; draw(); }); sld(ctr, 'el7-T', 'Temperature of the wristwatch', -20, 60, 1, T, '°C', function (x) { T = x; k = 2; draw(); }); var out = readout(q), YS = 31557600;
    function err() { return k === 2 ? 1e-5 + 0.035e-6 * Math.pow(T - 25, 2) : K[k][1]; }
    function draw() {
      set(k); var c = C(), pn = panes(q, 2, 270, [1, 1.25]), S = newSVG(w, q, pn.H, 'Temperature curve of a watch quartz and the accuracy of clocks'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: -20, x1: 60, y0: -6.5, y1: 1, xl: 'temperature (°C)', yl: 'gains or loses (s per day)' }), ax = plotAxes(svg, c, fs, ext(o, { xt: niceTicks(-20, 60, 4), yt: niceTicks(-6, 0, 3) })), f = function (t) { return -0.035e-6 * (t - 25) * (t - 25) * 86400; }; fplot(svg, ax, o, f, { stroke: BLUE, 'stroke-width': 3 }); dot(svg, ax.X(T), ax.Y(f(T)), 7, RED, c.surface); var P = pn.P[1], L = P.L - 24, R = P.R, X = function (e) { return L + (Math.log10(e) + 14) / 13 * (R - L); }; K.forEach(function (z, i) { var y = P.T + 14 + i * 34, e = i === 2 ? 1e-5 + 0.035e-6 * Math.pow(T - 25, 2) : z[1]; txt(svg, L, y, z[0], { anchor: 'start', size: fs(10), weight: i === k ? 700 : 400, fill: c.ink2 }); box(svg, L, y + 5, X(e) - L, 11, i === k ? RED : c.faint, 0.75); }); txt(svg, (L + R) / 2, P.T + 14 + 6 * 34 + 8, 'error per year: long bar = bad', { size: fs(10), fill: c.muted });
      var e = err(); out.innerHTML = '<strong>' + K[k][0] + '</strong>: wrong by about ' + (e >= 1e-3 ? num(100 * e, 0) + '%' : e >= 1e-9 ? sig2(e * 1e6) + ' millionths' : 'one part in ' + sci(1 / e, 2)) + '. That is up to <strong>' + duration(e * YS) + ' a year</strong>, or a second after ' + duration(1 / e) + '.' + (k === 2 ? ' ' + (Math.abs(T - 25) < 6 ? 'At arm temperature it runs best.' : 'At ' + T + ' °C it <strong>loses</strong> ' + num(-f(T), 1) + ' s a day through temperature alone.') : '') + NOTE + 'Typical orders of magnitude. Bars on a scale of tenfold steps. Compensated quartz crystals sit in telephones and satellite navigation.</span>';
    }
    live(draw);
  });

  /* Figure: phase-locked loop */
  mk('fig-el7-pll', function (q) {
    var l = -1.3, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el7-l', 'How hastily it is corrected', -2.6, -0.2, 0.05, l, '', function (x) { l = x; draw(); }); var b = btn('Again', ctr); b.addEventListener('click', function () { sd++; draw(); }); var out = readout(q);
    // one step = one comparison; frequency error y, phase error p; damping fixed at 0.9
    function run(wn, s) { var r = warm(s), p = 0, I = 0, dr = 0, Y = [], i, y = 1.5; for (i = 0; i < 600; i++) { dr += 0.012 * gauss(r); var ns = 0.25 * gauss(r), e = p + ns; I += wn * wn * e; y = 1.5 + dr - I - 1.8 * wn * e; p += y; Y.push(y); } return Y; }
    function rms(Y) { var m = 0; Y.slice(400).forEach(function (v) { m += v * v / 200; }); return Math.sqrt(m); }
    function draw() {
      var wn = Math.pow(10, l); setVal(ctr, 'el7-l', wn < 0.02 ? 'slack' : wn < 0.12 ? 'medium' : 'tight'); var Y = run(wn, sd), c = C(), pn = panes(q, 2, 270, [1.6, 1]), S = newSVG(w, q, pn.H, 'Frequency error of a phase-locked loop'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 600, y0: -1.6, y1: 1.8, xl: 'comparisons with the quartz', yl: 'frequency error (%)' }), ax = plotAxes(svg, c, fs, ext(o, { xt: niceTicks(0, 600, 4), yt: niceTicks(-1, 1.5, 5) })), free = []; (function () { var r = warm(sd), d = 0, i; for (i = 0; i < 600; i++) { d += 0.012 * gauss(r); gauss(r); free.push([i, 1.5 + d]); } })(); var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); poly(g, free, ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1.6 }); poly(g, Y.map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.8 }); legend(svg, [[c.faint, 'left to itself'], [BLUE, 'on the lead']], o.L + 10, o.B - 10, fs, c);
      var u = ext(pn.P[1], { x0: -2.6, x1: -0.2, y0: 0, y1: 0.6, xl: 'slack  →  tight', yl: 'trembling (%)' }), a2 = axes(svg, c, fs, ext(u, { xt: [], yt: niceTicks(0, 0.6, 3) })), P = [], x, bx = 0, bv = 9; for (x = -2.6; x <= -0.199; x += 0.1) { var v = 0, j; for (j = 1; j <= 12; j++) v += rms(run(Math.pow(10, x), j + 40)) / 12; if (v < bv) { bv = v; bx = x; } P.push([x, v]); } poly(clipG(svg, u.L, u.T, u.R - u.L, u.B - u.T), P, a2.X, a2.Y, { stroke: RED, 'stroke-width': 2.8 }); vline(svg, a2, u, l, c.muted); var me = rms(Y), lk = 600, i; for (i = 599; i >= 0; i--) if (Math.abs(Y[i]) > Math.max(0.15, 4 * me)) { lk = i + 1; break; } if (Math.abs(Y[599]) > 0.6) lk = 600;
      out.innerHTML = (lk < 560 ? 'Locked after about <strong>' + lk + '</strong> comparisons. ' : '<strong>Not yet locked</strong> after 600 comparisons. ') + 'Remaining trembling: <strong>' + num(me, 2) + '%</strong>. ' + (l > bx + 0.35 ? 'Too tight: it passes on every error of the comparison.' : l < bx - 0.35 ? 'Too slack: it hardly notices when the fast one wanders.' : 'A good measure.') + NOTE + 'Right: average of twelve runs. Both faults are drawn greatly enlarged. Real loops lock in some millionths to thousandths of a second.</span>';
    }
    live(draw);
  });

  quiz([
    ['What decides the beat of a relaxation oscillator?', 'Resistor times capacitor', 'The colour of the lamp', 'The size of the battery', 'The weather', 'As with the bamboo tube: how fast it fills.'],
    ['How large must the gain round the loop be for an oscillation to start?', 'Slightly more than one', 'Zero', 'Exactly one half', 'At least a thousand', 'After that it limits itself.'],
    ['What starts an oscillator?', 'The noise that is always there', 'A push of the finger', 'Light', 'A second oscillator', 'The smallest murmur grows.'],
    ['What did the Curie brothers find in quartz?', 'Pressure makes a voltage', 'It glows in the dark', 'It is radioactive', 'It conducts like copper', 'And a voltage makes it bend.'],
    ['Why 32,768 swings per second?', 'Halved fifteen times it gives one second', 'It is the frequency of the Earth', 'It is the highest audible tone', 'By accident', '32,768 is 2 to the power of 15.'],
    ['What disturbs a watch quartz most?', 'Temperature', 'Moonlight', 'Loud music', 'Magnets', 'It runs best at about 25 °C.'],
    ['What does a phase-locked loop do?', 'It makes a fast oscillator follow a precise slow one', 'It locks doors', 'It stops all oscillations', 'It heats the quartz', 'By dividing, comparing and correcting.'],
    ['What did Hewlett and Packard use to steady their oscillator?', 'A little light bulb', 'A pendulum', 'A quartz', 'A computer', 'It gets hotter with stronger swings, and the gain drops.'],
    ['What is jitter?', 'The small random shifts of a beat', 'A kind of battery', 'The colour of quartz', 'A tone', 'In good circuits about a trillionth of a second.'],
    ['Why does a processor need a beat?', 'So that all steps wait for one another', 'To play music', 'To keep warm', 'To save memory', 'The beat says: now.']
  ]);

  var ERAS = [{ name: 'The idea', color: '#7c3aed' }, { name: 'The theory', color: '#d97706' }, { name: 'In chips', color: '#0d9488' }];
  var EVENTS = [
    { year: '1937', icon: '💭', era: 0, sec: 1, title: 'Send numbers', text: 'Alec Reeves devises pulse code modulation in Paris.' },
    { year: '1948', icon: '🌫️', era: 1, sec: 3, title: 'The hiss of rounding', text: 'William Bennett calculates the noise that steps make.' },
    { year: '1949', icon: '📐', era: 1, sec: 3, title: 'Twice per swing', text: 'Claude Shannon shows how often one has to look.' },
    { year: '1962', icon: '1️⃣', era: 1, sec: 5, title: 'One bit', text: 'Hiroshi Inose and colleagues describe delta-sigma modulation.' },
    { year: '1962', icon: '☎️', era: 1, sec: 1, title: 'In service', text: 'The first digital telephone lines for 24 calls go into service in the United States.' },
    { year: '1975', icon: '⚖️', era: 2, sec: 4, title: 'Weighing with capacitors', text: 'James McCreary and Paul Gray put the scales onto a chip.' },
    { year: '1982', icon: '💿', era: 2, sec: 3, title: 'The compact disc', text: 'Music with 16 bits and 44,100 looks a second reaches living rooms.' }
  ];
/* figures */
  /* Figure: steps */
  mk('fig-el8-steps', function (q) {
    var b = 3, n = 24, k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Just round', 'With dither'], function (i) { k = i; draw(); }); sld(ctr, 'el8-b', 'Bits', 1, 12, 1, b, '', function (x) { b = x; draw(); }); sld(ctr, 'el8-n', 'Looks per swing', 3, 100, 1, n, '', function (x) { n = x; draw(); }); var bt = btn('Listen', ctr), out = readout(q);
    function rd(v, r) { var L = Math.pow(2, b), d = k ? (r() - r()) : 0, j = Math.floor((v + 1) / 2 * L + d); j = Math.max(0, Math.min(L - 1, j)); return (j + 0.5) / L * 2 - 1; }
    bt.addEventListener('click', function () { var r = warm(3); play(function (t) { return rd(0.85 * Math.sin(2 * Math.PI * 220 * t) * (0.25 + 0.75 * Math.exp(-2 * t)), r); }, 1.8); });
    function draw() {
      set(k); var r = warm(7), c = C(), S = newSVG(w, q, 340, 'A sine wave rounded in time and height'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 46, R: W - 16, T: 14, B: 206, x0: 0, x1: 2, y0: -1.05, y1: 1.05, xl: '', yl: 'signal' }, W, 740, 46), ax = plotAxes(svg, c, fs, ext(o, { xt: [], yt: [] })), L = Math.pow(2, b), i, P = [], E = [], s2 = 0, m = 0, f = function (x) { return 0.95 * Math.sin(2 * Math.PI * x); }; if (L <= 16) for (i = 0; i < L; i++) line(svg, o.L, ax.Y((i + 0.5) / L * 2 - 1), o.R, ax.Y((i + 0.5) / L * 2 - 1), c.border, 1); fplot(svg, ax, o, f, { stroke: BLUE, 'stroke-width': 2 }); for (i = 0; i < 2 * n; i++) { var x = (i + 0.37) / n, v = rd(f(x), r); P.push([Math.max(0, x - 0.5 / n), v], [Math.min(2, x + 0.5 / n), v]); E.push([x, v - f(x)]); if (n < 45) dot(svg, ax.X(Math.min(2, x)), ax.Y(v), 2.6, RED); } poly(svg, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 }); for (i = 0; i < 6000; i++) { var u0 = f(i * 0.6180339 % 1), d = rd(u0, r) - u0; s2 += d * d; m++; }
      var ym = 2.4 / L * (k ? 1.8 : 1), u = ext(o, { T: 228, B: 298, y0: -ym, y1: ym, xl: 'time (swings)', yl: 'error' }), a2 = plotAxes(svg, c, fs, ext(u, { xt: niceTicks(0, 2, 4), yt: [] })); E.forEach(function (e) { line(svg, a2.X(Math.min(2, e[0])), a2.Y(0), a2.X(Math.min(2, e[0])), a2.Y(Math.max(-ym, Math.min(ym, e[1]))), AMBER, Math.max(1.2, 60 / n)); }); var sn = 10 * Math.log10(0.95 * 0.95 / 2 / (s2 / m));
      out.innerHTML = '<strong>' + L.toLocaleString('en-GB') + ' steps</strong>. The error lies <strong>' + num(sn, 0) + ' decibels</strong> below the tone (rule: 6 per bit, plus 2). ' + (k ? 'With dither it is somewhat larger but random: a hiss instead of a growl.' : b < 5 ? 'It follows the tone and therefore sounds like a growl.' : b < 9 ? 'A hiss, like an old telephone line.' : 'Hardly audible.') + NOTE + 'Blue: the original. Red: what is stored. In the lower picture the error is enlarged. The listening tone is 220 hertz, fades away, and is rounded only in height.</span>';
    }
    live(draw);
  });

  /* Figure: successive approximation */
  mk('fig-el8-sar', function (q) {
    var V = 11.3, b = 4, s = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el8-V', 'Voltage', 0, 15.99, 0.01, V, 'V', function (x) { V = x; draw(); }); sld(ctr, 'el8-B', 'Weights (bits)', 2, 8, 1, b, '', function (x) { b = x; draw(); }); sld(ctr, 'el8-s', 'Weighings done', 0, 8, 1, s, '', function (x) { s = x; draw(); }); var out = readout(q);
    function draw() {
      var n = Math.min(s, b), c = C(), S = newSVG(w, q, 300, 'Weighing a voltage step by step'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 48, R: W - 16, T: 14, B: 224, x0: 0, x1: b + 0.4, y0: 0, y1: 16, xl: '', yl: 'volts' }, W, 700, 48), ax = axes(svg, c, fs, ext(o, { xt: [], yt: niceTicks(0, 16, 4) })), i, sum = 0, bits = '', last = ''; for (i = 0; i < b; i++) { var wt = 16 / Math.pow(2, i + 1), xa = ax.X(i + 0.12), xb = ax.X(i + 0.92); if (i < n) { var tr = sum + wt, ok = V >= tr; box(svg, xa, ax.Y(sum), xb - xa, o.B - ax.Y(sum), BLUE, 0.35); box(svg, xa, ax.Y(tr), xb - xa, ax.Y(sum) - ax.Y(tr), ok ? GREEN : RED, ok ? 0.65 : 0.2, ok ? GREEN : RED); if (ok) sum = tr; bits += ok ? '1' : '0'; last = 'Weight ' + sig2(wt) + ' V: together ' + num(tr, b > 6 ? 3 : 2).replace(/0+$/, '').replace(/[.]$/, '') + ' V, ' + (ok ? '<strong>not too heavy</strong>, it stays on.' : '<strong>too heavy</strong>, it comes off.'); } txt(svg, (xa + xb) / 2, o.B + 18, sig2(wt), { size: fs(b > 6 ? 8.5 : 10), fill: c.muted }); if (i < n) txt(svg, (xa + xb) / 2, o.B + 42, bits[i], { size: fs(15), weight: 700, fill: bits[i] === '1' ? GREEN : RED }); } line(svg, o.L, ax.Y(V), o.R, ax.Y(V), PURPLE, 2.6); txt(svg, o.R - 4, ax.Y(V) - 6, 'unknown voltage', { anchor: 'end', size: fs(10), weight: 700, fill: PURPLE }); txt(svg, (o.L + o.R) / 2, 288, 'weights (V) and bits', { size: fs(10), fill: c.ink2 });
      out.innerHTML = n === 0 ? 'The scales are empty. We begin with the largest weight, 8 volts.' : last + ' ' + (n < b ? 'So far it lies between ' + num(sum, 2) + ' and ' + num(sum + 16 / Math.pow(2, n), 2) + ' V.' : 'Finished: <strong>' + bits + '</strong>, that is ' + num(sum, 3).replace(/0+$/, '').replace(/[.]$/, '') + ' V. Error: ' + eng(V - sum, 'V') + '.'); out.innerHTML += NOTE + 'Each weighing halves the range in question. A converter does this a million times a second and more.</span>';
    }
    live(draw);
  });

  /* Figure: delta-sigma */
  mk('fig-el8-sigma', function (q) {
    var a = 0.7, l = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el8-a', 'Height of the wave', 0, 0.9, 0.05, a, '', function (x) { a = x; draw(); }); sld(ctr, 'el8-l', 'Average over', 1, 7, 1, l, '', function (x) { l = x; draw(); }); var out = readout(q), N = 1024;
    function draw() {
      var M = Math.pow(2, l); setVal(ctr, 'el8-l', M + ' beats'); var c = C(), I = 0, y = 1, B = [], i, j, f = function (i) { return a * Math.sin(2 * Math.PI * i / N); }; for (i = -200; i < N + 200; i++) { I += f(i) - y; y = I >= 0 ? 1 : -1; B.push(y); } var A = [], e2 = 0; for (i = 0; i < N; i++) { var s = 0, W0 = 0; for (j = -M + 1; j < M; j++) { var wt = M - Math.abs(j); s += wt * B[i + 200 + j]; W0 += wt; } A.push([i, s / W0]); e2 += Math.pow(s / W0 - f(i), 2) / N; } var S = newSVG(w, q, 330, 'One-bit stream and its average'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 46, R: W - 16, T: 14, B: 92, x0: 0, x1: N, y0: 0, y1: 1, xl: '', yl: 'bits' }, W, 760, 46), ax = axes(svg, c, fs, ext(o, { xt: [], yt: [] })), g = 0, dx = (o.R - o.L) / N * 4; for (i = 0; i < N; i += 4) { g = 0; for (j = 0; j < 4; j++) g += B[i + 200 + j] > 0 ? 0.25 : 0; box(svg, ax.X(i), o.T, dx + 0.3, o.B - o.T, c.ink, g); } var u = ext(o, { T: 116, B: 288, y0: -1.1, y1: 1.1, xl: 'time (beats)', yl: 'average' }), a2 = plotAxes(svg, c, fs, ext(u, { xt: niceTicks(0, N, 4), yt: niceTicks(-1, 1, 4) })); poly(svg, A, a2.X, a2.Y, { stroke: RED, 'stroke-width': 1.8 }); fplot(svg, a2, u, f, { stroke: BLUE, 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }); var er = Math.sqrt(e2), bits = (20 * Math.log10(1 / Math.SQRT2 / er) - 1.76) / 6.02, on = 0; for (i = 0; i < N / 2; i++) on += B[i + 200] > 0 ? 1 : 0;
      out.innerHTML = 'In the upper half of the wave ' + Math.round(200 * on / N) + '% of the bits are ones, in the lower half ' + Math.round(100 - 200 * on / N) + '%. Averaged over ' + M + ' beats the error is <strong>' + num(100 * er, 1) + '%</strong>, as good as <strong>' + num(Math.max(0, bits), 1) + ' bits</strong>. ' + (l >= 7 ? 'If one averages for too long, one also smooths away the signal itself.' : l <= 2 ? 'Too short: one still sees the individual bits.' : 'Twice as long brings more than one bit.') + NOTE + 'Black: many ones. Real converters beat a hundred times faster than the signal needs and add up twice or more. That brings 16 to 24 bits.</span>';
    }
    live(draw);
  });

  /* Figure: digital-to-analogue converter with mismatched weights */
  mk('fig-el8-dac', function (q) {
    var t = 7, b = 5, sd = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'el8-t', 'Weights wrong by about', 0, 10, 0.1, t, '%', function (x) { t = x; draw(); }); sld(ctr, 'el8-bb', 'Bits', 3, 10, 1, b, '', function (x) { b = x; draw(); }); var bt = btn('Another chip', ctr); bt.addEventListener('click', function () { sd++; draw(); }); var out = readout(q);
    function chip(s) { var r = warm(s), W0 = [], i, N = Math.pow(2, b), V = [], j; for (i = 0; i < 10; i++) W0.push(gauss(r)); for (j = 0; j < N; j++) { var v = 0; for (i = 0; i < b; i++) if (j >> (b - 1 - i) & 1) v += Math.pow(2, b - 1 - i) * (1 + t / 100 * W0[i]); V.push(v); } var worst = 0, at = 0, dn = 0; for (j = 1; j < N; j++) { var d = V[j] - V[j - 1] - 1; if (Math.abs(d) > Math.abs(worst)) { worst = d; at = j; } if (d < -1) dn++; } return { V: V, worst: worst, at: at, dn: dn }; }
    function draw() {
      var N = Math.pow(2, b), z = chip(sd), c = C(), S = newSVG(w, q, 310, 'Output of a converter with inexact weights'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 50, R: W - 16, T: 14, B: 266, x0: 0, x1: N, y0: 0, y1: N * 1.06, xl: 'number', yl: 'output (steps)' }, W, 680, 50), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 4), yt: niceTicks(0, N, 4) })), P = [], j; line(svg, ax.X(0), ax.Y(0), ax.X(N), ax.Y(N), c.faint, 1.4, '4 4'); if (z.worst) box(svg, ax.X(z.at - Math.max(1, N / 40)), o.T, ax.X(2 * Math.max(1, N / 40)) - ax.X(0), o.B - o.T, AMBER, 0.2); for (j = 0; j < N; j++) P.push([j, z.V[j]], [j + 1, z.V[j]]); poly(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': N > 100 ? 1.8 : 2.6 }); var bad = 0; for (j = 1; j <= 200; j++) if (chip(1000 + j).dn) bad++;
      var bin = function (n) { return ('000000000' + n.toString(2)).slice(-b); }; out.innerHTML = t === 0 ? 'Perfect weights: every step is exactly as high as the next.' : 'The worst step is from <strong>' + bin(z.at - 1) + '</strong> to <strong>' + bin(z.at) + '</strong>: ' + (z.worst < -1 ? 'instead of up by 1 it goes <strong>down</strong> by ' + num(-1 - z.worst, 2) + '.' : 'it is ' + num(1 + z.worst, 2) + ' instead of 1.') + ' Of 200 such chips <strong>' + bad + '</strong> have a step that goes down.'; out.innerHTML += NOTE + 'Amber: the worst place. With each further bit the weights must be more exact, roughly by 30 to 50 per cent.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why did Alec Reeves want to send numbers?', 'Numbers can be understood in spite of noise', 'Numbers are shorter', 'Numbers sound better', 'It was cheaper at once', 'A copied seven is a seven.'],
    ['How often must one look at a wave?', 'More than twice per swing', 'Once per swing', 'A thousand times per swing', 'Once a second', 'Then nothing is lost.'],
    ['What does each further bit bring?', '6 decibels less rounding noise', 'Twice the loudness', 'Twice the length', 'Nothing', 'The steps become half as high.'],
    ['What is dither?', 'A little noise added on purpose before rounding', 'A kind of loudspeaker', 'A broken converter', 'A compression method', 'It turns the growl into a hiss.'],
    ['How does successive approximation work?', 'Like weighing with a set of weights', 'By guessing', 'By counting electrons', 'With 65,536 comparators', 'Always the largest weight first.'],
    ['How many weighings does a 12-bit converter need?', '12', '4,096', '2', '144', 'One per bit.'],
    ['What does a delta-sigma converter output?', 'A fast stream of ones and zeros', 'A smooth voltage', '24 bits at once', 'Letters', 'Right only on average.'],
    ['Where does it push the rounding error?', 'To high tones that a filter removes', 'To low tones', 'Into the battery', 'It disappears', 'That is called noise shaping.'],
    ['Where is the most critical step of a converter with weights?', 'In the middle, where all the bits change', 'At the beginning', 'At the end', 'Nowhere', 'From 0111 to 1000.'],
    ['What limits converters at very high speeds?', 'The jitter of the clock', 'The length of the cable', 'The colour of the chip', 'The number of loudspeakers', 'Looking too late means looking at something else.']
  ]);

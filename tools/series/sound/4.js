  var ERAS = [{ name: 'Craft', color: '#d97706' }, { name: 'Experiments', color: '#0d9488' }, { name: 'Mathematics', color: '#2563eb' }];
  var EVENTS = [
    { year: '1644', icon: '🔔', era: 0, sec: 6, title: 'Bells in tune', text: 'With the help of Jacob van Eyck, the Hemony brothers cast a set of well-tuned bells for Zutphen.' },
    { year: '1787', icon: '⏳', era: 1, sec: 1, title: 'Sand figures', text: 'Ernst Chladni publishes his discoveries on the theory of sound.' },
    { year: '1816', icon: '🏅', era: 2, sec: 1, title: 'Sophie Germain', text: 'The prize for a theory of vibrating plates goes to Sophie Germain.' },
    { year: '1862', icon: '🥁', era: 2, sec: 3, title: 'The round skin', text: 'Alfred Clebsch works out the round drum with Bessel functions.' },
    { year: '1920', icon: '🪘', era: 1, sec: 5, title: 'Raman’s drums', text: 'C. V. Raman shows that Indian drums have harmonic tones.' },
    { year: '1966', icon: '❓', era: 2, sec: 7, title: 'A question', text: 'Mark Kac: Can one hear the shape of a drum?' },
    { year: '1992', icon: '✂️', era: 2, sec: 7, title: 'The answer', text: 'No. Two different shapes have exactly the same tones.' }
  ];
/* figures */
  function bes(m, x) { var s = 0, N = 60, i; for (i = 0; i < N; i++) { var a = Math.PI * (i + 0.5) / N; s += Math.cos(m * a - x * Math.sin(a)); } return s / N; }
  var BZ = [[2.4048, 5.5201, 8.6537], [3.8317, 7.0156, 10.1735], [5.1356, 8.4172, 11.6198], [6.3802, 9.761, 13.0152], [7.5883, 11.0647, 14.3725]];

  /* Figure: drum */
  mk('fig-sm4-drum', function (q) {
    var m = 1, n = 1, t = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm4-m', 'Lines across', 0, 4, 1, m, '', function (v) { m = v; pre(); draw(); }); sld(ctr, 'sm4-n', 'Circles', 1, 3, 1, n, '(with the rim)', function (v) { n = v; pre(); draw(); }); acts(ctr, ['Swing', '▶ Play', 'Stop'], function (i) { if (i === 0) motion(6, function (s) { t = s * 0.7; draw(); }); else if (i === 1) play(mix([[120 * BZ[m][n - 1] / 2.4048, 1, 0.5]]), 1.5); else hush(); }); var out = readout(q), V, G = 30;
    function pre() { V = []; var mx = 0, i, j, R = []; for (i = 0; i <= 60; i++) { R.push(bes(m, BZ[m][n - 1] * i / 60)); mx = Math.max(mx, Math.abs(R[i])); } for (i = 0; i < G; i++) for (j = 0; j < G; j++) { var x = (i + 0.5) / G * 2 - 1, y = (j + 0.5) / G * 2 - 1, r = Math.hypot(x, y); if (r < 1) { var z = r * 60, k = Math.floor(z), v = (R[k] + (z - k) * (R[Math.min(60, k + 1)] - R[k])) / mx; V.push([i, j, v * Math.cos(m * Math.atan2(y, x))]); } } }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'A pattern of a drum skin and the list of tones'), svg = S.svg, fs = S.fs, st = S.W < 560, D = st ? 170 : 220, x0 = st ? 10 : S.W * 0.3 - D / 2, y0 = st ? 30 : 16, ph = Math.cos(2 * Math.PI * t), d = D / G; V.forEach(function (v) { cell(svg, x0 + v[0] * d, y0 + v[1] * d, d, d, redblue(v[2] * ph)); }); el('circle', { cx: x0 + D / 2, cy: y0 + D / 2, r: D / 2, fill: 'none', stroke: c.ink2, 'stroke-width': 3 }, svg);
      var L = []; BZ.forEach(function (z, a) { z.forEach(function (v, b) { L.push([v / 2.4048, a, b + 1]); }); }); L.sort(function (a, b) { return a[0] - b[0]; }); L = L.slice(0, 12); var bx = st ? S.W - 64 : S.W * 0.68, Y = function (v) { return 236 - (v - 1) * 58; }; txt(svg, bx + 5, 22, 'tones', { size: fs(10), fill: c.ink2 }); line(svg, bx, 30, bx, 240, c.border, 1); var last = 999; L.forEach(function (z) { var me = z[1] === m && z[2] === n; if (Y(z[0]) < 32) return; line(svg, bx - 22, Y(z[0]), bx + 22, Y(z[0]), me ? RED : c.muted, me ? 3.5 : 1.3); if (me || last - Y(z[0]) > 16) { txt(svg, bx + 28, Y(z[0]) + 4, z[0].toFixed(2), { size: fs(9.5), fill: me ? RED : c.muted, anchor: 'start', weight: me ? 700 : 400 }); last = Y(z[0]); } }); [1, 2, 3, 4].forEach(function (k) { txt(svg, bx - 38, Y(k) + 4, String(k), { size: fs(9.5), fill: AMBER, weight: 700 }); line(svg, bx - 30, Y(k), bx - 22, Y(k), AMBER, 2); });
      var r = BZ[m][n - 1] / 2.4048; out.innerHTML = 'This pattern has <strong>' + r.toFixed(2) + ' times</strong> the frequency of the lowest one.<br>' + (r === 1 ? 'The whole skin moves up and down together.' : Math.abs(r - Math.round(r)) < 0.03 ? 'By chance almost a whole number.' : 'Not a whole number. It does not blend with the lowest tone.') + NOTE + 'Blue goes up while red goes down. White lines stay at rest. Orange: where the harmonics of a string would be. An ideal skin without air.</span>';
    }
    pre(); live(draw);
  });

  /* Figure: sand */
  mk('fig-sm4-sand', function (q) {
    var m = 3, n = 5, sg = 0, pr = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm4-a', 'First number', 1, 8, 1, m, '', function (v) { m = v; pre(); draw(); }); sld(ctr, 'sm4-b', 'Second number', 1, 8, 1, n, '', function (v) { n = v; pre(); draw(); }); var set = buttons(ctr, ['Difference', 'Sum'], function (i) { sg = i; set(i); pre(); draw(); }); set(0); acts(ctr, ['Sprinkle again'], function () { motion(3, function (t) { pr = Math.min(1, t / 2.6); draw(); }); }); var out = readout(q), r0 = warm(8), A = [], B, i; for (i = 0; i < 2200; i++) A.push([r0(), r0()]);
    function f(x, y) { var p = Math.PI, a = Math.cos(m * p * x) * Math.cos(n * p * y), b = Math.cos(n * p * x) * Math.cos(m * p * y); return sg ? a + b : a - b; }
    // each grain rolls downhill until it lies on a line at rest
    function pre() { var h = 1e-3, r = warm(4); B = A.map(function (p) { var x = p[0], y = p[1], k; for (k = 0; k < 14; k++) { var v = f(x, y); if (Math.abs(v) < 0.02) break; var gx = (f(x + h, y) - f(x - h, y)) / (2 * h), gy = (f(x, y + h) - f(x, y - h)) / (2 * h), g2 = gx * gx + gy * gy; if (g2 < 0.5) { x += 0.05 * (r() - 0.5); y += 0.05 * (r() - 0.5); } else { var s = v / g2, l = Math.sqrt(g2) * Math.abs(s); if (l > 0.06) s *= 0.06 / l; x -= s * gx; y -= s * gy; } x = Math.max(0.004, Math.min(0.996, x)); y = Math.max(0.004, Math.min(0.996, y)); } return [x + 0.006 * (r() - 0.5), y + 0.006 * (r() - 0.5), Math.abs(f(x, y)) < 0.15]; }); }
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Sand on a plate'), svg = S.svg, D = 276, x0 = (S.W - D) / 2, y0 = 12, d = '', same = m === n && !sg; box(svg, x0, y0, D, D, '#3f3a34', 1, c.ink2); B.forEach(function (b, i) { var a = A[i], e = pr * pr * (3 - 2 * pr), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e; if (!same && pr >= 1 && !b[2]) return; d += 'M' + (x0 + x * D).toFixed(1) + ' ' + (y0 + y * D).toFixed(1) + 'h1.6'; }); el('path', { d: d, stroke: '#f3dfb3', 'stroke-width': 1.6 }, svg);
      out.innerHTML = same ? 'With two equal numbers the difference is zero everywhere. <strong>Nothing swings</strong>, and the sand stays where it is.' : 'Pattern <strong>' + m + ' and ' + n + '</strong>. The sand lies where the plate is at rest.<br>With larger numbers the tone is higher and the lines lie closer together.' + (((m + n) % 2) ? ' One number is even and one odd: the picture loses part of its symmetry.' : ''); out.innerHTML += NOTE + 'A widely used approximation for a square plate with a free rim. The figures of a real plate differ a little.</span>';
    }
    pre(); live(draw);
  });

  /* Figure: strike */
  mk('fig-sm4-strike', function (q) {
    var K = ['Plain drum', 'Kettledrum', 'Tabla'], k = 0, p = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, K, function (i) { k = i; set(i); draw(); }); set(0); sld(ctr, 'sm4-p', 'Struck at', 0, 95, 5, p, '% outwards', function (v) { p = v; draw(); }); acts(ctr, ['▶ Strike', 'Stop'], function (i) { if (i) hush(); else { var L = Lq(), g = mix(L.map(function (z) { return [z[0], z[1], z[2]]; })), r = warm(2); play(function (t) { return g(t) + 0.35 * (2 * r() - 1) * Math.exp(-t / 0.012); }, 2.2); } }); var out = readout(q);
    var M = [[0, 0], [1, 0], [2, 0], [0, 1], [3, 0], [1, 1], [4, 0], [2, 1], [0, 2]];
    // [frequency, strength, decay]
    function Lq() { return M.map(function (a) { var z = BZ[a[0]][a[1]], A = Math.abs(bes(a[0], z * p / 100)) / (0.3 + 0.7 * z / 2.4), f, d; if (k === 0) { f = 110 * z / 2.4048; d = 0.28 * 2.4 / z; } else if (k === 1) { f = a[1] === 0 && a[0] > 0 ? 65 * (a[0] + 1) : 65 * (a[0] === 0 && !a[1] ? 1.7 : z / 3.83 * 2.15); d = a[1] === 0 && a[0] > 0 ? 1.1 : 0.09; } else { f = 294 * { '0,0': 1, '1,0': 2, '2,0': 3, '0,1': 3, '3,0': 4, '1,1': 4, '4,0': 5, '2,1': 5, '0,2': 5 }[a.join()]; d = 0.7 / (1 + 0.3 * f / 294); } return [f, A, d]; }); }
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Tones of a drum'), svg = S.svg, fs = S.fs, st = S.W < 560, r = st ? 45 : 80, cx = st ? 54 : S.W * 0.2, cy = 104; el('circle', { cx: cx, cy: cy, r: r, fill: '#ead9b8', stroke: c.ink2, 'stroke-width': 3 }, svg); if (k === 2) el('circle', { cx: cx, cy: cy, r: r * 0.42, fill: '#2b2622' }, svg); dot(svg, cx + r * p / 100, cy, 7, RED, '#fff');
      var L = Lq(), f0 = [110, 65, 294][k], o = { L: st ? 122 : S.W * 0.4, R: S.W - 14, T: 20, B: 172, x0: 0, x1: k === 1 ? 6 : 5.5, y0: 0, y1: 1.08 }, mx = maxOf(L.map(function (z) { return z[1]; })), ax = axes(svg, c, fs, ext(o, { xt: [1, 2, 3, 4, 5].map(function (v) { return [v, String(v)]; }), xl: 'multiple of ' + f0 + ' Hz' })); [1, 2, 3, 4, 5].forEach(function (v) { line(svg, ax.X(v), o.T, ax.X(v), o.B, AMBER, 1, '3 4'); }); L.forEach(function (z) { var x = ax.X(z[0] / f0); if (x > o.R) return; line(svg, x, o.B, x, ax.Y(z[1] / mx), z[2] > 0.2 ? BLUE : c.muted, 4); });
      out.innerHTML = ['<strong>Plain drum:</strong> the tones miss the orange lines. You hear a thud without a clear note.', '<strong>Kettledrum:</strong> the lasting tones (blue) lie at 2, 3, 4 and 5. The ear hears a note.', '<strong>Tabla:</strong> the nine patterns gather on five lines, like the harmonics of a string.'][k] + '<br>' + (p < 10 ? 'Struck in the middle: all patterns with lines across are missing.' : p > 80 ? 'Near the rim the high patterns are strong.' : 'Move the place of the stroke and listen again.') + NOTE + 'Simplified: ideal frequencies, invented fading times. Grey tones die away quickly.</span>';
    }
    live(draw);
  });

  /* Figure: bell */
  mk('fig-sm4-bell', function (q) {
    var B = [['hum', 1, 0.45, 9], ['prime', 2, 0.6, 4], ['tierce', 2.4, 0.8, 3], ['quint', 3, 0.35, 1.6], ['nominal', 4, 1, 1.1], ['12th', 6, 0.7, 0.5], ['double oct.', 8, 0.5, 0.3]], t = 0, f0 = 220, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm4-t', 'Seconds after the stroke', 0, 12, 0.1, t, 's', function (v) { t = v; draw(); }); acts(ctr, ['▶ Strike', '▶ Without the high tones', 'Stop'], function (i) { if (i === 2) { hush(); cancelAnimationFrame(RAF); return; } play(mix(B.filter(function (b, j) { return i === 0 || j < 3; }).map(function (b) { return [f0 * b[1], b[2], b[3]]; })), 8); motion(8, function (s) { t = s; setR(ctr, 'sm4-t', t); setVal(ctr, 'sm4-t', t.toFixed(1) + ' s'); draw(); }); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Strength of the tones of a bell'), svg = S.svg, fs = S.fs, st = S.W < 560, W = Math.min(S.W, 800), x0 = (S.W - W) / 2; if (!st) { var bx = x0 + 100, P = [[-70, 190], [-60, 170], [-44, 130], [-38, 80], [-28, 56], [0, 48], [28, 56], [38, 80], [44, 130], [60, 170], [70, 190]].map(function (p) { return [bx + p[0], p[1] - 10]; }); shape(svg, P, { fill: '#b08d57', stroke: c.ink2, 'stroke-width': 2 }); dot(svg, bx, 188, 9, c.ink2); }
      var o = { L: st ? 14 : x0 + 220, R: x0 + W - 14, T: 20, B: 180 }, d = (o.R - o.L) / 7, best = 0, bv = 0; line(svg, o.L, o.B, o.R, o.B, c.muted); B.forEach(function (b, i) { var v = b[2] * Math.exp(-t / b[3]); if (v > bv) { bv = v; best = i; } }); B.forEach(function (b, i) { var v = b[2] * Math.exp(-t / b[3]), h = 150 * v; box(svg, o.L + d * (i + 0.2), o.B - 150 * b[2], d * 0.6, 150 * b[2], c.muted, 0.12); box(svg, o.L + d * (i + 0.2), o.B - h, d * 0.6, h, i === best ? RED : AMBER, 0.85); txt(svg, o.L + d * (i + 0.5), o.B + 14, st && i > 4 ? ['', ''][i - 5] : b[0], { size: fs(st ? 8 : 9.5), fill: c.ink2 }); txt(svg, o.L + d * (i + 0.5), o.B + 29, String(b[1]), { size: fs(9.5), fill: c.muted }); }); txt(svg, (o.L + o.R) / 2, o.B + 45, 'multiple of the hum (' + f0 + ' Hz)', { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'After ' + t.toFixed(1) + ' s the strongest tone is the <strong>' + B[best][0] + '</strong>.<br>' + (t < 1 ? 'The tones 4, 6 and 8 have the ratio 2 : 3 : 4. The ear makes a strike note of ' + 2 * f0 + ' Hz out of them.' : t < 4 ? 'The minor third gives the bell its melancholy colour.' : 'Only the hum is left.') + NOTE + 'Ideal ratios, invented strengths and fading times. Grey: the strength at the stroke.</span>';
    }
    live(draw);
  });

  quiz([
    ['Where does the sand on Chladni’s plate gather?', 'Where the plate is at rest', 'Where it swings most', 'Always in the middle', 'At the bow', 'The swinging places throw it away.'],
    ['Why does an ordinary drum have no clear note?', 'Its tones are not whole multiples of the lowest one', 'It is too loud', 'It has only one tone', 'It is round', 'They are 1, 1.59, 2.14, 2.30 and so on.'],
    ['How many numbers describe a pattern on a skin?', 'Two', 'One', 'Three', 'None', 'Lines across and circles.'],
    ['What makes the tabla sound like a string?', 'A heavy spot in the middle', 'A very tight skin', 'Water inside', 'Its small size', 'The paste brings nine patterns into five groups.'],
    ['Why is a kettledrum struck near the rim?', 'There the patterns that form the note are excited', 'The middle would tear', 'It is louder', 'By tradition only', 'In the middle all patterns with lines across are at rest.'],
    ['What happens to the tones if a drum is twice as wide?', 'They fall by an octave', 'They rise by an octave', 'They stay the same', 'They disappear', 'All wavelengths double.'],
    ['Which interval gives bells their sad tint?', 'A minor third', 'A fifth', 'An octave', 'A semitone', 'The tierce lies a minor third above the prime.'],
    ['Where does the strike note of a bell come from?', 'The ear makes it up out of higher tones', 'From the clapper', 'From the tower', 'From the rope', 'Often there is hardly anything at that frequency.'],
    ['Which tone of a bell lasts longest?', 'The hum', 'The nominal', 'The highest', 'All last equally long', 'High tones lose their energy faster.'],
    ['Can one hear the shape of a drum?', 'Not always', 'Yes, always', 'Only at night', 'Only for round ones', 'In 1992 two different shapes with equal tones were found.']
  ]);

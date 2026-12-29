  var ERAS = [{ name: 'Rules', color: '#d97706' }, { name: 'Mathematics', color: '#2563eb' }, { name: 'Looking closely', color: '#0d9488' }];
  var EVENTS = [
    { year: '6th c. BC', icon: '🔢', era: 0, sec: 3, title: 'Pythagoras', text: 'Strings with lengths in the ratio 2 to 1 or 3 to 2 sound well together. The story of the discovery is a legend, the ratios are not.' },
    { year: '1636', icon: '📏', era: 0, sec: 1, title: 'Mersenne', text: 'The laws of length, tension and weight, found with a rope so long that its swings can be counted.' },
    { year: '1701', icon: '🎼', era: 0, sec: 3, title: 'Bellies and knots', text: 'Joseph Sauveur gives the resting points and the harmonics their names.' },
    { year: '1747', icon: '✒️', era: 1, sec: 5, title: 'The wave equation', text: 'D’Alembert finds that every motion of a string consists of two travelling shapes.' },
    { year: '1822', icon: '〰️', era: 1, sec: 5, title: 'Fourier', text: 'Any shape can be built from sine waves. That settles an old quarrel.' },
    { year: '1863', icon: '🎻', era: 2, sec: 5, title: 'Helmholtz looks', text: 'Under a microscope a bowed string shows a single corner running round.' },
    { year: '1977', icon: '🎹', era: 2, sec: 6, title: 'Three strings', text: 'Gabriel Weinreich explains why the strings of one piano note should not be quite equal.' }
  ];
/* figures */
  /* Figure: modes */
  mk('fig-sm2-modes', function (q) {
    var n = 2, L = 65, T = 60, t = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm2-n', 'Bellies', 1, 8, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'sm2-L', 'Length', 20, 120, 1, L, 'cm', function (v) { L = v; draw(); }); sld(ctr, 'sm2-T', 'Tension', 20, 200, 5, T, 'N', function (v) { T = v; draw(); }); acts(ctr, ['Swing', '▶ Play', 'Stop'], function (i) { if (i === 0) motion(6, function (s) { t = s * 0.8; draw(); }); else if (i === 1) play(mix([[F() * n, 1, 1.2]]), 2.5); else hush(); }); var out = readout(q);
    function F() { return Math.sqrt(T / 0.003) / (2 * L / 100); }
    function draw() {
      var c = C(), S = newSVG(w, q, 200, 'A standing wave on a string'), svg = S.svg, fs = S.fs, W = Math.min(S.W - 40, 760) * (0.35 + 0.65 * L / 120), x0 = (S.W - W) / 2, m = 95, A = 62, i, G = function (a) { var P = []; for (var k = 0; k <= 200; k++) P.push([x0 + W * k / 200, m - A * a * Math.sin(n * Math.PI * k / 200)]); return P; };
      shape(svg, G(1).concat(G(-1).reverse()), { fill: BLUE, 'fill-opacity': 0.1 }); [0.7, 0.3, -0.3, -0.7, -1].forEach(function (a) { polyline(svg, G(a), { stroke: BLUE, 'stroke-width': 0.8, 'stroke-opacity': 0.35 }); }); polyline(svg, G(Math.cos(2 * Math.PI * t)), { stroke: BLUE, 'stroke-width': 3 }); for (i = 0; i <= n; i++) dot(svg, x0 + W * i / n, m, i % n ? 5 : 7, i % n ? RED : c.ink2, c.surface); txt(svg, S.W / 2, 186, 'red: points at rest', { size: fs(10), fill: RED });
      var f = F(); out.innerHTML = 'Harmonic ' + n + ': <strong>' + hz(f * n) + '</strong> (' + note(f * n) + '). The fundamental is at ' + hz(f) + '.<br>' + ['This is the fundamental.', 'An octave above the fundamental.', 'An octave and a fifth above it.', 'Two octaves above it.', 'Two octaves and a major third.', 'Two octaves and a fifth.', 'Not quite any note of the piano.', 'Three octaves above it.'][n - 1] + NOTE + 'A steel string with 3 grams per metre. After the note: the difference from the piano in hundredths of a semitone. The swing is slowed down greatly.</span>';
    }
    live(draw);
  });

  /* Figure: pluck */
  mk('fig-sm2-pluck', function (q) {
    var p = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm2-p', 'Pluck at', 3, 50, 1, p, '% of the length', function (v) { p = v; draw(); }); acts(ctr, ['▶ Play', 'In the middle', 'Near the bridge'], function (i) { if (i) { p = i === 1 ? 50 : 5; setR(ctr, 'sm2-p', p); setVal(ctr, 'sm2-p', p + ' % of the length'); draw(); } snd(); }); var out = readout(q);
    function amp(n) { return Math.sin(n * Math.PI * p / 100) / (n * n * p / 100 * (1 - p / 100)) * 2 / (Math.PI * Math.PI); }
    // the force on the bridge, which drives the wood, is the strength times the number
    function snd() { var P = [], n; for (n = 1; n <= 30; n++) P.push([110 * n, n * amp(n), 1.6 / (1 + 0.12 * n)]); play(mix(P), 3); }
    function draw() {
      var c = C(), st = S0() < 560, S = newSVG(w, q, st ? 330 : 220, 'A plucked string and its harmonics'), svg = S.svg, fs = S.fs, W = st ? S.W : S.W * 0.46, x0 = 20, x1 = W - 14, m = 120, X = function (z) { return x0 + (x1 - x0) * z; }; function S0() { return w.clientWidth || q.clientWidth || 700; }
      line(svg, X(0), m, X(1), m, c.border, 1.2, '4 4'); polyline(svg, [[X(0), m], [X(p / 100), m - 70], [X(1), m]], { stroke: BLUE, 'stroke-width': 3 }); dot(svg, X(0), m, 6, c.ink2); dot(svg, X(1), m, 6, c.ink2); dot(svg, X(p / 100), m - 70, 8, AMBER, c.surface); txt(svg, X(0), m + 24, 'bridge', { size: fs(10), fill: c.ink2, anchor: 'start' }); txt(svg, (X(0) + X(1)) / 2, m + 24, 'the string at the start', { size: fs(10), fill: c.ink2 });
      var A = [], n; for (n = 1; n <= 16; n++) A.push(Math.abs(n * amp(n))); var o = st ? { L: 20, R: S.W - 14, T: 180, B: 296 } : { L: W + 30, R: S.W - 14, T: 20, B: 180 }; harm(svg, o, A, fs, c, function (i) { return A[i] < 0.02 * maxOf(A) ? RED : TEAL; }, null); txt(svg, (o.L + o.R) / 2, o.B + 30, 'harmonic (as felt by the bridge)', { size: fs(10), fill: c.ink2 });
      var miss = A.map(function (a, i) { return a < 0.02 * maxOf(A) ? i + 1 : 0; }).filter(Boolean); out.innerHTML = (miss.length ? 'Missing: harmonic' + (miss.length > 1 ? 's' : '') + ' <strong>' + miss.slice(0, 5).join(', ') + (miss.length > 5 ? '…' : '') + '</strong>. They have a resting point under the finger.' : 'All sixteen harmonics are present.') + '<br>' + (p > 40 ? 'It sounds soft and hollow.' : p < 10 ? 'It sounds bright and sharp.' : 'A balanced tone.') + NOTE + 'You hear an ideal string of 110 Hz without the body of an instrument.</span>';
    }
    live(draw);
  });

  /* Figure: corner */
  mk('fig-sm2-corner', function (q) {
    var p = 25, t = 12, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm2-t', 'Time', 0, 100, 1, t, '% of a period', function (v) { t = v; draw(); }); sld(ctr, 'sm2-pp', 'Plucked at', 5, 50, 1, p, '%', function (v) { p = v; draw(); }); acts(ctr, ['Let it run'], function () { motion(8, function (s) { t = (s * 25) % 100; setR(ctr, 'sm2-t', t); setVal(ctr, 'sm2-t', Math.round(t) + ' % of a period'); draw(); }); }); var out = readout(q);
    function g(x) { x = ((x % 2) + 2) % 2; var s = 1; if (x > 1) { x = 2 - x; s = -1; } var a = p / 100; return s * (x < a ? x / a : (1 - x) / (1 - a)); }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'A plucked string at one moment'), svg = S.svg, fs = S.fs, o = wide({ L: 16, R: S.W - 16 }, S.W, 760, 16), m = 125, A = 90, X = function (z) { return o.L + (o.R - o.L) * z; }, mk2 = function (f) { var P = [], k; for (k = 0; k <= 400; k++) P.push([X(k / 400), m - A * f(k / 400)]); return P; }, s = t / 50;
      line(svg, o.L, m, o.R, m, c.border, 1.2, '4 4'); polyline(svg, mk2(g), { stroke: c.muted, 'stroke-width': 1.2, 'stroke-dasharray': '3 4' }); polyline(svg, mk2(function (x) { return 0.5 * g(x - s); }), { stroke: AMBER, 'stroke-width': 1.6 }); polyline(svg, mk2(function (x) { return 0.5 * g(x + s); }), { stroke: TEAL, 'stroke-width': 1.6 }); polyline(svg, mk2(function (x) { return 0.5 * (g(x - s) + g(x + s)); }), { stroke: BLUE, 'stroke-width': 3.4 }); dot(svg, o.L, m, 6, c.ink2); dot(svg, o.R, m, 6, c.ink2);
      legend(svg, [[BLUE, 'string'], [AMBER, 'half to the right'], [TEAL, 'half to the left']], o.L + 6, 250, fs, c);
      out.innerHTML = (t < 1 || t > 99 ? 'The start: both halves lie on top of each other.' : Math.abs(t - 50) < 1.5 ? '<strong>Half a period</strong>: the string is upside down and back to front.' : 'The blue string is the sum of the two thin curves. It consists of <strong>straight pieces</strong>.') + NOTE + 'Dashed: the string at the start. Ideal string without friction or stiffness. In reality the corners soon become round, since high harmonics die away first.</span>';
    }
    live(draw);
  });

  /* Figure: tune */
  mk('fig-sm2-tune', function (q) {
    var d = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm2-d', 'Second string', -10, 10, 0.5, d, 'Hz away', function (v) { d = v; draw(); }); acts(ctr, ['▶ Both', '▶ First', '▶ Second', 'Stop'], function (i) { var P = [], f = 220; [0, d].forEach(function (e, j) { if (i === 0 || i === j + 1) for (var n = 1; n <= 4; n++) P.push([(f + e) * n, 1 / (n * n), 0]); }); if (i === 3) hush(); else play(mix(P), 4); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 220, 'Two tones and their beats during one second'), svg = S.svg, fs = S.fs, o = wide({ L: 16, R: S.W - 16 }, S.W, 800, 16), m = 95, A = 72, P = [], E = [], F2 = [], i, N = 2600; for (i = 0; i <= N; i++) { var t = i / N; P.push([o.L + (o.R - o.L) * t, m - A / 2 * (Math.sin(2 * Math.PI * 220 * t) + Math.sin(2 * Math.PI * (220 + d) * t))]); } for (i = 0; i <= 300; i++) { var e = A * Math.abs(Math.cos(Math.PI * d * i / 300)), x = o.L + (o.R - o.L) * i / 300; E.push([x, m - e]); F2.push([x, m + e]); }
      polyline(svg, P, { stroke: BLUE, 'stroke-width': 0.8, 'stroke-opacity': 0.75 }); polyline(svg, E, { stroke: RED, 'stroke-width': 2 }); polyline(svg, F2, { stroke: RED, 'stroke-width': 2 }); txt(svg, (o.L + o.R) / 2, 198, 'one second', { size: fs(10), fill: c.ink2 }); arrow(svg, (o.L + o.R) / 2 + 40, 194, o.R, 194, c.muted, 1, 5); arrow(svg, (o.L + o.R) / 2 - 40, 194, o.L, 194, c.muted, 1, 5);
      out.innerHTML = '220 Hz and ' + (220 + d) + ' Hz: <strong>' + Math.abs(d) + ' beats</strong> a second' + (d ? '.' : '. <strong>In tune.</strong>') + '<br>The difference is ' + Math.abs(cents(220, 220 + d)).toFixed(0) + ' hundredths of a semitone.' + NOTE + 'Red: the loudness swelling and fading. Listen with your eyes closed and try to find zero.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why does a string have only certain frequencies?', 'A whole number of half waves must fit between its ends', 'It is made of steel', 'The player chooses them', 'The air allows only these', 'At both ends the string must stay at rest.'],
    ['What happens to the pitch if the string is half as long?', 'It rises by an octave', 'It falls by an octave', 'It stays the same', 'It rises by a fifth', 'Half the length, twice the frequency.'],
    ['How must the tension change for double the frequency?', 'It must be four times as large', 'It must be doubled', 'It must be halved', 'It does not matter', 'The frequency grows with the square root of the tension.'],
    ['Why are bass strings wound with wire?', 'To make them heavy', 'To make them smooth', 'To make them stiff', 'For beauty', 'Heavy strings swing more slowly.'],
    ['Which harmonics are missing if you pluck in the middle?', 'The even ones', 'The odd ones', 'All but the second', 'None', 'The even ones have a resting point there.'],
    ['How does plucking near the bridge sound?', 'Bright', 'Dull', 'Silent', 'An octave lower', 'High harmonics are then strong.'],
    ['What does a plucked string look like at one moment?', 'It consists of straight pieces with corners', 'It is a smooth sine curve', 'It is a circle', 'It is always straight', 'The corners run to and fro.'],
    ['Two tones of 440 and 443 Hz: what do you hear?', '3 beats a second', 'A tone of 883 Hz', 'Nothing', '440 beats a second', 'The difference of the frequencies.'],
    ['Why does a guitar need a body?', 'The thin string alone hardly moves the air', 'To hold it', 'To store the sound', 'It makes the strings swing faster', 'The broad wood shakes the air.'],
    ['Why are the three strings of a piano note not quite equal?', 'So the tone lasts longer', 'By mistake', 'To save money', 'So they do not break', 'In perfect step they would lose their energy at once.']
  ]);

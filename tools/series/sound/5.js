  var ERAS = [{ name: 'Theory', color: '#2563eb' }, { name: 'Experiments with people', color: '#dc2626' }, { name: 'Computers', color: '#0d9488' }];
  var EVENTS = [
    { year: '1822', icon: '🔥', era: 0, sec: 3, title: 'A book on heat', text: 'Joseph Fourier takes curves apart into sine waves.' },
    { year: '1843', icon: 'Ω', era: 0, sec: 4, title: 'Ohm’s other law', text: 'Georg Simon Ohm: the ear hears the strengths of the sine waves.' },
    { year: '1863', icon: '🎼', era: 0, sec: 3, title: 'Tone colour explained', text: 'Hermann von Helmholtz builds vowels out of tuning forks.' },
    { year: '1940', icon: '👻', era: 1, sec: 6, title: 'A tone that is missing', text: 'Jan Schouten shows that we hear a fundamental that is not there.' },
    { year: '1964', icon: '✂️', era: 1, sec: 5, title: 'Beginnings cut off', text: 'Without their beginnings instruments are hard to recognise.' },
    { year: '1960s', icon: '💾', era: 2, sec: 5, title: 'A trumpet from the computer', text: 'Jean-Claude Risset finds that the high harmonics come later.' },
    { year: '2012', icon: '🎻', era: 1, sec: 1, title: 'Violins in the dark', text: 'Players with goggles prefer new violins to a Stradivari.' }
  ];
/* figures */
  function wave(svg, o, f, n, c, col) { var P = [], i, m = (o.T + o.B) / 2; for (i = 0; i <= 600; i++) P.push([o.L + (o.R - o.L) * i / 600, m - (o.B - o.T) * 0.44 * Math.max(-1.1, Math.min(1.1, f(i / 600 * n)))]); line(svg, o.L, m, o.R, m, c.border); polyline(svg, P, { stroke: col, 'stroke-width': 2.3 }); }
  function top1(P) { var f = mix(P), m = 0, i; for (i = 0; i < 400; i++) m = Math.max(m, Math.abs(f(i / 400))); return function (t) { return f(t) / Math.max(1e-6, m); }; }

  /* Figure: build */
  mk('fig-sm5-build', function (q) {
    var A = [100, 0, 60, 0, 35, 0], PR = [['Pure tone', [100, 0, 0, 0, 0, 0]], ['Hollow', [100, 0, 60, 0, 35, 0]], ['Bright', [100, 90, 85, 80, 70, 60]], ['Organ', [100, 80, 0, 60, 0, 0]]], w = div('', q), ctr = div('fig-controls', q); acts(ctr, ['▶ Play', 'Stop'], function (i) { if (i) hush(); else play(mix(A.map(function (a, n) { return [220 * (n + 1), a]; })), 1.8); }); acts(ctr, PR.map(function (p) { return p[0]; }), function (i) { A = PR[i][1].slice(); A.forEach(function (a, n) { setR(ctr, 'sm5-h' + n, a); setVal(ctr, 'sm5-h' + n, a + ' %'); }); draw(); }); A.forEach(function (a, n) { sld(ctr, 'sm5-h' + n, 'Harmonic ' + (n + 1), 0, 100, 5, a, '%', function (v) { A[n] = v; draw(); }); }); var out = readout(q);
    function draw() {
      var c = C(), Z = panes(q, 2, 190, [2, 3]), S = newSVG(w, q, Z.H, 'Harmonics and the wave they form'), svg = S.svg, fs = S.fs, o = Z.P[0], u = Z.P[1], s = 0, g = 0; o.L -= 30; u.L -= 30; A.forEach(function (a, n) { s += a; g += a * (n + 1); }); harm(svg, o, A.map(function (a) { return a + 1e-6; }), fs, c, AMBER); txt(svg, (o.L + o.R) / 2, o.B + 30, 'harmonic', { size: fs(10), fill: c.ink2 }); if (s) { var gx = o.L + (o.R - o.L) * (g / s - 0.5) / 6; shape(svg, [[gx, o.B + 1], [gx - 6, o.B - 11], [gx + 6, o.B - 11]], { fill: RED }); } wave(svg, u, s ? top1(A.map(function (a, n) { return [n + 1, a]; })) : function () { return 0; }, 3, c, BLUE); txt(svg, (u.L + u.R) / 2, u.B + 30, 'three swings', { size: fs(10), fill: c.ink2 });
      out.innerHTML = !s ? 'Silence.' : 'The centre of gravity lies at <strong>' + (g / s).toFixed(1) + '</strong> times the fundamental: ' + (g / s < 1.3 ? 'a dull, smooth tone.' : g / s < 2.4 ? 'a tone of medium brightness.' : 'a bright, sharp tone.') + '<br>' + (A[1] + A[3] + A[5] < 0.12 * s && s > A[0] ? 'Almost only odd harmonics: it sounds hollow.' : A[0] < 5 ? 'The first is missing, and yet the pitch stays the same. See the last figure of this part.' : 'The pitch is always that of the first harmonic, 220 Hz.') + NOTE + 'Red triangle: centre of gravity, the measure of brightness.</span>';
    }
    live(draw);
  });

  /* Figure: phase */
  mk('fig-sm5-phase', function (q) {
    var seed = 3, w = div('', q), ctr = div('fig-controls', q); acts(ctr, ['Shuffle again', '▶ Upper curve', '▶ Lower curve', 'Stop'], function (i) { if (i === 0) { seed++; draw(); } else if (i === 3) hush(); else play(mix(L(i - 1).map(function (p) { return [p[0] * 262, p[1], 0, p[3]]; })), 1.8); }); var out = readout(q);
    function L(k) { var r = warm(seed), P = [], n; for (n = 1; n <= 10; n++) { var z = 2 * Math.PI * r(); P.push([n, 1 / n, 0, k ? z : 0]); } return P; }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Two waves with the same harmonics'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 800), x0 = (S.W - W) / 2; [0, 1].forEach(function (k) { var o = { L: x0 + 14, R: x0 + W - 14, T: 22 + k * 122, B: 108 + k * 122 }; wave(svg, o, top1(L(k)), 3, c, k ? RED : BLUE); txt(svg, o.L, o.T - 6, k ? 'shuffled' : 'all start together', { size: fs(10), fill: k ? RED : BLUE, weight: 700, anchor: 'start' }); });
      out.innerHTML = 'Both curves contain the <strong>same ten harmonics</strong> with the same strengths. Only the starting points differ.<br>Listen to both. Do you hear a difference?' + NOTE + 'Fundamental 262 Hz, strengths 1, 1/2, 1/3 and so on. Loudspeakers and rooms shift the waves anyway.</span>';
    }
    live(draw);
  });

  /* Figure: attack */
  mk('fig-sm5-attack', function (q) {
    var a = 5, d = 0.8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm5-a', 'Beginning takes', 5, 400, 5, a, 'ms', function (v) { a = v; draw(); }); sld(ctr, 'sm5-d', 'Fades within', 0.1, 4, 0.1, d, 's', function (v) { d = v; draw(); }); acts(ctr, ['▶ Forwards', '▶ Backwards', '▶ Without beginning', 'Stop'], function (i) { if (i === 3) return hush(); var g = snd(); play(i === 0 ? g : i === 1 ? function (t) { return g(2.4 - t); } : function (t) { return 1.6 * g(t + 0.35) * Math.min(1, t / 0.08); }, 2.4); }); var out = readout(q);
    function env(t, n) { return Math.min(1, t / (a / 1000)) * Math.exp(-Math.max(0, t - a / 1000) / d * (1 + 0.18 * (n - 1))); }
    function snd() { var S = [1, 0.7, 0.5, 0.35, 0.25, 0.18, 0.12, 0.08], s = 2.4; return function (t) { var y = 0, n; for (n = 1; n <= 8; n++) y += S[n - 1] * env(t, n) * Math.sin(2 * Math.PI * 262 * n * Math.sqrt(1 + 0.0004 * n * n) * t); return y / s; }; }
    function draw() {
      var c = C(), S = newSVG(w, q, 240, 'Strength of the harmonics over time'), svg = S.svg, fs = S.fs, o = wide({ L: 40, R: S.W - 14, T: 14, B: 196, x0: 0, x1: 2.4, y0: 0, y1: 1.05, xl: 'seconds', yl: 'strength' }, S.W, 800, 40), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 2.4, 5) })); box(svg, o.L, o.T, ax.X(0.35) - o.L, o.B - o.T, RED, 0.07); txt(svg, o.L + 4, o.T + 10, 'beginning', { size: fs(9), fill: RED, anchor: 'start' }); [1, 2, 4, 8].forEach(function (n, k) { var P = [], i, s0 = [1, 0.7, 0.35, 0.08][k]; for (i = 0; i <= 480; i++) P.push([i / 200, s0 * env(i / 200, n)]); poly(svg, P, ax.X, ax.Y, { stroke: [BLUE, TEAL, AMBER, PURPLE][k], 'stroke-width': 2.2 }); }); vleg(svg, [[BLUE, 'harmonic 1'], [TEAL, '2'], [AMBER, '4'], [PURPLE, '8']], o.R - 84, o.T + 12, fs, c.ink2);
      out.innerHTML = (a < 20 && d < 2 ? '<strong>Like a piano or guitar:</strong> it is there at once and fades.' : a < 20 ? '<strong>Like a bell or vibraphone.</strong>' : a > 80 && d > 2 ? '<strong>Like a bowed string or an organ:</strong> it swells and stays.' : '<strong>Between struck and bowed.</strong>') + '<br>Backwards the same harmonics are there, but nobody would think of a piano.' + NOTE + 'Red: the part that is cut off by “Without beginning”.</span>';
    }
    live(draw);
  });

  /* Figure: missing */
  mk('fig-sm5-missing', function (q) {
    var k = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm5-k', 'Removed', 0, 6, 1, k, 'lowest harmonics', function (v) { k = v; draw(); }); acts(ctr, ['▶ Play', '▶ Tune', '▶ Pure tone', 'Stop'], function (i) { if (i === 3) return hush(); if (i === 0) return play(mix(L(150)), 1.8); if (i === 2) return play(mix([[150, 1]]), 1.8); var N = [0, 2, 4, 5, 7, 7, 9, 7].map(function (s) { return mix(L(150 * Math.pow(2, s / 12))); }); play(function (t) { var j = Math.min(7, Math.floor(t / 0.35)); return N[j](t) * Math.min(1, (t - j * 0.35) / 0.02) * Math.min(1, ((j + 1) * 0.35 - t) / 0.04); }, 2.8); }); var out = readout(q);
    function L(f) { var P = [], n; for (n = k + 1; n <= 12; n++) P.push([f * n, 1 / Math.pow(n, 0.6)]); return P; }
    function draw() {
      var c = C(), Z = panes(q, 2, 190, [2, 3]), S = newSVG(w, q, Z.H, 'Harmonics without the lowest ones'), svg = S.svg, fs = S.fs, o = Z.P[0], u = Z.P[1], A = [], n; o.L -= 30; u.L -= 30; for (n = 1; n <= 12; n++) A.push(n > k ? 1 / Math.pow(n, 0.6) : 0); harm(svg, o, A, fs, c, AMBER); txt(svg, (o.L + o.R) / 2, o.B + 30, 'harmonic', { size: fs(10), fill: c.ink2 }); wave(svg, u, top1(L(1).map(function (p) { return [p[0], p[1], 0, Math.PI / 2]; })), 3, c, BLUE); [0, 1, 2, 3].forEach(function (i) { var x = u.L + (u.R - u.L) * i / 3; line(svg, x, u.T, x, u.B, RED, 1.2, '4 4'); }); txt(svg, (u.L + u.R) / 2, u.B + 30, 'three times 1/150 of a second', { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'Lowest frequency present: <strong>' + 150 * (k + 1) + ' Hz</strong>. Pitch you hear: <strong>150 Hz</strong>.<br>' + (k ? 'The curve still repeats 150 times a second, as the red lines show.' : 'Everything is there. Now remove the lowest harmonics.') + NOTE + '“Tune” plays the beginning of a melody with this mixture. “Pure tone” is 150 Hz alone: compare the pitch, not the colour.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is the spectrum of a tone?', 'The list of strengths of its harmonics', 'Its loudness', 'Its length', 'Its colour on the screen', 'A steady tone is almost completely described by it.'],
    ['What makes a tone bright?', 'Strong high harmonics', 'Great loudness', 'A low pitch', 'A slow beginning', 'The centre of gravity of the spectrum lies high.'],
    ['How does a tone with only odd harmonics sound?', 'Hollow', 'Shrill', 'Silent', 'Like a bell', 'Like a clarinet in its low notes.'],
    ['Two curves look different but have the same harmonics. How do they sound?', 'Almost the same', 'Completely different', 'One is an octave higher', 'One is silent', 'The ear hardly notices how the waves are shifted.'],
    ['What happens if you cut off the beginning of a note?', 'The instrument is hard to recognise', 'The pitch changes', 'It becomes louder', 'Nothing', 'The attack is one of the most important clues.'],
    ['Why does a piano played backwards not sound like a piano?', 'The tone swells instead of fading', 'The harmonics change', 'The pitch changes', 'It does sound like one', 'The course in time is part of the colour.'],
    ['What did Risset find in trumpet tones?', 'High harmonics come in later', 'They have no harmonics', 'They are always equally loud', 'They consist of noise', 'And they grow faster with loudness.'],
    ['Tones of 400, 500 and 600 Hz sound together. What pitch do you hear?', '100 Hz', '400 Hz', '500 Hz', '1,500 Hz', 'All three are multiples of 100.'],
    ['How can a small loudspeaker suggest bass?', 'The brain adds the missing fundamental', 'It is very powerful', 'It vibrates the table', 'It cannot', 'The higher harmonics are enough.'],
    ['How did old Italian violins do in blind tests?', 'New ones were often preferred', 'They always won', 'Nobody could play them', 'They were recognised at once', 'Players and listeners could not reliably tell old from new.']
  ]);

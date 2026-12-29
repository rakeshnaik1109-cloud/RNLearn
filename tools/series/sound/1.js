  var ERAS = [{ name: 'What it is', color: '#2563eb' }, { name: 'How fast', color: '#d97706' }, { name: 'How loud', color: '#dc2626' }];
  var EVENTS = [
    { year: '1636', icon: '⏱️', era: 1, sec: 4, title: 'Timing an echo', text: 'Marin Mersenne measures the speed of sound with echoes and gunshots.' },
    { year: '1660', icon: '🔔', era: 0, sec: 3, title: 'No air, no sound', text: 'Robert Boyle pumps the air out of a glass jar. A watch inside falls silent.' },
    { year: '1687', icon: '🍎', era: 1, sec: 4, title: 'A calculation', text: 'Isaac Newton works out the speed of sound from the springiness of air. It comes out too low.' },
    { year: '1816', icon: '🌡️', era: 1, sec: 4, title: 'Heat is the answer', text: 'Laplace notices that squeezed air becomes warm and pushes back harder.' },
    { year: '1826', icon: '🚣', era: 1, sec: 4, title: 'A bell in the lake', text: 'Colladon and Sturm measure the speed of sound in Lake Geneva.' },
    { year: '1883', icon: '🌋', era: 2, sec: 1, title: 'Krakatoa', text: 'An explosion is heard 4,800 kilometres away.' },
    { year: '1920s', icon: '📞', era: 2, sec: 5, title: 'The decibel', text: 'Engineers of the Bell telephone company introduce a unit for losses in cables. It is named after Alexander Graham Bell.' }
  ];
/* figures */
  /* Figure: air */
  mk('fig-sm1-air', function (q) {
    var f = 340, a = 60, ph = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm1-f', 'Frequency', 170, 1000, 10, f, 'Hz', function (v) { f = v; draw(); }); sld(ctr, 'sm1-a', 'Strength', 0, 100, 5, a, '%', function (v) { a = v; draw(); }); acts(ctr, ['Let it run'], function () { motion(8, function (t) { ph = t * 0.5; draw(); }); }); var out = readout(q), r = warm(5), D = [], i; for (i = 0; i < 1500; i++) D.push([r(), r()]);
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Specks of air in a sound wave and the pressure'), svg = S.svg, fs = S.fs, L = 34, R = S.W - 12, T = 14, B = 150, lam = 340 / f, span = 3, k = 2 * Math.PI / lam, amp = 0.75 * a / 100 / k, X = function (x) { return L + x / span * (R - L); }, d = '', n = S.W < 560 ? 750 : 1500, i;
      box(svg, L - 14, T, 10, B - T, c.muted, 0.7); var g = clipG(svg, L, T, R - L, B - T); for (i = 0; i < n; i++) { var x0 = D[i][0] * 3.4 - 0.2, x = x0 + amp * Math.sin(2 * Math.PI * ph - k * x0), px = X(x).toFixed(1), py = (T + 4 + D[i][1] * (B - T - 8)).toFixed(1); d += 'M' + px + ' ' + py + 'h2'; } el('path', { d: d, stroke: BLUE, 'stroke-width': 2, 'stroke-opacity': 0.6 }, g);
      [0.8, 1.5, 2.2].forEach(function (x0) { line(svg, X(x0), B - 8, X(x0), B + 2, RED, 1); dot(svg, X(x0 + amp * Math.sin(2 * Math.PI * ph - k * x0)), (T + B) / 2, 5, RED, c.surface); });
      var o = { L: L, R: R, T: 170, B: 240 }, m = 205; line(svg, L, m, R, m, c.border, 1.2); var P = []; for (i = 0; i <= 300; i++) { var z = i / 100; P.push([X(z), m - 30 * a / 100 * Math.cos(2 * Math.PI * ph - k * z)]); } polyline(svg, P, { stroke: AMBER, 'stroke-width': 2.4 }); txt(svg, L + 4, 168, 'pressure', { size: fs(10), fill: AMBER, weight: 700, anchor: 'start' });
      var xs = lam * 2 < 3 ? lam : 0, xa = X(xs); if (lam < 2.9) { arrow(svg, xa + 10, 250, xa, 250, c.ink2, 1.2, 5); arrow(svg, xa, 250, X(xs + lam), 250, c.ink2, 1.2, 5); txt(svg, (xa + X(xs + lam)) / 2, 266, 'wavelength ' + metres(lam), { size: fs(10), fill: c.ink2 }); }
      out.innerHTML = '<strong>' + f + ' swings</strong> per second. From one dense place to the next: <strong>' + metres(lam) + '</strong>.<br>The specks swing on the spot. The pattern moves to the right at 340 metres a second.' + NOTE + 'Three metres of air. The motion is shown hugely enlarged, and the run about seven hundred times slower or more. Grey: the loudspeaker.</span>';
    }
    live(draw);
  });

  /* Figure: race */
  mk('fig-sm1-race', function (q) {
    var d = 1000, T = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'sm1-d', 'Distance', 100, 10000, 100, d, 'm', function (v) { d = v; draw(); }); sld(ctr, 'sm1-T', 'Temperature of the air', -40, 50, 1, T, '°C', function (v) { T = v; draw(); }); var out = readout(q);
    function draw() {
      var v = 331.3 * Math.sqrt(1 + T / 273.15), M = [['carbon dioxide', 268, PURPLE], ['air', v, BLUE], ['helium', 1007, AMBER], ['water', 1482, TEAL], ['steel', 5000, c0()]], c = C(), S = newSVG(w, q, 250, 'Time that sound needs in different materials'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 760), x0 = (S.W - W) / 2, L = x0 + 100, R = x0 + W - 70, mx = d / Math.min(268, v); function c0() { return GREEN; }
      M.forEach(function (m, i) { var y = 20 + i * 44, t = d / m[1]; txt(svg, L - 8, y + 17, m[0], { size: fs(10), fill: c.ink, anchor: 'end' }); box(svg, L, y, (R - L) * t / mx, 24, m[2], 0.75); txt(svg, L + (R - L) * t / mx + 6, y + 17, t < 0.1 ? p2(t * 1000) + ' ms' : t.toFixed(2) + ' s', { size: fs(10), fill: c.ink2, anchor: 'start' }); });
      out.innerHTML = 'In air of ' + num(T, 0) + ' °C sound covers <strong>' + v.toFixed(0) + ' m</strong> a second. For ' + metres(d) + ' it takes <strong>' + (d / v).toFixed(2) + ' s</strong>.<br>Light needs ' + p2(d / 0.299792458 / 1000) + ' microseconds for the same distance.' + NOTE + 'The other materials are taken at about room temperature. A shorter bar is faster.</span>';
    }
    live(draw);
  });

  /* Figure: ladder */
  mk('fig-sm1-ladder', function (q) {
    var K = [['Whisper', 35], ['Violin', 75], ['Vacuum cleaner', 72], ['Jackhammer', 100]], k = 1, n = 1, r = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, K.map(function (x) { return x[0]; }), function (i) { k = i; set(i); draw(); }); set(1); sld(ctr, 'sm1-n', 'How many', 1, 100, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'sm1-r', 'Your distance', 1, 100, 1, r, 'm', function (v) { r = v; draw(); }); var out = readout(q);
    function draw() {
      var Lv = K[k][1] + 10 * Math.log10(n) - 20 * Math.log10(r), I = Math.pow(10, Lv / 10), c = C(), S = newSVG(w, q, 210, 'A ladder of sound levels'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 800), x0 = (S.W - W) / 2 + 24, x1 = (S.W + W) / 2 - 24, X = function (v) { return x0 + (x1 - x0) * v / 130; }, i; for (i = 0; i < 130; i++) box(svg, X(i), 80, X(1) - X(0) + 0.5, 30, i < 85 ? rgbmix([190, 225, 215], [230, 190, 90], i / 85) : rgbmix([230, 150, 70], [185, 28, 28], (i - 85) / 45), 1);
      for (i = 0; i <= 130; i += S.W < 560 ? 20 : 10) txt(svg, X(i), 126, String(i), { size: fs(9.5), fill: c.muted }); [[0, 'threshold'], [30, 'bedroom'], [60, 'talking'], [85, 'harmful'], [120, 'pain']].forEach(function (p) { if (S.W < 560 && p[0] === 30) return; line(svg, X(p[0]), 130, X(p[0]), 142, c.muted, 1); txt(svg, X(p[0]), 156, p[1], { size: fs(9.5), fill: c.ink2, anchor: p[0] ? 'middle' : 'start' }); }); txt(svg, (x0 + x1) / 2, 190, 'decibels', { size: fs(10), fill: c.ink2 });
      var xx = X(Math.max(0, Math.min(130, Lv))); shape(svg, [[xx, 78], [xx - 9, 60], [xx + 9, 60]], { fill: RED }); txt(svg, Math.max(x0 + 24, Math.min(x1 - 24, xx)), 50, Lv.toFixed(0).replace('-', '−') + ' dB', { size: fs(15), fill: RED, weight: 700 });
      var h = 8 * Math.pow(2, (85 - Lv) / 3); out.innerHTML = n + ' × ' + K[k][0].toLowerCase() + ' at ' + r + ' m: <strong>' + Lv.toFixed(0).replace('-', '−') + ' decibels</strong>. ' + (Lv < 0 ? 'Nobody hears this.' : 'That is ' + (I < 1000 ? Math.round(I) : sci(I, 2)) + ' times the power at the threshold.') + '<br>' + (Lv > 82 ? 'Harmless for at most <strong>' + (h >= 1 ? p2(h) + ' hours' : h * 60 >= 1 ? p2(h * 60) + ' minutes' : p2(h * 3600) + ' seconds') + '</strong> a day.' : 'No danger for the ear.') + NOTE + 'Rough values at 1 m, in the open without walls. Other people’s ears may be more delicate than the rule assumes.</span>';
    }
    live(draw);
  });

  /* Figure: tone */
  mk('fig-sm1-tone', function (q) {
    var s = 45, w = div('', q), ctr = div('fig-controls', q); function F() { return 20 * Math.pow(2, s / 10); } sld(ctr, 'sm1-s', 'Pitch', 0, 100, 1, s, '', function (v) { s = v; draw(); }); acts(ctr, ['▶ Play', 'Stop'], function (i) { if (i) hush(); else play(mix([[F(), 1]]), 2); }); var out = readout(q);
    function draw() {
      var f = F(), lam = 343 / f, c = C(), S = newSVG(w, q, 230, 'The range of hearing of people and animals'), svg = S.svg, fs = S.fs, W = Math.min(S.W, 800), L = (S.W - W) / 2 + 74, R = (S.W + W) / 2 - 16, X = function (v) { return L + (R - L) * (Math.log10(v) - 1) / 4.2; };
      [['person', 20, 20000, BLUE], ['dog', 67, 45000, AMBER], ['bat', 2000, 110000, PURPLE], ['elephant', 16, 12000, TEAL], ['piano', 27.5, 4186, c.muted]].forEach(function (a, i) { var y = 16 + i * 30; txt(svg, L - 8, y + 13, a[0], { size: fs(10), fill: c.ink2, anchor: 'end' }); box(svg, X(a[1]), y, X(a[2]) - X(a[1]), 18, a[3], 0.6); }); [10, 100, 1000, 10000, 100000].forEach(function (v) { line(svg, X(v), 168, X(v), 173, c.muted); txt(svg, X(v), 188, v < 1000 ? String(v) : v / 1000 + 'k', { size: fs(9.5), fill: c.muted }); }); line(svg, L, 168, R, 168, c.muted); txt(svg, (L + R) / 2, 210, 'hertz', { size: fs(10), fill: c.ink2 }); line(svg, X(f), 8, X(f), 168, RED, 2.2); setVal(ctr, 'sm1-s', hz(f));
      out.innerHTML = '<strong>' + hz(f) + '</strong>' + (f > 27 && f < 4300 ? ', close to the note ' + note(f).split(' ')[0] + ' on the piano' : '') + '. Wavelength: <strong>' + metres(lam) + '</strong>.<br>' + (f < 200 ? 'Small loudspeakers hardly produce this. Try headphones.' : f > 14000 ? 'Many adults no longer hear this.' : 'Most people hear this easily.') + NOTE + 'Ranges of the animals are typical measured values. Do not turn up the volume for tones that you do not hear.</span>';
    }
    live(draw);
  });

  quiz([
    ['What travels from a loudspeaker to your ear?', 'A pattern of dense and thin places', 'The air in front of the loudspeaker', 'Small particles of sound', 'Electric current', 'Each speck of air swings about its place.'],
    ['Why did Newton’s speed of sound come out too low?', 'Squeezed air becomes warm and pushes back harder', 'The clocks were wrong', 'Air is heavier than he thought', 'Sound has no speed', 'Laplace found the reason in 1816.'],
    ['How far away is a thunderstorm if the thunder comes after 6 seconds?', 'About 2 km', 'About 6 km', 'About 600 m', 'About 20 km', 'Three seconds for each kilometre.'],
    ['Where is sound fastest?', 'In steel', 'In air', 'In water', 'In a vacuum', 'About 5,000 metres a second.'],
    ['What do 20 decibels more mean?', 'A hundred times the power', 'Twenty times the power', 'Twice the power', 'Twenty percent more', 'Every ten decibels multiply by ten.'],
    ['Two equal violins instead of one: how much more is it?', '3 decibels', 'Twice as many decibels', '10 decibels', 'Nothing', 'Twice the power is 10 × log 2 = 3 dB.'],
    ['How many octaves do we hear?', 'About ten', 'About one', 'About three', 'About a hundred', 'From 20 to 20,000 hertz is a factor of a thousand, or ten doublings.'],
    ['Why does bass go round corners more easily?', 'Its wavelength is large', 'It is louder', 'It is slower', 'It has more energy', 'Metres instead of centimetres.'],
    ['How does the speed of sound in air change when it gets warmer?', 'It rises', 'It falls', 'It stays the same', 'It becomes zero', 'By about 0.6 metres a second for each degree.'],
    ['How much does the air move at the threshold of hearing?', 'Less than the diameter of an atom', 'About a millimetre', 'About a hair’s breadth', 'About a centimetre', 'The ear is astonishingly sensitive.']
  ]);
